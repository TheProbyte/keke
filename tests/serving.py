"""An active sale is independent of every automatic timer."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    tab = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=3)
    tab.goto(os.getenv("GAME_URL", "http://localhost:4173"))
    tab.get_by_role("button", name="Play").click()
    assert "every 3 seconds" in tab.inner_text("footer")
    tab.evaluate("""() => {
      const now=Date.now()
      Date.now=()=>now
      save.time=now
      save.side=[2,4]
      save.timers.fill(2.5)
      save.cash=0
      save.count=0
      persist()
    }""")
    sell = tab.get_by_role("button", name="Sell 1 cup")
    assert "+$1" in sell.inner_text()
    sell.click()
    assert tab.evaluate("save.count===1 && save.cash===1 && save.timers.every(n=>n===2.5)")
    assert "3 machines sell automatically" in tab.inner_text("footer")
    assert tab.get_by_role("button").count()==3
    tab.get_by_role("button",name="Menu",exact=True).click()
    tab.get_by_role("button",name="How to play").click()
    assert "instant sale" in tab.inner_text("article")
    tab.get_by_role("button",name="Back to cart").click()
    tab.mouse.click(285,555)
    assert tab.evaluate("targetX===0 && kx===0 && save.count===1")
    tab.evaluate("save.rush=Date.now()+10000;rushDisplay()")
    assert "+$2" in sell.inner_text()
    sell.click()
    assert tab.evaluate("save.count===2 && save.cash===7 && save.orders===1")
    assert tab.evaluate("scene.width===1170 && !scene.getContext('2d').imageSmoothingEnabled")
    print("Sale, rush, timers, movement and high-density rendering passed")
