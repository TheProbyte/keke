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
    js("features.forEach(([id])=>unlockFeature(id));save.lv=[9,9,9,9,9,9,9,0,0,0];save.sky='day';save.staff=2;lastIntro=1e12;page()")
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
    # Fast tapping adds up in one label.
    js("bits=[];for(let i=0;i<30;i++){comboAt=0;tapCart(0,150)}")
    assert js("bits.filter(b=>b.kind==='text').length") == 1

    # They speak when they order, and again on every tap.
    js("""openShop();nextArrival=1e12;waiting.push({id:7,x:60,stride:0,readyAt:0,brolly:0});window.realRandom=Math.random;Math.random=()=>0.3;lastChat=-1e9;
        window.T=performance.now();for(let i=0;i<60&&!waiting[0].readyAt;i++)updateGuests(T+=50,.05)""")
    assert js("lines[7][0].includes(waiting[0].saying.text)")
    js("greet(waiting[0].x,guestY()-20);waiting[0].saying.until=0;greet(waiting[0].x,guestY()-20)")
    assert js("lines[7][1].includes(waiting[0].saying.text) && save.visits[7]===1")
    js("tapStaff(15,barTop-20)")
    assert js("lines.hunter[1].includes(staffTalk.hunter.text)")
    js("tapStaff(...destinySpot().map((v,i)=>v-i*10))")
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
    assert js("!lampOn && roomTap.i===0")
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
    # Every recording unpacks, every effect plays, and muting silences them.
    js("home=false;page()")
    tab.mouse.click(200, 500)
    tab.wait_for_function("audio.state==='running' && Object.keys(sounds).length===Object.keys(clips).length")
    js("save.sound=true;startAudio();Object.values(sfx).forEach(f=>f(3));startPourSound();stopPourSound()")
    js("for(const id of songs.keys()){save.place=id;for(let i=0;i<160;i++)playStep(songs[id],i,audio.currentTime+1+i*.01,.1,i%3===0)}save.place=0")
    # Fast tapping melts into one trickle, which stops when she does. Each choice plays.
    js("for(let i=0;i<9;i++)tapRate(1)")
    tab.wait_for_function("!!air.pour && air.pour.gain.gain.value>.02")
    tab.wait_for_function("tapRate()<1 && (!air.pour || air.pour.gain.gain.value<.02)")
    js("for(save.tapSound=0;save.tapSound<tapSounds.length;save.tapSound++){tapHeat=0;delete lastPlayed.tap;sfx.tap(3)}save.tapSound=1")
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
