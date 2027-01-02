"""Old saves, broken saves, backup codes, time away and boost boundaries."""
import json
from game import game

OLD = dict(cash=1234.5, dp=7, main=6, side=[2, 4], mods=["Milk"], items=[0, 2], timers=[0] * 8, time=1800000000000,
           sound=False, count=900, orders=12, staff=2, shop=5, cafe=0, rank=1, nextGift=910,
           tray={"Latte": {"count": 2, "cents": 500}}, receipts={"Matcha": {"count": 1, "cents": 250}})

with game(init="""window.clock=1800000000000;Date.now=()=>clock;
        if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('origin.v1',%s)}""" % json.dumps(json.dumps(OLD))) as g:
    js, tap, tab = g.js, g.tap, g.tab
    # The cart starts over at the new pace; what was collected comes along.
    assert js("save.v===3 && save.cash===0 && save.dp===7 && save.shop===0 && save.items.join()==='0,2' && !save.sound")
    assert js("save.lv.every(n=>n===0) && save.kettle===0 && !inside() && JSON.parse(localStorage.getItem('origin.v1')).cash===1234.5")
    js("save.sky='day';save.lv[0]=10;save.lv[1]=5;save.stats.kinds=2;features.forEach(([id])=>unlockFeature(id));persist()")

    # Eight hours away pays half the going rate, straight into the jar.
    js("save.jar=0;save.timers.fill(0);persist();window.expected=perSecond()*14400;clock+=28800e3;wake()")
    assert js("Math.abs(save.jar/expected-1)<.001 && away.money>0 && away.time==='8h 0m'"), js("[save.jar,expected,away,save.stock]")
    g.play()
    assert js("panel==='Welcome back'")
    cash = js("save.cash")
    tap("Collect")
    assert js("panel==='' && save.jar===0") and js("save.cash") > cash

    # A boost that ends while away only counts for its own seconds.
    js("save.boosts={rush:{until:clock+30000,mult:3,span:30}};save.jar=0;save.stock={};save.timers.fill(0);save.time=clock")
    js("clock+=120000;earn(true)")
    assert js("Math.abs(save.jar/(perSecond()*60*1.5)-1)<.02"), js("[save.jar,perSecond()]")
    # Turning the clock back never pays or breaks anything.
    jar = js("save.jar")
    js("clock-=864e5;earn(true)")
    assert js("save.jar") == jar and js("save.time===clock")

    # Backup code round trip, then nonsense.
    code = js("save.dp=77;packSave()")
    js("save.dp=1;openPanel('Back up save')")
    tab.get_by_label("Save code").fill(code)
    tap("Restore from code")
    assert js("save.dp===77 && !panel")
    js("openPanel('Back up save')")
    tab.get_by_label("Save code").fill("not a save")
    tap("Restore from code")
    assert js("save.dp===77 && panel==='Back up save'")

    # Damaged values are repaired; unreadable saves are set aside, not lost.
    assert js("""(()=>{const s=revive(JSON.stringify({...save,cash:null,lv:[5,'x',-3],place:99,claimed:[0,0,999],
        visits:{0:3,99:9},perks:{blend:'<b>'},stock:{Nope:{n:1,v:1}},order:{},apron:4,tapSound:false}));
        return s.cash===0&&s.lv.join()==='5,0,0,0,0,0,0,0,0,0'&&s.place===17&&s.claimed.join()==='0'
        &&!s.visits[99]&&!s.perks.blend&&!s.stock.Nope&&s.order.goal===25&&s.apron===0&&s.tapSound===0&&revive(JSON.stringify({...s,tapSound:true})).tapSound===1&&revive(JSON.stringify({...s,tapSound:99})).tapSound===5&&revive(JSON.stringify({...s,tapSet:1,tapSound:3})).tapSound===1&&revive(JSON.stringify({...s,buzz:false})).buzz===0&&revive(JSON.stringify({...s,buzz:true})).buzz===2&&revive(JSON.stringify({...s,buzz:9})).buzz===3&&!('people' in revive(JSON.stringify({...s,people:{0:{name:'x'}}})))&&revive(JSON.stringify({...s,flowers:{day:"x",kind:-7}})).flowers.kind===3&&revive(JSON.stringify({...s,flowers:null})).flowers.day===0})()""")
    # Even a damaged save that lands in the last town without its prices still adds up.
    assert js("(()=>{const kept=JSON.stringify(save);Object.assign(save,{place:5,trips:5,climb:0});const ok=[lifeMult(),perSecond(),cupPrice(0),shopPrice(1e6)].every(Number.isFinite);save=revive(kept);return ok})()")
    js("window.onpagehide=document.onvisibilitychange=null;persist=()=>{};localStorage.setItem(key,'{oops')")
    tab.reload()
    assert js("localStorage.getItem(key+'.broken')==='{oops' && save.dp===7")

    # Daily treats: once a day, a missed day starts over.
    js("""(()=>{const Real=Date;window.shift=0;Date=class extends Real{constructor(...a){a.length?super(...a):super(Date.now())}};
        Date.now=()=>clock+shift*864e5})()""")
    js("menu=false;page();unlocked('goals')||unlockFeature('goals');save.stats.cups=100;save.time=Date.now()")
    dp = js("save.dp")
    js("takeTreat();takeTreat()")
    assert js("save.daily.n===1 && !treatReady()")
    js("shift=1;save.time=Date.now();takeTreat()")
    assert js("save.daily.n===2") and js("save.dp") == dp + 1
    js("shift=4;save.time=Date.now();takeTreat()")
    assert js("save.daily.n===1")
    print("Migration, time away, boost limits, backup codes, repair and daily treats passed")
