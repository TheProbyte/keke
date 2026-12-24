"""The second counter: getting there by swipe, baking by hand and by the clock, and what it adds."""
from game import game


def swipe(g, dx, y=560):
    # A real finger, through the browser's own touch input
    cdp = g.tab.context.new_cdp_session(g.tab)
    x = 195 - dx / 2
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
    for i in range(1, 11):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + dx * i / 10, "y": y}]})
        g.tab.wait_for_timeout(16)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    g.until("!slide")


with game() as g:
    js, tab = g.js, g.tab
    g.play()
    # ---- Not there at first, and until it is, home lies on both sides.
    js("""save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();townMoment.next=1e12;save.stats.opened=1;save.today={day:dayKey(),done:1};nextArrival=1e12;
        features.forEach(([id])=>id!=='bakery'&&unlockFeature(id));save.lv=save.lv.map(()=>30);save.staff=5;save.open=1;save.shop=12;save.cash=1e9;[0,2,5,8].forEach(i=>save.visits[i]=20);openShop();page()""")
    assert js("!bakeryOpen() && bakeryTab.hidden && crew.length===5")
    tab.wait_for_timeout(1000)
    swipe(g, -220)
    assert js("home") is True
    swipe(g, -220)
    assert js("home") is False
    assert js("!features.find(f=>f[0]==='bakery')[1]()")
    js("save.cafe=1")
    assert js("features.find(f=>f[0]==='bakery')[1]()")
    js("unlockFeature('bakery');hudNow()")
    assert g.button("The bakery").is_visible()

    # ---- Left is the bakery now, right is home, and each leads back.
    for dx, there in ((-220, "bakery"), (220, False), (220, True), (-220, False), (-220, "bakery"), (-220, False), (220, True), (220, False)):
        swipe(g, dx)
        assert js("home") == there, (dx, there, js("home"))
    # A pull that is let go springs back, whichever way.
    for dx in (-60, 60):
        cdp = tab.context.new_cdp_session(tab)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 560}]})
        for i in range(1, 7):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 200 + dx * i / 6, "y": 560}]})
            tab.wait_for_timeout(30)
        tab.wait_for_timeout(150)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        g.until("!slide")
        assert js("home") is False
    g.tap("The bakery")
    g.until("home==='bakery' && !slide")
    assert tab.locator("#treats").is_visible() and not tab.locator("#cash").is_visible()

    # ---- The same three people never stand in both rooms.
    assert js("(()=>{for(let i=0;i<400;i++){rota.from=i*37;for(const s of ['bar','floor'])if(bakers.includes(onDuty(s).now?.id))return false}rota.from=0;return true})()")
    js("browsing.id=-1;browsing.wait=0")
    g.until("browsing.id>=0")
    assert js("(()=>{for(let i=0;i<300;i++)if(nextGuest()===browsing.id)return false;return !vanFolk().includes(browsing.id)})()")

    # ---- Tapping and holding bake; the money next door is left alone.
    js("window.k0=[save.bakery.n,save.cash,stat('taps')]")
    for _ in range(12):
        tab.touchscreen.tap(250, 600)
    assert js("save.bakery.n-k0[0]") == 12 == js("stat('taps')-k0[2]")
    js("save.bakery.n=0")
    cdp = tab.context.new_cdp_session(tab)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 600}]})
    tab.wait_for_timeout(1900)
    assert js("!!steady && save.bakery.n>=1")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    assert js("!steady")

    # ---- Buying: the first bake, a Dream Point bonus, sales in the shop, tools.
    was = js("[perSecond(),save.dp]")
    js("save.bakery.n=11;bakeNext=null;hudNow()")
    g.tap("Next up: Cookies")
    assert js("save.bakery.lv[0]===1 && save.bakery.n<2.5 && save.dp") == was[1] + 2
    assert abs(js("perSecond()") / was[0] - 1.05) < 1e-9
    js("save.bakery.n=1e5;openPanel('Bakery')")
    assert js("document.querySelectorAll('article .row').length") == 4  # a tool, two bakes and ???
    tab.wait_for_timeout(450)
    box = g.button("Bake Cookies").bounding_box()
    tab.mouse.move(box["x"] + 20, box["y"] + 20)
    tab.mouse.down()
    g.until("save.bakery.lv[0]>=10")
    tab.mouse.up()
    assert js("bakeBonus(0)") == 0.1
    g.tap("Bake Marble counter")
    assert js("save.bakery.tools===1 && toolMult('tap')===3 && toolMult('all')===1")
    g.tap("Bake Muffins")
    assert js("document.querySelectorAll('article .row').length") == 5
    js("closePanel()")

    # ---- It goes by the clock, also while the game is closed, and lives through a move.
    made = js("(()=>{const n=save.bakery.n,r=bakeRate();save.bakery.at=Date.now()-3600e3;bakeAlong();return (save.bakery.n-n)/(r*3600)})()")
    assert abs(made - 1) < 0.01
    js("window.kept=JSON.stringify(save.bakery.lv);save.climb=0;save.trips=1;save.run=1e19;travel(1)")
    assert js("JSON.stringify(save.bakery.lv)===kept && save.bakery.tools===1")
    # Broken numbers don't break it.
    js("window.odd=JSON.parse(JSON.stringify(save));odd.bakery={n:'x',lv:[1e9,-4,'a'],tools:99};odd=revive(JSON.stringify(odd))")
    assert js("odd.bakery.n===0 && odd.bakery.lv.join()==='100,0,0,0,0,0,0,0' && odd.bakery.tools===bakeTools.length")
    js("delete odd.bakery;odd=revive(JSON.stringify(odd))")
    assert js("odd.bakery.lv.length===8 && odd.bakery.n===0")

    # ---- Every stage of the room paints, by day and night, and Back leads to the stand.
    js("for(const sky of ['day','dusk','night'])for(const lv of [0,1,10,100])for(const tools of [0,5,10]){Object.assign(save,{sky});save.bakery.lv.fill(lv);save.bakery.tools=tools;paintLayers(false);paint(performance.now(),.016);hudNow()}")
    assert js("nextBake()") is None and not js("document.querySelector('#bake-next').offsetParent")
    js("openPanel('Bakery')")
    assert g.button("Bake Pies").is_disabled()
    js("closePanel()")
    g.tap("Back to work")
    g.until("home===false && !slide")
    print("The bakery passed")
