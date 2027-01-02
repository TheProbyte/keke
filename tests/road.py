"""The bus: the letter, driving, tapping, the four pages of the road, who's in charge, the
get-together and the endless road after it, and the tools for mending a save."""
from swipe import swipe
from game import game

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js("""save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();townMoment.next=1e12;save.stats.opened=1;save.today={day:dayKey(),done:1};nextArrival=1e12;
        features.forEach(([id])=>id!=='road'&&unlockFeature(id));save.lv=save.lv.map(()=>30);save.staff=5;save.open=1;save.shop=12;save.cafe=6;save.cash=1e9;save.place=4;save.towns=[0,1,2,3,4];
        regulars.forEach((_,i)=>retired(i)||(save.visits[i]=20));secretStart.next=1e15;openShop();page()""")
    due = "features.find(f=>f[0]==='road')[1]()"
    # ---- Only after all ten machines in the last town, or if that lies behind you
    assert not js(due) and js("roadTab_.hidden && !roadOpen()")
    js("save.towns.push(5);save.place=5;save.lv[9]=0")
    assert not js(due)
    js("save.lv[9]=1")
    assert js(due)
    js("save.place=2;save.lv=save.lv.map((_,i)=>i?0:1)")
    assert js(due)
    js("save.place=5;save.lv=save.lv.map(()=>30);openShop();lastIntro=-1e9;introduce(performance.now()+1e6)")
    g.until("panel==='New!'")
    assert "bus" in tab.locator("article").inner_text().lower()
    g.tap("Got it")
    js("lastIntro=1e12")
    before = js("mult()")

    # ---- The first drive is free
    g.tap("The bus")
    g.until("home==='road' && !slide && $('#wipe').hidden")
    assert js("save.road.open===1 && save.road.at===0 && $('#till').offsetHeight>0 && !$('#cash').offsetHeight")
    assert js("mult()") > before * 1.09, "every stop helps the towns"
    js("nextRoadEvent=nextDrifter=1e12")

    # ---- Tapping fills the till and leaves the town's money alone
    js("window.town=[save.life,stat('taps')]")
    till = js("save.road.cash")
    box = tab.locator("#scene").bounding_box()
    for _ in range(25):
        tab.touchscreen.tap(box["x"] + box["width"] * 0.42, box["y"] + box["height"] * 0.36)
    assert js("save.road.cash") >= till + 20 and js("stat('taps')-town[1]") >= 25
    # Holding brews too.
    till = js("save.road.cash")
    tab.mouse.move(200, 330)
    tab.mouse.down()
    tab.wait_for_timeout(1500)
    tab.mouse.up()
    assert js("save.road.cash") > till

    # ---- The green button: the first machine, and holding it for more
    js("save.road.cash=5000")
    g.until("roadNow?.kind==='machine' && !$('#road-next').disabled")
    tab.locator("#road-next").dispatch_event("click")
    assert js("save.road.stops[0].lv[0]") == 1
    at = tab.locator("#road-next").bounding_box()
    tab.mouse.move(at["x"] + 40, at["y"] + 20)
    tab.mouse.down()
    tab.wait_for_timeout(1800)
    tab.mouse.up()
    assert js("save.road.stops[0].lv[0]") >= 8, js("save.road.stops[0].lv")
    assert js("roadRate()>0 && save.road.cash>=0")

    # ---- Whoever's in charge is there, and not in town as well
    js("save.road.stops[0].lv=[12,1];roadPage='stop';openPanel('The road')")
    g.tap("Pick")
    top = js("Object.keys(save.visits).map(Number).filter(id=>!retired(id)).sort((a,b)=>bossTimes(0,b)-bossTimes(0,a)||a-b)[0]")
    rate = js("stopRate(0)")
    tab.locator("article .row button:enabled").first.click()
    assert js("save.road.stops[0].boss") == top and js("rightPlace(0,save.road.stops[0].boss)") and js("stopRate(0)") > rate * 1.9
    # (somebody still standing in line in town can't take the van)
    js("waiting.length=leaving.length=0")
    assert js("roadFolk().includes(save.road.stops[0].boss) && vanFolk().includes(save.road.stops[0].boss)")
    js("closePanel()")

    # ---- People: a tap on whoever stands there
    js("roadSays.until=0;roadVisits.forEach(v=>Object.assign(v,{id:-1,wait:1e9}))")
    say = js("[toClient(...[localSpot[0],localSpot[1]-20])].flat()")
    tab.touchscreen.tap(*say)
    assert js("roadSays.until>performance.now() && locals3[roadLocal()].says.includes(roadSays.text) && stat('folk_moss')===1")

    # ---- What happens at a stop, and what drifts by
    # A tap is worth more with every single level, also at the very first stop.
    assert js("(()=>{const s=save.road.stops,was=s.map(x=>x.lv);s.forEach(x=>x.lv=[1,0]);const a=roadTap();s[0].lv=[2,0];const b=roadTap();s[0].lv=[20,10];const c=roadTap();s.forEach((x,i)=>x.lv=was[i]);return b>=a+.3&&c>a*5&&cash(a)!==cash(b)})()")
    js("window.tap0=roadTap();startRoadEvent()")
    assert js("roadPartyOn() && Math.abs(roadTap()/tap0-2)<.01"), "sales double"
    js("save.boosts={};nextDrifter=0")
    g.until("drifter")
    till = js("save.road.cash")
    js("(()=>{const [x,y]=drifterAt(performance.now());tapRoad(x,y)})()")
    assert js("!drifter && stat('parcels')===1") and js("save.road.cash") > till
    js("nextRoadEvent=nextDrifter=1e12")

    # ---- All four pages, with their pictures
    js("save.road.cash=1e12;save.road.stops[0].t=2;save.road.bus=1")
    for page, needs in (("stop", 5), ("map", 1), ("bus", 2), ("stamps", 0)):
        js(f"closePanel();roadPage='{page}';openPanel('The road')")
        g.until("!roadToDraw.size", 15000)
        assert js("[...document.querySelectorAll('article [data-thumb]')].every(i=>i.src!==noPicture&&i.naturalWidth>1)"), page
        assert js("(()=>{const a=$('article');return a.scrollWidth<=a.clientWidth+1})()"), page
    stamps = js("stampsLeft()")
    assert stamps == 4
    js("$('article [aria-label=\"Name tags\"]').click();$('.stampinfo .buy').click()")
    assert js("book('tags')") == 1 and js("stampsLeft()") == stamps - 2
    js("roadPage='bus';reopen()")
    tab.locator("article .buy").first.click()
    assert js("save.road.bus") == 2

    # ---- Driving on, coming back, and everything keeps earning
    js("closePanel();save.road.cash=nextStopPrice()+1;buyOnRoad({kind:'stop',k:0})")
    g.until("save.road.open===2 && $('#wipe').hidden && home==='road'")
    js("roadPage='map';openPanel('The road')")
    g.tap("Drive to Toadstool Woods")
    g.until("save.road.at===0 && $('#wipe').hidden")
    assert js("home==='road' && !panel && save.road.stops.length===2 && save.road.stops[0].lv[0]===12")

    # ---- Off the road by swiping, and the pages of the town are where they were
    for dx, there in ((-220, False), (-220, "bakery"), (220, False), (220, True), (-220, False)):
        swipe(g, dx)
        assert js("home") == there, (dx, there, js("home"))
    g.tap("The bus")
    g.until("home==='road' && !slide")
    swipe(g, 220)
    assert js("home") is False

    # ---- Away: half pay, and it is mentioned. The save survives a round trip.
    js("save.road.time=Date.now()-36e5;save.road.cash=0;window.hour=roadRate()*3600")
    assert abs(js("roadAlong()/hour") - 0.5) < 0.01
    js("window.copy=revive(JSON.stringify(save))")
    assert js("JSON.stringify(copy.road)===JSON.stringify(save.road)")
    assert js("(()=>{const r=mendRoad({open:3,at:9,cash:NaN,bus:99,stops:[{u:-1,lv:['x',5],boss:0},{u:5,lv:[2.5,1],boss:0,t:9}],book:{thumbs:7,nope:1}});return r.stops.length===3&&r.at===2&&r.cash===0&&r.bus===12&&r.stops[1].boss===-1&&r.stops[1].t===5&&r.stops[1].lv[0]===2&&r.book.thumbs===1&&!r.book.nope})()")
    # A new town leaves the road alone.
    js("save.run=1e300;save.decor=comforts.length;save.open=2;save.roof=roofing.length;save.local={0:9,1:9,2:9,3:9};window.road=JSON.stringify([save.road.open,save.road.stops]);window.won=travel(0);openShop();page()")
    assert js("won>0 && save.place===0 && JSON.stringify([save.road.open,save.road.stops])===road")

    # ---- The end of the road, and what comes after
    js("devStop(7);save.road.stops[7].lv=[50,50];save.road.stops[7].t=5;save.road.ended=0;settleIn()")
    assert js("save.road.open===8 && streetDone() && !nextStopThere() && nextRoad()?.kind!=='stop'")
    js("roadPage='stop';openPanel('The road')")
    rate = js("roadRate()")
    g.tap("Everybody’s waiting outside")
    assert js("$('.everybody img').src.length") > 9000
    g.tap("Thank you, everybody")
    assert js("save.road.ended===1 && !panel && nextStopThere()") and abs(js("roadRate()") / rate - 2) < 0.01
    names = set()
    for n in range(9, 16):
        js("save.road.stops[Math.min(8,save.road.open-1)].lv=[30,20];save.road.cash=1e300;openStop();settleIn()")
        g.until("layers.seen===layerKey()")
        names.add(js("stopOf().name"))
        assert js("save.road.open") == n and js("save.road.stops.length") == 9 and js("roadRate()<1e300 && !!stopOf().twist")
    assert len(names) == 7

    # ---- Dev settings: anywhere from anywhere, any amount, and all of it can be undone
    js("devPage='go';openPanel('Dev settings')")
    keys = lambda code: [tab.locator(".pinpad").get_by_role("button", name=n, exact=True).click() for n in code]
    keys("246")
    assert js("!!document.querySelector('.pinpad') && !document.querySelector('.tabs')"), "a wrong code opens nothing"
    keys("135")
    assert js("!document.querySelector('.pinpad') && !!document.querySelector('.tabs')")
    js("closePanel();devOpenUntil=0;openPanel('Dev settings')")
    assert js("!!document.querySelector('.pinpad')"), "and it closes again"
    js("devOpenUntil=Infinity;window.was=JSON.stringify([save.place,save.lv,save.cash,save.road.open]);devPage='go';openPanel('Dev settings')")
    g.tap("Go to Snowglow Village")
    assert js("home===false && !panel && save.place===3 && save.towns.includes(3)") and js("JSON.stringify([0,save.lv,save.cash,save.road.open])===was")
    js("openPanel('Dev settings')")
    g.tap("Go to Coral Café")
    assert js("home==='road' && save.road.at===2")
    js("devPage='set';openPanel('Dev settings')")
    tab.fill("input[aria-label='Golden Beans']", "1.5K")
    tab.locator("[aria-label='Set Golden Beans']").click()
    assert js("save.beans===1500 && save.allBeans>=1500")
    assert js("[readNumber('$1,250'),readNumber('2.5Qa'),readNumber('3 aa'),readNumber('x'),readNumber('4zz')].join()") == "1250,2500000000000000,3e+48,NaN,NaN"
    js("save.cash=NaN;save.boosts={rush:{until:9e15,mult:3}};save.timers[2]=-4;save.road.stops[1].lv=[NaN,3];window.fixed=devMend()")
    assert js("fixed[0].cash===0 && !fixed[0].boosts.rush && fixed[0].timers[2]===0 && fixed[0].road.stops[1].lv[0]===0 && fixed[1].includes('road')"), js("JSON.stringify(fixed[1])")
    js("save.cash=5;save.boosts={}")
    for _ in range(3):
        js("devUndo()")
    assert js("JSON.stringify([save.place,save.lv,save.cash,save.road.open])===was && devPast().length===0")
    for page in ("go", "set", "town", "road", "fix"):
        js(f"closePanel();devPage='{page}';openPanel('Dev settings')")
        assert js("(()=>{const a=$('article');return a.scrollWidth<=a.clientWidth+1&&a.children.length>3})()"), page

    # ---- The machines' grand finishes
    js("closePanel()")
    assert js("[200,300,500,1000].map(n=>(save.lv[1]=n,machinePicture(1))).filter((p,i,all)=>all.indexOf(p)===i).length") == 4
print("road: all good")
