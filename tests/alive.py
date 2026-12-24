"""Drifting clouds, machines at work, what people do while they wait, and the newest regulars."""
from game import game

START = """features.forEach(([id])=>unlockFeature(id));save.lv=[9,9,9,9,9,9,9,9,9,9];save.sky='day';lastIntro=1e12;familyAt=1e12;nextShift=1e12;
    save.stats.cups=900;openShop();nextArrival=1e12;guestClock=0;save.flowers={day:dayNumber()-1,kind:0};page()"""

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js(START)

    # Everybody has a look, a habit that draws in every frame, and lines that fit.
    assert js("looks.length===regulars.length && regulars.every((r,i)=>r[9].length===3 && lines[i][0].length>1 && lines[i][1].length>1)")
    assert js("[27,28].map(i=>regulars[i][0])") == ["Terry", "Ben"]
    assert js("lookOf(27).bionic && lookOf(27).style==='none' && lookOf(28).outfit==='puffer'")
    assert js("lines.hunter[1].some(t=>t.startsWith('It’s hot as'))")
    missing = """regulars.map((_,id)=>id).filter(id=>{const at=habitEvery(id)*60-id*3.7;let same=0;
        for(let f=0;f<8;f++){const h=habitOf(id,at+f/6.2+.02);if(!h||h.f!==f)return true;guest(id,0,250,'idle',0,{seconds:at+f/6.2+.02});if(JSON.stringify(h.pose).includes('NaN'))return true}
        return !!habitOf(id,at+habitLength+1)})"""
    assert js(missing) == []
    # Somebody carrying something keeps their hands to themselves.
    js("guest(4,0,250,'idle',0,{seconds:habitEvery(4)*60-4*3.7+.1,holding:'Matcha'})")

    # The newest ones: couples that hold, looks that differ, and a drink of one's own.
    assert js("Object.entries(couples).every(([a,b])=>couples[b]==a) && ['Gail','Amber'].map(n=>regulars.findIndex(r=>r[0]===n)).every((id,i,l)=>couples[id]===l[1-i])")
    assert js("theirDrink(32,'Matcha',{})==='Beer' && !hot('Beer')")
    js("save.decor=10;for(const id of ['santa',32,36,39,23,42])for(const mode of ['walk','happy','idle','order','look'])for(let k=0;k<1;k+=.12)guest(id,0,250,mode,k,{holding:mode==='happy'||mode==='walk'?theirDrink(id,'Matcha',{}):null,treat:treatFor(id),brolly:k>.5?3:0,seconds:k*9});speech(0,200,'Beer')")
    # Little ones come with a parent, keep up, answer a tap, and never order.
    assert js("kids.every(k=>regulars[k.of]&&k.says.length>1&&k.about) && lookOf(23).baby")
    js("""(()=>{waiting.length=leaving.length=0;save.staff=0;[34,33].forEach((id,i)=>waiting.push({id,x:90+i*34,stride:0,readyAt:0,special:'',brolly:0,flowers:0}));window.far=0;
        for(let i=0;i<260&&!leaving.length;i++){updateGuests(5e6+i*16,.016);queue(performance.now());for(const p of waiting)for(const k of p.kids||[])if(i>120)far=Math.max(far,Math.abs(k.x-p.x))}})()""")
    assert js("far<30 && [...waiting,...leaving].filter(p=>p.kids).map(p=>p.kids[0].kid.name).sort().join()==='Emry,Harrison'")
    assert js("(()=>{const p=[...waiting,...leaving].find(p=>p.id===33),k=p.kids[0];return greetKid(k.x,guestY()-8)&&p.kidSaying.text.length>2})()")
    js("queue(performance.now());showTalk()")
    # Ezra can't stand still; the others can.
    assert js("""(()=>{waiting.length=leaving.length=0;const p={id:25,x:16,walking:false},seen=new Set();for(let i=0;i<400;i++){guestClock+=.016;kidsAlong(p,.016);seen.add(Math.round(p.kids[0].x))}return seen.size>20})()""")
    # Santa: December only, once a day, and he pays in presents.
    assert js("""(()=>{const R=Date;let day='2026-12-20T12:00';window.Date=class extends R{constructor(...a){super(...(a.length?a:[day]))}static now(){return new R(day).getTime()}};
        save.santa=0;const dec=santaDue();day='2026-07-20T12:00';const july=santaDue();day='2026-12-20T12:00';const dp=save.dp;santaGift(0);const once=save.dp===dp+1&&!santaDue();window.Date=R;return dec&&!july&&once})()""")
    # Cindy tips a lot, so she stays away for a while after.
    assert js("(()=>{save.tipped=0;const due=cindyDue(),had=save.cash;bigTip(0);return due&&save.cash>had&&!cindyDue()&&![...Array(200)].some(()=>nextGuest()===42)})()")
    js("waiting.length=leaving.length=0")

    # Her dad turns up early, and before the town folk.
    assert js("(()=>{const v=save.visits;save.visits={};save.stats.cups=900;const p=guestPool(true);save.visits=v;return p.includes(27)})()")
    # An older save simply hasn't met them yet.
    assert js("(()=>{const o=JSON.parse(JSON.stringify(save));o.visits={0:12};const n=revive(JSON.stringify(o));return n.visits[0]===12&&!n.visits[27]})()")

    # Every machine draws at every stage, and looks different along the way.
    assert js("""stations.map((_,i)=>i).filter(i=>{const seen=new Set();for(let k=0;k<8;k++){save.timers[i]=stations[i][2]*(k+.5)/8;machineLive(i,0,200,1,k*1.7);
        const m=new Model();machineModel(m,i,k,i===7||i===9?k%5:0);seen.add(JSON.stringify(m.parts))}return seen.size<2})""") == []
    js("for(let i=0;i<10;i++)save.timers[i]=0")

    # Clouds drift behind the town, in sky and nowhere else.
    for place in range(4):
        js(f"save.place={place};save.open=0;page()")
        assert js("heaven.clouds.length>0 && !!heaven.mask"), place
        assert js("(()=>{const at=s=>{driftClouds(s);return heaven.key};return at(1)!==at(30)})()"), place
        ground = """(()=>{const d=heaven.sheet.getContext('2d').getImageData(0,0,heaven.sheet.width,heaven.sheet.height).data,
            m=heaven.mask.getContext('2d').getImageData(0,0,W,150).data;
            for(let y=0;y<150;y++)for(let x=0;x<W;x++)if(!m[(y*W+x)*4+3]&&d[((y*fine)*heaven.sheet.width+x*fine)*4+3])return false;return true})()"""
        assert js(ground), place
    js("save.place=4;page()")
    assert js("heaven.clouds.length===0")
    # Dusk comes slowly, and the old clouds go with the old light.
    js("save.place=0;page();driftClouds(3);save.sky='dusk';paintLayers(true)")
    assert js("!!heaven.old")
    js("driftClouds(3,.5);driftClouds(3,1)")
    assert js("heaven.old===null")

    # A juice break, at the counter and at home; Lulu stretches and scratches.
    js("for(let f=0;f<4;f++)stamp('t'+f,0,100,[-34,-60,68,62],m=>kekeModel(m,'juice',f,false))")
    assert js("(()=>{let n=0;for(let s=0;s<380;s+=.25)if(kekePose(1e13,s)[0]==='juice')n++;return n>4&&n<60})()")
    js("for(const mood of ['stretch','scratch'])for(let f=0;f<8;f++)stamp(mood+f,0,100,[-22,-36,46,40],m=>dogModel(m,mood,f,false))")

    # And all of it at once, in every light.
    for sky in ("day", "dusk", "night"):
        js(f"save.sky='{sky}';page();for(let i=0;i<60;i++)paint(i*400,.03)")
    print("alive ok")
