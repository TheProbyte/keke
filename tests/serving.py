"""Touch timing, passive sales, barista training and offline bonus boundaries."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    tab = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=3, has_touch=True)
    tab.set_default_timeout(3500)
    tab.goto(os.getenv("GAME_URL", "http://localhost:4173"))
    js = tab.evaluate
    def tap(name):
        tab.get_by_role("button", name=name, exact=True).tap()
    tap("Play")
    assert "$20/min" in tab.inner_text("footer")
    assert tab.get_by_role("button").count()==4
    js("""() => {
      const now=Date.now()
      Date.now=()=>now
      save.time=now
      save.cash=save.count=0
      save.timers.fill(0)
      persist()
    }""")
    for i in range(4):
        tap("Hold to pour")
    assert js("save.count===0 && save.cash===0 && !save.rush")
    # Real touch events, with the hold duration controlled for deterministic timing.
    rect=tab.locator(".boost").bounding_box()
    touch=tab.context.new_cdp_session(tab)
    def pour(ms):
        touch.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[{"x":rect["x"]+20,"y":rect["y"]+20}]})
        tab.wait_for_function("!!pouring")
        js("ms=>pouring.start=performance.now()-ms",ms)
        touch.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
        tab.wait_for_function("!pouring")
    pour(2300)
    assert js("!save.rush")
    pour(500)
    assert js("save.rush-Date.now()===8000")
    js("save.rush=0;pourDisplay()")
    pour(1250)
    assert js("save.rush-Date.now()===25000 && save.cash===0")
    # 30 seconds elapsed, 8 doubled coffees, 2 regular, one $4 order.
    js("save.rush-=30000;save.time-=30000;earn(true)")
    assert js("save.count===10 && save.cash===0 && pendingCents()===2200")
    tap("Collect all")
    assert js("save.cash===22")
    js("save.cash=1500;persist()")
    tap("Upgrade")
    tap("$120")
    tap("$600")
    tap("Close")
    assert js("save.staff===2 && save.cash===780")
    js("save.time-=3000;earn(true)")
    tap("Collect all")
    assert js("save.cash===783 && save.count===11 && perMinute()===60")
    tab.reload()
    tap("Play")
    assert js("save.staff===2 && scene.width===1170 && !scene.getContext('2d').imageSmoothingEnabled")
    tap("Menu")
    assert tab.get_by_role("button",name="Recipes").count()==0
    tap("How to play")
    assert "Hold to pour" in tab.inner_text("article")
    print("Pour timing, automation, offline income and persistence passed")
