// ZNet — Netz- & Ruckel-Monitor (v641). Zählt Firebase-Schreib-/Lese-Mengen pro Pfad,
// misst Frame-Zeiten, schreibt alle 30 s eine [Net-debug]-Zeile ins Crash-Log und
// einen Schnappschuss nach zoo_traffic_diag/<gerät>/net. Rein passiv, darf nie etwas kaputt machen.
(function(){
  'use strict';
  var Z=window.ZNet={
    t0:Date.now(), out:{}, inn:{}, cnt:{w:{},r:{}}, evt:[],
    fr:{n:0,sum:0,max:0,long:0,vlong:0,last:0,win:[]},
    marks:[], spikes:{},
    vis:{live:0,stale:0,total:0,minLive:99,maxLive:0}, lastLog:0
  };
  function top(path){ try{ var p=String(path||'').replace(/^https?:\/\/[^\/]+/,'').replace(/^\/+/,'').split('/'); return p[0]||'?'; }catch(e){return '?';} }
  function size(v){ try{ return v==null?0:JSON.stringify(v).length; }catch(e){ return 0; } }
  function add(m,k,n){ m[k]=(m[k]||0)+n; }
  Z.w=function(path,val){ var k=top(path); add(Z.out,k,size(val)+40); add(Z.cnt.w,k,1); };
  Z.r=function(path,val){ var k=top(path); add(Z.inn,k,size(val)+40); add(Z.cnt.r,k,1); };
  // ── Firebase-Referenz patchen ──
  function patch(){
    try{
      if(Z._patched||typeof firebase==='undefined'||!firebase.database||!firebase.database.Reference) return false;
      var P=firebase.database.Reference.prototype;
      ['set','update','push'].forEach(function(m){
        var o=P[m]; if(!o) return;
        P[m]=function(v){ try{ Z.w(this.toString(),v); }catch(e){} return o.apply(this,arguments); };
      });
      var oT=P.transaction;
      if(oT) P.transaction=function(){ try{ Z.w(this.toString(),{t:1}); }catch(e){} return oT.apply(this,arguments); };
      var oR=P.remove; if(oR) P.remove=function(){ try{ Z.w(this.toString(),null); }catch(e){} return oR.apply(this,arguments); };
      var oOn=P.on;
      if(oOn) P.on=function(ev,cb){
        var self=this, args=Array.prototype.slice.call(arguments);
        if(typeof cb==='function'){
          args[1]=function(snap){ try{ Z.r(self.toString(), snap&&snap.val?snap.val():null); }catch(e){} return cb.apply(this,arguments); };
        }
        return oOn.apply(this,args);
      };
      var oOnce=P.once;
      if(oOnce) P.once=function(){
        var self=this, p=oOnce.apply(this,arguments);
        try{ if(p&&p.then) p.then(function(s){ try{ Z.r(self.toString(), s&&s.val?s.val():null); }catch(e){} }).catch(function(){}); }catch(e){}
        return p;
      };
      Z._patched=true; return true;
    }catch(e){ return false; }
  }
  // ── Firestore zählen (v941): Lesen = pro gelieferter Dokument-Zeile, Schreiben = pro Aufruf; je Sammlung ──
  Z.fsRd={}; Z.fsWr={}; Z.fsRT=0; Z.fsWT=0;
  function fsName(o){ try{ var p=o.path; if(!p&&o._query&&o._query.path&&o._query.path.canonicalString) p=o._query.path.canonicalString(); if(!p&&o._delegate&&o._delegate._query&&o._delegate._query.path) p=o._delegate._query.path.canonicalString(); return String(p||'?').split('/')[0]; }catch(e){ return '?'; } }
  function fsR(o,n){ try{ var k=fsName(o); Z.fsRd[k]=(Z.fsRd[k]||0)+n; Z.fsRT+=n; }catch(e){} }
  function fsW(o,n){ try{ var k=fsName(o); Z.fsWr[k]=(Z.fsWr[k]||0)+n; Z.fsWT+=n; }catch(e){} }
  function patchFs(){
    try{
      if(Z._fsP||typeof firebase==='undefined'||!firebase.firestore||!firebase.firestore.Query||!firebase.firestore.DocumentReference) return false;
      var Q=firebase.firestore.Query.prototype, D=firebase.firestore.DocumentReference.prototype, C=firebase.firestore.CollectionReference&&firebase.firestore.CollectionReference.prototype;
      var sz=function(sn){ try{ return sn&&typeof sn.size==='number'?Math.max(1,sn.size):1; }catch(e){ return 1; } };
      [[Q,true],[D,false]].forEach(function(pr){ var P=pr[0], isQ=pr[1];
        var oG=P.get; if(oG) P.get=function(){ var self=this, p=oG.apply(this,arguments); try{ if(p&&p.then) p.then(function(sn){ fsR(self,isQ?sz(sn):1); }).catch(function(){}); }catch(e){} return p; };
        var oS=P.onSnapshot; if(oS) P.onSnapshot=function(){ var self=this, a=Array.prototype.slice.call(arguments), i=-1;
          for(var k=0;k<a.length;k++){ if(typeof a[k]==='function'){ i=k; break; } if(a[k]&&typeof a[k]==='object'&&typeof a[k].next==='function'){ i=-2; break; } }
          var wrap=function(cb){ return function(sn){ try{ var n=1; if(isQ){ n=(sn&&sn.docChanges)?sn.docChanges().length:sz(sn); } fsR(self,n); }catch(e){} return cb.apply(this,arguments); }; };
          if(i>=0) a[i]=wrap(a[i]); else if(i===-2){ for(var k2=0;k2<a.length;k2++){ if(a[k2]&&typeof a[k2]==='object'&&typeof a[k2].next==='function'){ var ob=a[k2], nx=ob.next.bind(ob); a[k2]={next:wrap(nx),error:ob.error&&ob.error.bind(ob)}; } } }
          return oS.apply(this,a); };
      });
      ['set','update','delete'].forEach(function(m){ var o=D[m]; if(o) D[m]=function(){ fsW(this,1); return o.apply(this,arguments); }; });
      if(C&&C.add){ var oA=C.add; C.add=function(){ fsW(this,1); return oA.apply(this,arguments); }; }
      Z._fsP=true; return true;
    }catch(e){ return false; }
  }
  var tries=0, iv=setInterval(function(){ var a=patch(), b=patchFs(); if((a&&b)||++tries>60) clearInterval(iv); },500);
  // ── Tages-Summe pro Gerät (bleibt im Browser, auch über Neustarts) ──
  function dayKey(){ return new Date().toISOString().slice(0,10); }
  Z.day=function(){ try{ var d=JSON.parse(localStorage.getItem('zn_day')||'null'); if(!d||d.d!==dayKey()) d={d:dayKey(),inB:0,outB:0,fsR:0,fsW:0,min:0}; return d; }catch(e){ return {d:dayKey(),inB:0,outB:0,fsR:0,fsW:0,min:0}; } };
  Z._last={inB:0,outB:0,fsR:0,fsW:0,t:Date.now()};
  Z.dayAdd=function(){ try{ var inT=0,outT=0; Object.keys(Z.inn).forEach(function(k){inT+=Z.inn[k];}); Object.keys(Z.out).forEach(function(k){outT+=Z.out[k];});
    var d=Z.day(), L=Z._last, now=Date.now(); d.inB+=inT-L.inB; d.outB+=outT-L.outB; d.fsR+=Z.fsRT-L.fsR; d.fsW+=Z.fsWT-L.fsW; d.min+=(now-L.t)/60000;
    Z._last={inB:inT,outB:outT,fsR:Z.fsRT,fsW:Z.fsWT,t:now}; localStorage.setItem('zn_day',JSON.stringify(d)); return d; }catch(e){ return Z.day(); } };
  // ── Frame-Zeiten ──
  function frame(ts){
    var f=Z.fr;
    if(f.last){
      var d=ts-f.last;
      if(d>0&&d<5000){ f.n++; f.sum+=d; if(d>f.max)f.max=d; if(d>100){ f.long++; Z.spike(d,ts); } if(d>250)f.vlong++; f.win.push(d); }
    }
    f.last=ts; requestAnimationFrame(frame);
  }
  try{ requestAnimationFrame(frame); }catch(e){}
  document.addEventListener('visibilitychange',function(){ Z.fr.last=0; if(!document.hidden) Z.mark('tab-resume',2500); });
  // ── Sichtbarkeit anderer Spieler (von _syncMP aufgerufen) ──
  Z.seen=function(hotAll,myKey,now,mySlot){
    try{
      var live=0,stale=0,names=[];
      Object.keys(hotAll||{}).forEach(function(k){
        if(k===myKey) return;
        var h=hotAll[k]; if(!h) return;
        if(now-(h.t||0)<10000){ live++; names.push(k); } else stale++;
      });
      var slots={},warn=[];
      Object.keys(hotAll||{}).forEach(function(k){ var h=hotAll[k]; if(!h||now-(h.t||0)>=10000) return;
        if(typeof h.slotIdx==='number'){ (slots[h.slotIdx]=slots[h.slotIdx]||[]).push(k); }
        if(Math.abs(h.x)>400||Math.abs(h.z)>400||h.x!==h.x) warn.push('Position-Ausreisser '+k+' ('+h.x+','+h.z+')'); });
      if(typeof mySlot==='number'){ (slots[mySlot]=slots[mySlot]||[]).push(myKey); }
      Object.keys(slots).forEach(function(s){ if(slots[s].length>1) warn.push('Slot '+s+' doppelt belegt: '+slots[s].join(', ')); });
      var sig=warn.join('|'); if(sig&&sig!==Z._lastWarn){ console.warn('[Net-debug] '+sig); Z.event(sig); } Z._lastWarn=sig;
      var v=Z.vis; v.live=live; v.stale=stale; v.total=live+stale; v.names=names;
      if(live<v.minLive)v.minLive=live; if(live>v.maxLive)v.maxLive=live;
    }catch(e){}
  };
  // Ursachen-Zuordnung: Z.mark('label',ms) = „in den nächsten ms könnten Ruckler von label kommen"
  Z.mark=function(label,ms){ try{ Z.marks.push({l:label,until:performance.now()+(ms||3000)}); if(Z.marks.length>40)Z.marks.shift(); }catch(e){} };
  Z.spike=function(d,ts){
    try{ var now=performance.now(), ls=[]; Z.marks.forEach(function(m){ if(m.until>now&&ls.indexOf(m.l)<0) ls.push(m.l); });
      var k=ls.length?ls.join('+'):'ohne-Event'; var e=Z.spikes[k]||(Z.spikes[k]={n:0,max:0,sum:0}); e.n++; e.sum+=d; if(d>e.max)e.max=d; }catch(e){}
  };
  Z.fsW=0; Z.fs=function(){ Z.fsW++; };
  Z.event=function(s){ try{ Z.evt.push(new Date().toLocaleTimeString('de-CH')+' '+s); if(Z.evt.length>30)Z.evt.shift(); }catch(e){} };
  function kb(n){ return (n/1024).toFixed(1); }
  function topN(m,n){ return Object.keys(m).sort(function(a,b){return m[b]-m[a];}).slice(0,n).map(function(k){return k+'='+kb(m[k])+'k';}).join(' '); }
  Z.snapshot=function(){
    var f=Z.fr, secs=Math.max(1,(Date.now()-Z.t0)/1000);
    var win=f.win.slice().sort(function(a,b){return a-b;});
    var p95=win.length?win[Math.floor(win.length*.95)]:0;
    var inT=0,outT=0; Object.keys(Z.inn).forEach(function(k){inT+=Z.inn[k];}); Object.keys(Z.out).forEach(function(k){outT+=Z.out[k];});
    return {secs:Math.round(secs), fps:f.n?Math.round(1000/(f.sum/f.n)):0, frameMax:Math.round(f.max), frameP95:Math.round(p95),
      long:f.long, vlong:f.vlong, inKB:+kb(inT), outKB:+kb(outT), inKBmin:+(inT/1024/(secs/60)).toFixed(1), outKBmin:+(outT/1024/(secs/60)).toFixed(1),
      topIn:topN(Z.inn,4), topOut:topN(Z.out,4), live:Z.vis.live, stale:Z.vis.stale, minLive:Z.vis.minLive===99?0:Z.vis.minLive, maxLive:Z.vis.maxLive,
      spk:Object.keys(Z.spikes).map(function(k){var e=Z.spikes[k];return k+' '+e.n+'× (max '+Math.round(e.max)+'ms)';}).join(', '),
      mem:(performance&&performance.memory)?Math.round(performance.memory.usedJSHeapSize/1048576):null};
  };
  Z.tick=function(){
    try{
      var s=Z.snapshot();
      var line='[Net-debug] '+s.secs+'s · FPS Ø'+s.fps+' (p95-Frame '+s.frameP95+'ms, max '+s.frameMax+'ms, >100ms: '+s.long+'×, >250ms: '+s.vlong+'×) · '
        +'↓'+s.inKB+'KB ('+s.inKBmin+'/min) ↑'+s.outKB+'KB ('+s.outKBmin+'/min) · Top↓ '+s.topIn+' · Top↑ '+s.topOut
        +' · Spieler live '+s.live+' (min '+s.minLive+'/max '+s.maxLive+') stale '+s.stale+(s.mem!=null?' · Heap '+s.mem+'MB':'')+' · Firestore-Writes: '+Z.fsW+' · Ruckler-Ursachen: '+(s.spk||'–')
        +' · Bots: '+(function(){ try{ return window.ZBots&&ZBots.status?ZBots.status():'–'; }catch(e){ return '–'; } })()+' · Grafik: '+(function(){ try{ return window.ZLook&&ZLook.info?ZLook.info():'–'; }catch(e){ return '–'; } })();
      var dd=Z.dayAdd(), mb=function(b){ return (b/1048576).toFixed(2); }, topF=function(m){ return Object.keys(m).sort(function(a,b){return m[b]-m[a];}).slice(0,4).map(function(k){return k+'='+m[k];}).join(' ')||'–'; };
      var perH=s.inKBmin*60/1024; // MB pro Stunde, wenn es so weiterläuft
      var tline='[Traffic-debug] Realtime-DB ↓'+(s.inKBmin)+' KB/min (≈'+perH.toFixed(1)+' MB/Std.) ↑'+(s.outKBmin)+' KB/min · Firestore seit Start: Lesen '+Z.fsRT+' ['+topF(Z.fsRd)+'] Schreiben '+Z.fsWT+' ['+topF(Z.fsWr)+']'
        +' · HEUTE auf diesem Gerät ('+Math.round(dd.min)+' Min. offen): Realtime ↓'+mb(dd.inB)+' MB ↑'+mb(dd.outB)+' MB · Firestore Lesen '+dd.fsR+' / Schreiben '+dd.fsW+' (Vergleich: Firebase-Konsole → Nutzung; die Konsole zählt ALLE Geräte zusammen)';
      s.fsR=Z.fsRT; s.fsW=Z.fsWT; s.fsTopR=topF(Z.fsRd); s.dayInMB=+mb(dd.inB); s.dayFsR=dd.fsR; s.dayFsW=dd.fsW;
      if(!Z._tl||Date.now()-Z._tl>=120000){ Z._tl=Date.now(); console.log(tline); }
      if(s.long>0||s.vlong>0||s.inKBmin>400) console.warn(line); else console.log(line);
      if(typeof _rtdb!=='undefined'&&_rtdb&&typeof State!=='undefined'&&State._useCloud&&State._useCloud()){
        var id=(window.getDeviceId&&window.getDeviceId())||'dev';
        _rtdb.ref('zoo_net_diag/'+id).set(Object.assign({ts:Date.now(),events:Z.evt.slice(-8),bots:(function(){ try{ return window.ZBots&&ZBots.status?ZBots.status():''; }catch(e){ return ''; } })(),look:(function(){ try{ return window.ZLook&&ZLook.info?ZLook.info():''; }catch(e){ return ''; } })(),player:(typeof ZS!=='undefined'&&ZS.player)||''},s)).catch(function(){});
      }
      Z.fr.win=[]; // p95 pro 30-s-Fenster
    }catch(e){}
  };
  setInterval(Z.tick,30000);
})();
