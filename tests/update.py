"""Check the bridge handoff without invoking a device installer."""
from game import game

with game(360, 740, init="window.checks=0;window.KekeUpdates={check(){window.checks++}}") as g:
    g.play()
    g.tap("Settings")
    assert g.js("window.checks") == 0
    g.tap("Check for updates")
    assert g.js("window.checks===1 && JSON.parse(localStorage.getItem(key)).time>0")
    # The shell reports the camera cutout in CSS pixels.
    g.js("setInsets(40,10)")
    assert g.js("document.querySelector('header').getBoundingClientRect().top>=50")
    print("Update bridge and insets passed")
