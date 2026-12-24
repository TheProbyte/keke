"""Keke's people: what they say, who comes with whom, Kade's note, Eric's photos, and her room."""
from game import game

CLOCK = """(()=>{const R=Date;window.at=new R(2026,8,16,12).getTime();
    window.Date=class extends R{constructor(...a){a.length?super(...a):super(at)}};Date.now=()=>at;
    window.go=(m,d)=>{at=new R(2026,m-1,d,12).getTime();planned={at:-1};save.time=at}})()"""

with game(init=CLOCK, plain_day=False) as g:
    js, tap, tab = g.js, g.tap, g.tab
    g.play()
    # Everybody has something to say, in letters the game can draw, short enough for a bubble.
    assert js("[...regulars.keys(),'critic'].filter(id=>!(lines[id]?.[0].length>1&&lines[id][1].length>1))") == []
    assert js("[...new Set(Object.values(lines).flat(2).concat(Object.values(dayNotes),captions).join(''))].filter(ch=>ch!==' '&&!(ch in type))") == []
    assert js("Object.values(lines).flat(2).concat(Object.values(dayNotes)).filter(t=>t.length>62)") == []
    # Never the same line twice running.
    assert js("(()=>{let last;for(let i=0;i<200;i++){const x=lineFor(8,1);if(x===last)return false;last=x}return true})()")
    js("features.forEach(([id])=>id!=='bakery'&&unlockFeature(id));save.lv=[9,9,9,9,9,9,9,0,0,0];save.sky='day';save.staff=2;lastIntro=1e12;page()")
    # One small bubble, whoever talks, and it closes with the next voice or a menu.
    js("openShop();nextArrival=1e12;waiting.push({id:7,x:16,readyAt:1e12},{id:8,x:49,readyAt:1e12});speakUp(waiting[0],performance.now());speakUp(waiting[1],performance.now())")
    assert js("waiting.filter(p=>p.saying.until>performance.now()).length") == 1
    tab.wait_for_selector("#say:not([hidden])")
    box = tab.locator("#say").bounding_box()
    assert box["width"] <= 160 and box["height"] <= 60 and box["x"] >= 0
    js("openPanel('Goals')")
    tab.wait_for_function("document.querySelector('#say').hidden")
    js("closePanel()")
    # Small talk leaves long gaps and stops in a rush.
    assert js("(()=>{lastChat=performance.now();const soon=[...Array(50)].some(()=>chatty(performance.now()));lastChat=-1e9;const later=[...Array(50)].some(()=>chatty(performance.now()));boost('rush',3,20);const rush=[...Array(50)].some(()=>chatty(performance.now()));delete save.boosts.rush;return !soon&&later&&!rush})()")
    # Tapping adds up under the total, with a coin for the jar each time and no numbers in the way.
    js("bits=[];window.c0=save.cash;for(let i=0;i<30;i++){comboAt=0;tapCart(0,150)}hudNow()")
    assert js("bits.filter(b=>b.kind==='text').length===0 && bits.filter(b=>b.kind==='penny').length===30")
    # What one tap is worth is always on show, and matches what a tap pays.
    assert js("(()=>{const el=document.querySelector('#cash i');return el.textContent==='+'+cash(tapValue())+' per tap' && Math.abs(save.cash-c0-30*tapValue())<1e-6*save.cash})()")
    tab.wait_for_function("jar.coins>0")
    # A sale never puts a number over anybody's head.
    js("bits=[];sale({paid:5},16)")
    assert js("bits.every(b=>b.kind!=='text')")
    # Every spot in the stand and the shop answers a touch, and every upgrade shows.
    for shop in ("save.shop=12;save.open=0", "save.open=1;save.cafe=6"):
        js("(()=>{window.kept=JSON.stringify(save);" + shop + ";save.staff=2;save.lv=Array(10).fill(9);page()})()")
        hits = js("""(()=>{let n=0;for(let y=0;y<330;y+=9)for(let x=-88;x<90;x+=9)if(touchWorld(x,y))n++;
            [...Array(10).keys()].forEach(upgraded);['shop','staff','kettle','grip','rank','cafe','open','recipe2'].forEach(upgraded);return n})()""")
        assert hits > 60, hits
        tab.wait_for_timeout(500)
        js("(()=>{save=JSON.parse(kept);bits=[];waved.at=-1e9;openShop();page()})()")
    # People keep their distance, coming and going.
    near = js("""(()=>{let low=99,t=performance.now();waiting.length=leaving.length=0;nextArrival=0;save.lv=Array(10).fill(9);
        for(let i=0;i<9000;i++){t+=33;save.stock={Latte:{n:1,v:1}};updateGuests(t,.033);const all=[...leaving,...waiting].map(p=>p.x).sort((a,b)=>a-b);
          for(let k=1;k<all.length;k++)low=Math.min(low,all[k]-all[k-1])}
        save=JSON.parse(kept);openShop();return low})()""")
    assert near > 24, near

    # They speak when they order, and again on every tap.
    js("""openShop();nextArrival=1e12;waiting.push({id:7,x:60,stride:0,readyAt:0,brolly:0});window.realRandom=Math.random;Math.random=()=>0.3;lastChat=-1e9;
        window.T=performance.now();for(let i=0;i<60&&!waiting[0].readyAt;i++)updateGuests(T+=50,.05)""")
    assert js("lines[7][0].includes(waiting[0].saying.text)")
    js("greet(waiting[0].x,guestY()-20);waiting[0].saying.until=0;greet(waiting[0].x,guestY()-20)")
    assert js("lines[7][1].includes(waiting[0].saying.text) && save.visits[7]===1")
    js("tapStaff(15,barTop-20)")
    assert js("lines.hunter[1].includes(staffTalk.hunter.text)")
    js("tapStaff(...floorSpot().map((v,i)=>v-i*10))")
    assert js("!staffTalk.hunter && lines.destiny[1].includes(staffTalk.destiny.text)")

    # Couples walk in one after the other.
    assert js("(()=>{Math.random=realRandom;save.today={day:dayKey(),done:1};openShop();lastGuest=22;waiting.push({id:22,x:16,stride:0,readyAt:1e12,brolly:0});const ok=withPartner()&&nextGuest()===23;openShop();return ok})()")
    # Annie takes her time and Nana doesn't, but nobody walks through anybody.
    assert js("""(()=>{openShop();nextArrival=1e12;waiting.push({id:21,x:100,stride:0,readyAt:0,brolly:0},{id:6,x:125,stride:0,readyAt:0,brolly:0});
        let gap=99,t=performance.now();for(let i=0;i<90;i++){updateGuests(t+=16,.016);gap=Math.min(gap,waiting[1].x-waiting[0].x)}return gap>=17.9&&waiting[0].x>16})()""")

    # On live music day Meghan sings, so she isn't in line too.
    js("for(let i=0;i<21&&today()!=='music';i++){at+=864e5;planned={at:-1}}save.time=at")
    assert js("today()==='music' && !guestPool(true).includes(0)")

    # Christmas: Kade comes by with a note, once, and the day's sheet keeps it.
    js("go(12,25);openShop();save.today={day:dayKey(),done:0};window.first=[nextGuest(),specialGuest()]")
    assert js("first") == [3, 3]
    js("window.kade={id:3};speakUp(kade,0,0)")
    assert js("kade.saying.text") == "Merry Christmas my love :) Hope you have the best day!"
    # It counts once it has been on screen a while, and never behind a menu.
    js("panel='x';for(let i=0;i<300;i++)noteSeen(kade,1/60);panel=''")
    assert js("hasNote(3)")
    js("for(let i=0;i<200;i++)noteSeen(kade,1/60)")
    assert not js("hasNote(3)") and js("specialGuest()") != 3
    js("openPanel('Today')")
    assert "Merry Christmas my love :)" in tab.inner_text("article")
    js("closePanel();go(12,26)")
    assert js("noteToday()") is None

    # Eric takes a photo now and then, never a burst, and the album draws them.
    js("save.photos=[];takePhoto([26,3,2,1]);takePhoto([4])")
    assert js("save.photos.length===1 && save.photos[0].who.join()==='3,2'")
    js("at+=13*60e3;save.time=at;save.open=1;takePhoto([]);save.open=0;openPanel('Guests')")
    tap("Photos by Eric (2)")
    assert tab.locator(".polaroid img").count() == 2 and js("shadeNow===''||typeof shadeNow==='string'")
    assert js("(()=>{const p=revive(JSON.stringify({...save,photos:[{at:'x'},{at:5,who:[1,99,'<b>'],place:0,text:'9'},null]})).photos;return p.length===1&&p[0].who.join()==='1'&&p[0].text===1})()")
    js("closePanel()")

    # Machines: only the main one on the counter, everything else on its own spot.
    assert js("mainMachine()===6 && racked().join()==='1,2,3,4'")

    # Her room: every piece draws, hangs on screen and answers a tap.
    js("home=true;page()")
    assert js("furniture.length===furnitureModels.length && furnitureModels.length===furnitureBox.length && furnitureSpot.length===furniture.length && [...furnitureOrder].sort((a,b)=>a-b).every((v,i)=>v===i)")
    js("paint(performance.now(),.016);save.items=furniture.map((_,i)=>i);paint(performance.now(),.016)")
    js("tapRoom(-56,200)")
    assert js("!lampOn")
    js("tapRoom(-56,200);tapRoom(-36,92)")
    assert js("lampOn && !lipsOn")
    js("tapRoom(3,220)")
    assert js("performance.now()-waveAt<200")
    pets = js("stat('pets')")
    js("tapRoom(...roomDog().map((v,i)=>v-i*8))")
    assert js("stat('pets')") == pets + 1
    js("for(let i=0;i<40;i++)paint(performance.now()+i*1000,.016)")
    # Lulu walks to her bed to sleep, and gets up again when petted.
    js("home=false;page();Object.assign(lulu,{mood:'walk',tired:true,inBed:false,to:bedSpot()[0],x:bedSpot()[0]+6});for(let i=0;i<40;i++)moveDog(.05,1)")
    assert js("lulu.mood==='nap' && lulu.inBed && Math.abs(lulu.y-bedSpot()[1]+2)<.1")
    js("petDog();for(let i=0;i<9;i++)moveDog(.05,1e9)")
    assert js("lulu.mood!=='nap' && !lulu.inBed && lulu.y>bedSpot()[1]")
    # Windows: dark by day, some lit at night, in every town, season and weather.
    js("""window.keep=[save.place,save.sky,season,today,save.open];save.open=0;window.lit=[];
        for(const p of places.keys())for(const sky of ['day','night'])for(const m of ['winter','spring','summer','autumn']){
          save.place=p;save.sky=sky;season=()=>m;layers.seen='';paint(performance.now(),.016);
          if(p===0&&m==='spring')lit.push([panes.length,[...Array(200)].filter((_,i)=>panes.some((_,j)=>windowOn(j,i*20))).length])}""")
    assert js("lit[0][0]>=5 && lit[0][1]===0 && lit[1][1]>100"), js("lit")
    js("[save.place,save.sky,season,today,save.open]=keep;home=true;page()")
    # Puddles fill in the rain and dry up afterwards.
    assert js("""(()=>{const now=Date.now,s=season,p=save.place,o=save.open;season=()=>'spring';save.place=0;save.open=0;
        const at=t=>{Date.now=()=>(430*4e6+t)*1000;const w=wetness();paint(performance.now(),.016);return w};
        home=false;const w=[at(200),at(rainFrom()+7),at(rainFrom()+40),at(30),at(70)];Date.now=now;season=s;save.place=p;save.open=o;home=true;
        return w[0]===0&&w[1]>.3&&w[1]<.7&&w[2]===1&&w[3]===.5&&w[4]===0})()""")
    # Each piece moves on its own: nothing of it is left behind on the wall.
    js("save.items=furniture.map((_,i)=>i);home=true;kadeHome=true;page()")
    left = js("""(()=>{const bad=[];for(const i of Object.keys(moveKind).map(Number)){movePiece(i);const [x,y]=furnitureSpot[i],[a,b,w,h]=furnitureBox[i],
        bit=k=>k.getContext('2d').getImageData(Math.floor(W/2)+Math.round(x+a),Math.round(y+b),Math.ceil(w),Math.ceil(h)).data.join();
        if(!roomMove.under||bit(roomMove.under)===bit(layers.back))bad.push(i);paintMove(roomMove.at+200)}return bad})()""")
    assert left == [], left
    for i in range(18):
        js("([x,y])=>tapRoom(x,y)", js("i=>[furnitureSpot[i][0],furnitureSpot[i][1]+furnitureBox[i][1]+furnitureBox[i][3]/2]", i))
        js("paintRoom(performance.now()/1000,.03)")
    # Kade keeps her company, and answers when tapped.
    js("danceAt=-1e9;kadeSays=null;tapRoom(kadeSeat(),seatY(1)-20)")
    assert js("cosyLines.includes(kadeSays.text) || kadeSays.text===noteToday()")
    # The page follows the finger. Far enough or fast enough and it goes over; else it springs back.
    js("features.forEach(([id])=>id!=='bakery'&&unlockFeature(id));goHome(false)")
    tab.wait_for_function("!slide && !home")
    cdp = tab.context.new_cdp_session(tab)

    def finger(kind, x=None, y=430):
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": [] if x is None else [{"x": x, "y": y}]})

    def drag(start, end, down=0, lift=True):
        finger("Start", start)
        for i in range(1, 9):
            finger("Move", start + (end - start) * i / 8, 430 + down * i / 8)
        if lift:
            finger("End")

    # Half way across, both places are on screen, exactly under the finger.
    drag(330, 180, lift=False)
    tab.wait_for_timeout(60)
    assert js("slide.held && !home && Math.abs(slide.x+150*7/8)<16"), js("slide.x")
    x = js("slide.x")
    finger("Move", 160)
    tab.wait_for_function("x=>Math.abs(slide.x-x+20)<2", arg=x)
    finger("Move", 120)
    finger("End")
    tab.wait_for_function("!slide && home")
    assert js("document.querySelector('footer').style.transform===''")
    taps = js("stat('taps')")
    drag(120, 300)
    tab.wait_for_function("!slide && !home")
    assert js("stat('taps')") == taps
    # A small move, one that goes down, and a change of mind all stay put.
    for a, b, down in ((200, 209, 0), (200, 230, 250)):
        drag(a, b, down)
        assert js("!slide && !home")
    drag(300, 220, lift=False)
    tab.wait_for_timeout(150)
    finger("Move", 219)
    finger("End")
    tab.wait_for_function("!slide")
    assert not js("home")
    # Two fingers tapping away never pull the page along, and every tap counts.
    def fingers(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": [{"x": x, "y": 430, "id": i} for i, x in points]})

    js("comboAt=crowded=-1e9;window.pulled=0;window.begin0=beginSlide;beginSlide=()=>{pulled++;begin0()};0")
    taps = js("stat('taps')")
    for i in range(12):
        fingers("Start", (0, 100))
        tab.wait_for_timeout(45)
        fingers("Start", (0, 100), (1, 300))
        fingers("Move", (0, 106), (1, 292))
        tab.wait_for_timeout(45)
        fingers("End", (0, 106))
        fingers("End")
    assert js("!slide && !home && pulled===0"), js("[!!slide,home,pulled]")
    assert js("stat('taps')") - taps == 24, js("stat('taps')") - taps
    # Sloppy quick taps with one finger stay put as well, and a real swipe still goes over.
    for i in range(8):
        drag(200, 240)
    assert js("!home && pulled===0"), js("pulled")
    # A page already on the move goes back when a second finger lands.
    js("comboAt=crowded=-1e9")
    drag(200, 150, lift=False)
    assert js("slide.held")
    fingers("Start", (0, 150), (1, 300))
    assert js("!slide.held && slide.goal===0")
    fingers("End")
    tab.wait_for_function("!slide")
    assert not js("home")
    js("beginSlide=begin0;comboAt=crowded=-1e9")
    # Holding brews: slowly, then faster, faster still with upgrades, and without a sound.
    js("save.boosts={};save.grip=0;window.heard=0;window.tap0=sfx.tap;sfx.tap=()=>heard++;0")
    pace = []
    for grip in (0, 6):
        js("(g)=>{save.grip=g;comboAt=-1e9}", grip)
        finger("Start", 200)
        tab.wait_for_function("!!steady")
        first = js("holdPace()")
        a, sounds = js("[stat('taps'),heard]")
        tab.wait_for_timeout(1500)
        pace.append(js("stat('taps')") - a)
        assert js("holdPace()") > first and js("heard") == sounds
        # A finger that is brewing doesn't pull the page.
        finger("Move", 320)
        assert js("!slide && !!steady")
        finger("End")
        assert js("!steady")
        a = js("stat('taps')")
        tab.wait_for_timeout(250)
        assert js("stat('taps')") == a
    assert 1 <= pace[0] <= 3 and pace[1] >= 7, pace
    # A second thumb only counts once she has learned to use both hands.
    for grip, hands in ((3, 1), (4, 2)):
        js("(g)=>{save.grip=g;comboAt=-1e9}", grip)
        fingers("Start", (0, 100))
        fingers("Start", (0, 100), (1, 300))
        tab.wait_for_timeout(700)
        assert js("steady.length") == hands
        assert js("!slide && holdPace()>=holdRate()*.5*steady.length && holdPace()<=holdRate()*steady.length")
        fingers("End")
        assert js("!steady && fingers.size===0")
    # Every brew sends its own coin, from the finger that made it.
    js("""window.sent=[];window.add0=add;add=(k,x,...r)=>{if(k==='penny')sent.push(Math.round(toClient(x,0)[0]));return add0(k,x,...r)};save.grip=6;comboAt=-1e9;save.stats.taps=0;nextArrival=1e12;waiting.length=0;0""")
    many = [(i, 60 + 60 * i) for i in range(5)]
    for i in range(4):
        fingers("Start", *many)
        tab.wait_for_timeout(50)
        fingers("End")
        tab.wait_for_timeout(50)
    assert js("stat('taps')") == 20 == js("sent.length")
    assert all(js("(x)=>sent.filter(a=>Math.abs(a-x)<4).length", x) == 4 for _, x in many), js("sent")
    js("comboAt=-1e9;quick.taps.length=0;sent.length=0;save.stats.taps=0")
    fingers("Start", (0, 100))
    fingers("Start", (0, 100), (1, 300))
    tab.wait_for_timeout(1500)
    left, right = js("[100,300].map(x=>sent.filter(a=>Math.abs(a-x)<4).length)")
    assert left + right == js("stat('taps')") and abs(left - right) <= 1 and left > 4, (left, right)
    fingers("End")
    js("add=add0;0")
    # A button answers another finger while one is brewing, once; not in the middle of quick tapping.
    spot = js("(()=>{const b=document.querySelector('#nav-goals').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")

    def press_goals():
        second = {"x": spot[0], "y": spot[1], "id": 1}
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 200, "y": 430, "id": 0}, second]})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": [second]})
        tab.wait_for_timeout(120)

    js("window.opened=0;window.open0=openPanel;openPanel=(...a)=>{opened++;return open0(...a)};comboAt=-1e9;quick.taps.length=0;0")
    finger("Start", 200)
    tab.wait_for_function("!!steady")
    js("noteTap(performance.now())")
    press_goals()
    assert js("opened===0 && !panel")
    tab.wait_for_timeout(600)
    press_goals()
    assert js("opened===1 && panel==='Goals'"), js("[opened,panel]")
    finger("End")
    js("closePanel();openPanel=open0;0")
    tab.wait_for_function("document.querySelector('#shade').hidden")
    js("sfx.tap=tap0;save.grip=2")
    # Tapping fast shows what it makes every second, by the real pace; slow taps show their own worth.
    assert js("""(()=>{const real=performance.now.bind(performance);let at=real()+1e5;performance.now=()=>at;save.boosts={};const box=()=>{hudNow();return document.querySelector('#cash i').textContent},seen=[];
        for(let i=0;i<3;i++){at+=900;tapCart(0,150)}seen.push(box()==='+'+cash(tapValue())+' per tap');
        at+=2000;for(let i=0;i<20;i++){at+=200;for(let f=0;f<3;f++)tapCart(0,150);tapsASecond()}const pace=tapsASecond();seen.push(pace>=14&&pace<=16.5,box()==='+'+cash(tapValue()*tapsASecond())+' a second');
        at+=1500;seen.push(box().endsWith('a second'));at+=1500;seen.push(box().endsWith('per tap'));performance.now=real;comboAt=-1e9;quick.at=quick.until=quick.since=0;quick.taps.length=0;return seen.join()})()""") == "true,true,true,true,true"
    # What the hand has learned moves along to the next town, and a bad save is mended.
    assert js("""(()=>{const was=JSON.stringify(save);Object.assign(save,{open:1,run:1e30,trips:1,grip:4});save.stats.best=10;const offer=cartUpgrades().find(u=>u.id==='grip');
        const left=travel(1)>0&&save.grip===4;offer.buy();const got=save.grip;save=revive(was);return [left,got,revive(JSON.stringify({...save,grip:99})).grip,revive(JSON.stringify({...save,grip:'x'})).grip].join()})()""") == "true,5,6,0"
    # The button goes the same way, and a touch can catch the page as it moves.
    js("goHome(true)")
    tab.wait_for_function("slide && Math.abs(slide.x)>60")
    finger("Start", 200)
    assert js("slide.held")
    finger("End")
    tab.wait_for_function("!slide")
    js("home||goHome(true)")
    tab.wait_for_function("!slide && home")
    # Both places are kept, so going back paints nothing again.
    kept = js("[pages.true.seen!=='',pages.false.seen!=='']")
    assert kept == [True, True]
    # Lulu comes running after her, both ways, and ends up where she sits.
    js("luluFollows(true,1)")
    assert js("chase.on && chase.view && Math.abs(chase.x)>W/2")
    js("for(let i=0;i<120;i++)paintRoom(i/30,1/30)")
    assert js("!chase.on")
    js("goHome(false)")
    tab.wait_for_function("!slide && !home")
    js("waiting.length=0;nextArrival=1e12;pals.who=null;for(let i=0;i<150;i++)moveDog(1/30,i/30)")
    assert js("!chase.on && lulu.x>=dogRange()[0]-1 && lulu.x<=dogRange()[1]+1 && Math.abs(lulu.y-(inside()?220:226))<9")
    js("goHome(true)")
    tab.wait_for_function("!slide && home")
    # Lights out: a yawn, then everyone sleeps until the lights come back.
    js("setLights(true);kadeHome=true;danceAt=-1e9;kadeSays=null;tapRoom(0,55)")
    assert js("!lampOn && yawning() && !dozing()")
    js("dimAt-=5000;paintRoom(1,.03);tapRoom(kadeSeat(),seatY(1)-20)")
    assert js("dozing() && (sleepyLines.includes(kadeSays.text) || kadeSays.text===noteToday())")
    js("tapRoom(0,55);paintRoom(1,.03)")
    assert js("lampOn && !dozing()")
    # Late at night the lights are out already, but only the first time.
    late = js("""(()=>{const R=Date,h=R.prototype.getHours;R.prototype.getHours=()=>23;setLights(true);sleptOn='';comeHome();const a=!lampOn&&dozing();setLights(true);comeHome();const b=lampOn;
        R.prototype.getHours=()=>12;setLights(false);comeHome();const d=lampOn;R.prototype.getHours=h;return [a,b,d]})()""")
    assert late == [True, True, True], late
    # Kade's flowers: at most one bunch, handed over with a line, on the counter for two days.
    js("goHome(false)")
    tab.wait_for_function("!slide && !home")
    js("""openShop();save.flowers={day:0,kind:0};save.visits[3]=5;guestClock=99;window.keptDay=today;nextArrival=1e12;
        waiting.push({id:3,x:17,stride:0,readyAt:0,brolly:0,flowers:2});window.T=performance.now();for(let i=0;i<9;i++)updateGuests(T+=50,.05)""")
    assert js("waiting[0].saying.text===noteToday() || flowerLines.includes(waiting[0].saying.text)")
    # Not before she has a second machine: the first unlock gets the counter to itself.
    assert js("(()=>{save.stats.kinds=1;const early=flowersDue();save.stats.kinds=2;return early})()") is False
    assert js("!flowersOut() && flowersDue()")
    js("save.stock={Latte:{n:1,v:1}};for(let i=0;i<150;i++)updateGuests(T+=50,.05)")
    assert js("flowersOut() && !flowersDue() && save.flowers.kind===1 && specialGuest()!==3")
    assert js("(()=>{save.flowers.day--;const a=flowersOut();save.flowers.day--;return a&&!flowersOut()})()")
    # Every recording unpacks, every effect plays, and muting silences them.
    js("home=false;page()")
    tab.mouse.click(200, 500)
    tab.wait_for_function("audio.state==='running' && Object.keys(sounds).length===Object.keys(clips).length")
    js("save.sound=true;startAudio();Object.values(sfx).forEach(f=>f(3));startPourSound();stopPourSound()")
    js("for(const k of 'rustle page canvas wings crunch knock pat tink click puff bell splash glow sweet jingle thud toot strum'.split(' ')){delete lastPlayed.touch;sfx.touch(k)}")
    js("for(const id of songs.keys()){save.place=id;for(let i=0;i<160;i++)playStep(songs[id],i,audio.currentTime+1+i*.01,.1,i%3===0)}save.place=0")
    # With the coffee sound, fast tapping melts into a trickle, which stops when she does.
    js("save.tapSound=5;for(let i=0;i<9;i++)tapRate(1)")
    tab.wait_for_function("!!air.pour && air.pour.gain.gain.value>.02")
    tab.wait_for_function("tapRate()<1 && (!air.pour || air.pour.gain.gain.value<.02)")
    js("for(save.tapSound=0;save.tapSound<tapSounds.length;save.tapSound++){tapHeat=0;delete lastPlayed.tap;sfx.tap(3)}save.tapSound=2")
    # The tune moves on by one note at each tap, but never rattles.
    assert js("(()=>{tapHeat=0;delete lastPlayed.tap;const a=tapNote;for(let i=0;i<20;i++)sfx.tap(i);return tapNote-a})()") == 1
    # Off is off: nothing a finger touches makes a sound, wherever it lands.
    assert js("""(()=>{const made=[],real=play,ring=voice,air=hiss;play=(n)=>{made.push(n)};voice=()=>{made.push('voice');return audio.createGain()};hiss=()=>{made.push('hiss')};
        const poke=()=>{Object.keys(lastPlayed).forEach(k=>delete lastPlayed[k]);for(const n of fingerSounds)sfx[n](n==='touch'?'knock':3)};
        save.tapSound=0;poke();const off=made.length;save.tapSound=1;poke();play=real;voice=ring;hiss=air;return off===0&&made.length>4})()""")
    # And the motor, which you can hear, rests too on a plain tap. Big moments still buzz.
    assert js("""(()=>{const felt=[];window.KekeTouch={buzz:(t)=>felt.push(t)};save.buzz=2;save.tapSound=0;for(let i=0;i<8;i++){comboAt=0;tapCart(0,150)}const off=felt.length;buzz([20,40,20]);const big=felt.length;save.tapSound=1;comboAt=0;tapCart(0,150);delete window.KekeTouch;return off===0&&big===1&&felt.length===2})()""")
    # Touching nothing in particular is silent, whatever sound is chosen. Buttons still click.
    assert js("""(()=>{const was=sfx.click,set=save.tapSound;let clicks=0;save.tapSound=1;openPanel('Settings');sfx.click=()=>clicks++;
        for(const s of ['#shade section','#hud','#scene','nav','h2'])document.querySelector(s)?.dispatchEvent(new MouseEvent('click',{bubbles:true}));const idle=clicks;
        document.querySelector('nav button').dispatchEvent(new MouseEvent('click',{bubbles:true}));sfx.click=was;save.tapSound=set;closePanel();return [document.body.className,idle,clicks].join()})()""") == "play,0,1"
    # Whichever sound is chosen, a tap makes that one and nothing else, on a full cup too.
    assert js("""(()=>{const made=[],real=play,ring=voice;save.tapSound=0;openShop();play=(n)=>{made.push(n)};voice=()=>{made.push('voice');return audio.createGain()};
        for(let i=0;i<12;i++){comboAt=0;tapHeat=0;lastPlayed.tap=-1e9;tapCart(0,150)}sale({paid:5},16);const quiet=made.length;save.tapSound=1;comboAt=0;tapHeat=0;delete lastPlayed.tap;tapCart(0,150);
        const one=made.length-quiet;play=real;voice=ring;return [quiet,one].join()})()""") == "0,2"
    # The songs play, skip, stop with the setting and give way to another app.
    tab.wait_for_function("radio && !radio.paused && radio.currentTime>0 && radio.volume>0")
    assert js("(()=>{const a=track()[0];nextSong();return track()[0]!==a})()")
    tab.wait_for_function("radio.src.includes(track()[0]) && !radio.paused && radio.currentTime>0")
    js("save.music=false")
    tab.wait_for_function("radio.paused")
    assert not js("yielded")
    js("save.music=true")
    tab.wait_for_function("!radio.paused && radio.currentTime>0")
    js("radio.pause()")
    tab.wait_for_function("yielded")
    js("startAudio()")
    assert js("radio.paused")
    js("save.song=tracks.length-1;yielded=false;radio.onended()")
    assert js("save.song") == 0
    js("radio.onerror()")
    assert js("noSongs")
    js("save.sound=false;window.quiet=play;Object.keys(lastPlayed).forEach(k=>delete lastPlayed[k]);window.made=0;const real=audio.createBufferSource.bind(audio);audio.createBufferSource=()=>{made++;return real()};clearInterval(band.timer);Object.values(sfx).forEach(f=>f(3))")
    assert js("made") == 0
    print("Lines, couples, the note, photos, the counter, her room and sounds passed")
