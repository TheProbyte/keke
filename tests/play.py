"""A new player's first minutes: guests, taps, buying, pouring, rushes and surprises."""
from game import game

with game() as g:
    js, tap, tab = g.js, g.tap, g.tab
    js("save.sky='day'")
    g.play()
    g.until("waiting.length>0 && waiting[0].walking")
    assert tab.inner_text("#coach") == "Tap your cart to brew!"
    # Guests take what's brewed and pay without help.
    g.until("stat('cups')>0 && save.jar>0", 12000)
    assert js("save.cash===0 && met()>=1")
    g.until("!!localStorage.getItem(key)")
    # Real taps on the cart earn, build a combo and feed the rush meter.
    before = js("[save.jar, save.meter]")
    for _ in range(8):
        g.scene(0, 150)
        tab.wait_for_timeout(60)
    assert js("stat('taps')===8 && combo===8")
    assert js("([jar,meter])=>save.jar>jar && save.meter>meter", before)
    tap("Collect all")
    assert js("save.jar===0 && save.cash>0 && save.life===save.cash")
    # Buying: price, level and rate all move together.
    js("save.cash=1000;save.stock={}")
    tap("Upgrade")
    price, rate = js("[costOf(0), perSecond()]")
    tap("Buy Drip Machine")
    assert abs(js("save.cash") - (1000 - price)) < 0.01 and js("save.lv[0]===2") and js("perSecond()") > rate
    tap("Buy amount Next")
    tap("Buy Drip Machine")
    assert js("save.lv[0]===10 && milestoneCount(save.lv[0])===1")
    tap("Buy amount Max")
    tap("Buy French Press")
    assert js("save.lv[1]>=1 && save.cash<costOf(1) && save.dp===1")
    # Holding a button repeats the purchase.
    tap("Buy amount 1")
    js("save.cash=1e5;updatePanel()")
    tab.wait_for_timeout(400)  # let the sheet finish sliding up
    level = js("save.lv[0]")
    spot = g.button("Buy Drip Machine").bounding_box()
    tab.mouse.move(spot["x"] + 20, spot["y"] + 20)
    tab.mouse.down()
    tab.wait_for_timeout(1000)
    tab.mouse.up()
    held = js("save.lv[0]")
    assert held > level + 3, (level, held)
    tab.wait_for_timeout(250)
    assert js("save.lv[0]") == held
    # Can't buy what you can't afford.
    js("save.cash=0;updatePanel()")
    assert g.button("Buy Drip Machine").is_disabled()
    js("buyStation(0, document.querySelector('.buy'))")
    assert js("save.lv[0]") == held and js("save.cash===0")
    tap("Close")

    # Pouring with real pointer events and a controlled clock.
    box = tab.locator("#pour").bounding_box()
    def pour(progress):
        tab.mouse.move(box["x"] + 40, box["y"] + 20)
        tab.mouse.down()
        g.until("!!pouring")
        js("k=>pouring.start=performance.now()-k*pourSpeed", progress)
        tab.mouse.up()
        g.until("!pouring")
    pour(0.05)
    assert js("!save.boosts.pour && !stat('perfect')")
    pour(0.7)
    assert js("save.streak===1 && save.boosts.pour.mult===2 && Math.abs(save.boosts.pour.until-Date.now()-25000)<900")
    pour(0.7)
    assert js("save.streak===2 && save.boosts.pour.mult===2.25 && save.boosts.pour.span>45")
    pour(0.3)
    assert js("save.streak===0 && save.boosts.pour.mult===2.25 && stat('bestStreak')===2")
    tab.mouse.down()
    g.until("!!pouring")
    js("pouring.start-=pourSpeed*2")
    g.until("!pouring")
    tab.mouse.up()
    assert js("latte.spilt===true")

    # Rush only starts when full, then triples everything.
    js("save.meter=.5;save.boosts={};startRush()")
    assert js("boostNow()===1")
    js("save.meter=1;hudNow()")
    tap("Coffee Rush")
    assert js("boostNow()===3 && save.meter<.1 && inRush()")

    # Golden bean, Mochi and his gift are all tappable in the scene.
    js("golden={born:performance.now()-6500,way:1}")
    g.scene(*js("goldenAt(performance.now()).slice(0,2)"))
    assert js("golden===null && stat('goldens')===1")
    js("save.nextGift=1e12;Object.assign(mochi,{mood:'sit',until:1e9,x:-22})")
    g.scene(-22, 211)
    assert js("stat('pets')===1")
    js("save.nextGift=1")
    cash = js("save.cash")
    g.scene(-22, 196)
    assert js("stat('gifts')===1") and js("save.cash") > cash

    # An order pays when claimed, never twice.
    js("save.order.got=save.order.goal;hudNow()")
    n, cash = js("[save.order.n, save.cash]")
    tap("Order")
    assert js("save.order.n") == n + 1 and js("save.cash") > cash
    tap("Order")
    assert js("save.order.n") == n + 1

    # Goals pay once.
    dp = js("save.dp")
    tap("Goals")
    tap("Claim Nice wrist")
    assert js("save.dp") == dp + 1 and js("save.claimed.includes(2)")
    js("claimGoal(2, document.body)")
    assert js("save.dp") == dp + 1
    print("Guests, taps, buying, pouring, rush, golden bean, gift, orders and goals passed")
