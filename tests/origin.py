"""Transition at the last purchase, register to pickup, and saved shop upgrades."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    tab = browser.new_page(viewport={"width":390,"height":844}, has_touch=True)
    tab.set_default_timeout(8000)
    errors = []
    tab.on("pageerror", lambda error: errors.append(str(error)))
    tab.goto(os.getenv("GAME_URL","http://localhost:4218"))
    js = tab.evaluate
    def tap(name):
        tab.get_by_role("button",name=name,exact=True).tap()
    tap("Play")
    js("""Object.assign(save,{cash:600000,main:6,side:[2,4,7],mods:['Milk','Ice'],
         staff:4,rank:5,shop:11,items:[0],dp:3});persist()""")
    assert js("!inside()")
    tap("Upgrade")
    tap("$5200")
    assert js("inside() && !panel && save.dp===3 && save.items[0]===0")
    tab.wait_for_function("waiting[0]?.x===register && !!waiting[0].orderUntil")
    tab.wait_for_function("waiting[0]?.ordered && waiting[0].x<0 && waiting[0].x>pickup")
    tab.wait_for_function("leaving[0]?.x===pickup && pendingCents()>0")
    tab.screenshot(path="/tmp/origin-opening.png")
    base = js("perMinute()")
    tap("Upgrade")
    previous = js("bg.toDataURL()")
    for cost in js("fittings.map(row=>row[1])"):
        tap("$"+str(cost))
        current = js("bg.toDataURL()")
        assert current != previous, cost
        previous = current
    tap("Close")
    assert abs(js("perMinute()")-base*2.5)<0.01
    tab.reload()
    tap("Play")
    assert js("inside() && save.cafe===6 && save.dp>=9 && pendingCents()>0")
    tap("Menu")
    tap("Home")
    tap("Back to Origin")
    tab.set_viewport_size({"width":360,"height":800})
    tab.wait_for_timeout(1200)
    tab.screenshot(path="/tmp/origin-max.png")
    tap("Menu")
    tap("Settings")
    tap("Reset progress")
    tap("Erase all progress")
    assert js("!inside() && save.cafe===0")
    assert not errors,errors
    print("Origin unlock, ordering, pickup, renovations, saves and reset passed")
