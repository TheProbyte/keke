// Plays the economy headless with a simple greedy player, to check pacing.
// node tests/balance.js [activity 0..1]
const fs = require("fs"), vm = require("vm"), path = require("path");
const activity = +(process.argv[2] ?? 0.5);
let now = 1.8e12;
const ctx = vm.createContext({ console, localStorage: { getItem: () => null, setItem() {} }, Date: Object.assign(function () {}, { now: () => now }) });
for (const f of ["data", "economy"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../web", f + ".js"), "utf8"), ctx);
vm.runInContext("function run(a){" + `
  const log=[], say=(t,m)=>log.push((t/60).toFixed(1).padStart(7)+"m "+m+"  "+cash(perSecond()*60)+"/min");
  let waitUntil=0, want=0, t=0, stalled=0, worst=0, worstAt=0, moves=[], lastMove=0;
  while(t<3600*14 && save.trips<6){
    const active=(t%1200)<1200*Math.max(a,0.15);
    t++; tick();
    // A busy player keeps a pour going, taps in bursts and catches some beans.
    if(active&&a){ if(t%30===0)boost("pour",2.4,30,90); if(t%100===0)boost("rush",3,20);
      if(t%240===0)gainCash(perSecond()*60); gainCash(tapValue()*1.5*a); }
    earn(); while(serveOne()){} collect(); claimOrder(); goals.forEach((_,i)=>{if(!save.claimed.includes(i)&&goalDone(i)){save.claimed.push(i);save.dp+=goals[i][4]}});
    if(active) stalled++;
    if(!active||(t<waitUntil&&save.cash<want)) continue;
    let bought=false;
    for(let guard=0;guard<60;guard++){
      const options=[];
      const base=perSecond();
      stations.forEach((s,i)=>{ if(!visibleStation(i)||(i&&!owned(i-1)))return; const c=costOf(i); const was=save.lv[i];
        save.lv[i]++; let d=perSecond()-base; save.lv[i]=was;
        const m=nextMilestone(was); if(m){const n=m-was,cc=costOf(i,n); save.lv[i]=m; const dd=perSecond()-base; save.lv[i]=was; if(dd/cc>d/c) d=dd/cc*c;}
        options.push([c,d,()=>{if(!was)say(t,stations[i][0]);save.lv[i]++}]);
        if(owned(i)&&!save.recipes.includes(i)) options.push([recipeCost(i),stationRate(i)*2,()=>{save.recipes.push(i);}]); });
      if(improvements[save.shop]) options.push([shopPrice(improvements[save.shop][1]),base*.2,()=>{save.shop++;if(save.shop%4==0)say(t,"renovation "+save.shop)}]);
      if(staffCosts[save.staff]) options.push([shopPrice(staffCosts[save.staff]),base/(1+save.staff),()=>{save.staff++;say(t,"staff "+save.staff)}]);
      if(owned(5)&&rankCosts[save.rank]) options.push([shopPrice(rankCosts[save.rank]),base*.5/(1+save.rank*.5),()=>{save.rank++;}]);
      if(!save.open&&save.shop===12) options.push([shopPrice(openCost),base*2,()=>{save.open=1;say(t,"OPEN ORIGIN "+pendingBeans()+" beans")}]);
      if(save.open&&fittings[save.cafe]) options.push([shopPrice(fittings[save.cafe][1]),base*.5,()=>{save.cafe++;say(t,"fitting "+save.cafe+" beans "+pendingBeans())}]);
      options.sort((x,y)=>(x[0]/x[1])-(y[0]/y[1]));
      const best=options[0]; const pick=best[0]<=save.cash?best:options.find(o=>o[0]<=save.cash&&o[0]<best[0]*.1);
      if(!pick){ want=Math.min(...options.filter(o=>o===best||o[0]<best[0]*.1).map(o=>o[0])); waitUntil=t+20; break; } save.cash-=pick[0]; pick[2](); bought=true;
    }
    if(bought){waitUntil=0; if(stalled>worst&&save.trips<4){worst=stalled;worstAt=t} stalled=0 } 
    // Overridable for tuning sweeps.
    const target=Math.max(8,beanYield()*2.2);
    if(pendingBeans()>=target){ say(t,"MOVE +"+pendingBeans()+" beans, levels "+save.lv+" fittings "+save.cafe); moves.push((t-lastMove)/60); lastMove=t;
      travel(Math.min(4,save.trips+1));
      for(let k=0;k<60;k++){ const p=perks.filter(p=>perk(p[0])<p[3]&&perkCost(p)<=save.beans).sort((x,y)=>perkCost(x)-perkCost(y))[0]; if(!p)break; save.beans-=perkCost(p); save.perks[p[0]]=perk(p[0])+1; }
    }
  }
  log.push("longest wait between purchases "+worst+"s at "+(worstAt/60).toFixed(0)+"m; minutes per town "+moves.map(x=>x.toFixed(0)).join(", ")+"; dp earned "+save.dp+", goals "+save.claimed.length);
  return {log, worst, moves, save};
}`, ctx);
if (process.env.TUNE) vm.runInContext(process.env.TUNE, ctx);
ctx.tick = () => (now += 1000);
const out = vm.runInContext(`run(${activity})`, ctx);
console.log(out.log.join("\n"));
if (activity >= 0.5 && (out.worst > 420 || !out.moves.length || out.moves[0] > 360)) { console.error("Pacing regressed"); process.exit(1); }
