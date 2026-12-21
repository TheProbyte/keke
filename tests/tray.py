"""Validate saved stacks, price locking, mixed drinks, sale and cart art."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    tab=browser.new_page(viewport={'width':390,'height':844})
    tab.set_default_timeout(4000)
    errors=[]
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.add_init_script("Date.now=()=>1800000000000; window.stockCents=()=>Object.values(save.tray).reduce((a,b)=>a+b.cents,0)")
    tab.goto(os.getenv("GAME_URL","http://localhost:4173"))
    js=tab.evaluate
    def tap(name):
        tab.get_by_role('button',name=name,exact=True).first.click()
    def play():
        tap('Play')
        # Control handoffs explicitly for price and stock accounting.
        js('nextArrival=Infinity;waiting.length=0')
    play()
    assert tab.locator('.sell').is_disabled()
    js('save.time-=6000;earn()')
    assert js('save.count===0 && save.cash===0 && save.tray["Black Coffee"].count===2 && stockCents()===200')
    tap("Menu")
    tap("Home")
    js('save.time-=3000;earn()')
    tap("Back to cart")
    tab.reload()
    play()
    assert js('stockCents()===300')
    js('save.time-=3000;earn(true)')
    assert js('save.cash===0 && pendingCents()===100 && stockCents()===300')
    js("()=>{while(serveOne()){} }")
    tap("Collect all")
    assert js('save.cash===8 && save.count===4 && stockCents()===0')
    js('collectAll()')
    assert js('save.cash===8 && stockCents()===0')
    js('save.time-=3000;earn()')
    tap("Upgrade")
    tap("$4")
    tap("Close")
    js('save.time-=3000;earn()')
    assert js('save.shop===1 && stockCents()===215')
    js('save.side=[2,4,7];save.time-=15000;earn()')
    assert js('Object.keys(save.tray).length===4')
    # Two cups carried forward plus eleven in this sale fill the 5- and 8-cup orders.
    assert js('save.served===2')
    expected=js('save.cash+stockCents()/100+8+15')
    js("()=>{while(serveOne()){} }")
    tap("Collect all")
    assert abs(js('save.cash')-expected)<.001
    js("save.cash=100000;persist()")
    previous=js('bg.toDataURL()')
    for cost in js('improvements.slice(1).map(x=>x[1])'):
        tap("Upgrade")
        tap("$"+str(cost))
        tap("Close")
        current=js('bg.toDataURL()')
        assert current!=previous,cost
        previous=current
    tab.reload()
    play()
    assert js('save.shop===12')
    assert not errors,errors
    print("Tray, sales, price locking, offline split and all renovations passed")
