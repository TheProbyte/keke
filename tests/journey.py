"""Renovations, opening the shop, moving town, perks, home and every sheet."""
from game import game

with game(360, 740) as g:
    js, tap, tab = g.js, g.tap, g.tab
    # What a purchase does to sales, read at once: a guest may earn a heart a moment later.
    bought = lambda name: g.button(name).evaluate("(b)=>{const was=perSecond();b.click();return perSecond()/was}")
    js("save.sky='day';features.forEach(([id])=>id==='travel'||unlockFeature(id))")
    g.play()
    js("nextArrival=Infinity;lastIntro=performance.now()+1e9;save.lv=[60,50,40,30,30,20,12,10,0,0]")
    # Each renovation has to be visible on the cart.
    # Bunting hangs loose and moves with the wind, so it's drawn over the painted cart.
    cart = """(()=>{const a=document.createElement('canvas');a.width=W;a.height=H;const g=a.getContext('2d');g.drawImage(layers.front,0,0);g.translate(Math.floor(W/2),0);
        const o=c,t=airTime;c=g;airTime=6;shadeNow='';bunting();c=o;airTime=t;return a.toDataURL()})()"""
    look = js(cart)
    for i in range(12):
        js("save.cash=1e15;tab='cart';openPanel('Upgrade')")
        assert not js("cartUpgrades().some(u=>u.id==='open')")
        gain = bought("Buy " + js("improvements[save.shop][0]"))
        assert js("save.shop") == i + 1 and abs(gain - 1.1) < 1e-6 or i == 11
        now = js(cart)
        assert now != look, i
        look = now
    for name in js("recipes.slice(0,8).map(r=>r[0])"):
        js("save.cash=1e15;updatePanel()")
        tap("Buy " + name)
    assert js("save.recipes.length===8")
    js("save.cash=1e15;updatePanel()")
    tap("Buy Open Origin Coffee")
    assert js("inside() && !panel && visibleStation(8) && !document.querySelector('#shade').offsetParent")
    js("nextArrival=0;save.stock={}")
    g.until("waiting[0]?.orderUntil>0", 9000)
    g.until("leaving[0]?.x===pickup", 9000)
    look = js("layers.back.toDataURL()")
    for i in range(6):
        js("save.cash=1e24;tab='cart';openPanel('Upgrade')")
        tap("Buy " + js("fittings[save.cafe][0]"))
        now = js("layers.back.toDataURL()")
        assert now != look or i == 0, i  # the bakery case is drawn with the machines
        look = now
    tap("Close")

    # Moving town keeps the lasting things and resets the cart.
    js("save.run=beanTarget(12)*1.0001;save.dp=100;save.visits={0:20,1:3};persist()")
    dp, kept = js("[save.dp, allHearts()]")
    assert js("pendingBeans()===12")
    js("lastIntro=lastCheer=-1e6;hudNow()")
    assert js("panel==='New!' && unlocked('travel')")
    tap("Got it")
    js("lastIntro=performance.now()+1e9")
    tap("Travel")
    g.until("document.querySelectorAll('.town .view')[1].style.backgroundImage.length>99")
    assert tab.locator(".town.shut").count() == 16
    # The first town isn't done until the shop is.
    assert g.button("Finish this shop first").first.is_disabled()
    js("save.decor=comforts.length;save.open=2;save.roof=roofing.length;save.staff=2;save.local={0:10,1:10,2:10};save.lv=save.lv.map(n=>n||1);save.run=beanTarget(12)*1.0001;openPanel('Travel')")
    tap("Move here")
    tap("Move to Harbor Pier")
    g.until("save.place===1 && document.querySelector('#wipe').hidden")
    assert js("save.beans===12 && save.allBeans===12 && save.trips===1 && !save.open && save.shop===0 && save.lv[0]===1 && save.lv[5]===0")
    assert js("save.cash<1e6 && save.recipes.length===0")
    # Guests may earn another heart during the trip.
    assert js("save.dp") == dp and js("allHearts()") >= kept and js("save.life>0 && stat('cups')>0")
    # Beans buy perks that apply at once.
    tap("Travel")
    tap("Bean upgrades")
    assert abs(bought("Buy House blend") - 1.5) < 1e-6 and js("save.beans===11")
    tap("Buy Blueprints")
    assert js("save.shop===3 && save.beans===8")
    tap("Close")

    # Home, wardrobe and Lulu's coats
    tap("Home")
    tap("Furnish")
    for name in js("furniture.map(f=>f[0])"):
        tap("Buy " + name)
    assert js("save.items.length===furniture.length && save.dp===40")
    tap("Close")
    tap("Wardrobe")
    tap("Buy Gold")
    tap("Buy Cosmic")
    assert js("save.apron===6 && save.coat===4 && save.dp===19")
    tap("Wear Fern")
    assert js("save.apron===0 && save.dp===19")
    tab.wait_for_timeout(300)
    tap("Close")
    tap("Back to work")

    # Every sheet, town, sky and guest renders without an error.
    js("save.visits=Object.fromEntries(regulars.map((_,i)=>[i,700]))")
    for name in js("Object.keys(sheets)"):
        js("name=>openPanel(name)", name)
        tab.wait_for_timeout(30)
    js("closePanel()")
    for place in range(5):
        for sky in ("day", "dusk", "night"):
            js("([p,s])=>{save.place=p;save.sky=s;save.open=p%2;paintLayers(false);waiting.length=0;"
               "for(let i=0;i<regulars.length;i++)['walk','idle','happy','look','order'].forEach(m=>guest(i,0,200,m,i,{holding:m==='happy'?'Matcha':undefined,seconds:i}))}", [place, sky])
            tab.wait_for_timeout(50)
    state = js("JSON.stringify([save.lv,save.beans,save.items,save.shop])")
    js("persist()")
    tab.reload()
    assert js("JSON.stringify([save.lv,save.beans,save.items,save.shop])") == state
    # Android's back button unwinds one step at a time.
    g.play()
    js("closePanel();openPanel('Settings')")
    assert js("[goBack(),panel,menu]") == [True, "", False]
    assert js("[goBack(),menu,goBack()]") == [True, True, False]
    # Reset really resets
    js("menu=false;page();openPanel('Reset progress?')")
    tap("Erase all progress")
    assert js("save.cash===0 && save.trips===0 && !save.items.length && menu && JSON.parse(localStorage.getItem(key)).life===0")
    print("Renovations, shop, travel, perks, home, every sheet and reset passed")
