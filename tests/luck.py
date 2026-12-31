"""Special beans, Lulu's digging, friends who help out, tapping along, and Who ordered what."""
from game import game

START = """features.forEach(([id])=>unlockFeature(id));save.lv=[30,30,20,10,10,10,0,0,0,0];save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;
    save.stats.cups=900;save.stats.goldens=5;save.today={day:dayKey(),done:1};save.santa=dayNumber();today=()=>'';openShop();nextArrival=1e12;save.flowers={day:dayNumber()-1,kind:0};page()"""

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js(START)

    # ---- Beans. The first two are always the ordinary kind; later about four in ten aren't.
    assert js("(()=>{save.stats.goldens=1;const ok=[...Array(200)].every(()=>beanKind()==='gold');save.stats.goldens=5;return ok})()")
    odds = js("(()=>{const n={};for(let i=0;i<2000;i++)n[beanKind(i/2000)]=(n[beanKind(i/2000)]||0)+1;return n})()")
    assert odds == {"rainbow": 260, "shower": 260, "shy": 260, "gold": 1220}, odds
    # Rainbow: half the usual prize, and five times the pay for taps, for ten seconds. Sales stay as they are.
    js("window.prize=goldenPrize();window.rate=perSecond();save.cash=0;save.brew=0;sendBean(performance.now()-6000,'rainbow');const [bx,by]=goldenAt(performance.now());window.hit=tapBean(bx,by)")
    assert js("hit && golden===null && Math.abs(save.cash/prize-.5)<.01 && boostNow()===1")
    assert js("(()=>{const t=tapValue(),p=tapBrew().paid;return Math.abs(p/t-5)<1e-6})()")
    js("hudNow()")
    assert js("document.querySelector('#boost span').textContent").startswith("Taps ×5 · ")
    js("save.boosts.rainbow.until=Date.now()-1")
    assert js("(()=>{const t=tapValue(),p=tapBrew().paid;return Math.abs(p/t-1)<1e-6})()")
    # The shy one hops away from the finger three times and stays on the screen.
    js("save.cash=0;sendBean(performance.now()-1000,'shy');golden.moved-=1000")
    hops = js("""(()=>{const seen=[];for(let i=0;i<4;i++){const [x,y]=goldenAt(performance.now());seen.push([x,y]);tapBean(x,y);if(golden)golden.moved-=1000}
        return [golden===null,seen.every(([x,y])=>Math.abs(x)<W/2-15&&y>100&&y<215),seen.slice(1).every(([x,y],i)=>Math.hypot(x-seen[i][0],y-seen[i][1])>40),Math.abs(save.cash/prize-1.5)<.01]})()""")
    assert hops == [True] * 4, hops
    # A shower: catch some, and it counts as one bean. Misses cost nothing, and taps in between still brew.
    js("save.cash=0;window.was=stat('goldens');sendBean(performance.now(),'shower')")
    assert js("""(()=>{let now=golden.born;for(const b of golden.beans.slice(0,7)){const at=golden.born+b.wait+1200,[x,y]=dropAt(b,at);if(!tapBean(x,y,at))return 'missed'}
        const free=tapBean(-500,0);const got=golden.got;golden.born-=9e4;updateGolden(performance.now());return [got,free,golden===null,stat('goldens')-was,Math.abs(save.cash/prize-7/8)<.01].join()})()""") == "7,false,true,1,true"
    js("sendBean(performance.now()-9e4,'shower');updateGolden(performance.now())")
    assert js("golden===null && stat('goldens')===was+1")

    # ---- Lulu digs, with help or without, outside and in the shop.
    # She stays out of the rain, and in winter it never does.
    js("season=()=>'winter'")
    assert not js("raining()")
    js("closePanel();window.clockS=0;window.stroll=n=>{for(let i=0;i<n;i++)moveDog(1/30,clockS+=1/30)};waiting.length=leaving.length=0")
    for shop in (0, 1):
        js(f"save.open={shop};save.lv[8]=0;page();dig=null;nextDig=0;stroll(120)")
        assert js("!!dig && dig.at>0 && lulu.y>255"), js("[JSON.stringify(dig),lulu.y]")
        x, y = js("toClient(digSpot()[0]+6,digSpot()[1]-10)")
        for _ in range(8): tab.mouse.click(x, y)
        js("nextDig=1e12;stroll(2)") if js("!dig") else js("stroll(2)")
        assert js("dig===null && nextDig>performance.now()+3e5")
    assert js("stat('digs')") == 2
    # Nobody helps: she gives up, and nothing is gained or lost.
    js("save.open=0;page();nextDig=0;stroll(120);save.cash=5;dig.at-=17000;stroll(1)")
    assert js("dig===null && save.cash===5 && stat('digs')===2")
    # Going home in the middle ends it, and she sits where she always does afterwards.
    js("nextDig=0;stroll(120)")
    assert js("!!dig?.at")
    js("home=true;page();updateGolden(performance.now());home=false;page();stroll(90)")
    assert js("dig===null && lulu.y<=227 && lulu.mood!=='stretch'"), js("[!!dig,lulu.y,lulu.mood]")
    # Never in the rain, in a rush, at home, or over an open menu.
    js("nextDig=0;boost('rush',3,20);stroll(3)")
    assert js("!dig")
    js("save.boosts={};openPanel('Goals');stroll(3)")
    assert js("!dig")
    js("closePanel();nextDig=1e12")
    # One Dream Point a day; a sock is a visit from whoever lost it.
    js("save.dug=0;save.dp=0;save.visits={43:9};window.kinds=[lootKind(.1),lootKind(.3),lootKind(.8)];unearth('dream')")
    assert js("kinds.join()") == "dream,sock,coins" and js("save.dp===1 && lootKind(.1)==='sock'")
    js("unearth('sock')")
    assert js("save.visits[43]") == 10
    js("save.cash=0;unearth('coins')")
    assert js("Math.abs(save.cash/(perSecond()*45)-1)<.01")

    # ---- Friends. Everybody has a way to help, with words for it, from three hearts on.
    assert js("regulars.every((r,i)=>retired(i)===!powers[i]) && Object.values(powers).every(([k,t])=>powerKinds[k]&&t.length<60)")
    js("save.visits=Object.fromEntries(Object.keys(powers).map(i=>[i,14]));helper.next=0")
    assert js("Object.keys(powers).every(i=>!friendHelps(+i))")
    js("save.visits=Object.fromEntries(Object.keys(powers).map(i=>[i,15]));window.help=i=>{helper.next=0;return friendHelps(i)};0")
    assert js("help(6) && brisk() && walkSpeed()===52 && !friendHelps(27) && helper.next-performance.now()>99e3")
    assert js("help(27) && boostNow()===1.2 && !brisk()")
    js("hudNow()")
    assert js("document.querySelector('#boost span').textContent").startswith("Terry: sales ×1.2 · ")
    assert js("(()=>{save.boosts={};save.meter=.2;const ok=help(29);const m=save.meter;save.meter=.95;return ok&&Math.abs(m-.35)<1e-9&&!help(29)})()")
    assert js("(()=>{const before=perSecond();const ok=help(24);const rate=perSecond();save.meter=0;help(3);return Math.abs(before-rate)<1e-6&&tapLift()===1.5})()")
    # Papa makes one pour slow and calm, and only one.
    js("save.boosts={};save.spilt=0;help(43);startPour('t');window.slow=[pouring.round[2],pouring.round[0]];cancelPour();startPour('t');window.after=pouring.round[2];cancelPour();quiet()")
    assert js("Math.abs(slow[0]/rounds[0][2]-1.7)<1e-9 && slow[1]===1.5 && after===rounds[0][2]")

    # ---- Tapping along: in time it climbs to four times, fast tapping gains nothing, a slip costs little.
    js("""today=()=>'music';save.boosts={};window.along=(gaps)=>{let at=performance.now()+(along.n=(along.n||0)+1e5);groove.at=-1e9;groove.run=0;const out=[tapAlong(0,250,at)];for(const g of gaps)out.push(tapAlong(0,250,at+=g*1000*beatNow()[1]));return out};0""")
    assert js("along(Array(16).fill(1)).join('')") == "1" * 3 + "2" * 4 + "3" * 8 + "4" * 2
    assert js("along([...Array(20)].map((_,i)=>i%2?.9:1.1)).at(-1)") == 4
    for pace in (0.2, 0.3, 0.45, 0.6, 1.4):
        assert js(f"along(Array(40).fill({pace})).every(n=>n===1)"), pace
    assert js("(()=>{const a=along([...Array(9).fill(1),.5,1,1]);return a[10]===1&&a.at(-1)>=2&&along([...Array(9).fill(1),2,1]).at(-1)===3})()")
    assert js("(()=>{along(Array(9).fill(1));today=()=>'';return tapAlong(0,250,groove.at+500)===1&&!grooving()})()")
    # Every song has its beat, and the ring draws at any moment.
    assert js("tracks.every(([file])=>beats[file]?.[0]>=80&&beats[file][0]<=132)")
    js("today=()=>'music';for(const o of [0,1]){save.open=o;page();for(let i=0;i<20;i++)paint(performance.now()+i*70,.03)}today=()=>'';save.open=0;page()")

    # ---- Who ordered what?
    js("save.visits={0:9,2:9};home=true;page();openPanel('Play')")
    row = tab.get_by_role("button", name="Play Who ordered what?")
    assert row.is_disabled()
    js("save.visits=Object.fromEntries(Object.keys(powers).map(i=>[i,15]));openPanel('Play')")
    row.click()
    assert js("fun.kind==='whose' && fun.folk.length===3")
    # Skips the waiting: every step of the game, as fast as it will go
    js("window.until=(state)=>{let at=performance.now();for(let i=0;i<9000&&fun.state!==state&&fun.state!=='over';i++)whoseStep(.05,at+=50);fun.cupAt=0;return fun.state};0")
    js("window.give=(ok)=>{fun.cupAt=0;const p=fun.folk.find(p=>!p.served&&(p.drink===fun.cup)===ok);handOver(p.x,210)};0")
    assert js("until('ask')") == "ask"
    # Fair: everyone has a different drink and place, and each cup belongs to somebody.
    fair = "new Set(fun.folk.map(p=>p.drink)).size===fun.folk.length&&new Set(fun.folk.map(p=>p.id)).size===fun.folk.length&&new Set(fun.folk.map(p=>p.x)).size===fun.folk.length&&fun.folk.every(p=>Math.abs(p.x)<W/2-12)"
    assert js(fair)
    js("give(false)")
    assert js("fun.misses===1 && fun.state==='ask'")
    js("save.cash=0;save.tray=0")
    crowd = []
    for n in range(6):
        assert js("until('ask')") == "ask" and js(fair)
        crowd.append(js("fun.folk.length"))
        js("paint(performance.now(),.016);while(fun.state==='ask')give(true)")
    assert crowd == [3, 3, 4, 4, 5, 5]
    assert js("fun.state==='over' && stat('whose')===6 && Math.abs(save.cash/(perSecond()*90)-1)<.01 && trayLeft()>590")
    # Again right away is fine, but the tips take a rest. Three mix-ups end it.
    tab.locator("#fun").get_by_role("button", name="Again").click()
    assert js("fun.kind==='whose' && fun.round===1")
    js("save.cash=0;until('ask');while(fun.state==='ask')give(true);until('ask');give(false);give(false);give(false)")
    assert js("fun.state==='over' && fun.done===1 && save.cash===0 && stat('whose')===6")
    tab.locator("#fun").get_by_role("button", name="Done").click()
    assert js("fun===null && home")
    # All of it survives a save and load, and nonsense is put right.
    assert js("(()=>{const s=revive(JSON.stringify({...save,tray:'x',dug:null}));return s.tray===0&&s.dug===0&&revive(JSON.stringify(save)).tray===save.tray})()")
    print("Special beans, digging, friends, tapping along and Who ordered what passed")
