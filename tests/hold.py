"""Holding the big green button, at the stand and in the bakery, and saying hello."""
from game import game

CALM = "save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();townMoment.next=1e12;save.today={day:dayKey(),done:1};today=()=>'';nextArrival=1e12;notice=()=>{}"

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js(CALM + ";0")

    def press(id, wait):
        box = tab.locator(id).bounding_box()
        tab.mouse.move(box["x"] + 60, box["y"] + 26)
        tab.mouse.down()
        tab.wait_for_timeout(wait)

    # A tap buys exactly one thing, the one on the button.
    js("save.cash=1e5;save.lv=save.lv.map((_,i)=>i<2?5:0);save.stats.bought=50;nextUp=null;hudNow();window.log=[];const a=buyStation,b=buyUpgrade;buyStation=(i,...r)=>{const was=save.lv[i];a(i,...r);if(save.lv[i]>was)log.push([performance.now(),i])};buyUpgrade=(u)=>{log.push([performance.now(),u.id]);b(u)};0")
    shown = js("nextUp.station??nextUp.id")
    press("#next", 60)
    tab.mouse.up()
    tab.wait_for_timeout(150)
    assert js("log.map(l=>l[1])") == [shown] and js("!buying")

    # Held, it moves on by itself to other machines and upgrades, and keeps getting faster.
    js("log.length=0;save.cash=1e13;0")
    press("#next", 4200)
    assert js("isBuying() && document.querySelector('#next').classList.contains('held')")
    assert js("new Set(log.map(l=>l[1])).size") > 5 and js("save.lv.filter(Boolean).length") > 2
    # The finger may wander, and the buttons may be rebuilt underneath it.
    tab.mouse.move(195, 300)
    js("dock();0")
    n = js("log.length")
    tab.wait_for_timeout(700)
    assert js("log.length") > n and js("isBuying()") and js("document.querySelector('#spree').textContent.startsWith('+')")
    tab.mouse.up()
    tab.wait_for_timeout(150)
    n = js("log.length")
    assert js("!buying && !document.querySelector('#next').matches('.held,.hot,.short')")
    tab.wait_for_timeout(900)
    assert js("log.length") == n and js("!document.querySelector('#spree')")
    assert js("[1,2,3,5].every((k,i,l)=>!i||buyPace(k)>buyPace(l[i-1]))") and js("save.cash>=0")

    # Short of money it waits, still held, and goes on once there is some. It never overspends.
    js("save.cash=0;save.lv=save.lv.map((_,i)=>i<3?40:0);nextUp=null;hudNow();save.cash=nextUp.cost;earn=()=>{};hudNow();log.length=0")
    press("#next", 1100)
    few = js("log.length")
    assert few >= 1 and js("isBuying() && save.cash>=0 && document.querySelector('#next').classList.contains('short')")
    js("save.cash=1e9;0")
    tab.wait_for_timeout(700)
    assert js("log.length") > few
    # A sheet opening on top lets go.
    js("openPanel('Goals')")
    tab.wait_for_timeout(80)
    assert js("!buying")
    tab.mouse.up()
    js("closePanel();0")
    tab.wait_for_timeout(400)

    # Opening the shop still takes a press of its own.
    js("window.best=bestBuy;bestBuy=()=>({id:'open',cost:0,gain:1});window.up=cartUpgrades;cartUpgrades=()=>[{id:'open',name:'Open',desc:'x',cost:0,gain:()=>1,buy(){log.push('opened')}}];nextUp=null;log.length=0;hudNow()")
    press("#next", 700)
    tab.mouse.up()
    assert js("log.length") == 0
    js("bestBuy=best;cartUpgrades=up;nextUp=null;0")

    # The same button in the bakery
    js("features.forEach(([id])=>unlocked(id)||unlockFeature(id));lastIntro=1e12;save.bakery.lv=save.bakery.lv.map((_,i)=>i?0:6);save.bakery.n=1e10;goHome('bakery');0")
    g.until("atBakery() && !slide")
    tab.wait_for_timeout(300)
    press("#bake-next", 2500)
    assert js("isBuying() && save.bakery.lv.filter(Boolean).length>2 && save.bakery.lv[0]>10 && save.bakery.n>=0")
    tab.mouse.up()
    assert js("!buying")
    js("goHome(false);0")
    g.until("!home && !slide")

    # ---- Hello: they hop, and a name tag says it counted. Once per visit.
    js("save.visits[45]=3;waiting.length=leaving.length=0;waiting.push({id:45,x:16,stride:0,readyAt:1e12,special:'',brolly:0,flowers:0});0")
    tab.wait_for_timeout(700)
    js("combo=0;comboAt=0;0")
    g.scene(16, js("guestY()") - 20)
    tab.wait_for_timeout(250)
    text = js("document.querySelector('#hi').textContent")
    assert "Hi, Steve!" in text and "+1 visit" in text and "next ♥ in 1" in text, text
    assert js("save.visits[45]===4 && performance.now()-waiting[0].cheer<700 && document.querySelectorAll('#hi .full').length===1")
    js("greet(16,guestY()-20);0")
    assert "Already said hi" in js("document.querySelector('#hi').textContent") and js("save.visits[45]") == 4
    for width, height in ((320, 568), (412, 915)):
        tab.set_viewport_size({"width": width, "height": height})
        tab.wait_for_timeout(250)
        js("greet(16,guestY()-20);0")
        assert js("(()=>{const a=document.querySelector('#hi'),l=parseFloat(a.style.left),t=parseFloat(a.style.top);return l-a.offsetWidth/2>=0&&l+a.offsetWidth/2<=innerWidth&&t+a.offsetHeight<=document.querySelector('#next').getBoundingClientRect().top})()"), width
    tab.wait_for_timeout(2500)
    assert js("!document.querySelector('#hi')")
    # Anyone in sight answers: someone walking up, and someone leaving with a cup.
    js("save.open=1;page();waiting.length=leaving.length=0;waiting.push({id:2,x:80,stride:0,readyAt:0,special:'',brolly:0,flowers:0});leaving.push({id:48,x:-30,from:20,time:performance.now()-3000,stride:0,drink:'Moka',treat:'',brolly:0});window.serveOne=()=>null;0")
    tab.wait_for_timeout(200)
    assert js("(()=>{const p=waiting[0],q=leaving[0];return p.x<80&&q.x<-30})()")
    js("lulu.x=80;lulu.until=1e12;0")
    for who in ("waiting[0]", "leaving[0]"):
        x, y = js(f"toClient({who}.x,guestY()-24)")
        js("combo=0;comboAt=0;0")
        tab.touchscreen.tap(x, y)
        tab.wait_for_timeout(60)
        assert js(f"{who}.greeted && cheering({who}) && !!document.querySelector('#hi')"), who
        at = js(f"{who}.x")
        tab.wait_for_timeout(250)
        assert js(f"{who}.x") == at, "stops for the hello"
        tab.wait_for_timeout(900)
        assert js(f"{who}.x") < at, "and then goes on"
        assert js("!waiting[0].readyAt")
    # The crew answers every time, and so does whoever is looking around in the bakery.
    for _ in range(2):
        js("bits=[];0")
        assert js("tapStaff(hunterX(),barTop-20) && bits.some(b=>b.kind==='ring')")
    js("goHome('bakery');0")
    g.until("atBakery() && !slide")
    js("Object.assign(browsing,{id:2,x:34,wait:9,out:false,greeted:false,cheer:-1e9});lastTaps=[];0")
    tab.wait_for_timeout(300)
    baked = js("save.bakery.n")
    g.scene(34, 235)
    tab.wait_for_timeout(200)
    assert js("browsing.greeted && document.querySelector('#hi').offsetHeight>0") and js("save.bakery.n") > baked
print("Holding to buy, the bakery's button and hellos passed")
