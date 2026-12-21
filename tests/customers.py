"""Real-time guests, payment chime, saved receipts and independent collection."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    tab = browser.new_page(viewport={"width":390,"height":844}, has_touch=True)
    tab.set_default_timeout(7000)
    tab.add_init_script("Date.now=()=>1800000000000")
    tab.goto(os.getenv("GAME_URL","http://localhost:4173"))
    js = tab.evaluate
    def tap(name):
        tab.get_by_role("button", name=name, exact=True).tap()
    tap("Play")
    tab.wait_for_function("waiting.length===1 && waiting[0].walking")
    js("""() => {
        window.bells=0
        const orig=audio.createOscillator.bind(audio)
        audio.createOscillator=()=>{bells++;return orig()}
        save.time-=6000
        earn()
    }""")
    tab.wait_for_function("save.count===1")
    assert js('leaving[0].drink==="Black Coffee" && pendingCents()===100 && bells===2')
    assert "+$1" in tab.inner_text(".pop")
    js("save.sound=false")
    tab.wait_for_function("save.count===2")
    assert js("pendingCents()===600 && save.cash===0 && bells===2")
    tab.reload()
    tap("Play")
    tab.wait_for_function("waiting.length===1")
    assert js("pendingCents()===600 && save.cash===0")
    tap("Collect all")
    assert js("guestNumber===3 && waiting.length===1 && save.count===2 && !pendingCents() && save.cash===6")
    print("Automatic service, chime, mute, tips, persistence and collection passed")
