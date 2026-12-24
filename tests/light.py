"""Edge light, wet ground, the hours of the day, wind, cloth, drinks and the wardrobe."""
from game import game

START = """features.forEach(([id])=>unlockFeature(id));save.lv=[9,9,9,9,9,9,9,9,9,9];save.sky='night';save.shop=12;lastIntro=1e12;familyAt=1e12;nextShift=1e12;
    save.stats.cups=900;openShop();nextArrival=1e12;page()"""

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    js(START)

    # Lamps hang overhead, so their light never jumps sides as you walk, and it's only where there are lamps.
    assert js("[edgeFor(-50),edgeFor(0),edgeFor(50)]") == ["warm-c", "warm-c", "warm-c"]
    # It sits on head and shoulders: hands and feet that swing don't twinkle.
    assert js("""(()=>{edgeNow='';const m=()=>stamp('rimtest',0,100,[-24,-64,48,68],n=>figure(n,lookOf(3),walkPose(.2)));m();const img=models.get('rimtest'),px=(i)=>i.getContext('2d').getImageData(0,0,48,68).data,a=px(inShade(img));
        edgeNow='warm-c';const b=px(inShade(img));edgeNow='';let high=0,low=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])i/4/48<44?high++:low++;return high>60&&!low})()""")
    assert js("(()=>{save.shop=2;const e=edgeFor(50);save.shop=12;return e})()") == "moon-l"
    assert js("(()=>{save.sky='day';const e=edgeFor(50);save.sky='night';return e})()") == ""
    lit = """(()=>{const m=()=>stamp('edgetest',0,100,[-17,-57,34,60],n=>figure(n,lookOf(0),rest));shadeNow='night';edgeNow='';m();const img=models.get('edgetest');
        const plain=inShade(img).toDataURL();edgeNow='warm-c';const warm=inShade(img).toDataURL();edgeNow='';const again=inShade(img).toDataURL();shadeNow='';return [plain!==warm,plain===again]})()"""
    assert js(lit) == [True, True]

    # Wet ground dries out completely, and draws at every stage.
    assert js("(()=>{const a=()=>pool.sheet.getContext('2d').getImageData(0,0,W,60).data.some(v=>v);c=ctx;layers.fade=1;for(const w of [.2,.6,1]){wetNow=w;pool.at=0;water(3)}const wet=a();wetNow=0;return wet})()")
    assert js("(()=>{const f=fine;c=ctx;wetNow=1;pool.at=0;water(4);wetNow=0;return fine===f&&c===ctx})()")

    # Mornings are soft, afternoons turn gold, and noon is neither.
    clock = "((t)=>{const n=Date.now;save.sky='auto';Date.now=()=>280000*6e6+t*1000;const h=hours();Date.now=n;return [h.morning,h.late]})"
    assert js(clock + "(0)")[0] > 0.95 and js(clock + "(60)") == [0, 0] and js(clock + "(129)")[1] > 0.95
    assert js(clock + "(150)") == [0, 0]
    js("save.sky='day';page()")

    # The breeze comes and goes, never indoors or on the Moon, and leaves nothing out of place.
    assert js("(()=>{let hi=0,lo=1;for(airTime=0;airTime<60;airTime+=.5){const v=gust(0);hi=Math.max(hi,v);lo=Math.min(lo,v)}return hi>.7&&lo<.01})()")
    assert js("(()=>{airTime=0;save.place=4;const v=gust(0);save.place=0;return v})()") == 0
    for place in range(5):
        js(f"save.place={place};save.open=0;page()")
        assert js("swaying.back.concat(swaying.front).every(k=>k.img) && planting===''"), place
        assert js("swaying.back.length") <= 14, place
        for sky in ("day", "dusk", "night"):
            js(f"save.sky='{sky}';page();for(let i=0;i<30;i++)paint(i*900,.03)")
    js("save.place=0;save.sky='day';page()")

    # Flags stay whole however hard it blows.
    whole = """(()=>{const g=gust;let bad=0;for(const v of [0,.5,1]){gust=()=>v;for(airTime=0;airTime<4;airTime+=.3){bunting();
        for(const [k,i] of models)if(k.startsWith('flag')){const d=i.getContext('2d').getImageData(0,0,20,10).data;let n=0;for(let j=3;j<d.length;j+=4)n+=d[j]>0;if(n<16)bad++}}}gust=g;return bad})()"""
    assert js(whole) == 0

    # Cloth: every outfit renders, and folds change with the step.
    assert js("""(()=>{const pic=(id,l,r)=>{const m=new Model();figure(m,lookOf(id),{...rest,footL:l,footR:r});return m.render([-20,-60,40,64]).toDataURL()};
        const parts=(id)=>{const m=new Model();figure(m,lookOf(id),rest);return m.parts.filter(p=>p.weave).length};
        return regulars.every((_,id)=>pic(id,[-4,0],[4,0])!==pic(id,[-4,-3],[4,0]))&&parts(0)>0&&parts(26)>0})()""")

    # Ten drinks, ten looks, full size and in the hand.
    assert js("""['drinkModel','cupModel'].every(k=>{const f=k==='drinkModel'?drinkModel:cupModel;return new Set(stations.map(s=>{const m=new Model();f(m,s[1]);return m.render([-14,-28,29,32]).toDataURL()})).size===10})""")

    # Every apron and sweater is shown worn, without changing what she has on.
    assert js("(()=>{const a=save.apron,b=save.coat,n=new Set([...aprons.map((_,i)=>apronPicture(i)),...sweaters.map((_,i)=>sweaterPicture(i))]).size;return n===aprons.length+sweaters.length&&a===save.apron&&b===save.coat})()")
    js("goHome(true);openPanel('Wardrobe')")
    tab.wait_for_timeout(500)
    assert tab.locator("article .tile img").count() == js("aprons.length+sweaters.length")
    js("closePanel();home=false;page()")

    # Machines in the list keep working, and Next up says the whole thing.
    assert js("(()=>{save.timers[0]=0;const a=machineFrame(0);save.timers[0]=11;const b=machineFrame(0);save.timers[0]=0;return a!==b})()")
    tab.wait_for_timeout(700)
    for width in (320, 390, 412):
        tab.set_viewport_size({"width": width, "height": 780})
        js("for(const [i,n] of [[0,9],[1,9],[2,9]])save.lv[i]=n;nextUp=null;nextShown='';hudNow()")
        assert js("(()=>{const e=document.querySelector('#next span em');return !!e.textContent&&e.scrollWidth<=e.clientWidth+1})()"), width

    # Her room is painted in small steps, to the same picture as all at once.
    assert js("(()=>{shell.key='';let n=0;while(!shellStep())n++;return n>15})()")
    # Eight latte patterns, each with milk in it and room around it, none alike.
    assert js("lattes.map((_,i)=>artMap(i).reduce((a,b)=>a+b)/artSide**2).filter(k=>k<.12||k>.6)") == []
    assert js("new Set(lattes.map((_,i)=>artMap(i).join())).size===lattes.length&&lattes.length===8")

    # While a cup is out, nothing lies over it: messages wait, tips and talk step aside.
    assert js("(()=>{let n=0;while(warmCup())n++;return n<9&&!!cupSet&&models.has('steeljug5')})()")
    js("save.spilt=0;notices.length=0;document.querySelector('aside').className='';notice('Kept for later')")
    assert js("document.querySelector('aside').className") == "show"
    js("startPour('t');pouring.start=performance.now();notice('And this one')")
    hidden = "['aside','#say','#coach'].every(q=>getComputedStyle(document.querySelector(q)).display==='none')"
    assert js(hidden) and js("coachStep()===null && notices.length===2 && !document.querySelector('aside').className")
    for width, height in ((320, 568), (412, 915)):
        tab.set_viewport_size({"width": width, "height": height})
        tab.wait_for_timeout(120)
        js("pouring||startPour('t');pouring.start=performance.now()")
        assert js("cupSpot()[1]+boardSize<floorLine && cupSpot()[1]-boardSize>60"), width
    js("pouring.start=performance.now()-pouring.mid*1000*pouring.round[2];stopPour('t')")
    assert js("latte.good&&notices.length") == 2 and js(hidden)
    js("latte.at-=5000")
    tab.wait_for_timeout(150)
    assert js("!latte && document.querySelector('aside').textContent==='Kept for later'") and not js(hidden)
    # Every way a cup can end draws.
    for end in ("good:true,fill:.7", "fill:.3", "fill:.95", "fill:1.1,spilt:true"):
        js(f"for(const age of [0,.2,.6,1.2]){{latte={{art:3,at:performance.now()-age*1000,zone:[.6,.8],{end}}};c=fxCtx;paintPour();c=ctx}}latte=null;quiet()")
    # Walking: the head keeps its shape between steps, and nothing printed on a shirt floats beside it.
    steps = js("""(()=>{const z=document.createElement('canvas');z.width=70;z.height=70;const g=z.getContext('2d',{willReadFrequently:true}),old=c;
      const shot=(id,f)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,70,70);c=g;g.translate(35,60);guest(id,0,0,'walk',(f+.01)/stepLength,{seconds:1});c=old;return g.getImageData(0,8,70,24).data.slice()};
      const off=(a,b)=>{let best=1e9;for(let dy=-2;dy<=2;dy++){let n=0;for(let y=3;y<21;y++)for(let x=0;x<70;x++){const i=(y*70+x)*4,j=((y+dy)*70+x)*4;if(Math.abs(a[i]-b[j])+Math.abs(a[i+1]-b[j+1])+Math.abs(a[i+2]-b[j+2])>40)n++}best=Math.min(best,n)}return best};
      return [1,3,6,22,27].map(id=>Math.max(...Array.from({length:stepLength},(_,f)=>off(shot(id,f),shot(id,(f+1)%stepLength)))))})()""")
    assert max(steps) < 12, steps
    # A planted foot stays put while the body moves on over it.
    slip = js("""(()=>{const soles=[];const d=c.drawImage,was=c.live;c.live=true;c.drawImage=function(...a){soles.push(a.length===9?a[5]:a[1])};
      for(let i=0;i<20;i++){const go=i/20;soles.length=0;c.save();guest(1,50-go,0,'walk',(3+go*.999)/stepLength,{seconds:1});c.restore();(slips.push(soles.at(-1)+snap(50-go)))}
      delete c.drawImage;c.live=was;return Math.max(...slips)-Math.min(...slips)})()""".replace("const soles=[]", "const soles=[],slips=[]"))
    assert slip < 0.45, slip

    # When the air starts to move, plants are exactly what was painted: nothing jumps in front.
    popped = js("""(()=>{let worst=0;for(const place of [0,1,3])for(const sky of ['day','night'])for(const shop of [0,12]){Object.assign(save,{place,sky,shop});menu=false;paintLayers(false);
      for(const which of ['back','front']){const src=layers[which],z=document.createElement('canvas');z.width=src.width;z.height=src.height;const g=z.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
       const A=g.getImageData(0,0,z.width,z.height).data.slice();for(const q of swaying[which])g.drawImage(cutOut(q,src),q.x+q.area[0]+Math.floor(W/2),q.y+q.area[1]);
       const B=g.getImageData(0,0,z.width,z.height).data;let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])>24)n++;worst=Math.max(worst,n)}}return worst})()""")
    assert popped == 0, popped

    # Kade's flowers never stand in front of a machine or the dripper.
    crowded = js("""(()=>{const bad=[];save.open=0;save.place=0;save.sky='day';for(const [n,shop,staff] of [[1,0,0],[2,0,0],[3,2,0],[5,4,1],[10,12,2]]){save.lv=save.lv.map((_,i)=>i<n?5:0);Object.assign(save,{shop,staff});
      const [x,y]=vaseSpot();for(let i=0;i<n;i++){const m=machineSpot(i);if(m&&Math.abs(m[0]-x)<9+m[2]*.6&&y>m[1]-m[2])bad.push([n,i])}if(y>barTop&&Math.abs(kekeX()-26-x)<16)bad.push([n,'drip'])}return bad})()""")
    assert crowded == [], crowded
    # Taps: the splash and the flying cup draw, and clear up after themselves.
    js("save.lv=save.lv.map((_,i)=>i?0:1);bits=[];for(let i=0;i<5;i++){bloomAt=-1e9;comboAt=-1e9;save.brew=i;tapCart(0,300)}")
    assert js("['bloom','serve','fleck'].every(k=>bits.some(b=>b.kind===k))")
    js("for(let i=0;i<30;i++){moveBits(.05);c=fxCtx;paintBits();c=ctx}")
    assert js("bits.filter(b=>['bloom','serve','fleck'].includes(b.kind)).length") == 0
    print("light ok")
