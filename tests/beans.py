"""What Golden Beans buy, how towns are priced, and saves from before that."""
from game import game

START = """features.forEach(([id])=>unlockFeature(id));save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();
    save.stats.cups=900;save.stats.opened=1;save.today={day:dayKey(),done:1};today=()=>'';openShop();nextArrival=1e12;page()"""
CLASSIC = "['blend','tips','fingers','hand','seed','blue','rush','luck','barter','night','word','mile']"

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js(START)

    # ---- A town somebody was already in keeps its prices, its bonus and every promised bean.
    js(f"""Object.assign(save,{{trips:2,place:1,towns:[0,1,2],open:1,cash:0,climb:0,owed:0,run:1e21,allBeans:1800,beans:420,lv:[90,90,80,80,70,70,60,60,50,40]}});
        {CLASSIC}.forEach(id=>save.perks[id]=perks.find(p=>p[0]===id)[3]);window.kept=JSON.stringify(save)""")
    assert js("oldTown() && shopReady() && townScale()===18**2 && machineScale()===36 && townBonus(1)===2")
    js("save=revive(kept);keepPromise()")
    plain = js("Math.floor((save.run/(1.5e12*324))**.36*10)")
    # What is on offer is never less than it was, and staying on can't pile them up without end.
    assert js("save.owed") == plain == js("pendingBeans()")
    # The same for a finished shop on the Moon, far beyond twice what was ever earned.
    js("save.trips=4;save.place=4;save.run=1e27;save.owed=0;keepPromise()")
    assert js("pendingBeans()") == js("Math.floor((1e27/(1.5e12*18**4))**.36*16)") > 50000
    js("save=revive(kept);keepPromise()")
    was = js("pendingBeans()")
    assert js("(()=>{save.run*=1e6;const n=pendingBeans();save.run/=1e6;return n})()") < was * 8
    js("save.run=1e19;save.owed=0;keepPromise()")
    assert js("pendingBeans()") == js("Math.floor((1e19/(1.5e12*324))**.36*10)")

    # ---- The next one is priced for whoever arrives, and has to be finished like the first.
    won = js("pendingBeans()")
    assert js("travel(2)") == won and js("save.climb>1e3 && !oldTown() && !shopReady() && townBonus(2)===25 && save.owed===0")
    assert js("beansFor(beanTarget(500))===500 && beansFor(beanTarget(500)*.999)<500")
    # More beans: dearer, but never slower. Saving them up changes nothing.
    ratio = "(n)=>{const k=JSON.stringify(save);save.allBeans=save.beans=n;save.perks={};save.climb=1;const c=climbFor();for(;;){const p=perks.filter(p=>shelfOpen(p[6])&&perkCost(p)<=save.beans&&perk(p[0])<p[3]).sort((a,b)=>perkCost(a)-perkCost(b))[0];if(!p)break;save.beans-=perkCost(p);save.perks[p[0]]=perk(p[0])+1}const out=[c,lifeMult()/c,strength()/c,Math.abs(climbFor()/c-1)<1e-9];save=JSON.parse(k);return out}"
    seen = [js(ratio, n) for n in (10, 100, 1000, 10000, 100000)]
    assert all(b[0] > a[0] and b[2] > a[2] for a, b in zip(seen, seen[1:])) and all(s[3] for s in seen), seen

    # ---- The page: it opens on a shelf with something to buy, and says what comes next.
    js("save.beans=60;openPanel('Golden Beans')")
    assert js("document.querySelector('.shelves .on').textContent") == "Drinks"
    assert g.button("Buy The perfect press").is_enabled() and g.button("Buy The perfect espresso").is_disabled()
    rate = js("stationRate(1)||cupPrice(1)")
    g.tap("Buy The perfect press")
    assert js("save.perks.drink1===1 && save.beans===35") and abs(js("stationRate(1)||cupPrice(1)") / rate - 1.5) < 1e-6
    g.tap("Legends")
    assert js("document.querySelector('.shelves .on').textContent") == "Drinks"
    for name in ("Perks", "Team", "Extras"):
        g.tap(name)
        assert js("document.querySelector('.shelves .on').textContent") == name
    # Holding the button buys on and on, and the last shelf opens on the way.
    js("save.beans=1e6;openPanel('Golden Beans')")
    g.tap("Drinks")
    js("window.before=perkLevels()")
    box = g.button("Buy The perfect black coffee").bounding_box()
    tab.mouse.move(box["x"] + 20, box["y"] + 20)
    tab.mouse.down()
    g.until("perk('drink0')>=8")
    tab.mouse.up()
    js("save.perks.drink0=20;save.perks.drink2=20;reopen()")
    assert js("shelfOpen(4)") and g.button("Buy The perfect black coffee").count() == 0
    g.tap("Legends")
    g.tap("Buy World famous")
    assert js("perk('fame')") == 1

    # ---- Each of the others does what it says.
    lift = "([id,what])=>{const f=()=>eval(what),had=save.perks[id]||0;save.perks[id]=0;const a=f();save.perks[id]=1;const b=f();save.perks[id]=had;return b/a}"
    near = lambda id, what, by: abs(js(lift, [id, what]) - by) < 1e-6 or print(id, js(lift, [id, what]))
    js("save.shop=10;save.visits={0:200,1:200};save.items=[0,1,2,3];save.claimed=[0,1,2,3,4];save.lv=save.lv.map(()=>30);save.boosts={}")
    assert near("hunter", "perSecond()", (1.11 / 1.1) ** 10)
    assert js("orderSize(4)") > 0 and js(lift, ["destiny", "orderSize(4)"]) < 0.95
    hearts = js("allHearts()")
    assert near("friends", "perSecond()", (1 + hearts * 0.025) / (1 + hearts * 0.02))
    pieces = js("save.items.length+save.flat.length")
    assert near("cozy", "perSecond()", (1 + pieces * 0.06) / (1 + pieces * 0.05))
    assert near("proud", "perSecond()", 1.125 / 1.1)
    assert near("shine", "goldenPrize()", 150 / 120)
    assert near("touch", "tapValue()", 1.1) and near("mikayla", "powerTime()", 38 / 30)
    assert near("fame", "perSecond()", 1.25) and near("harvest", "beanTarget(1)*0+(save.run=1e60,pendingBeans(),beansFor(save.run))", 1.05)
    js("save.run=1e40;Object.assign(save.perks,{pages:2,crew:3,spout:4,brady:2});Object.assign(save,{open:2,roof:roofing.length,shop:12,staff:5,cafe:6,decor:10,local:{0:10,1:10,2:10}})")
    assert js("shopReady() && travel(3)>0 && save.recipes.length===4 && save.staff===3 && save.kettle===4 && save.lv[0]===35 && save.lv[9]===0")
    # The scene and every menu still draw with a crew that is there before the shop is.
    js("page();for(let i=0;i<20;i++)paint(i*400,.03);['Upgrade','Travel','Goals','Golden Beans'].forEach(n=>openPanel(n));closePanel()")

    # ---- Once the apartment is full, Dream Points still buy something.
    js("save.moved=1;save.items=furniture.map((_,i)=>i);save.flat=flatPieces.map((_,i)=>i);save.dp=20;home=true;page();openPanel('Furnish');window.rate=perSecond()")
    g.tap("Buy A little homier")
    assert js("save.homey===1 && save.dp===12 && homeyCost()===12 && Math.abs(perSecond()/rate-1.05)<1e-9")

    # ---- Long numbers fit the top row on every phone, and saves keep it all.
    js("closePanel();home=false;page()")
    for wide in (320, 360, 390, 430):
        tab.set_viewport_size({"width": wide, "height": 740})
        js("save.beans=4.5e6;save.dp=1288;save.cash=9.99e29;hudNow()")
        row = js("['cash','dream','beans','gear'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return [r.left,r.right]})")
        assert row[3][1] < wide - 3 and all(a[1] < b[0] for a, b in zip(row, row[1:])), (wide, row)
    assert js("['1.2K','18K','4.5M','999'].join()===[1288,18240,4.5e6,999].map(brief).join()")
    assert js("(()=>{const s=revive(JSON.stringify({...save,homey:'x',perks:{...save.perks,drink3:99}}));return s.homey===0&&s.perks.drink3===20&&s.climb===save.climb})()")
    print("Bean shelves, town prices, old saves, homier rooms and the top row passed")
