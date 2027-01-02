"""What makes each town its own: machines, know-how, the moment, medals, the van, finds and secrets."""
from game import game

START = """save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();townMoment.next=1e12;
    save.stats.opened=1;save.today={day:dayKey(),done:1};today=()=>'';nextArrival=1e12"""

with game() as g:
    js, tab = g.js, g.tab
    g.play()

    # ---- A new game shows nothing of all this until it has been earned.
    assert not js("unlocked('local')||unlocked('trips')||unlocked('travel')")
    js(START + ";save.intros=[];save.lv=[12,3,0,0,0,0,0,0,0,0];save.stats.kinds=2;save.stats.cups=50;openPanel('Upgrade')")
    assert js("document.querySelectorAll('#tools .tabs button').length") == 2
    js("save.stats.cups=130;closePanel()")
    assert js("features.find(f=>f[0]==='local')[1]() && !features.find(f=>f[0]==='trips')[1]()")
    js("features.forEach(([id])=>unlockFeature(id));save.trips=1;save.climb=1;save.stats.kinds=4;openShop();page()")

    # ---- Every town dresses the machines differently, and they grow grander with their level.
    looks = js("(()=>{const at=save.place,lv=save.lv.slice(),out=[];for(let p=0;p<places.length;p++){save.place=p;for(const l of [1,25,50,100,200]){save.lv=save.lv.map(()=>l);out.push(places.length&&stations.map((_,i)=>machinePicture(i)).join())}}save.place=at;save.lv=lv;return new Set(out).size})()")
    assert looks == js("places.length") * 5 and looks == 90, looks

    # ---- Know-how: its own page, bought by holding, later ones stay a secret.
    js("save.cash=1e30;tab='local';openPanel('Upgrade')")
    assert g.button("Buy Sidewalk chalk").is_visible()
    tab.wait_for_timeout(500)
    rows, unknown = js("[document.querySelectorAll('article .row').length,document.querySelector('article .locked b').textContent]")
    assert rows < 10 and unknown == "???"
    sales = js("added('all')")
    box = g.button("Buy Sidewalk chalk").bounding_box()
    tab.mouse.move(box["x"] + 20, box["y"] + 20)
    tab.mouse.down()
    g.until("localLevels()>=8")
    tab.mouse.up()
    assert js("added('all')") > sales
    tab.wait_for_timeout(150)
    assert js("document.querySelectorAll('article .row').length") > rows
    assert js("cartUpgrades().filter(u=>u.id==='local0').length") == (1 if js("save.local[0]") < 10 else 0)
    js("closePanel();save.local={}")
    # No two towns teach the same thing, and it starts over with the next town.
    assert js("new Set(locals.flat().map(l=>l[0])).size") == 180

    # ---- The moment: only once there is some know-how, then a while of better sales.
    js("townMoment.next=0")
    tab.wait_for_timeout(400)
    assert not js("momentOn()")
    js("save.local={0:8}")
    g.until("momentOn()")
    assert js("eventMult()") >= 1.3
    for place in range(18):
        js(f"save.place={place};page();save.boosts.local.until=Date.now()+20000")
        tab.wait_for_timeout(160)
    js("save.place=0;page();save.boosts.local.until=0;townMoment.next=1e12")

    # ---- Medals come once each and stay.
    won, again, grown = js("""(()=>{save.medals={};save.open=1;save.local=Object.fromEntries(locals[0].map((_,i)=>[i,10]));
        const before=keepsakes();return [earnMedals(),earnMedals(),keepsakes()/before]})()""")
    assert won and again == 0 and grown > 1

    # ---- The van: a regular drives, isn't in line meanwhile, and works while the game is closed.
    js("save.stats.vans=0;save.visits[5]=30;save.visits[6]=30;waiting.length=leaving.length=0;travelTab='van';openPanel('Travel')")
    assert js("document.querySelectorAll('article .locked').length") == 3
    g.tap("Send Quick errand")
    who = js("save.trip.who")
    assert js("vanOut() && !vanBack()") and who == js("driving()")
    assert js("(()=>{for(let i=0;i<300;i++)if(nextGuest()===save.trip.who)return false;return true})()")
    js("save=revive(JSON.stringify(save))")
    assert js("vanOut()")
    js("closePanel();save.trip.until=Date.now()-5")
    g.until("vanSeen")
    js("openPanel('Travel')")
    g.tap("Unload the van")
    assert js("Object.keys(save.finds).length") == 1 and js("stat('vans')") == 1 and not js("vanOut()")
    assert not js("unloadVan()")
    g.tap("Thank you!")
    assert js("panel") == "Travel"

    # ---- Finds: five of the same kind make it better, the shelf has a limit.
    js("closePanel();save.finds={0:1,2:3,3:6,4:15};save.shown=[];travelTab='finds';openPanel('Travel')")
    assert js("[0,2,3,4].map(findLevel).join()") == "1,2,3,5"
    room = js("shelfSize()")
    plain = js("added(finds[0][1])")
    g.tap("Tram ticket")
    g.tap("Put it on the shelf")
    assert js("save.shown.join()") == "0" and js("added(finds[0][1])") > plain
    for i in (2, 3, 4):
        js(f"shownFind={i};openPanel('Find')")
        g.tap("Put it on the shelf")
    assert js("save.shown.length") == min(room, 4) and js("save.shown.includes(4)")
    # Broken saves are tidied up.
    js("window.odd=JSON.parse(JSON.stringify(save));odd.shown=[99,-1,'x',4,4];odd.finds={777:3,4:-2,1:2};odd.local={40:3,1:99};odd.secrets=['nope','pets','pets'];odd.trip={kind:9,until:'x'};odd=revive(JSON.stringify(odd))")
    assert js("odd.shown.every(i=>odd.finds[i]>0) && !odd.finds[777] && (odd.local[1]||0)<=10 && !odd.local[40] && !(odd.trip.kind>3)"), js("JSON.stringify([odd.shown,odd.finds,odd.local,odd.trip])")

    # ---- Secrets: no page until the first is found, then hints.
    js("closePanel();save.secrets=[];openPanel('Goals')")
    assert not js("document.querySelectorAll('#tools .tabs').length")
    stars = js("closePanel(),secrets.forEach(s=>{if(s[0]!=='sevens')s[3]=()=>false}),save.cash=777,secretStart.next=0,save.dp")
    g.until("save.secrets.includes('sevens')")
    assert js("save.dp") == stars + 1
    js("openPanel('Goals')")
    g.tap("Secrets")
    assert js("document.querySelectorAll('article .locked').length") == js("secrets.length-roadSecrets.length-Object.keys(farSecrets).length") - 1
    js("closePanel()")

    # ---- Moving on: know-how and the cart start over, the keepsakes come along.
    js("save.local={0:5};save.run=1e19;save.climb=0")
    js("travel(1)")
    assert js("Object.keys(save.local).length===0 && save.finds[4]===15 && save.secrets.length===1 && save.medals[0]>0"), js("JSON.stringify([save.place,save.local,save.finds,save.secrets,save.medals])")
    assert js("townDrink[save.place]") == 4
    print("maps passed")
