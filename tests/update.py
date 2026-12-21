"""Check the bridge handoff without invoking a device installer."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    t = browser.new_page(viewport={"width": 360, "height": 740})
    t.set_default_timeout(3500)
    t.add_init_script("""window.checks = 0;
        window.KekeUpdates = { check() { window.checks++; } };""")
    t.goto(os.getenv("GAME_URL", "http://localhost:4173"))
    t.get_by_role("button", name="Play").click()
    t.get_by_role("button", name="Menu", exact=True).click()
    t.get_by_role("button", name="Settings", exact=True).click()
    assert t.evaluate("window.checks") == 0
    t.get_by_role("button", name="Check for updates").click()
    assert t.evaluate("window.checks === 1 && JSON.parse(localStorage.getItem(key)).time > 0")
    print("Update bridge passed")
