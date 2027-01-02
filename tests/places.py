"""The shop's comforts and the first move, the apartment, and the three mini games."""
from game import game

with game() as g:
    tab, js, tap = g.tab, g.js, g.tap
    js("(()=>{features.forEach(([id])=>unlocked(id)||unlockFeature(id));Object.assign(save,{open:1,shop:12,staff:2,cafe:6,decor:0,local:{0:10,1:10,2:10},lv:Array(10).fill(9),cash:1e30,run:1e17});menu=false;openShop();page()})()")

    # Nobody leaves the first town before the shop is finished, and the list says why.
    assert js("pendingBeans()>0 && !shopReady() && travel(1)===0 && save.trips===0")
    js("openPanel('Travel')")
    assert js("document.querySelectorAll('.todo > div').length===7 && document.querySelectorAll('.todo .done').length===5")
    assert js("[...document.querySelectorAll('.town button')].every(b=>b.disabled)")
    js("closePanel()")
    # Every comfort can be bought, shows in the shop and raises sales.
    seen = js("""(()=>{const out=[];for(let i=0;i<comforts.length;i++){const before=perSecond(),u=cartUpgrades().find(u=>u.id==='decor'),look=()=>layers.back.toDataURL()+layers.front.toDataURL(),had=look();
        if(u.name!==comforts[i][0]||!upgradePicture('decor'))out.push('list '+i);buyUpgrade(u);paintLayers(false);
        if(Math.abs(perSecond()/before-1.15)>1e-6)out.push('sales '+i);if(look()===had)out.push('look '+i)}return out})()""")
    assert seen == [], seen
    assert js("!cartUpgrades().some(u=>u.id==='decor')")
    # Then up onto the roof: nobody moves on without the whole terrace, and every piece shows.
    assert js("!shopReady() && travel(1)===0 && underRoof() && cartUpgrades().some(u=>u.id==='terrace')")
    seen = js("""(()=>{const out=[],before=perSecond();buyUpgrade(cartUpgrades().find(u=>u.id==='terrace'));if(!onRoof()||underRoof()||!inside()||Math.abs(perSecond()/before-1.5)>1e-6||stat('roofs')!==1)out.push('terrace');
        closePanel();paintLayers(false);
        for(let i=0;i<roofing.length;i++){const before=perSecond(),u=cartUpgrades().find(u=>u.id==='roof'),look=()=>{paint(performance.now(),.016);return layers.back.toDataURL()+layers.front.toDataURL()+(layers.near?layers.near.toDataURL():'')},had=look();
        if(shopReady())out.push('early '+i);if(u.name!==roofing[i][0]||!upgradePicture('roof'))out.push('list '+i);buyUpgrade(u);paintLayers(false);
        if(Math.abs(perSecond()/before-1.25)>1e-6)out.push('sales '+i);if(look()===had&&i!==3)out.push('look '+i)}return out})()""")
    assert seen == [], seen
    assert js("shopReady() && stat('roofsDone')===1 && !cartUpgrades().some(u=>u.id==='roof'||u.id==='terrace')")
    # Everything up there answers to a finger, and the picture of it is remembered.
    js("for(let x=-90;x<=90;x+=15)for(let y=44;y<310;y+=14)touchRoof(x,y,()=>true)")
    assert js("(()=>{const s=revive(JSON.stringify({...save,open:7,roof:99})),t=revive(JSON.stringify({...save,open:1,roof:5}));return [s.open,s.roof,t.open,t.roof].join()})()") == "2,8,1,0"
    js("openPanel('Travel')")
    assert js("!document.querySelector('.todo') && document.querySelector('.town:nth-of-type(3) button, .town button:not([disabled])')!==null")
    js("closePanel()")
    # Players who already travelled can leave any town as before.
    assert js("(()=>{const kept=[save.trips,save.decor];save.trips=1;save.decor=0;const ok=shopReady();[save.trips,save.decor]=kept;return ok})()")
    js("for(let place=0;place<places.length;place++)for(const sky of ['day','dusk','night']){Object.assign(save,{place,sky,open:2,roof:place%9});paintLayers(false);paint(performance.now(),.016)}Object.assign(save,{place:0,sky:'day',open:1,roof:0})")
    # Every place, light and stage of the shop draws, and people take food along.
    js("for(const place of [0,1,2,3,4])for(const sky of ['day','dusk','night'])for(const decor of [0,5,10]){Object.assign(save,{place,sky,decor});paintLayers(false);paint(performance.now(),.016)}save.place=0;save.sky='day';save.decor=10")
    foods = js("(()=>{const s=new Set();for(let i=0;i<60;i++){save.stats.cups=i;s.add(treatFor(i%9))}return [...s].sort().join()})()")
    assert foods == ",burrito,cookie", foods
    js("(()=>{c=fxCtx;for(const treat of ['cookie','burrito'])for(const mode of ['walk','happy'])for(let k=0;k<1;k+=.12)guest(4,0,200,mode,k,{holding:'Moka',treat});c=ctx})()")

    # Cookies: golden is worth most, burnt nothing, and the next batch takes a while.
    def bake(done):
        js("save.oven=0;save.boosts={};startFun('cookies')")
        js(f"(()=>{{const t={done};fun.bend=0;fun.speed=(t-Math.sin(1.7)*.05);fun.at=performance.now()-1000;pullTray()}})()")
        out = js("[save.boosts.cookies?.mult||0, fun.state, batchLeft()]")
        js("paint(performance.now(),.016);endFun()")
        return out
    golden, soft, burnt = bake(0.69), bake(0.56), bake(1.0)
    assert golden[0] == 1.5 and golden[1] == "over" and golden[2] > 200, golden
    assert soft[0] == 1.2 and burnt[0] == 0 and burnt[2] <= 60, (soft, burnt)
    js("save.oven=Date.now()+60000;startFun('cookies')")
    assert js("fun===null")
    # The oven and the record corner in the shop start their games.
    js("save.oven=0;touchWorld(60,118)")
    assert js("fun?.kind==='cookies' && document.body.classList.contains('fun')")
    tab.locator("#fun").get_by_role("button", name="Leave game").click()
    assert js("fun===null && document.querySelector('#fun').hidden")

    # The needle: a miss gets another go, a hit plays the song that was picked.
    js("startFun('needle')")
    tab.get_by_role("button", name="Next song", exact=True).click()
    song = js("fun.song")
    js("fun.groove=needleReach(performance.now())>43?20:66;dropNeedle()")
    assert js("fun.state==='down' && !save.boosts.record")
    js("fun.dropped-=2000;paint(performance.now(),.016)")
    assert js("fun.state==='ready'")
    js("fun.groove=needleReach(performance.now());dropNeedle()")
    assert js("fun.state==='over' && save.boosts.record.mult===1.2") and js("save.song") == song
    js("hudNow()")
    tab.locator("#fun").get_by_role("button", name="Done").click()

    # Fetch: a real pull with the finger, three hits pay one Dream Point a day.
    js("save.items=[];save.moved=0;home=true;comeHome();page();openPanel('Play')")
    tap("Play Fetch with Lulu")
    dp = js("save.dp")
    tab.wait_for_timeout(300)
    tab.mouse.move(200, 600)
    tab.mouse.down()
    tab.mouse.move(200, 700, steps=4)
    assert js("fun.pull[1]>30")
    tab.mouse.up()
    assert js("fun.state==='fly' && fun.throws===1")
    def rounds():
        js("""(()=>{let n=0;while(fun.state!=='over'&&n++<4000){if(fun.state==='ready'){const [x,d]=ringAt();fun.pull=[-x/1.25,d*92];throwBall()}
            if(fun.state==='fly')fun.ball.at-=2000;fetchStep(.05,performance.now())}})()""")
    rounds()
    assert js("fun.hits>=4 && fun.throws===5") and js("save.dp") == dp + 1
    tab.locator("#fun").get_by_role("button", name="Again").click()
    rounds()
    assert js("save.dp") == dp + 1
    # Android's back button leaves the game first.
    assert js("goBack() && fun===null && home")

    # The apartment opens once the old room is complete, with nothing in it.
    js("openPanel('Furnish')")
    assert js("!document.querySelector('article').textContent.includes('Move into')")
    js("save.items=furniture.map((_,i)=>i);save.dp=200;openPanel('Furnish')")
    tap("Move into the apartment")
    tab.wait_for_function("save.moved===1 && document.querySelector('#wipe').hidden", timeout=8000)
    assert js("atFlat() && save.flat.length===0 && kadeHome && !seated() && flatPieces.length===flatCount && flatOrder.length===flatCount")
    empty = js("layers.back.toDataURL().length")
    js("openPanel('Furnish')")
    js("document.querySelector('article .row button').click()")
    assert js("save.flat.join()==='0'")
    js("closePanel()")
    # Every piece draws something, hangs on screen and answers a tap.
    odd = js("""(()=>{const bad=[];for(let i=0;i<flatCount;i++){const [bx,by,w,h]=flatHome.box[i],m=new Model();flatHome.models[i](m);const img=m.render(flatHome.box[i]),d=img.getContext('2d').getImageData(0,0,img.width,img.height).data;
        let n=0,edge=0;for(let k=3;k<d.length;k+=4)if(d[k]>60){n++;const x=(k>>2)%img.width,y=Math.floor((k>>2)/img.width);if(x===0||y===0||x===img.width-1||y===img.height-1)edge++}
        if(n<60)bad.push('empty '+i);if(edge>2&&i!==20)bad.push('cut '+i+' '+edge)}return bad})()""")
    assert odd == [], odd
    js("save.flat=[...Array(flatCount).keys()];paintLayers(false)")
    assert js("layers.back.toDataURL().length") > empty
    found = js("(()=>{const s=new Set();for(let y=64;y<322;y+=2)for(let x=-90;x<90;x+=2){const i=pieceAt(x,y);if(i!==undefined)s.add(i)}return [...Array(flatCount).keys()].filter(i=>i!==16&&!s.has(i))})()")
    assert found == [], found
    js("for(let y=70;y<322;y+=8)for(let x=-88;x<90;x+=8){tapRoom(x,y);endFun();paint(performance.now(),.016)}setLights(true)")
    js("for(const sky of ['day','dusk','night'])for(const on of [true,false]){save.sky=sky;setLights(on);dimAt-=5000;paintLayers(false);paint(performance.now(),.016)}setLights(true)")
    # All three of them are there every single time.
    assert js("(()=>{save.boosts={};for(let i=0;i<30;i++){comeHome();if(!kadeHome)return false}return true})()")
    # The old room is one tap away, just as it was.
    tab.locator("#visit").click()
    assert js("!atFlat() && save.items.length===18 && document.querySelector('#visit').textContent.includes('Apartment')")
    js("for(let y=70;y<300;y+=14)for(let x=-88;x<90;x+=14)tapRoom(x,y);paint(performance.now(),.016)")
    tab.locator("#visit").click()
    assert js("atFlat()")
    # It all survives a restart, and a damaged list is cleaned up.
    assert js("(()=>{const s=revive(JSON.stringify({...save,flat:[0,0,99,'x',3],decor:55,moved:1}));return s.flat.join()==='0,3'&&s.decor===10&&s.moved===1})()")
    assert js("(()=>{const s=revive(JSON.stringify({...save,open:1,wear:[0],apron:0,stats:{}}));return aprons[s.apron][0]==='Origin cream'})()")
    # Every town has its own shop: wall, mural, window and trees, with and without the comforts.
    for comforts in (0, 10):
        looks = js("(d)=>{slide=null;arrive(false);menu=false;closePanel();save.sky='day';save.decor=d;save.cafe=6;save.shop=12;save.open=save.stats.opened=1;const s=[];for(save.place=0;save.place<5;save.place++){paintLayers(false);const g=layers.back.getContext('2d'),m=Math.floor(W/2);s.push([[0,96,20,3],[-10,barTop+12,20,14],[-60,74,8,30]].map(([x,y,w,h])=>[...g.getImageData(m+x,y,w,h).data].reduce((a,b)=>(a*31+b)%1000003,7)).join())}save.place=0;return s}", comforts)
        assert len(set(looks)) == 5 and len({x.split(",")[0] for x in looks}) == 5, looks
        if comforts: assert len({x.split(",")[1] for x in looks}) == 5, looks
    print("The shop's comforts, first move, apartment and mini games passed")
