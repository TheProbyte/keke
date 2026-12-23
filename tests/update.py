"""Check the update notice and bridge handoff without invoking a device installer."""
from game import game

SHELL = "window.checks=0;window.peeks=0;window.KekeUpdates={check(){window.checks++},peek(){window.peeks++}}"
with game(360, 740, init=SHELL) as g:
    js, tab = g.js, g.tab
    # Opening the game looks once, quietly. Nothing shows until there is news.
    assert js("window.peeks===1 && window.checks===0") and not tab.locator("#update, #gear.news").count()
    g.tap("Settings")
    g.tap("Check for updates")
    assert js("window.checks===1 && JSON.parse(localStorage.getItem(key)).time>0")
    # News arrives while Settings is open, on the title screen, and in play.
    js("updateReady('9.9.9')")
    g.tap("Update to 9.9.9")
    assert js("window.checks===2") and not g.button("Check for updates").count()
    g.tap("Close")
    assert g.button("Update ready").is_visible() and g.button("Play").is_visible()
    box, play = tab.locator("#update").bounding_box(), g.button("Play").bounding_box()
    assert box["y"] >= play["y"] + play["height"] and box["y"] + box["height"] <= 740
    g.tap("Update ready")
    assert js("window.checks===3")
    g.play()
    assert not tab.locator("#update").count() and tab.locator("#gear.news").count() == 1
    # Coming back soon doesn't ask again; much later it does.
    js("rouse()")
    assert js("window.peeks===1")
    js("lastPeek-=7*3600e3;rouse()")
    assert js("window.peeks===2")
    # The shell reports the camera cutout in CSS pixels.
    js("setInsets(40,10)")
    assert js("document.querySelector('header').getBoundingClientRect().top>=50")
    print("Update notice, bridge and insets passed")

# Without the shell (in a browser) there is nothing to offer.
with game() as g:
    g.tap("Settings")
    assert not g.button("Check for updates").count()
