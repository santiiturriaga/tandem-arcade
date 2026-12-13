"""Two-player direct play, then both three-player team modes via real invitations."""
from pathlib import Path
import secrets,sys
from playwright.sync_api import expect, sync_playwright
from ports_online import chimpillion

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/'
url=base+'#party='+secrets.token_urlsafe(18)+'&seats=8&game=chimpillion'
out=Path('.tmp/party-modes')
out.mkdir(exist_ok=True,parents=True)
errors=[]
pages=[]

def add_player(browser):
    p=browser.new_page(viewport={'width':1024,'height':680},reduced_motion='reduce')
    p.set_default_timeout(24000)
    if '127.0.0.1' in base:
        p.route_web_socket('ws://127.0.0.1:4397/**',lambda ws:None)
    p.on('pageerror',lambda e:errors.append(str(e)))
    pages.append(p)
    p.goto(url,wait_until='domcontentloaded')
    for player in pages:
        player.locator('#members',has_text=f'Party {len(pages)}/8').wait_for()
    return p

def click(p,cmd):
    p.locator(f'[data-action="{cmd}"]:visible').first.click()

def exit_round():
    pages[-1].locator('#pause').click()
    pages[0].locator('[data-action=resume]').wait_for()
    click(pages[0],'exit')
    for p in pages:p.locator('#stage').wait_for(state='hidden')
    assert not errors,errors

with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    try:
        host,guest=add_player(browser),add_player(browser)
        click(host,'room')
        click(host,'pair')
        click(guest,'room')
        guest.locator('[data-action=pair]',has_text='Accept direct play').wait_for()
        click(guest,'pair')
        for p in pages:
            p.locator('[data-action=pair]',has_text='Direct play on').wait_for()
            p.screenshot(path=out/f'pair-{pages.index(p)}.jpg')
            click(p,'close')
        host.locator('.play').click()
        click(guest,'accept')
        chimpillion(host,guest)
        exit_round()
        print('PASS Chimpillion guest answer over direct play',flush=True)
        third=add_player(browser)
        for crew,picker in [(True,host),(False,third)]:
            click(host,'room')
            expect(host.locator('[data-action=pair]')).to_have_count(0)
            if not crew:click(host,'cup')
            expect(host.locator('[data-action=crew]')).to_have_attribute('aria-pressed',str(crew).lower())
            host.screenshot(path=out/('crew.jpg' if crew else 'cup.jpg'))
            click(host,'close')
            picker.locator('nav [data-tab=all]').click()
            picker.locator('.name[data-game=bounce]').click()
            for p in pages:
                if p is picker:continue
                p.locator('.group-goal',has_text='One goal' if crew else 'Team cup').wait_for()
                click(p,'accept')
            for p in pages:
                p.locator('#stage').wait_for()
                expect(p.locator('#points')).to_contain_text('P3 + AI')
                assert ('Crew' in p.locator('#points').inner_text())==crew
                if '127.0.0.1' in base:
                    p.wait_for_function('window.tandem().state?.t>.3')
                    assert p.evaluate('window.tandem().active.crew')==crew
            guest.keyboard.press('Space')
            guest.wait_for_timeout(630)
            guest.screenshot(path=out/('pooled.jpg' if crew else 'race.jpg'))
            exit_round()
            print('PASS 3-player '+('shared goal' if crew else 'competitive cup')+' and synchronized exit',flush=True)
    except Exception:
        print(errors)
        for p in pages:
            print(p.locator('#members').inner_text(),p.locator('#sheet').inner_text()[:360])
        raise
    finally:
        browser.close()
