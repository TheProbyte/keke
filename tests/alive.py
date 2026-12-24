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
    # Nana walks in first and Papa right behind her, whoever of the two was picked; Keke's hearts go up for him.
    assert js("[43,44].map(i=>regulars[i][0]+couples[i]).join()==='Papa6,Jaime27' && lookOf(44).style==='long' && lookOf(44).glasses")
    pair = js("""(()=>{const kept=JSON.stringify(save),seen=new Set();save.place=0;save.santa=dayNumber();save.visits=Object.fromEntries(regulars.map((_,i)=>[i,30]));for(let i=0;i<400;i++){waiting.length=leaving.length=0;lastGuest=undefined;seen.add(nextGuest())}
        waiting.length=0;lastGuest=6;waiting.push({id:6,x:16,readyAt:1e12});const next=nextGuest();waiting.length=0;save=revive(kept);return [seen.has(43),seen.has(6),next,[...seen].join('/')]})()""")
    assert pair[:3] == [False, True, 43], pair
    # Papa says hello by her name the first time, at the stand and in the shop, and not only then.
    for shop in (0, 1):
        said = js("""(o)=>{const kept=JSON.stringify(save);save.open=o;openShop();nextArrival=1e12;closePanel();delete save.stats.papa;Object.keys(save.boosts).forEach(k=>delete save.boosts[k]);lastChat=performance.now();
            waiting.push({id:43,x:(o?register:16)+3,stride:0,readyAt:0,brolly:0,flowers:0,patted:true});let t=performance.now();for(let i=0;i<40&&!waiting[0]?.saying;i++)updateGuests(t+=16,.016);
            const said=waiting[0]?.saying?.text,once=stat('papa');save=revive(kept);openShop();return [said,once]}""", shop)
        assert said == ["There’s my Punkydoo.", 1], said
    assert js("lines[43].every(l=>l.filter(x=>x.includes('Punkydoo')).length>1)")
    # Little ones come with a parent, keep up, answer a tap, and never order.
    assert js("kids.every(k=>regulars[k.of]&&k.says.length>1&&k.about) && lookOf(23).baby")
    js("""(()=>{waiting.length=leaving.length=0;save.staff=0;[34,33].forEach((id,i)=>waiting.push({id,x:90+i*34,stride:0,readyAt:0,special:'',brolly:0,flowers:0}));window.far=0;
        for(let i=0;i<260&&!leaving.length;i++){updateGuests(5e6+i*16,.016);queue(performance.now());for(const p of waiting)for(const k of p.kids||[])if(i>120)far=Math.max(far,Math.abs(k.x-p.x))}})()""")
    assert js("far<30 && [...waiting,...leaving].filter(p=>p.kids).map(p=>p.kids[0].kid.name).sort().join()==='Emry,Harrison'")
    assert js("(()=>{const p=[...waiting,...leaving].find(p=>p.id===33),k=p.kids[0];return greetKid(k.x,guestY()-8)&&p.kidSaying.text.length>2})()")
    js("queue(performance.now());showTalk()")
    # Ezra can't stand still; the others can.
    assert js("""(()=>{waiting.length=leaving.length=0;const p={id:25,x:16,walking:false},seen=new Set();for(let i=0;i<400;i++){guestClock+=.016;kidsAlong(p,.016);seen.add(Math.round(p.kids[0].x))}return seen.size>20})()""")
    # Everybody has a town: a handful at the plaza, a few more with each move, and the
    # made-up guests stay away while their hearts still count.
    assert js("""(()=>{const kept=JSON.stringify(save),sizes=[];for(let p=0;p<6;p++){save.place=p;save.visits=Object.fromEntries(regulars.map((_,i)=>[i,20]));const all=guestPool(true);
        if(all.some(retired)||all.some(i=>regulars[i][8]>p)||new Set(all).size<all.length||all.some(i=>!guestPool().includes(i)))return 'town '+p;sizes.push(all.length)}
        save.place=0;const m=met(),h=allHearts(),who=[...Array(60).keys()].every(n=>regulars[guestFor(n)][8]===0);save=revive(kept);
        return m===regulars.filter(r=>r[8]>=0).length&&h>m*2&&who&&sizes})()""") == [23, 27, 31, 35, 40, 40]
    assert js("Object.entries(couples).every(([a,b])=>regulars[a][8]===regulars[b][8])")

    # Whoever moves takes steps; whoever is held up stands. In the shop the whole line moves up at once.
    slid = js("""(()=>{const draw=guest,seen={},bad=[],kept=JSON.stringify(save);let n=0;guest=(id,x,y,mode)=>{if(floorPass==='mirror')return;const l=seen[id];if(l&&l.n===n-1&&Math.abs(l.x-x)>.06&&Math.abs(l.x-x)<9&&mode!=='walk')bad.push(id+mode);seen[id]={x,n}};
        for(const open of [0,1]){save.open=open;save.lv=Array(10).fill(9);openShop();let at=performance.now();for(n+=9;n%6000<5990;n++){at+=16.7;if(!Object.keys(save.stock).length)save.stock={Mocha:{n:9,v:9}};updateGuests(at,.0167);queue(at)}}
        guest=draw;save=revive(kept);openShop();return bad.slice(0,5)})()""")
    assert slid == [], slid

    # A reflection fades to nothing below the face, and lies under everybody's feet.
    assert js("""(()=>{const order=[],real=[mirrored,litBy],kept=[save.open,save.sky];save.open=1;save.sky='day';mirrored=()=>order.push('m');litBy=()=>order.push('b');waiting.length=leaving.length=0;[34,33,3].forEach((id,i)=>waiting.push({id,x:16+i*34,stride:0,brolly:0,still:1}));for(const p of waiting)kidsAlong(p,.016);queue(1e9);
        [mirrored,litBy]=real;const list=order.join('');const pic=document.createElement('canvas');pic.width=48;pic.height=68;const g=pic.getContext('2d');g.fillRect(0,0,48,68);const keep=c,out=document.createElement('canvas');out.width=48;out.height=68;c=out.getContext('2d');mirrorNow=1;const f=fine;reflect(pic,0,0,[0,-64,48,68],0);mirrorNow=0;c=keep;
        const d=out.getContext('2d').getImageData(20,0,1,68).data,a=[...Array(68).keys()].map(y=>d[y*4+3]);[save.open,save.sky]=kept;waiting.length=0;
        return list==='mmmmmbbbbb'&&a[1]>60&&a.slice(1,26).every((v,i,l)=>!i||v<=l[i-1]+1)&&a[24]<8&&a.slice(27).every(v=>!v)})()""")

    # The shop's front furniture is on the front layer, painted after the people.
    assert js("""(()=>{const kept=JSON.stringify(save);Object.assign(save,{open:1,decor:10});page();paintLayers(false);const has=(l,x,y)=>l.getContext('2d').getImageData(Math.floor(W/2)+x,y,1,1).data[3];const y=Math.min(H-6,Math.max(296,Math.round(floorLine)-5))-20,lamp=Math.ceil(W/2)-6;
        const order=[],s=stampLayer,q=queue;stampLayer=(n)=>order.push(n);queue=()=>order.push('queue');paint(performance.now(),.016);stampLayer=s;queue=q;const ok=has(layers.front,lamp,y)>200&&has(layers.front,0,240)===0&&order.join()==='back,queue,front';save=revive(kept);page();paintLayers(false);return ok})()""")

    # The crew takes turns: one behind the counter, one on the floor, everybody in time.
    # That is before three of them move next door, see bakery.py.
    crew = js("""(()=>{const kept=JSON.stringify(save),seen=new Set(),doubles=[];save.staff=5;save.intros=save.intros.filter(id=>id!=='bakery');for(let i=0;i<900;i++){rota.from=i*1.7;const b=crewAt('bar'),f=crewAt('floor');if(b)seen.add(b.id);if(f)seen.add(f.id);if(b&&b===f)doubles.push(b.id);if(i%9===0){save.open=i%2;barHand(15,i/7,184);floorHand(i/7)}}
        for(const w of crew)if(!(lines[w.id][1].length>1))doubles.push(w.id);save.staff=1;const alone=[...Array(50).keys()].every(i=>{rota.from=i*31;return crewAt('bar').id==='hunter'&&!crewAt('floor')});rota.from=0;save=revive(kept);return [[...seen].sort().join(),doubles.length,alone]})()""")
    assert crew == ["brady,destiny,gabby,hunter,mikayla", 0, True], crew

    # Joe's hair is behind his ear, never beside an eye.
    assert js("""(()=>{const count=(turn)=>{const m=new Model();figure(m,lookOf(35),{...rest,turn});const tones=[.62,.42].map(k=>solid(between(lookOf(35).skin,lookOf(35).thinning,k)));return m.parts.filter(p=>p.kind===3&&tones.includes(p.color)&&p.y>-44).map(p=>p.x)};return [-.8,-.35,.35,.8].every(t=>{const xs=count(t);return xs.length>4&&xs.every(x=>x*Math.sign(t)<-4)})})()""")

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
