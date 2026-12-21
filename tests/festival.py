"""Exercise the v1 save upgrade, reward loop and final cart rank."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    t = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.set_default_timeout(3000)
    t.goto(os.getenv('GAME_URL','http://localhost:4173'))
    js=t.evaluate
    def tap(name):
        t.get_by_role('button',name=name,exact=True).tap()
    tap('Play')
    for i in range(12):
        tap('Sell 1 cup')
    assert js('save.rush>Date.now() && save.count>=4')
    tap('Claim $4')
    js('for(let i=0;i<6;i++)earn(false,true)')
    tap('Claim $8')
    assert js('save.orders===2 && save.night')
    t.touchscreen.tap(315,437)
    assert js('save.nextGift>save.count')
    js('''() => {
        window.onpagehide=document.onvisibilitychange=null;
        localStorage.setItem(key, JSON.stringify({cash:50000,dp:3,main:6,side:[2,4,7],
        mods:['Milk','Ice'],items:[0,2],timers:Array(8).fill(0),time:Date.now(),
        count:203,sound:false}))
    }''')
    t.reload()
    tap('Play')
    assert js('save.count>=203 && save.dp===3 && save.main===6 && save.items.length===2 && !save.sound && save.rank===0')
    tap('Upgrade')
    for i in range(5):
        tap('$'+str(1000*2**i))
    tap('Close')
    assert js('rankBonus()===3.5 && save.dp===8')
    t.reload()
    tap('Play')
    assert js('save.rank===5')
    assert not errors,errors
    print('Festival tests passed')
