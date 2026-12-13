"""Sample submitted 3D game frames in an isolated Chromium context per case.

python tests/perf_scenes.py http://127.0.0.1:4397/
python tests/perf_scenes.py http://127.0.0.1:4397/ chess fleet --dpr 2 --uncapped

Normal runs are browser-paced. Uncapped runs measure submission throughput only.
Neither measures display presentation or emulates a Mac GPU. DPR changes pixel
density at a fixed 1440x900 CSS viewport. Older tables ignore graphics mode.
"""
import argparse
import json
import math
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

GAMES = ('alibi', 'recital', 'chess', 'fleet')

# Three's devtools hook works in production too. Inspect the renderer's own
# counters once per pass, without wrapping GL draw calls or reading pixels.
INIT = """
localStorage.setItem('tandem.profile.v1', JSON.stringify({graphics: MODE}))
const randomValues = crypto.getRandomValues.bind(crypto)
crypto.getRandomValues = a => a instanceof Uint32Array && a.length === 1
    ? a.fill(14971) : randomValues(a)
window.__THREE_DEVTOOLS__ = new EventTarget()
__THREE_DEVTOOLS__.addEventListener('observe', ({detail:r}) => {
    if (!r.isWebGLRenderer) return
    const render = r.render
    r.render = function(scene, camera) {
        render.call(this, scene, camera)
        if (window.samplePass && r.info.render.calls && !r.getRenderTarget())
            window.samplePass(r.domElement, camera)
    }
    window.gameRenderer = r
})
"""

SAMPLE = """
async (canvas, {duration, table}) => {
    const r = window.gameRenderer, gl = r.getContext()
    if (r.domElement !== canvas) throw Error('Unexpected game renderer')
    const gpu = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = gpu ? gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL) : 'unknown'
    const times = []
    let drawn = false, firstCamera, maxDistance = 0, maxTurn = 0
    const rect = canvas.getBoundingClientRect()
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2
    const start = performance.now()
    window.samplePass = (target, camera) => {
        if (drawn || target !== canvas) return
        drawn = true
        if (!firstCamera) firstCamera = [camera.position.clone(), camera.quaternion.clone()]
        maxDistance = Math.max(maxDistance, camera.position.distanceTo(firstCamera[0]))
        maxTurn = Math.max(maxTurn, camera.quaternion.angleTo(firstCamera[1]))
    }
    await new Promise(resolve => {
        function frame() {
            const now = performance.now(), elapsed = now - start
            if (drawn) times.push(now)
            drawn = false
            if (elapsed >= duration) return resolve()
            // Continue the real right drag in-page to avoid automation round trips.
            if (table) canvas.dispatchEvent(new PointerEvent('pointermove', {
                bubbles:true, pointerId:window.dragId, pointerType:'mouse', buttons:2,
                clientX:x + 110*Math.sin(elapsed*.003), clientY:y + 35*Math.sin(elapsed*.005)
            }))
            requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
    })
    delete window.samplePass
    if (!canvas.isConnected || gl.isContextLost() || times.length < 3)
        throw Error('Missing 3D frames')
    if (table ? maxTurn < .05 : maxTurn < 1 || maxDistance < .2)
        throw Error('Expected camera motion during play')
    const intervals = times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const percentile = p => +intervals[Math.ceil(p*intervals.length)-1].toFixed(2)
    return {renderer, frames:times.length, fps:+(1000*intervals.length/(times.at(-1)-times[0])).toFixed(1),
        p50_ms:percentile(.5), p95_ms:percentile(.95), max_ms:percentile(1),
        viewport:[innerWidth,innerHeight], buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        camera_distance:+maxDistance.toFixed(2), turn_rad:+maxTurn.toFixed(2)}
}
"""


def run(page, url, game, mode, duration):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(20000)
    origin = urlsplit(url)
    ws = 'wss' if origin.scheme == 'https' else 'ws'
    page.route_web_socket(f'{ws}://{origin.netloc}/**?token=*', lambda socket: None)
    page.add_init_script(INIT.replace('MODE', json.dumps(mode)))
    page.goto(url.split('#')[0] + '#game=' + game)
    if game == 'alibi':
        page.locator('select.venue').select_option('0')
        page.locator('select.case-file').select_option('1')
    page.locator('[data-action=solo]').click()
    table = game in ('chess', 'fleet')
    canvas = page.locator('#bonus canvas' if table else '.scene-layer')
    canvas.wait_for()
    page.wait_for_function('window.gameRenderer?.info.render.frame > 5')
    if table:
        if game == 'fleet' and page.locator('.fleet-ready').count():
            page.locator('.fleet-ready').click()
            page.get_by_text('My fleet', exact=True).click()
        page.wait_for_timeout(4100 if game == 'fleet' else 2400)
        canvas.evaluate("""el => el.addEventListener('pointerdown',
            e => window.dragId = e.pointerId, {once:true})""")
        box = canvas.bounding_box()
        page.mouse.move(box['x'] + box['width']/2, box['y'] + box['height']/2)
        page.mouse.down(button='right')
        page.wait_for_function('window.dragId !== undefined')
    else:
        if page.evaluate("typeof window.tandem === 'function'"):
            for view in (['intro', 'brief'] if game == 'alibi' else ['intro']):
                page.wait_for_function("""view => {
                    const s = tandem().state
                    return s.view !== view || s.clock > .6
                }""", arg=view)
                if page.evaluate('tandem().state.view') == view:
                    page.keyboard.press('Space', delay=1800 if game == 'recital' else 60)
                    page.wait_for_function('view => tandem().state.view !== view', arg=view)
            page.wait_for_function("tandem().state.view === 'walk' && tandem().state.clock > .45")
        else:
            page.wait_for_timeout(1100)
            page.keyboard.press('Space', delay=1800 if game == 'recital' else 60)
            if game == 'alibi':
                page.wait_for_timeout(650)
                page.keyboard.press('Space', delay=60)
            page.wait_for_timeout(450)
        page.keyboard.down('w')
        page.keyboard.down('e')
        page.wait_for_timeout(450)
    result = canvas.evaluate(SAMPLE, dict(duration=duration, table=table))
    if errors:
        raise RuntimeError(errors)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('url')
    parser.add_argument('games', nargs='*', default=GAMES)
    parser.add_argument('--dpr', type=int, choices=(1, 2))
    parser.add_argument('--mode', choices=('auto', 'performance'))
    parser.add_argument('--uncapped', action='store_true')
    parser.add_argument('--seconds', type=float, default=5)
    args = parser.parse_args()
    if set(args.games) - set(GAMES) or not math.isfinite(args.seconds) or args.seconds < 1:
        parser.error('Use alibi, recital, chess or fleet and at least one second')
    flags = ['--enable-gpu', '--disable-background-timer-throttling']
    if args.uncapped:
        flags.extend(['--disable-gpu-vsync', '--disable-frame-rate-limit'])
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=flags)
        for dpr in [args.dpr] if args.dpr else (1, 2):
            for game in args.games:
                for mode in [args.mode] if args.mode else ('auto', 'performance'):
                    page = browser.new_page(viewport=dict(width=1440, height=900), device_scale_factor=dpr)
                    try:
                        data = run(page, args.url, game, mode, args.seconds*1000)
                        print(json.dumps(dict(game=game, dpr=dpr, mode=mode,
                            pacing='uncapped-throughput' if args.uncapped else 'browser-paced',
                            seconds=args.seconds, chromium=browser.version, **data)), flush=True)
                    finally:
                        page.close()
        browser.close()


if __name__ == '__main__':
    main()
