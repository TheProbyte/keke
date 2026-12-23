"""Daily themes, their gifts and bonuses, and guests turned into real people."""
from game import game

# Noon on a chosen date. "go" moves the calendar.
CLOCK = """(()=>{const R=Date;window.at=new R(2026,8,16,12).getTime();
    window.Date=class extends R{constructor(...a){a.length?super(...a):super(at)}};Date.now=()=>at;
    window.go=(m,d,y=2026)=>{at=new R(y,m-1,d,12).getTime();planned={at:-1};save.time=at}})()"""

with game(init=CLOCK, plain_day=False) as g:
    js, tap, tab = g.js, g.tap, g.tab
    # A new player's first stretch has no themes at all.
    assert js("today()==='' && season()==='' && todayPlan()===null")
    g.play()
    assert not tab.locator("#today").is_visible()
    js("features.forEach(([id])=>unlockFeature(id));save.lv[0]=10;save.sky='day';lastIntro=1e12;page()")

    # Two years of days: weekends are fixed and no weekday theme comes twice in a week.
    assert js("""(()=>{let ok=true,week=[];const seen=new Set();for(let i=0;i<730;i++){const p=dayPlan(i),d=new Date(new Date().setDate(new Date().getDate()+i)).getDay();
        seen.add(p.id);if(d===0){week=[];ok=ok&&(p.id==='sunday'||p.id==='date')}
        else if(d===6)ok=ok&&(p.id==='fair'||p.id==='date');
        else if(p.id!=='date'){ok=ok&&!week.includes(p.id);week.push(p.id)}
        ok=ok&&!!p.title&&!!p.text}return ok&&seen.size===9})()""")
    js("go(12,25)")
    assert js("todayPlan().title") == "Merry Christmas" and js("season()==='winter' && festive()")

    # The day is announced once and the chip explains it.
    js("save.today={day:'',done:0};greetDay();greetDay();hudNow()")
    assert js("save.today.day===dayKey()") and tab.inner_text("#today") == "Merry Christmas"
    tab.locator("#today").click()
    assert tab.inner_text("h2") == "Merry Christmas" and "Tomorrow" in tab.inner_text("article")
    tap("Got it")
    # Its gift is given once, on the first hello.
    js("waiting.length=0;nextArrival=1e12;waiting.push({id:0,x:16,readyAt:1e12},{id:1,x:49,readyAt:1e12})")
    cash = js("save.cash")
    js("greet(16,guestY()-20)")
    got = js("save.cash")
    assert got > cash and js("save.today.done===1")
    js("greet(49,guestY()-20)")
    assert js("save.cash") == got

    # Bonuses hold on their own day only.
    js("window.on=(id)=>{for(let i=0;i<21;i++){at+=864e5;planned={at:-1};if(today()===id)break}save.time=at;save.today={day:dayKey(),done:0};return today()===id};go(9,14)")
    normal = js("(on('music'),costOf(1))")
    assert js("on('market')") and abs(js("costOf(1)") / normal - 0.8) < 0.03
    assert js("on('rain') && rushPace()===2")
    assert js("on('sunday') && rushPace()===1")
    js("waiting.length=0;waiting.push({id:0,x:16,readyAt:1e12})")
    was = js("save.visits[0]")
    js("greet(16,guestY()-20)")
    assert js("save.visits[0]") == was + 2
    pay = js("(on('music'),orderReward().cash)")
    assert js("on('fair')") and js("orderReward().cash") == pay * 2
    js("on('music');save.stock={'Black Coffee':{n:1,v:100}}")
    assert js("serveOne().paid") == 125

    # The critic comes, pays once and never joins the regulars.
    assert js("on('critic')")
    js("waiting.length=leaving.length=0")
    assert js("nextGuest()") == "critic"
    met = js("met()")
    js("""(()=>{save.stock={'Black Coffee':{n:1,v:1}};waiting.push({id:'critic',x:16,stride:0,readyAt:0,brolly:0});
        const t=performance.now();for(let i=1;i<30;i++)updateGuests(t+i*50,.05)})()""")
    assert js("save.today.done===1 && specialGuest()===null") and js("met()") == met
    # The visiting cat gives one gift.
    assert js("on('cats')")
    cash = js("save.cash")
    js("(()=>{const [x,y]=visitorSpot();tapVisitor(x,y-10)})()")
    got = js("save.cash")
    js("(()=>{const [x,y]=visitorSpot();tapVisitor(x,y-10)})()")
    assert got > cash and js("save.cash") == got

    # Keke's own people come first in every town, and Shane only drinks espresso.
    assert js("(()=>{save.visits={};const ok=[0,2].every(p=>{save.place=p;return guestPool().slice(0,2).join()==='0,1'});save.place=0;return ok})()")
    # Nobody is on screen twice or arrives twice in a row, however new or busy the place is.
    twice = js("""(()=>{const bad=[];let t=1e7;for(const [place,open,rush] of [[0,0,0],[0,0,1],[0,1,1],[2,0,1],[4,1,0]]){
        save.visits={};save.place=place;save.open=open;save.lv=rush?Array(10).fill(9):[1,0,0,0,0,0,0,0,0,0];save.boosts=rush?{rush:{until:at+1e9}}:{};
        openShop();nextArrival=0;let before,last,came=0;
        for(let i=0;i<9000;i++){t+=50;save.stock={'Black Coffee':{n:1,v:1}};updateGuests(t,.05);
          const all=[...waiting,...leaving],ids=all.map(p=>p.id);if(new Set(ids).size<ids.length)bad.push(ids.join());
          const now=waiting.at(-1);if(now&&now!==before&&!now.seen){now.seen=1;came++;if(now.id===last)bad.push('row '+last);last=now.id}before=now}
        if(came<60)bad.push('slow '+place+open+rush+' '+came)}
        save.place=save.open=0;save.boosts={};openShop();return bad.slice(0,5)})()""")
    assert twice == [], twice
    assert js("theirDrink(1,'Matcha')==='Espresso' && theirDrink(3,'Matcha')==='Matcha'")
    names = js("[0,1,2].map(n=>{save.staff=n;save.lv[1]=1;return cartUpgrades().find(u=>u.id==='staff').name})")
    assert names == ["Hire Hunter", "Hire Destiny", "Train your team"], names
    js("save.staff=2;paint(performance.now(),.016);save.staff=0")

    # ---- Real people, through the real menus
    js("go(9,16);openPanel('Real people')")
    tap("Meghan Tap to change")
    tab.get_by_label("Name", exact=True).fill("Tess <b>")
    tab.get_by_label("Name", exact=True).press("Tab")
    assert js("nameOf(0)") == "Tess b" and tab.inner_text("h2") == "Tess b"
    tab.get_by_label("Things they say").fill("Morning!\nIt's Friday")
    tab.get_by_label("Things they say").press("Tab")
    tab.get_by_label("Birthday").fill("9/16")
    tab.get_by_label("Birthday").press("Tab")
    tab.get_by_label("Hair #f0cd82").click()
    tab.get_by_label("Hairstyle").select_option("braids")
    assert js("JSON.stringify(save.people[0])==='{\"name\":\"Tess b\",\"says\":[\"Morning!\",\"It’s Friday\"],\"day\":\"9-16\",\"hair\":\"#f0cd82\",\"style\":\"braids\"}'"), js("JSON.stringify(save.people[0])")
    assert js("lookOf(0).hair==='#f0cd82' && lookOf(0).style==='braids'")
    # Their birthday, with a hat, and they turn up for it.
    js("closePanel();planned={at:-1};save.today={day:dayKey(),done:0};waiting.length=leaving.length=0")
    assert js("today()==='birthday' && partyFor(0) && nextGuest()===0") and "Tess b’s birthday" in js("todayPlan().title")
    js("save.dates=cleanDates([{day:'9-16',text:'Anniversary'},{day:'13-1',text:'No'},{day:'2-3'}]);planned={at:-1}")
    assert js("save.dates.length===1 && todayPlan().title==='Anniversary'")

    # A code carries people to another phone; rubbish is refused; a reset keeps them.
    code = js("packPeople()")
    js("save.people={};save.dates=[];refreshPeople();openPanel('Real people')")
    tab.get_by_label("People code").fill("nope")
    tap("Add people from code")
    assert js("Object.keys(save.people).length===0")
    tab.get_by_label("People code").fill(code)
    tap("Add people from code")
    assert js("nameOf(0)==='Tess b' && save.dates[0].text==='Anniversary'")
    js("openPanel('Reset progress?')")
    tap("Erase all progress")
    assert js("save.cash===0 && met()===0 && nameOf(0)==='Tess b'")
    assert js("""(()=>{const s=revive(JSON.stringify({...save,people:{0:{name:7,says:'x',hair:'red',style:'<i>'},99:{name:'A'},helper:{name:'Sam'}},dates:'x',today:3}));
        return JSON.stringify(s.people)==='{\"0\":{\"name\":\"7\"},\"helper\":{\"name\":\"Sam\"}}'&&s.dates.length===0&&s.today.done===0})()"""), js("1")

    # Every theme and season draws, in and out of the shop, on a short screen too.
    js("menu=false;features.forEach(([id])=>unlockFeature(id));page()")
    for size in ((390, 844), (320, 568)):
        tab.set_viewport_size({"width": size[0], "height": size[1]})
        js("""()=>{for(const month of [1,4,7,10,12]){go(month,4);for(let i=0;i<8;i++){at+=864e5;planned={at:-1};
            for(const open of [0,1]){save.open=open;paint(performance.now(),.016);paint(performance.now()+2000,.016)}}}save.open=0}""")
    print("Days, gifts, seasons, real people, codes and reset passed")
