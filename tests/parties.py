"""Parties, signature drinks, the note about a big update, the newest faces and Cloud Nine."""
from game import game

CALM = "save.sky='day';lastIntro=familyAt=nextShift=nextDig=nextGolden=1e12;save.santa=dayNumber();townMoment.next=1e12;save.today={day:dayKey(),done:1};today=()=>'';nextArrival=1e12"
NOTE = "The map got bigger!"

with game() as g:
    js, tab = g.js, g.tab
    g.play()
    # ---- Somebody new never hears about an update; an older save does, once.
    assert js("!newsDue()")
    js(CALM + ";lastIntro=1e12;save.stats.cups=5e4;save.lv=save.lv.map(()=>30)")
    js("window.old=JSON.parse(JSON.stringify(save));delete old.news;delete old.party;delete old.held;delete old.drinks;save=revive(JSON.stringify(old));page()")
    assert js("newsDue() && save.drinks.every(n=>n>0) && save.party.id===-1")
    g.until(f"panel==='{NOTE}'")
    # Nothing closes it for the first few seconds: not the button, the cross, a tap beside it, a key or a swipe.
    assert js("document.querySelector('#close').hidden && document.querySelector('article .action').disabled")
    tab.keyboard.press("Escape")
    tab.mouse.click(195, 30)
    js("closePanel();closePanel(200,1);document.querySelector('article .action').click();openPanel('Settings')")
    assert js("panel") == NOTE and js("save.news") == 0
    box = tab.locator("#handle").bounding_box()
    tab.mouse.move(195, box["y"] + 4)
    tab.mouse.down()
    tab.mouse.move(195, box["y"] + 500, steps=5)
    tab.mouse.up()
    assert js("panel") == NOTE
    g.until("!newsHeld()", 6000)
    g.tap("Let’s see!")
    assert js("panel") == "" and js("save.news===newsNow && !newsDue()")
    tab.wait_for_timeout(300)
    assert js("panel") == ""
    # Closing it with the cross counts as well.
    js("save.news=0")
    g.until(f"panel==='{NOTE}'")
    g.until("!newsHeld()", 6000)
    tab.wait_for_timeout(200)
    tab.locator("#close").click()
    assert js("save.news===newsNow")

    # ---- Parties: not there at first, explained once, then a page in Guests.
    js("save.stats.kinds=10;save.stats.orders=5;[0,1,2,6,48].forEach(i=>save.visits[i]=9)")
    assert not js("unlocked('parties')") and js("features.find(f=>f[0]==='parties')[1]()")
    js("openPanel('Guests')")
    assert js("document.querySelectorAll('#tools button').length") == 0
    js("closePanel();features.forEach(([id])=>unlockFeature(id));page();guestTab='parties';openPanel('Guests')")
    assert js("document.querySelectorAll('.invite').length") == 3
    assert js("partyOffers().every(i=>save.visits[parties[i][0]])")
    before = js("lifeMult()")
    tab.wait_for_timeout(450)
    tab.locator(".invite button").first.click()
    assert js("partyOn() && save.party.jobs.length===3 && !partyReady()")
    assert tab.get_by_text("Start the party!").is_disabled()
    assert js("holdParty()") is None and js("planParty(0)") is False
    # Every job fills up by doing just that, whichever it is.
    grown = js("""(()=>{const plan=save.party,out=[];for(const kind in partyJobs){const job=[kind,partyTally(kind,3),10,3];
        ({cups:()=>sellCups(4),drink:()=>save.drinks[3]+=4,treats:()=>gainTreats(4)}[kind]||(()=>count(kind,4)))();out.push(partyDone(job))}save.party=plan;return out})()""")
    assert all(n == 4 for n in grown), grown
    # It survives a restart, and time away counts.
    js("save.party.jobs=[['cups',stat('cups'),500],['drink',save.drinks[0],100,0],['treats',save.bakery.all,1]];save.bakery.lv[0]=20;save=revive(JSON.stringify(save))")
    assert js("partyOn()")
    js("closePanel();save.time-=3600e3;save.bakery.at=Date.now()-3600e3;earn(true);bakeAlong()")
    assert js("partyReady()"), js("JSON.stringify(save.party.jobs.map(partyDone))")
    g.until("partySeen")
    g.until("!document.querySelector('#nav-guests > i').hidden")
    stars, who = js("[save.dp,parties[save.party.id][0]]")
    js("openPanel('Guests')")
    tab.wait_for_timeout(450)
    tab.get_by_text("Start the party!").click()
    assert js("panel") == "Thank you!" and js("lastParty && parties[lastParty.i][0]") == who
    assert js("save.dp") == stars + 2 and js("partyCount()") == 1 and js("lifeMult()") > before
    assert js("save.boosts.party.until>Date.now() && !partyOn()")
    tab.wait_for_timeout(450)
    tab.get_by_text("Let’s party!").click()
    tab.wait_for_timeout(300)
    # Called off: nothing is lost but the jobs.
    js("guestTab='parties';openPanel('Guests')")
    tab.wait_for_timeout(450)
    tab.locator(".invite button").first.click()
    tab.get_by_text("Call it off").click()
    tab.get_by_text("Call it off", exact=True).last.click()
    assert js("!partyOn() && partyCount()===1 && panel==='Guests'")
    # All sixty can be held, each at most five times, and then it says so.
    held = js("""(()=>{parties.forEach(p=>save.visits[p[0]]=9);let n=0;while(partyOffers().length&&n<99){planParty(partyOffers()[0]);if(save.party.jobs.some(j=>!(j[2]>0&&Number.isFinite(j[2]))))return 'bad job';
        save.party.jobs.forEach(j=>j[1]=partyTally(j[0],j[3])-j[2]);if(!partyReady())return 'stuck';holdParty();n++}openPanel('Guests');return [n,partyCount(),Math.max(...Object.values(save.held))]})()""")
    assert held == [59, 60, 5], held
    assert "Every party" in js("document.querySelector('article').textContent")
    # Even with nothing much going on yet there is something sensible to do.
    assert js("""(()=>{const kept=JSON.stringify(save);save.intros=['parties'];save.lv=save.lv.map((_,i)=>i<3?1:0);save.held={};const ok=parties.every((_,i)=>{const jobs=partyPlan(i);return jobs.length===3&&new Set(jobs.map(j=>j[0]+j[3])).size===3&&jobs.every(j=>j[2]>0&&!['treats','rushes','goldens','orders','perfect'].includes(j[0]))});save=revive(kept);return ok})()""")

    # ---- Signature drinks: more cups, more pay, in every town.
    js("closePanel();save.drinks=save.drinks.map(()=>0)")
    plain = js("cupPrice(5)")
    js("save.drinks[5]=drinkCups(25)")
    assert js("drinkLevel(5)") == 25 and abs(js("cupPrice(5)") / plain - 2) < 1e-6
    stars = js("save.dp")
    js("save.stats.sipmedals=0;stations.forEach((_,i)=>save.stats['sip'+i]=0)")
    g.until("stat('sipmedals')===2")
    assert js("save.dp") == stars + 8
    tab.wait_for_timeout(1300)
    assert js("save.dp") == stars + 8
    js("tab='drinks';openPanel('Upgrade')")
    assert js("document.querySelectorAll('article .row').length") == 10
    n = js("save.drinks[0]")
    js("closePanel();for(let i=0;i<tapsPerCup;i++)tapBrew()")
    assert js("save.drinks[0]") > n
    # Broken saves are tidied up.
    js("window.odd=JSON.parse(JSON.stringify(save));odd.party={id:77,jobs:'x'};odd.held={0:99,50:2,1:-3};odd.drinks=['a',-4,NaN];odd=revive(JSON.stringify(odd))")
    assert js("odd.party.id===-1 && JSON.stringify(odd.held)==='{\"0\":5}' && odd.drinks.length===10 && odd.drinks.every(n=>n>=0)"), js("JSON.stringify([odd.party,odd.held,odd.drinks])")

    # ---- The newest faces all have a look, lines and a story; Steve is a rare sight.
    assert js("['Steve','Ashley G.','Ieon','AJ','Andrew','Kyle','Collin'].every(n=>{const i=regulars.findIndex(r=>r[0]===n);return i>0&&friendLooks[i]&&looks[i]&&lines[i][0].length&&lines[i][1].length>2&&regulars[i][9].length===3&&powers[i]})")
    rare = js("""(()=>{save.place=0;const seen={};steveNext=0;regulars.forEach((r,i)=>{if(!r[8])save.visits[i]=40});waiting.length=leaving.length=0;for(let i=0;i<600;i++){const id=nextGuest();seen[id]=(seen[id]||0)+1}
        const first=seen[45]||0;return [first,seen[48]||0,seen[50]||0]})()""")
    assert rare[0] == 1 and rare[1] > 5 and rare[2] > 5, rare

    # ---- Cloud Nine: past the moon, with everything the others have.
    assert js("places.length") == 18 and js("[towns,locals,townDrink,townShort,townEvents,townCloth].every(l=>l.length===places.length) && yonder.length===8 && yonder.every(t=>['paint','life','window','spark','top','topper','keepsake','mural','touch','finish','wall','tan','oak','leaves','dust','song'].every(k=>t[k])) && finds.length===98 && findArt.length===98 && farLife.length===12 && farTops.length===12 && farToppers.length===12 && farKeepsakes.length===12 && farMurals.length===12")
    js("save.trips=4;save.place=4;save.towns=[0,1,2,3,4];save.climb=1")
    assert js("townUnlocked(5)")
    assert not js("townUnlocked(6)"), "one after the other"
    js("save.place=5;save.towns.push(5);save.local={0:10};page()")
    for sky in ("day", "dusk", "night"):
        for shop in (0, 1):
            js(f"save.sky='{sky}';save.open={shop};page();save.boosts.local={{until:Date.now()+12000,mult:1.3,span:25}}")
            tab.wait_for_timeout(200)

    # ---- And the four after that, in every light, with their moment, stand and shop.
    assert js("townUnlocked(6) && !townUnlocked(7)")
    assert js("[0,29,30,37,38,42,43,57,58,97].map(findTown).join()") == "0,5,-1,-1,6,6,7,9,10,17", "what the road brought stays what it was"
    for town in range(6, 18):
        assert js(f"save.towns.push({town});pickFind(()=>.3)") is not None
        for sky in ("day", "dusk", "night"):
            for shop in (0, 1):
                js(f"save.place={town};save.sky='{sky}';save.open={shop};save.decor=save.open?10:0;save.lv=save.lv.map(()=>60);page();save.boosts.local={{until:Date.now()+{'23000' if shop else '12000'},mult:1.3,span:25}}")
                tab.wait_for_timeout(110)
    assert js("[...Array(12).keys()].map(n=>n+6).every(t=>{save.place=t;return finds.map((_,i)=>i).filter(i=>findTown(i)===t).length===5})")
    # Finding everything from everywhere counts nineteen sets.
    assert js("save.finds=Object.fromEntries(finds.map((_,i)=>[i,1]));findSets()") == 19
    assert js("delete save.finds[33];findSets()") == 18 and js("delete save.finds[45];findSets()") == 17
    # The mirror ball and the golden mayor answer.
    js("save.open=0;save.boosts={};save.place=8;page();touchFar(discoAt[0],discoAt[1],()=>true);save.place=9;page();touchFar(W/2-19,270,()=>true)")
    assert js("stat('discos')") == 1 and js("stat('mayor')") == 1
    # So does everything in the eight beyond, and it's what their secrets ask for.
    js("save.open=0;for(let p=10;p<18;p++){save.place=p;page();for(let x=-90;x<=90;x+=12)for(let y=40;y<312;y+=12)touchFar(x,y,()=>true)}")
    for what in ("bears", "capys", "castles", "pigeons", "honks", "kisses", "creams", "signals"):
        assert js(f"stat('{what}')") > 0, what
    assert js("secrets.filter(s=>farSecrets[s[0]]>9).every(s=>s[3]())") and js("Object.values(farSecrets).sort((a,b)=>a-b).join()") == "6,7,8,9,10,11,12,13,14,15,16,17"
    # On the Sun everybody wears sunglasses, and out in space it's as light at night as by day.
    assert js("(()=>{save.place=16;const a=glare(),b=dimmed(looks[0]||{}).dim;save.place=17;save.sky='night';const ok=airless()&&!glare()&&lightNow()===''&&gust(0)===0;save.sky='day';return a&&b&&ok})()")
    js("save.towns=[0,1];openPanel('Travel')")
    tab.wait_for_timeout(200)
    print("Parties, drinks, the note, new faces, Cloud Nine and the towns past it passed")
