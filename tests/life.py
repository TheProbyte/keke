"""Kade's shift, dances and films, who Lulu likes, the drink of the month, the pictures on the wall, and smoothness."""
from game import game

START = """features.forEach(([id])=>unlockFeature(id));save.lv=[9,9,9,0,0,0,0,0,0,0];save.sky='day';lastIntro=1e12;familyAt=1e12;nextShift=1e12;
    save.stats.cups=900;openShop();nextArrival=1e12;guestClock=0;save.flowers={day:dayNumber()-1,kind:0};page()"""

with game(dry=True) as g:
    js, tab = g.js, g.tab
    g.play()
    js(START)

    # Everything they can say fits a bubble, in letters the game has.
    said = "[...shiftLines,...movieLines,...monthly.flatMap(m=>[m[0],...m[5]])]"
    assert js(said + ".filter(t=>t.length>62||[...t].some(ch=>ch!==' '&&!(ch in type)))") == []

    # Kade helps out for a few minutes: a small boost, no chip, and only one of him.
    js("nextShift=0;runShifts()")
    assert not js("onShift()")
    js("save.visits[3]=4;runShifts()")
    assert js("onShift() && boostNow()===1.15 && !!staffTalk.kade.text")
    js("hudNow()")
    assert js("document.querySelector('#boost').hidden")
    assert js("(()=>{for(let i=0;i<300;i++){lastGuest=null;if(nextGuest()===3)return false}return true})()")
    assert js("(()=>{for(let i=0;i<30;i++){comeHome();if(kadeHome)return false}return true})()")
    assert js("tapShift(shiftSpot(),barTop-20)") is True
    for look in ("save.staff=0;save.open=0", "save.staff=2", "save.open=1"):
        js(look + ";for(let i=0;i<30;i++)paint(i*400,.03)")
    js("save.open=0;save.staff=0;page()")
    # It is saved, ends on time, and the next one is a good while off.
    assert js("revive(JSON.stringify(save)).boosts.kade.mult") == 1.15
    js("save.boosts.kade.until=Date.now()-1;runShifts()")
    assert js("!onShift() && boostNow()===1 && nextShift-performance.now()>10*60e3")

    # Lulu runs to the people she loves, who bend down to her, and then goes back.
    js("""waiting.length=0;waiting.push({id:7,x:16,stride:0,readyAt:0,brolly:0});window.clockS=0;
        window.stroll=n=>{for(let i=0;i<n;i++){moveDog(1/30,clockS+=1/30)}}""")
    js("stroll(60)")
    assert js("patting(waiting[0]) && Math.abs(lulu.x-waiting[0].x)<26")
    js("pals.at-=3000;stroll(120)")
    assert js("!pals.who && lulu.y<230 && lulu.x<=dogRange()[1]+1")
    # Once a visit is enough.
    js("stroll(10)")
    assert js("!pals.who")
    # From a stranger she hides behind the board; a friend of the house is no stranger.
    js("waiting.length=0;save.visits[12]=0;waiting.push({id:12,x:16,stride:0,readyAt:1e12,brolly:0});stroll(120)")
    assert js("hiding() && lulu.x<-54")
    js("pals.hide=1;waiting.length=0;stroll(150)")
    assert js("!hiding() && lulu.x>=dogRange()[0]-1")
    js("pals.rest=0;waiting.push({id:4,x:16,stride:0,readyAt:1e12,brolly:0});stroll(30)")
    assert not js("hiding()")

    # Twelve drinks, one a month, each with its own cup, and a little extra money.
    assert js("monthly.length===12 && special()===monthly[new Date().getMonth()]")
    looks = js("monthly.map(m=>picture('t'+m[0],[-14,-28,29,32],n=>drinkModel(n,m[0]))+picture('u'+m[0],[-8,-16,17,20],n=>cupModel(n,m[0])))")
    assert len(set(looks)) == 12
    js("""waiting.length=leaving.length=0;save.stock={'Black Coffee':{n:4,v:100}};window.c0=save.cash;
        waiting.push({id:4,x:16,stride:0,readyAt:1,brolly:0,special:special()[0]});updateGuests(performance.now(),.01)""")
    assert js("Math.abs(save.cash-c0-125)<1e-6 && leaving[0].drink===special()[0] && stat('specials')===1")
    js("for(const m of monthly){guest(4,0,250,'happy',.4,{holding:m[0]});guest(4,0,250,'walk',.4,{holding:m[0]});speech(0,190,m[0])}")

    # Eric's pictures go through the frame until she picks one; a big moment gets all three.
    js("""leaving.length=0;save.items=furniture.map((_,i)=>i);for(let i=1;i<=45;i++)keepPhoto({at:i,who:[4],place:0,open:0,sky:'day',text:1,...(i===2?{lulu:1}:{})})""")
    assert js("save.photos.length===40 && save.photos[0].at===2 && save.frame===0")
    js("nextFrame()")
    picked = js("save.frame")
    assert picked and js("framed().at") == picked
    assert js("(()=>{const s=revive(JSON.stringify(save));return s.frame===save.frame&&s.photos[0].lulu===1&&s.photos.length===40})()")
    js("nextFrame()")
    assert js("save.frame") != picked
    js("openPanel('Photos');document.querySelector('.polaroid').click()")
    assert js("document.querySelectorAll('.polaroid.up').length") == 1
    js("document.querySelector('.polaroid.up').click()")
    assert js("save.frame===0 && !document.querySelector('.polaroid.up')")
    js("closePanel();waiting.length=0;pals.hide=0;save.visits[26]=2;save.stats.cups=5e4;staffTalk.kade=null;familyAt=0;familyPhoto()")
    tab.wait_for_function("document.querySelector('#shade').hidden")
    js("familyPhoto()")
    assert js("save.photos.at(-1).lulu===1 && save.photos.at(-1).who.join()==='3' && stat('family')===familyDue()")
    before = js("save.photos.at(-1).at")
    js("familyAt=0;familyPhoto()")
    assert js("save.photos.at(-1).at") == before
    assert js("photoPicture(save.photos.at(-1)).length>400")

    # At home: the record starts a dance, which ends by itself; some evenings there's a film.
    js("home=true;kadeHome=true;setLights(true);page();tapRoom(furnitureSpot[11][0],furnitureSpot[11][1]-10)")
    assert js("dancing()")
    js("for(let i=0;i<40;i++)paintRoom(i*.1,.03);danceAt-=20000")
    assert not js("dancing()")
    film = js("""(()=>{const R=Date,h=R.prototype.getHours,n=R.now;let on=0,off=0,late=0;R.prototype.getHours=()=>20;
        for(let d=0;d<60;d++){R.now=()=>n()+d*864e5;movieNight()?on++:off++;if(on===1&&movieNight()){for(let i=0;i<340;i++)paintRoom(i*.1,.03);tapRoom(kadeSeat(),seatY(1)-20)}}
        R.prototype.getHours=()=>23;for(let d=0;d<60;d++){R.now=()=>n()+d*864e5;if(movieNight())late++}
        R.now=n;R.prototype.getHours=h;return [on,off,late]})()""")
    assert film[0] > 15 and film[1] > 15 and film[2] == 0, film
    js("home=false;page()")

    # Smooth: people stop between the big pixels, nothing measures the page while it
    # moves, sheets leave under the finger, and old pictures go a few at a time.
    assert js("fine>=1 && frame.width===W*fine")
    js("waiting.push({id:4,x:40,stride:0,readyAt:1e12,brolly:0})")
    asked = js("""(()=>{let n=0;const p=Element.prototype,o=p.getBoundingClientRect;p.getBoundingClientRect=function(){n++;return o.call(this)};
        for(let i=0;i<20;i++)draw(last+i*16,.016);p.getBoundingClientRect=o;return n})()""")
    assert asked == 0
    js("openPanel('Goals')")
    tab.wait_for_timeout(450)
    box = tab.locator("#handle").bounding_box()
    cdp = tab.context.new_cdp_session(tab)

    def finger(kind, y=None):
        cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": [] if y is None else [{"x": 190, "y": y}]})

    top = box["y"] + 8
    finger("Start", top)
    finger("Move", top + 20)
    finger("Move", top + 40)
    tab.wait_for_function("document.querySelector('section').style.transform.includes('40')")
    tab.wait_for_timeout(120)
    finger("End")
    assert js("panel") == "Goals"
    tab.wait_for_timeout(300)
    finger("Start", top)
    for i in range(1, 8):
        finger("Move", top + i * 45)
    finger("End")
    tab.wait_for_function("panel==='' && document.querySelector('#shade').hidden")
    # Closing one sheet and opening the next at once shows the next.
    js("openPanel('Goals');closePanel();openPanel('Guests')")
    tab.wait_for_timeout(400)
    assert js("panel==='Guests' && !document.querySelector('#shade').hidden && document.querySelector('h2').textContent==='Guests'")
    js("closePanel()")
    kept = js("(()=>{for(let i=0;i<1900;i++)stamp('x'+i,0,0,[0,0,1,1],m=>m.dot(0,0,1,1,1));return models.size})()")
    assert 1500 < kept <= 1801, kept
    # A button is down the moment it's touched.
    assert js("(()=>{const b=document.querySelector('#gear');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const a=b.classList.contains('down');b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));return a&&!b.classList.contains('down')})()")
    print("Shifts, Lulu's favorites, monthly drinks, pictures, dances, films and smoothness passed")
