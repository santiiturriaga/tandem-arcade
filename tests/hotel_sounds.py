"""Check opt-in scare auditioning, including seeking a later take first."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/').rstrip('/')+'/hotel-sounds/index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--mute-audio'])
    p=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url,wait_until='networkidle')
    btn=p.locator('button')
    expect(btn).to_have_count(8)
    expect(btn.last).to_contain_text('Corridor by flashlight')
    audio=p.locator('audio')
    assert audio.evaluate('a=>a.paused')
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    Path('.tmp').mkdir(exist_ok=True)
    p.screenshot(path='.tmp/listen-hotel.jpg',full_page=True)
    for n in [4,3,1,0,2,5,6,7]:
        btn.nth(n).click()
        p.wait_for_function("""i=>{
          const audio=document.querySelector('audio')
          return !audio.paused&&audio.currentTime>(i<5?i*2.5:0)+.06
        }""",arg=n,timeout=6000)
        assert audio.evaluate("a=>a.currentTime") < (n*2.5 if n<5 else 0)+1.55
        expect(btn.nth(n)).to_have_attribute('aria-pressed','true')
        if n in (6,7):
            name, duration = ('music.mp3',44) if n==6 else ('blackout.mp3',30)
            assert audio.evaluate('a=>new URL(a.currentSrc).pathname').endswith('/'+name)
            assert abs(audio.evaluate('a=>a.duration')-duration)<.12
            expect(btn.nth(n-1)).to_have_attribute('aria-pressed','false')
        if n==1:
            p.wait_for_function("document.querySelector('audio').paused",timeout=4300)
            expect(btn.nth(n)).to_have_attribute('aria-pressed','false')
    btn.last.click()
    assert audio.evaluate('a=>a.paused')
    assert not errors, errors
    print('PASS five timed previews, all five, crypt music, blackout corridor and stop')
    browser.close()
