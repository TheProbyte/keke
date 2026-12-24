"""A new player's first minutes: calm start, taps, buying, pouring, orders and rushes."""
from game import game

with game() as g:
    js, tap, tab = g.js, g.tap, g.tab
    # The first morning is sunny and quiet, whatever the clock says.
    assert js("""(()=>{const real=Date.now;let calm=true;
        for(let s=0;s<2000;s+=10){Date.now=()=>s*1000;calm=calm&&phase()==='day'&&!raining()}
        Date.now=real;return calm})()""")
    g.play()
    assert js("save.cash===0 && perSecond()===0 && lineSize()===1")
    assert tab.locator("nav, #pour, #rush").count() == 0
    assert not tab.locator("#order, #dream, #boost").filter(visible=True).count()
    g.until("!document.querySelector('#coach').hidden")
    assert tab.inner_text("#coach") == "Tap to brew coffee"
    # Nothing is earned without tapping.
    tab.wait_for_timeout(1200)
    assert js("save.cash===0")
    for _ in range(10):
        g.scene(0, 150)
        tab.wait_for_timeout(60)
    # Ten taps are ten dollars and two cups; a guest pays extra for those.
    assert js("stat('taps')===10 && save.life>=10")
    g.until("stat('cups')>=2 && save.life>10", 15000)
    assert js("met()>=1 && waiting.length<=1 && save.cash===save.life")
    g.until("!!localStorage.getItem(key)")

    # The big button buys the first machine, which then earns alone.
    js("save.cash=39;hudNow()")
    assert g.button("Next up: Drip Machine").is_disabled()
    js("save.cash=41;hudNow()")
    tap("Next up: Drip Machine")
    assert js("save.lv[0]===1 && Math.abs(save.cash-1)<1 && perSecond()>0")
    # Features arrive one at a time, each with its own explanation.
    js("lastIntro=lastCheer=-1e6;hudNow()")
    assert js("panel==='New!' && save.intros.join()==='upgrade'")
    tap("Got it")
    js("save.stats.best=10;save.stats.kinds=2;lastCheer=-1e6;hudNow()")
    assert js("panel==='' && save.intros.length===1")
    js("lastIntro=-1e6;hudNow()")
    assert js("panel==='New!' && save.intros.length===2 && unlocked('pour')")
    tap("Got it")
    g.until("!!document.querySelector('#pour')")
    assert tab.locator("nav button").count() == 1
    js("lastIntro=performance.now()+1e9")

    # A finger that stays down keeps pouring: no long press, picture drag or menu takes it.
    js("window.seen={};for(const n of ['touchstart','dragstart','contextmenu'])window.addEventListener(n,e=>seen[n]=e.defaultPrevented)")
    box = tab.locator("#pour .icon").bounding_box()
    finger = {"x": box["x"] + box["width"] / 2, "y": box["y"] + box["height"] / 2}
    cdp = tab.context.new_cdp_session(tab)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [finger]})
    tab.wait_for_timeout(700)
    js("for(const n of ['dragstart','contextmenu'])document.querySelector('#pour .icon').dispatchEvent(new Event(n,{bubbles:true,cancelable:true}))")
    tab.wait_for_timeout(400)
    assert js("!!pouring && seen.touchstart && seen.dragstart && seen.contextmenu")
    g.until("pourProgress()>=.68")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    g.until("!pouring")
    assert js("stat('perfect')===1")
    js("save.boosts={};save.streak=save.stats.perfect=0;latte=null")

    # Levels, bulk buying, and holding the button.
    js("save.cash=1e4;save.stats.best=0")
    tap("Upgrade")
    price, rate = js("[costOf(0), perSecond()]")
    cash = js("save.cash")
    tap("Buy Drip Machine")
    assert abs(js("save.cash") - (cash - price)) < 5 and js("save.lv[0]===2") and js("perSecond()") > rate
    js("save.stats.best=10;reopen()")
    tap("Buy amount Next")
    tap("Buy Drip Machine")
    assert js("save.lv[0]===10 && milestoneCount(save.lv[0])===1")
    js("save.cash=5000")
    tap("Buy amount Max")
    dp = js("save.dp")
    tap("Buy French Press")
    assert js("save.lv[1]>=1 && save.cash<costOf(1)") and js("save.dp") == dp + 1
    tap("Buy amount 1")
    js("save.cash=1e6;updatePanel()")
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
    js("save.cash=0;save.stock={};updatePanel()")
    assert g.button("Buy Drip Machine").is_disabled()
    js("buyStation(0, document.querySelector('.buy'))")
    assert js("save.lv[0]") == held
    tap("Close")

    # Pouring with real pointer events and a controlled clock.
    box = tab.locator("#pour").bounding_box()

    def pour(aim, ok=True):
        """aim: how full to let go, or "green" for the middle of the green."""
        tab.mouse.move(box["x"] + 40, box["y"] + 20)
        tab.mouse.down()
        g.until("!!pouring")
        # Hold the cup still at the wanted level so timing can't decide the test.
        js("""aim=>{pouring.phase=0;pouring.round=[...pouring.round];pouring.round[3]=pouring.round[4]=0;pouring.round[2]=1e6;
            const [a,b]=greenZone();pouring.start=performance.now()-(aim==='green'?(a+b)/2:aim)*1e9}""", aim)
        tab.mouse.up()
        g.until("!pouring")

    # Letting go right away costs nothing.
    pour(0.05)
    assert js("!save.boosts.pour && !stat('perfect') && !spillLeft()")
    pour("green")
    assert js("save.streak===1 && save.boosts.pour.mult===1.5 && Math.abs(save.boosts.pour.until-Date.now()-25000)<900")
    js("hudNow()")
    assert "Risk it: ×2" in tab.inner_text("#pour") and "lose ×1.5" in tab.inner_text("#pour")
    # Each cup in a row pays more, and never stacks up more time.
    for mult in (2, 2.5, 3, 3.5, 4, 4):
        pour("green")
        assert js("save.boosts.pour.mult") == mult and js("save.boosts.pour.span") == 25
    assert js("rounds.every((r,i)=>!i||(r[0]>rounds[i-1][0]&&r[1]<rounds[i-1][1]&&r[2]<rounds[i-1][2]))")
    # A miss takes the boost away and the cup has to be washed.
    pour(0.2)
    assert js("save.streak===0 && !save.boosts.pour && boostNow()===1 && stat('bestStreak')===7 && spillLeft()>=44")
    js("hudNow()")
    assert tab.locator("#pour").is_disabled() and "Ready in" in tab.inner_text("#pour")
    js("startPour(1)")
    assert js("!pouring")
    # A clock set back can't lock the button for longer than one wash.
    js("save.spilt=Date.now()+1e9")
    assert js("spillLeft()===spillTime")
    js("save.spilt=0;hudNow()")
    # Once the boost has run out, the next cup starts from the bottom again.
    pour("green")
    js("save.boosts.pour.until=Date.now()-1")
    pour("green")
    assert js("save.streak===1 && save.boosts.pour.mult===1.5")
    # Holding for too long spills.
    tab.mouse.down()
    g.until("!!pouring")
    js("pouring.start-=1e5")
    g.until("!pouring")
    tab.mouse.up()
    assert js("latte.spilt===true && !save.boosts.pour && spillLeft()>0")
    js("save.spilt=0;hudNow()")

    # A hello is worth one visit, once per guest in line.
    js("waiting.length=0;waiting.push({id:0,x:16,stride:0,readyAt:1e12,walking:false});nextArrival=1e12")
    was = js("save.visits[0]||0")
    js("greet(16,guestY()-20);greet(16,guestY()-20)")
    assert js("save.visits[0]") == was + 1 and js("stat('hellos')===1")
    js("waiting.length=0;nextArrival=0")

    # The order card says who wants what, and pays once, when it's full.
    js("['guests','goals','order'].forEach(unlockFeature);hudNow()")
    # Small until it is full; a tap opens it for a moment.
    assert tab.locator("#order").is_visible() and tab.inner_text("#order").strip() == ""
    assert tab.locator("#order").bounding_box()["width"] < 64
    tap("Big order")
    assert "’s order" in tab.inner_text("#order")
    n = js("save.order.n")
    tap("Big order")
    assert js("save.order.n") == n
    js("save.order.got=save.order.goal;hudNow()")
    assert "Order ready!" in tab.inner_text("#order") and "Tap to get" in tab.inner_text("#order")
    cash = js("save.cash")
    tap("Big order")
    assert js("save.order.n") == n + 1 and js("save.cash") > cash
    tap("Big order")
    assert js("save.order.n") == n + 1

    # Umbrellas open in the rain, and stay up once the coffee is in hand.
    assert js("""(()=>{const real=Date.now,base=Math.floor(real()/430000)*430000;let ok;
        Date.now=()=>base+400000;save.stock={'Black Coffee':{n:1,v:1}};
        waiting.length=leaving.length=0;waiting.push({id:0,x:16,stride:0,readyAt:0,brolly:0});nextArrival=1e12;
        const t=performance.now();for(let i=1;i<40;i++)updateGuests(t+i*50,.05);
        ok=raining()&&leaving.length===1&&brollyStage(leaving[0])===3;window.why=[raining(),waiting.length,leaving.length,leaving[0]?.brolly];
        Date.now=()=>base;for(let i=1;i<10;i++)updateGuests(t+2000,.05);
        ok=ok&&leaving.every(p=>brollyStage(p)===0);
        Date.now=real;waiting.length=leaving.length=0;nextArrival=0;return ok})()""")

    # Rush only starts when full, then triples everything.
    js("['rush','golden'].forEach(unlockFeature);save.meter=.5;save.boosts={};startRush()")
    assert js("boostNow()===1")
    js("save.meter=1;hudNow()")
    tap("Coffee Rush")
    js("hudNow()")
    assert js("boostNow()===3 && save.meter<.1 && inRush()") and "Sales ×3" in tab.inner_text("#rush") and not tab.locator("#boost").is_visible()

    # Tapping fast in one place is only coffee, even over people. Somewhere else it's a hello,
    # also for someone walking up; and after a breath it is one anywhere.
    js("""openShop();nextArrival=1e12;save.stats.hellos=0;lulu.x=-34;lulu.until=1e9;lulu.mood='sit';
        waiting.push({id:7,x:16,readyAt:1e12},{id:8,x:75,readyAt:1e12});
        window.at=(x,y)=>{const[a,b]=toClient(x,y);scene.onpointerdown({clientX:a,clientY:b})};const now=performance.now();combo=5;comboAt=now;lastTaps=[[18,228,now]]""")
    taps = js("stat('taps')")
    js("at(16,230)")
    assert js("!waiting[0].greeted && !waiting[0].saying && stat('hellos')===0") and js("tappingFast()")
    js("at(75,230)")
    assert js("waiting[1].greeted && waiting[1].walking!==false && !waiting[0].greeted && stat('hellos')===1")
    js("waiting[1].saying=null;0")
    js("comboAt=-1e4;at(16,230)")
    assert js("waiting[0].greeted && !!waiting[0].saying && stat('hellos')===2") and js("stat('taps')") >= taps + 2
    # The golden bean always pays its stated prize, and Lulu likes being petted.
    js("save.stock={};save.timers.fill(0);golden={born:performance.now()-6500,way:1}")
    prize, cash = js("[goldenPrize(), save.cash]")
    g.scene(*js("goldenAt(performance.now()).slice(0,2)"))
    assert js("golden===null && stat('goldens')===1") and js("save.cash") >= cash + prize
    js("Object.assign(lulu,{mood:'sit',until:1e9,x:-22})")
    g.scene(-22, 211)
    assert js("stat('pets')===1")

    # Goals pay once.
    js("save.stats.perfect=1")
    dp = js("save.dp")
    tap("Goals")
    name, i = js("(()=>{const i=goals.findIndex((g,i)=>goalDone(i)&&!save.claimed.includes(i));return [goals[i][0],i]})()")
    tap("Claim " + name)
    gain = js("i=>goals[i][4]", i)
    assert js("save.dp") == dp + gain and js("i=>save.claimed.includes(i)", i)
    js("i=>claimGoal(i, document.body)", i)
    assert js("save.dp") == dp + gain
    print("Calm start, taps, buying, intros, pouring, orders, rush, golden bean and goals passed")
