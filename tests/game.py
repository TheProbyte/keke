"""Shared browser setup. Every suite starts from a clean profile."""
import os
import shutil
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

URL = os.getenv("GAME_URL", "http://localhost:4173")


class Game:
    def __init__(self, tab):
        self.tab, self.js, self.errors = tab, tab.evaluate, []
        tab.on("pageerror", lambda error: self.errors.append(str(error)))

    def button(self, name):
        return self.tab.get_by_role("button", name=name, exact=True).first

    def tap(self, name):
        # Several buttons pulse forever, so don't wait for them to hold still.
        self.button(name).dispatch_event("click")

    def play(self):
        self.tap("Play")

    def until(self, expression, timeout=8000):
        self.tab.wait_for_function(expression, timeout=timeout)

    def scene(self, x, y):
        px, py = self.js("([x,y])=>toClient(x,y)", [x, y])
        self.tab.touchscreen.tap(px, py)


@contextmanager
def game(width=390, height=844, init=None, plain_day=True, dry=False):
    # Days and seasons follow the real calendar, and secrets turn up whenever they like
    # and pay a point, so most suites switch them off.
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"), args=["--no-sandbox"])
        tab = browser.new_page(viewport={"width": width, "height": height}, has_touch=True)
        tab.set_default_timeout(6000)
        g = Game(tab)
        if init:
            tab.add_init_script(init)
        tab.goto(URL)
        if plain_day:
            tab.evaluate("()=>{today=()=>'';season=()=>'summer';secretStart.next=1e15}")
        if dry:
            # Showers follow the clock too. Start just after one has dried up.
            tab.evaluate("()=>{const n=Date.now.bind(Date),k=((560-n()/1000%430)%430)*1000;Date.now=()=>n()+k;save.time=Date.now()}")
        yield g
        assert not g.errors, g.errors
        browser.close()
