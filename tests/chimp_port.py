"""Exercise Chimpillion on a running Tandem server with an isolated room transport."""
import sys
from playwright.sync_api import sync_playwright, expect

base = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397').rstrip('/')
game = base + '/ports/chimpillion/index.html'
size = int(sys.argv[2]) if len(sys.argv) > 2 else 3
assert 3 <= size <= 8

# Model Tandem's host-broadcast / guest-to-host transport in one disposable tab.
relay = """
<script>
const scores = [], packets = [];
onmessage = ({source, data}) => {
  const peers = [...document.querySelectorAll('iframe')].map(f => f.contentWindow);
  const from = peers.indexOf(source);
  if (from < 0) return;
  if (data.type === 'chimpillion-result') scores[from] = data.score;
  if (data.type !== 'chimpillion') return;
  packets.push(data);
  peers.forEach((peer, i) => {
    if (from === 0 ? i > 0 : i === 0)
      peer.postMessage({...data, from}, location.origin);
  });
};
</script>
"""

def submit(frame, answer):
    frame.locator('#answer').fill(answer)
    frame.locator('#answer').press('Enter')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 720},
                            timezone_id='America/Los_Angeles')
    page.set_default_timeout(6000)
    page.clock.set_fixed_time('2026-12-12T12:00:00-08:00')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(game, wait_until='networkidle')
    assert page.evaluate('''[allIds().length, Object.keys(topicNames).length,
       allIds().reduce((n,id)=>n+questions[id].lists.flat().length,0)]''') == [1580,10,137563]
    page.evaluate('dailyDeck=()=>[0,19,31,1,14,59,48]')
    page.keyboard.press('Enter')
    submit(page, 'bananna')
    expect(page.locator('#answer')).to_have_value('banana')
    page.keyboard.press('Enter')
    page.locator('#next').click()
    page.locator('#answer').fill('Wash')
    page.keyboard.press('Escape')
    page.locator('#homeGo').click()
    page.reload(wait_until='networkidle')
    page.locator('#daily').click()
    expect(page.locator('#answer')).to_have_value('Wash')
    page.locator('#menu').click()
    page.locator('#topics').click()
    page.locator('[data-topic=places]').click()
    assert page.evaluate("run.deck.every(id=>topicOf(questions[id])==='places')")
    page.locator('#menu').click()
    saved = page.evaluate('localStorage.getItem(keyName)')
    print('Solo deck, spelling, keyboard, reload, topic selection passed')

    harness = base + '/chimpillion-test.html'
    frames = ''.join(f'<iframe name="seat{i}" width="630" height="350" '
                     f'src="{game}?role={"guest" if i else "host"}&seat={i}&size={size}"></iframe>'
                     for i in range(size))
    page.route(harness, lambda route: route.fulfill(content_type='text/html', body=relay+frames))
    page.goto(harness, wait_until='networkidle')
    peers = [page.frame(name=f'seat{i}') for i in range(size)]
    host, guest, extra = peers[0], peers[1], peers[-1]
    expect(guest.locator('#daily')).to_be_disabled()
    host.evaluate('dailyDeck=()=>[0,19,31,1,14,59,48]')
    host.locator('#daily').click()
    for peer in peers[1:]:
        expect(peer.locator('#prompt')).to_have_text('Name a fruit.')
    for paused in (True, False):
        page.evaluate("""value => frames[0].postMessage({
          type:'chimpillion-pause',value
        },location.origin)""", paused)
        if paused:
            expect(extra.locator('#answer')).to_be_disabled()
        else:
            expect(extra.locator('#answer')).to_be_enabled()
    guest.locator('#answer').fill('unsubmitted-draft')
    host.locator('#menu').click()
    expect(guest.locator('#answer')).to_be_disabled()
    host.locator('#back').click()
    expect(guest.locator('#answer')).to_be_enabled()
    expect(guest.locator('#answer')).to_have_value('unsubmitted-draft')
    host.evaluate('endAt=performance.now()+4800;trekRoom.sync()')
    # Both guests send valid entries for the same turn. The host accepts one.
    page.evaluate("""() => {
      for(let i=1;i<=2;i++){
        const doc=frames[i].document;
        doc.getElementById('answer').value='banana';
        doc.getElementById('form').requestSubmit();
      }
    }""")
    for peer in peers:
        expect(peer.locator('#next')).to_be_visible()
        assert peer.evaluate('run.answers.length===1&&total()===10&&run.answers[0].closeCall')
    guest.locator('#next').click()
    host.locator('#skip').click()
    expect(extra.locator('.answerText')).to_have_text('Skipped')
    extra.locator('#next').click()
    host.locator('#answer').wait_for()
    host.evaluate('endAt=performance.now()+100')
    expect(guest.locator('.answerText')).to_have_text('Time’s up')
    for i in range(4):
        host.locator('#next').click()
        peer = (guest, extra, host, guest)[i]
        peer.locator('#answer').wait_for()
        submit(peer, peer.evaluate('current().lists[5][0].name'))
        expect(host.locator('#next')).to_be_visible()
    extra.locator('#next').click()
    page.wait_for_function('n => scores.join() === Array(n).fill(410).join()', arg=size)
    for peer in peers:
        expect(peer.locator('.resultLine')).to_have_count(7)
        assert peer.evaluate('total()===410')
    assert page.evaluate("""!JSON.stringify(packets).includes('unsubmitted-draft')""")
    assert page.evaluate("localStorage.getItem('chimpillion.save.1')") == saved
    expect(guest.locator('#again')).to_be_disabled()
    host.locator('#again').click()
    for peer in peers:
        peer.wait_for_function("view==='play' && total()===0 && !run.daily && depth===0")
        assert peer.evaluate('run.deck') == host.evaluate('run.deck')
    assert page.evaluate("localStorage.getItem('chimpillion.save.1')") == saved
    assert not errors, errors
    print(size, 'peers passed pause, answer race, skip, timeout, result and save isolation checks')
    browser.close()
