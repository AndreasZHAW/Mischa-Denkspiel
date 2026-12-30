/* ═══ ZSafe (v776): 💾 Sicherung & Wiederherstellung, 📜 Verlauf, 🔇 Chat-Schutz, 🔋 Sparmodus, 🐞 Fehler-Knopf, 📅 Wochen- & ⏱️ Spielzeit-Rangliste, Admin-Tab ═══ */
(function(){
  'use strict';
  if(window.ZSafe) return;
  const errBuf=[]; // Fehler schon früh sammeln
  window.addEventListener('error',e=>{ try{ errBuf.push(String(e.message||'').slice(0,140)+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||'')); if(errBuf.length>8) errBuf.shift(); }catch(x){} });
  window.addEventListener('unhandledrejection',e=>{ try{ errBuf.push('Promise: '+String((e.reason&&e.reason.message)||e.reason||'').slice(0,140)); if(errBuf.length>8) errBuf.shift(); }catch(x){} });
  const wait=()=>{ if(typeof ZS==='undefined'||!ZS.zoo||!ZS.player||typeof ZP==='undefined'||typeof State==='undefined') return setTimeout(wait,1500); try{ init(); }catch(e){ console.warn('ZSafe init',e); } };
  function init(){
    const $=id=>document.getElementById(id), zoo=()=>ZS.zoo;
    const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const toast=(m,t)=>{ try{ ZP.toast(m,t||2500); }catch(e){} };
    const RTD=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
    const key=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
    const me=()=>key(ZS.player);
    const lsGet=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } };
    const lsSet=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
    const fmt=n=>{ try{ return typeof formatMTRank==='function'?formatMTRank(n):(typeof formatMT==='function'?formatMT(n):String(Math.round(n))); }catch(e){ return String(Math.round(n)); } };
    const dayStr=()=>new Date().toISOString().slice(0,10);
    const weekId=()=>{ let d=new Date(); d.setHours(0,0,0,0); d=new Date(d.getTime()-((d.getDay()+6)%7)*864e5); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const isAdm=()=>{ try{ return !!(ZS.isAdmin||(typeof ZAdmin!=='undefined'&&ZAdmin._hasAccess)); }catch(e){ return false; } };
    const S=window.ZSafe={errBuf,fps:60};
    const modal=(id,html)=>{ const old=$(id); if(old) old.remove(); const o=document.createElement('div'); o.id=id; o.style.cssText='position:fixed;inset:0;z-index:700;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px'; o.onclick=e=>{ if(e.target===o) o.remove(); }; o.innerHTML='<div style="background:linear-gradient(160deg,#1a237e,#283593);border:3px solid #ffd54f;border-radius:18px;padding:16px;max-width:380px;width:100%;color:#fff;text-align:center;font-family:Arial,sans-serif;max-height:92vh;overflow:auto">'+html+'</div>'; document.body.appendChild(o); return o; };
    const bt='width:100%;padding:10px;border:none;border-radius:12px;font:900 .9rem Arial;margin-top:8px;color:#fff;cursor:pointer;';
    const GR=bt+'background:linear-gradient(135deg,#43a047,#1b5e20)', BL=bt+'background:linear-gradient(135deg,#1e88e5,#0d47a1)', GY=bt+'background:rgba(255,255,255,.18)';

    // ═══════ 📅 Wochen-Tracker & Verlauf (alle 5 s) ═══════
    const mult=z=>{ try{ return Math.max(1,typeof _rmult==='function'?_rmult(z):(z.rebirthMult||1)); }catch(e){ return 1; } };
    const encCount=z=>{ const m={}; (z.enc||[]).forEach(e=>{ if(e&&e.animal){ const k=(e.animal.e||'')+' '+e.animal.n; m[k]=(m[k]||0)+1; } }); return m; };
    let prev=null, histDirty=false;
    const log=txt=>{ const z=zoo(); const h=z.hist||(z.hist=[]); h.push({t:Date.now(),x:txt}); while(h.length>80) h.shift(); histDirty=true; };
    S.track=function(){ const z=zoo(); if(!z) return;
      const te=+z.te||0, wid=weekId(); let w=z.wk; if(!w||w.id!==wid){ w=z.wk={id:wid,g:0,last:te}; } if(typeof w.last!=='number') w.last=te; const d=te-w.last; if(d>0&&isFinite(d)) w.g+=d/mult(z); w.last=te;
      const cur={enc:encCount(z),reb:z.reb||0,mt:+z.mt||0};
      if(prev){ if(cur.reb>prev.reb) log('🔄 Rebirth '+cur.reb+' gemacht'); else {
          Object.keys(cur.enc).forEach(k=>{ const a=cur.enc[k]-(prev.enc[k]||0); if(a>0) log('➕ '+k+(a>1?' ×'+a:'')); });
          Object.keys(prev.enc).forEach(k=>{ const a=prev.enc[k]-(cur.enc[k]||0); if(a>0) log('➖ '+k+(a>1?' ×'+a:'')); });
          const dm=prev.mt-cur.mt; if(dm>=Math.max(1000,prev.mt*.2)) log('💸 −'+fmt(dm)+' MT ausgegeben'); } }
      prev=cur; };
    S.pushHist=function(){ const r=RTD(), z=zoo(); if(!r||!z||!histDirty) return; histDirty=false; try{ r.ref('zoo_hist/'+me()).set((z.hist||[]).slice(-60)); }catch(e){} };
    S.showHist=function(){ const h=(zoo().hist||[]).slice().reverse(); const f=t=>new Date(t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
      const o=modal('zs-hist','<div style="font-size:2rem">📜</div><div style="font:900 1.1rem Arial;color:#ffd54f">Dein Verlauf</div><div style="font-size:.75rem;opacity:.8;margin:4px 0">Hier steht, welche Tiere du bekommen oder verloren hast. Bei Problemen kann der Admin nachsehen.</div><div style="text-align:left;font-size:.82rem;max-height:50vh;overflow:auto">'+(h.length?h.map(e=>'<div style="padding:4px 6px;border-top:1px solid rgba(255,255,255,.12)"><span style="opacity:.6;font-size:.7rem">'+f(e.t)+'</span><br>'+esc(e.x)+'</div>').join(''):'<div style="padding:10px;opacity:.7">Noch nichts aufgezeichnet.</div>')+'</div><button id="zs-hx" style="'+GY+'">Schliessen</button>'); $('zs-hx').onclick=()=>o.remove(); };

    // ═══════ 💾 Sicherung ═══════
    const snapJSON=()=>{ const z=zoo(); try{ return JSON.stringify(z); }catch(e){ return null; } };
    const tiny=z=>!(z.enc||[]).some(e=>e&&e.animal)&&(+z.te||0)<1000&&!(z.reb>0);
    const B=S.B={};
    B.write=async function(slot,force,why,jOv){ const r=RTD(), z0=zoo(); if(!r||!z0) return false; let z=z0; if(jOv){ try{ z=JSON.parse(jOv); }catch(e){ return false; } } if(!force&&tiny(z)) return false; const j=jOv||snapJSON(); if(!j||j.length>900000) return false; const k=me();
      const meta={t:Date.now(),reb:z.reb||0,mt:+z.mt||0,te:+z.te||0,n:(z.enc||[]).filter(e=>e&&e.animal).length,sz:j.length}; if(why) meta.why=String(why).slice(0,40);
      try{ await r.ref('zoo_backup/'+k+'/'+slot).set({t:meta.t,j}); await r.ref('zoo_backup_meta/'+k+'/'+slot).set(meta); return true; }catch(e){ return false; } };
    B.prune=async function(){ const r=RTD(); if(!r) return; try{ const k=me(), sn=await r.ref('zoo_backup_meta/'+k).once('value'), v=sn.val()||{}; const ds=Object.keys(v).filter(s=>/^d\d/.test(s)).sort(); ds.slice(0,Math.max(0,ds.length-4)).forEach(s=>{ r.ref('zoo_backup/'+k+'/'+s).remove(); r.ref('zoo_backup_meta/'+k+'/'+s).remove(); }); }catch(e){} };
    B.auto=async function(){ const z=zoo(); if(!z||!RTD()||document.hidden) return; const today='d'+dayStr();
      if(lsGet('zs_lastbk','')!==today){ if(await B.write(today)){ lsSet('zs_lastbk',today); B.prune(); } }
      /* v931: zusätzlich alle 60 Min. eine Sicherung (reihum 6 Plätze h0–h5 = die letzten 6 Stunden) */
      try{ if(Date.now()-(+lsGet('zs_lasthr','0'))>=60*60000){ if(await B.write('h'+(Math.floor(Date.now()/3600000)%6))) lsSet('zs_lasthr',String(Date.now())); } }catch(e){}
      const te=+z.te||0, best=+lsGet('zs_best','0'); if(te>best*1.1&&te>1000){ if(await B.write('best')) lsSet('zs_best',String(te)); }
      try{ lsSet('zs_local',JSON.stringify({t:Date.now(),j:snapJSON()}).slice(0,3000000)); }catch(e){} };
    B.list=async function(k){ const r=RTD(); if(!r) return {}; const sn=await r.ref('zoo_backup_meta/'+k).once('value'); return sn.val()||{}; };
    B.nowBtn=async function(btn){ if(btn){ btn.disabled=true; btn.textContent='⏳ …'; } const ok=await B.write('manual',true); toast(ok?'💾 Sicherung gespeichert!':'❌ Sicherung nicht möglich (offline?)',3000); if(btn){ btn.disabled=false; btn.textContent='💾 Jetzt sichern'; } B.open(); };
    B.request=function(){ const r=RTD(); if(!r) return toast('❌ Nur online möglich'); r.ref('zoo_restore_req/'+me()).set({n:String(ZS.player),t:Date.now()}).then(()=>toast('🆘 Anfrage gesendet. Der Admin schaut sie an.',3500)).catch(()=>toast('❌ Senden fehlgeschlagen')); };
    // v903: Spielstand als Datei speichern / aus Datei laden
    B.fileExport=function(){ try{ const j=snapJSON(); if(!j) return toast('❌ Nichts zu speichern'); const blob=new Blob([JSON.stringify({mischaZoo:1,player:String(ZS.player),t:Date.now(),zoo:JSON.parse(j)})],{type:'application/json'}); const a=document.createElement('a'); const d=new Date(); a.href=URL.createObjectURL(blob); a.download='mischa-zoo-'+String(ZS.player).replace(/[^A-Za-z0-9_-]/g,'_')+'-'+d.toISOString().slice(0,10)+'.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); lsSet('zs_lastfile',String(Date.now())); toast('📤 Datei gespeichert – gut aufbewahren!',3500); }catch(e){ toast('❌ Speichern fehlgeschlagen'); } };
    B.fileImport=function(){ const inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json'; inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(f.size>2000000) return toast('❌ Datei zu gross'); const rd=new FileReader(); rd.onload=()=>{ try{ const o=JSON.parse(String(rd.result)); const z=(o&&o.mischaZoo&&o.zoo)||null; if(!z||typeof z!=='object'||!Array.isArray(z.enc)) return toast('❌ Das ist keine Zoo-Sicherung',3500);
          if(String(o.player||'').toLowerCase()!==String(ZS.player).toLowerCase()) return toast('❌ Diese Sicherung gehört '+esc(o.player||'jemand anderem')+', nicht dir.',4500);
          const n=z.enc.filter(e=>e&&e.animal).length; const c=modal('zs-fi','<div style="font-size:2rem">📥</div><div style="font:900 1.1rem Arial;color:#ffd54f">Stand laden?</div><div style="font-size:.85rem;margin:8px 0">Gespeichert am '+new Date(o.t||0).toLocaleString('de-CH')+'<br>Rebirth '+(z.reb||0)+' · '+n+' Tiere</div><div style="font-size:.78rem;opacity:.85;margin-bottom:8px">Dein jetziger Stand wird vorher automatisch gesichert (Eintrag „Vor Wiederherstellung“).</div><button id="zs-fiy" style="'+GR+'">✅ Ja, laden</button><button id="zs-fin" style="'+GY+'">Abbrechen</button>');
          $('zs-fin').onclick=()=>c.remove(); $('zs-fiy').onclick=async function(){ this.disabled=true; this.textContent='⏳ …'; try{ await B.write('prerestore',true); const obj=z; obj.sv=Date.now(); obj.restoredAt=Date.now(); ZS.save=async function(){}; if(State._useCloud()) await _db.collection('zoos').doc('zoo_'+String(ZS.player).toLowerCase()).set(obj); lsSet('zoo_'+String(ZS.player).toLowerCase(),JSON.stringify(obj)); toast('♻️ Geladen – das Spiel startet neu …',3000); setTimeout(()=>location.reload(),1800); }catch(e){ toast('❌ Laden fehlgeschlagen',3500); c.remove(); } };
        }catch(e){ toast('❌ Datei nicht lesbar',3500); } }; rd.readAsText(f); }; inp.click(); };
    B.open=async function(){ const o=modal('zs-bk','<div style="font-size:2rem">💾</div><div style="font:900 1.1rem Arial;color:#ffd54f">Sicherung</div><div style="font-size:.78rem;opacity:.9;margin:4px 0">Dein Zoo wird automatisch jede Stunde gesichert (die letzten 6 Stunden), dazu jeden Tag (4 Tage) und dein bester Stand. Ist etwas Schlimmes passiert, kann der Admin einen alten Stand zurückholen.</div><div id="zs-bkl" style="font-size:.8rem;text-align:left;margin:6px 0">Lade …</div><button id="zs-bkn" style="'+GR+'">💾 Jetzt sichern</button><button id="zs-bkf" style="'+BL+'">📤 Als Datei speichern</button><button id="zs-bki" style="'+BL+'">📥 Aus Datei laden</button><button id="zs-bkr" style="'+BL+'">🆘 Wiederherstellung anfragen</button><button id="zs-bkx" style="'+GY+'">Schliessen</button>');
      $('zs-bkx').onclick=()=>o.remove(); $('zs-bkn').onclick=function(){ B.nowBtn(this); }; $('zs-bkr').onclick=()=>B.request(); $('zs-bkf').onclick=()=>B.fileExport(); $('zs-bki').onclick=()=>B.fileImport();
      try{ const v=await B.list(me()), ks=Object.keys(v).sort().reverse(); const l=$('zs-bkl'); if(l) l.innerHTML=ks.length?ks.map(s=>{ const m=v[s]; return '<div style="padding:4px 6px;border-top:1px solid rgba(255,255,255,.12)"><b>'+({best:'⭐ Bester Stand',manual:'✋ Manuell',prerestore:'↩️ Vor Wiederherstellung'}[s]||(/^h\d$/.test(s)?'🕐 Stündlich':'📅 '+s.slice(1)))+'</b> · '+new Date(m.t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'<br><span style="opacity:.8">Rebirth '+m.reb+' · '+m.n+' Tiere · '+fmt(m.mt)+' MT</span></div>'; }).join(''):'Noch keine Sicherung – die erste kommt gleich automatisch.'; }catch(e){ const l=$('zs-bkl'); if(l) l.textContent='Nicht verfügbar (offline).'; } };
    // Wiederherstellung (nur vom Admin ausgelöst)
    B.listen=function(){ const r=RTD(); if(!r||B._on) return; B._on=1; r.ref('zoo_restore/'+me()).on('value',sn=>{ const v=sn.val(); if(v&&v.slot&&v.id) B.apply(v); }); };
    B.apply=async function(v){ const r=RTD(); if(!r||String(lsGet('zs_done',''))===String(v.id)||B._busy) return; B._busy=1; try{ const k=me();
        const sn=await r.ref('zoo_backup/'+k+'/'+v.slot+'/j').once('value'), j=sn.val(); if(!j){ toast('❌ Wiederherstellung: Sicherung nicht gefunden',4000); B._busy=0; return; }
        lsSet('zs_done',String(v.id)); await B.write('prerestore',true); const obj=JSON.parse(j); obj.sv=Date.now(); obj.restoredAt=Date.now();
        ZS.save=async function(){}; // nichts mehr überschreiben
        if(State._useCloud()) await _db.collection('zoos').doc('zoo_'+String(ZS.player).toLowerCase()).set(obj);
        lsSet('zoo_'+String(ZS.player).toLowerCase(),JSON.stringify(obj)); try{ await r.ref('zoo_restore/'+k).remove(); await r.ref('zoo_restore_req/'+k).remove(); }catch(e){}
        const o=modal('zs-rs','<div style="font-size:2.4rem">♻️</div><div style="font:900 1.15rem Arial;color:#ffd54f">Dein Zoo wurde wiederhergestellt</div><div style="margin:8px 0;font-size:.88rem">Der Admin hat einen früheren Stand zurückgeholt. Das Spiel lädt gleich neu.</div>'); setTimeout(()=>location.reload(),2800);
      }catch(e){ console.warn('restore',e); toast('❌ Wiederherstellung fehlgeschlagen',4000); B._busy=0; } };

    // ═══════ 🔋 Sparmodus ═══════
    const Lw={low:lsGet('zs_low','0')==='1',n:0};
    Lw.apply=function(){ try{ const r=ZG.renderer; r.setPixelRatio(Lw.low?.6:Math.min(window.devicePixelRatio||1,2)); window.dispatchEvent(new Event('resize')); }catch(e){} };
    Lw.set=function(v){ Lw.low=!!v; lsSet('zs_low',v?'1':'0'); Lw.apply(); toast(v?'🔋 Sparmodus an: weniger Details, läuft flüssiger':'✨ Sparmodus aus',3000); };
    try{ const rr=ZG.renderer, o=rr.render.bind(rr); rr.render=function(s,c){ if(s===ZG.scene){ const n=performance.now(); S.fps=S.fps*.95+(1000/Math.max(1,n-(Lw._t||n-16)))*.05; Lw._t=n; if(Lw.low&&((Lw.n++)&1)) return; } return o(s,c); }; if(Lw.low) setTimeout(Lw.apply,1500); }catch(e){}
    setTimeout(()=>{ try{ if(false&&!Lw.low&&S.fps<20&&lsGet('zs_lowask','0')!=='1'){ /* v905: keine automatische Sparmodus-Frage mehr */ lsSet('zs_lowask','1'); const o=modal('zs-lw','<div style="font-size:2rem">🔋</div><div style="font:900 1.05rem Arial;color:#ffd54f">Läuft das Spiel ruckelig?</div><div style="font-size:.85rem;margin:6px 0">Der Sparmodus macht das Bild etwas weicher, dafür läuft es flüssiger.</div><button id="zs-lwy" style="'+GR+'">🔋 Sparmodus einschalten</button><button id="zs-lwn" style="'+GY+'">Nein danke</button>'); $('zs-lwy').onclick=()=>{ Lw.set(true); o.remove(); }; $('zs-lwn').onclick=()=>o.remove(); } }catch(e){} },30000);
    S.Lw=Lw;

    // ═══════ 🐞 Fehler melden ═══════
    S.bug=function(){ const o=modal('zs-bug','<div style="font-size:2rem">🐞</div><div style="font:900 1.1rem Arial;color:#ffd54f">Fehler melden</div><div style="font-size:.78rem;opacity:.9;margin:4px 0">Beschreibe kurz, was nicht stimmt. Dein Spielstand-Info (Rebirth, Ort, letzte Fehler) wird automatisch mitgeschickt.</div><textarea id="zs-bt" maxlength="400" rows="4" placeholder="z.B. Mein Einkommen ist plötzlich viel kleiner …" style="width:100%;box-sizing:border-box;border-radius:10px;border:none;padding:8px;font-size:.9rem"></textarea><button id="zs-bs" style="'+GR+'">📤 Absenden</button><button id="zs-bx" style="'+GY+'">Abbrechen</button>');
      $('zs-bx').onclick=()=>o.remove(); $('zs-bs').onclick=function(){ const t=($('zs-bt').value||'').trim(); if(t.length<4) return toast('Bitte kurz beschreiben.'); if(Date.now()-(+lsGet('zs_lastbug','0'))<60000) return toast('Bitte eine Minute warten.'); const r=RTD(); if(!r) return toast('❌ Nur online möglich'); const z=zoo(), pl=ZG.pl||{};
        r.ref('zoo_bugs').push({from:String(ZS.player),t:Date.now(),txt:t,ver:(S.ver||'v776'),reb:z.reb||0,mt:Math.round(+z.mt||0),te:Math.round(+z.te||0),inc:Math.round(+(window.ZReb6&&ZReb6.tick?ZReb6.tick():0)||0),pos:[Math.round(pl.x||0),Math.round(pl.z||0)],fps:Math.round(S.fps||0),low:Lw.low?1:0,ua:String(navigator.userAgent).slice(0,110),errs:errBuf.slice(-6),hist:(z.hist||[]).slice(-6)}).then(()=>{ lsSet('zs_lastbug',String(Date.now())); toast('🐞 Danke! Der Admin sieht deine Meldung.',3500); o.remove(); }).catch(()=>toast('❌ Senden fehlgeschlagen')); }; };

    // ═══════ 🔇 Chat-Schutz ═══════
    const BAD=['arschloch','scheisse','scheiße','scheiss','fick','ficken','hurensohn','wichser','fotze','schlampe','nutte','spast','missgeburt','nazi','fuck','shit','bitch','asshole','cunt','nigger'];
    const badRx=new RegExp('('+BAD.join('|')+')','gi');
    const filt=t=>String(t==null?'':t).replace(badRx,m=>'*'.repeat(m.length));
    const muted=()=>{ try{ return JSON.parse(lsGet('zs_mute','[]')); }catch(e){ return []; } };
    const setMuted=a=>lsSet('zs_mute',JSON.stringify(a));
    S.mute=function(n){ n=String(n||'').trim().toLowerCase(); if(!n) return; const a=muted(); if(!a.includes(n)){ a.push(n); setMuted(a); } toast('🔇 '+n+' ist stumm geschaltet',2500); document.querySelectorAll('#chat-msgs [data-zs-from="'+CSS.escape(n)+'"]').forEach(e=>e.style.display='none'); };
    S.unmute=function(n){ setMuted(muted().filter(x=>x!==n)); toast('🔊 '+n+' wieder hörbar',2000); };
    S.msgMenu=function(from){ try{ if(window.ZChat&&ZChat._profile){ ZChat._profile(from); return; } }catch(e){} const o=modal('zs-mm','<div style="font:900 1rem Arial;color:#ffd54f">'+esc(from)+'</div><button id="zs-m1" style="'+GY+'">🔇 Stumm schalten</button><button id="zs-m2" style="'+bt+'background:linear-gradient(135deg,#e53935,#b71c1c)">🚩 Melden</button><button id="zs-m3" style="'+GY+'">Abbrechen</button>'); $('zs-m1').onclick=()=>{ S.mute(from); o.remove(); }; $('zs-m2').onclick=()=>{ o.remove(); try{ ZP.open('report'); ZP._showReportKind('player'); }catch(e){ toast('Melden: öffne das Melde-Menü'); } }; $('zs-m3').onclick=()=>o.remove(); };
    try{ if(typeof ZChat!=='undefined'&&!ZChat._zsw){ ZChat._zsw=1; const o=ZChat._addMsg; ZChat._addMsg=function(from,msg,isMine,to,img,id,at){ const d=o.call(this,from,filt(msg),isMine,to,img,id,at); try{ if(d&&!isMine){ const f=String(from||'').toLowerCase(); d.dataset.zsFrom=f; if(muted().includes(f)) d.style.display='none'; d.addEventListener('contextmenu',e=>{ e.preventDefault(); S.msgMenu(from); }); const nm=d.querySelector('span[style*="FFD700"]'); if(nm){ nm.style.cursor='pointer'; nm.title='Tippen: stumm / melden'; nm.addEventListener('click',()=>S.msgMenu(from)); } } }catch(e){} return d; }; } }catch(e){ console.warn('ZSafe chat',e); }
    // v903: Chat-Schutz – Spam-Bremse, keine Telefonnummern/Mail/Links, nicht nur GROSSBUCHSTABEN (Admins ausgenommen)
    try{ if(typeof ZChat!=='undefined'&&!ZChat._zsp&&typeof ZChat.send==='function'){ ZChat._zsp=1; const osend=ZChat.send; const hist=[]; const adminNm=()=>{ const n=String(ZS.player||'').trim().toLowerCase().replace(/\s+/g,''); return n==='bu:)'||n==='bu:3'||/^andi([1-9]|1\d|20)$/.test(n); };
      ZChat.send=function(){ try{ const inp=document.getElementById('chat-in'); if(inp&&inp.value.trim()&&!adminNm()){ let t=inp.value.trim(); const now=Date.now(); while(hist.length&&now-hist[0].t>10000) hist.shift();
            if(hist.length>=4){ toast('⏳ Nicht so schnell – warte kurz.',2200); return; }
            if(hist.some(h=>h.m===t.toLowerCase()&&now-h.t<20000)){ toast('🔁 Diese Nachricht hast du gerade schon geschickt.',2500); return; }
            if(/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|ch|de|net|org|io|ru|xyz)\b)/i.test(t)||/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(t)||/(\d[\s.\-/]*){8,}/.test(t)){ toast('🔒 Aus Sicherheit keine Links, E-Mail-Adressen oder Telefonnummern im Chat.',4000); return; }
            const L=t.replace(/[^A-Za-zÄÖÜäöü]/g,''); if(L.length>8&&t.replace(/[^A-ZÄÖÜ]/g,'').length/L.length>.7) inp.value=t.charAt(0)+t.slice(1).toLowerCase();
            hist.push({t:now,m:inp.value.trim().toLowerCase()}); }
        }catch(e){} return osend.apply(this,arguments); }; } }catch(e){ console.warn('ZSafe spam',e); }
    S.muteList=function(){ const a=muted(); const o=modal('zs-ml','<div style="font-size:2rem">🔇</div><div style="font:900 1.1rem Arial;color:#ffd54f">Stumm-Liste</div><div style="font-size:.78rem;opacity:.9;margin:4px 0">Im Chat kannst du auf einen Namen tippen, um jemanden stumm zu schalten oder zu melden. Schimpfwörter werden automatisch mit *** ersetzt.</div><div style="text-align:left;margin:6px 0">'+(a.length?a.map(n=>'<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 6px;border-top:1px solid rgba(255,255,255,.12)"><span>🔇 '+esc(n)+'</span><button data-u="'+esc(n)+'" style="border:none;border-radius:8px;padding:4px 8px;background:#43a047;color:#fff;font-weight:900">🔊</button></div>').join(''):'<div style="opacity:.7;padding:6px">Niemand ist stumm.</div>')+'</div><button id="zs-mlx" style="'+GY+'">Schliessen</button>'); $('zs-mlx').onclick=()=>o.remove(); o.querySelectorAll('button[data-u]').forEach(b=>b.onclick=()=>{ S.unmute(b.dataset.u); o.remove(); S.muteList(); }); };

    // ═══════ 🛠️ Menü ═══════
    const mb=document.createElement('button'); mb.id='zs-fab'; mb.textContent='🛠️'; mb.title='Hilfe & Sicherheit'; mb.style.cssText='position:fixed;left:192px;bottom:12px;z-index:127;width:40px;height:40px;border-radius:50%;border:2px solid #fff;background:rgba(30,40,90,.85);color:#fff;font-size:1.2rem;box-shadow:0 2px 8px rgba(0,0,0,.4)'; document.body.appendChild(mb);
    mb.onclick=function(){ const o=modal('zs-menu','<div style="font:900 1.15rem Arial;color:#ffd54f;margin-bottom:4px">🛠️ Hilfe &amp; Sicherheit</div>'
      +'<button id="zs-a1" style="'+GR+'">💾 Sicherung</button><button id="zs-a2" style="'+BL+'">📜 Verlauf</button><button id="zs-a3" style="'+GY+'">'+(Lw.low?'🔋 Sparmodus: AN (ausschalten)':'🔋 Sparmodus einschalten')+'</button><button id="zs-a4" style="'+GY+'">🔇 Stumm-Liste (Chat)</button><button id="zs-a5" style="'+bt+'background:linear-gradient(135deg,#e53935,#b71c1c)">🚩 Spieler / Fehler melden</button><button id="zs-a7" style="'+GY+'">📜 Spielregeln</button><button id="zs-ax" style="'+GY+'">Schliessen</button>');
      $('zs-a1').onclick=()=>{ o.remove(); B.open(); }; $('zs-a2').onclick=()=>{ o.remove(); S.showHist(); }; $('zs-a3').onclick=()=>{ Lw.set(!Lw.low); o.remove(); }; $('zs-a4').onclick=()=>{ o.remove(); S.muteList(); }; $('zs-a5').onclick=()=>{ o.remove(); try{ ZP.open('report'); }catch(e){} }; $('zs-a7').onclick=()=>{ o.remove(); try{ ZRules.open(); }catch(e){} }; $('zs-ax').onclick=()=>o.remove(); };
    setInterval(()=>{ try{ const hide=!!(window.ZStation&&ZStation.riding)||ZG._liftActive||ZG._arcadeActive||document.querySelector('#chat-panel')&&document.querySelector('#chat-panel').style.display==='flex'&&false; mb.style.display=hide?'none':'block'; }catch(e){} },1000);

    // ═══════ 📅 Wochen- & ⏱️ Spielzeit-Rangliste ═══════
    const R=S.R={};
    R.kinds=[['all','🏆 Gesamt'],['wk','📅 Woche'],['pt','⏱️ Spielzeit']];
    R.render=async function(kind,cl,el){ el.innerHTML='<div style="padding:20px;text-align:center;color:rgba(255,255,255,.5)">⏳ Lade...</div>'; let zs={}; try{ zs=await State.getAllZoos(); }catch(e){}
      const mine=String(ZS.player||'').toLowerCase(); if(zoo()) zs[mine]=Object.assign({},zs[mine]||{},zoo());
      const wid=weekId(); let rows=Object.keys(zs).filter(n=>n&&!/^test/i.test(n)).map(n=>{ const z=zs[n]||{}; return {n,reb:z.reb||0,cl:!!z.inChampionsLeague,v:kind==='wk'?((z.wk&&z.wk.id===wid)?+z.wk.g||0:0):(+z.totalPlaytimeSec||0),has:(+z.te||0)>0||(+z.mt||0)>0}; }).filter(r=>r.has&&r.cl===cl&&r.v>0).sort((a,b)=>b.v-a.v).slice(0,50);
      const head=kind==='wk'?'<div style="font-size:.72rem;opacity:.75;text-align:center;margin:2px 0 8px">Verdienst seit Montag, ohne Rebirth-Bonus gerechnet – so haben alle die gleiche Chance. Neustart jeden Montag.</div>':'<div style="font-size:.72rem;opacity:.75;text-align:center;margin:2px 0 8px">Wer hat am längsten im Zoo gespielt?</div>';
      if(!rows.length){ el.innerHTML=head+'<div style="padding:20px;text-align:center;color:rgba(255,255,255,.4)">Noch niemand in dieser Liste.</div>'; return; }
      const medals=['🥇','🥈','🥉'];
      el.innerHTML=head+rows.map((p,i)=>{ const isMe=p.n===mine; const val=kind==='wk'?'🌀'+fmt(p.v)+' MT':(()=>{ try{ return ZP._fmtDur(p.v*1000); }catch(e){ return Math.round(p.v/3600)+' Std'; } })();
        return '<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;margin-bottom:4px;background:'+(isMe?'rgba(41,182,246,.15)':'rgba(255,255,255,.04)')+'"><span style="font-size:1rem;min-width:26px;text-align:center">'+(medals[i]||('#'+(i+1)))+'</span><span style="flex:1;min-width:0;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(p.n)+'👑'.repeat(Math.min(3,p.reb))+(isMe?' (Du)':'')+'</span><span style="color:#FFD700;font-weight:900;font-size:.9rem">'+val+'</span></div>'; }).join(''); };
    R.bar=function(cl,orig){ const content=$(cl?'p-cl-rank-content':'p-rank-content'); if(!content) return; let bar=$('zs-rtabs'+(cl?'c':'n')); if(!bar){ bar=document.createElement('div'); bar.id='zs-rtabs'+(cl?'c':'n'); bar.style.cssText='display:flex;gap:6px;justify-content:center;margin:6px 0 8px;flex-wrap:wrap'; content.parentNode.insertBefore(bar,content); }
      const paint=a=>{ bar.innerHTML=R.kinds.map(k=>'<button data-k="'+k[0]+'" style="border:2px solid '+(a===k[0]?'#ffd54f':'rgba(255,255,255,.25)')+';background:'+(a===k[0]?'rgba(255,215,0,.2)':'rgba(255,255,255,.06)')+';color:#fff;border-radius:16px;padding:5px 10px;font:700 .76rem Arial;cursor:pointer">'+k[1]+'</button>').join(''); bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; paint(k); if(k==='all') orig(); else R.render(k,cl,content); }); }; paint('all'); };
    try{ if(!ZP._zsr){ ZP._zsr=1; const o1=ZP.showZooRangliste.bind(ZP), o2=ZP.showChampionsLeagueRangliste.bind(ZP);
        ZP.showZooRangliste=function(){ const r=o1(); setTimeout(()=>R.bar(false,()=>o1()),0); return r; };
        ZP.showChampionsLeagueRangliste=function(){ const r=o2(); setTimeout(()=>R.bar(true,()=>o2()),0); return r; }; } }catch(e){ console.warn('ZSafe rank',e); }

    // ═══════ 🛠️ Admin-Tab ═══════
    const A=S.admin={};
    A.html=function(){ const inp='width:100%;box-sizing:border-box;padding:8px;border-radius:8px;background:#0d1f3c;color:#fff;border:1px solid rgba(255,255,255,.2);font-size:.82rem;margin:4px 0';
      return '<div style="font-size:.8rem;color:#fff;padding:6px;line-height:1.4"><div style="font-weight:900;color:#ffd54f">📜 Spielregeln (gelten für alle)</div><div style="background:rgba(255,255,255,.05);border-radius:10px;padding:4px 8px;margin:4px 0 12px">'+(window.ZRules?ZRules.html(true):'')+'</div><div style="font-weight:900;color:#ffd54f">💾 Sicherungen &amp; 📜 Verlauf eines Spielers</div><input id="zs-an" placeholder="Spielername" style="'+inp+'"><button class="padmin-btn" onclick="ZSafe.admin.bk()">💾 Sicherungen</button> <button class="padmin-btn" onclick="ZSafe.admin.hist()" style="background:#3498DB">📜 Verlauf</button><div id="zs-ares" style="margin-top:8px"></div>'
        +'<div style="font-weight:900;color:#ffd54f;margin-top:14px">🆘 Wiederherstellungs-Anfragen</div><div id="zs-areq">…</div>'
        +'<div style="font-weight:900;color:#ffd54f;margin-top:14px">🐞 Fehlermeldungen</div><div id="zs-abug">…</div></div>'; };
    const fd=t=>new Date(t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
    A.init=function(){ const r=RTD(); const rq=$('zs-areq'), bg=$('zs-abug'); if(!r){ if(rq) rq.textContent='Offline'; if(bg) bg.textContent=''; return; }
      r.ref('zoo_restore_req').once('value').then(sn=>{ const v=sn.val()||{}, ks=Object.keys(v); rq.innerHTML=ks.length?ks.map(k=>'<div style="padding:5px 0;border-top:1px solid rgba(255,255,255,.12)"><b>'+esc(v[k].n)+'</b> · '+fd(v[k].t)+' <button class="padmin-btn" style="font-size:.7rem;padding:3px 8px" onclick="document.getElementById(\'zs-an\').value=\''+esc(k)+'\';ZSafe.admin.bk()">Öffnen</button></div>').join(''):'Keine offenen Anfragen.'; }).catch(()=>{ rq.textContent='Fehler'; });
      r.ref('zoo_bugs').orderByChild('t').limitToLast(30).once('value').then(sn=>{ const a=[]; sn.forEach(c=>{ a.push([c.key,c.val()]); }); a.reverse(); bg.innerHTML=a.length?a.map(([id,b])=>'<div style="padding:6px 0;border-top:1px solid rgba(255,255,255,.12)"><b>'+esc(b.from)+'</b> · '+fd(b.t)+' · Reb '+b.reb+' · '+esc(b.ver||'')+' · '+(b.fps||'?')+' fps'+(b.low?' 🔋':'')+'<br>'+esc(b.txt)+'<div style="font-size:.68rem;opacity:.65">Pos '+(b.pos||[]).join('/')+' · Einkommen≈'+fmt(b.inc||0)+'/Tick · '+esc((b.errs||[]).slice(-2).join(' | '))+'</div><button class="padmin-btn" style="font-size:.7rem;padding:3px 8px;background:#c0392b" onclick="ZSafe.admin.delBug(\''+id+'\')">Erledigt</button></div>').join(''):'Keine Meldungen.'; }).catch(()=>{ bg.textContent='Fehler'; }); };
    A.delBug=function(id){ const r=RTD(); if(r) r.ref('zoo_bugs/'+id).remove().then(()=>A.init()); };
    A.bk=async function(){ const n=key(($('zs-an')||{}).value), out=$('zs-ares'); if(!n) return; out.textContent='Lade …'; try{ const v=await B.list(n), ks=Object.keys(v).sort().reverse(); out.innerHTML=ks.length?ks.map(s=>{ const m=v[s]; return '<div style="padding:5px 0;border-top:1px solid rgba(255,255,255,.12)"><b>'+S.lab(s)+'</b> · '+fd(m.t)+'<br>Reb '+m.reb+' · '+m.n+' Tiere · '+fmt(m.mt)+' MT · '+Math.round((m.sz||0)/1024)+' KB <button class="padmin-btn" style="font-size:.7rem;padding:3px 8px;background:#27ae60" onclick="ZSafe.admin.restore(\''+n+'\',\''+s+'\')">♻️ Wiederherstellen</button></div>'; }).join('')+'<div style="font-size:.7rem;opacity:.7;margin-top:6px">Der Spieler bekommt den Stand beim nächsten Online-Sein (sein jetziger Stand wird vorher als „Vor Restore“ gesichert).</div>':'Keine Sicherungen für '+esc(n); }catch(e){ out.textContent='Fehler'; } };
    A.restore=function(n,slot){ if(!confirm('Zoo von '+n+' auf Stand "'+slot+'" zurücksetzen?')) return; const r=RTD(); if(!r) return; r.ref('zoo_restore/'+n).set({slot,id:Date.now(),by:String(ZS.player)}).then(()=>toast('♻️ Wiederherstellung ausgelöst für '+n,3500)); };
    A.hist=async function(){ const n=key(($('zs-an')||{}).value), out=$('zs-ares'), r=RTD(); if(!n||!r) return; out.textContent='Lade …'; try{ const sn=await r.ref('zoo_hist/'+n).once('value'); const h=(sn.val()||[]).slice().reverse(); out.innerHTML=h.length?h.map(e=>'<div style="padding:3px 0;border-top:1px solid rgba(255,255,255,.12)"><span style="opacity:.6;font-size:.7rem">'+fd(e.t)+'</span> '+esc(e.x)+'</div>').join(''):'Kein Verlauf für '+esc(n); }catch(e){ out.textContent='Fehler'; } };
    S.adminHTML=A.html;
    try{ if(typeof ZAdmin!=='undefined'&&!ZAdmin._zsw){ ZAdmin._zsw=1; const o=ZAdmin.switchTab; ZAdmin.switchTab=function(tab){ const r=o.apply(this,arguments); if(tab==='safe'){ const b=$('padmin-safe-body'); if(b){ b.innerHTML=A.html(); A.init(); } } return r; }; } }catch(e){}

    // ═══════ Loops ═══════

    /* ═══ v932: Sicherungs-Paket ═══ */
    const LAB={best:'⭐ Bester Stand',manual:'✋ Manuell',prerestore:'↩️ Vor Wiederherstellung',pre_reb:'🔄 Vor Rebirth',pre_sell:'💰 Vor Verkauf',pre_breed:'🧬 Vor Zucht',pre_trade:'🤝 Vor Kauf/Tausch',alarm:'🚨 Vor Verlust'};
    S.lab=s=>LAB[s]||(/^h\d$/.test(s)?'🕐 Stündlich':(/^d\d/.test(s)?'📅 '+s.slice(1):s));
    const nAn=z=>(z&&z.enc||[]).filter(e=>e&&e.animal).length;
    const stat=z=>({reb:+z.reb||0,n:nAn(z),mt:+z.mt||0,te:+z.te||0,up:Object.keys(z.upg||{}).length});
    // ── 💽 Geräte-Sicherung (IndexedDB, auch offline) ──
    const IDB={ db:null,
      open(){ return IDB.db||(IDB.db=new Promise((res,rej)=>{ try{ const q=indexedDB.open('mischa_zsafe',1); q.onupgradeneeded=()=>q.result.createObjectStore('s'); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); }catch(e){ rej(e); } })); },
      async put(k,v){ const d=await IDB.open(); return new Promise((res,rej)=>{ const t=d.transaction('s','readwrite'); t.objectStore('s').put(v,k); t.oncomplete=()=>res(1); t.onerror=()=>rej(t.error); }); },
      async get(k){ const d=await IDB.open(); return new Promise((res,rej)=>{ const q=d.transaction('s').objectStore('s').get(k); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); }); } };
    B.local=async function(ring){ try{ const z=zoo(); if(!z||tiny(z)) return; const j=snapJSON(); if(!j||j.length>3000000) return; const st=stat(z); const cur=await IDB.get(me()+'|cur');
        if(cur&&cur.n>=6&&st.n<cur.n*.5) return; // plötzlich viel weniger → alte gute Kopie nicht überschreiben
        const rec={t:Date.now(),j,reb:st.reb,n:st.n,mt:st.mt}; await IDB.put(me()+'|cur',rec);
        if(ring&&Date.now()-(+lsGet('zs_idbhr','0'))>=60*60000){ lsSet('zs_idbhr',String(Date.now())); await IDB.put(me()+'|r'+(Math.floor(Date.now()/3600000)%5),rec); } }catch(e){} };
    B.localList=async function(){ const out=[]; for(const s of ['cur','r0','r1','r2','r3','r4']){ try{ const v=await IDB.get(me()+'|'+s); if(v&&v.j) out.push({src:'local',slot:s,t:v.t,reb:v.reb,n:v.n,mt:v.mt,j:v.j}); }catch(e){} } return out; };
    B.loadObj=async function(o){ try{ await B.write('prerestore',true,'vor Laden'); const obj=typeof o==='string'?JSON.parse(o):o; obj.sv=Date.now(); obj.restoredAt=Date.now(); ZS.save=async function(){}; if(State._useCloud()) await _db.collection('zoos').doc('zoo_'+String(ZS.player).toLowerCase()).set(obj); lsSet('zoo_'+String(ZS.player).toLowerCase(),JSON.stringify(obj)); toast('♻️ Geladen – das Spiel startet neu …',3000); setTimeout(()=>location.reload(),1800); }catch(e){ toast('❌ Laden fehlgeschlagen',3500); } };
    // ── 🔍 Vergleichen ──
    B.compare=async function(en){ try{ let j=en.j; if(!j){ const r=RTD(); if(!r) return toast('❌ Nur online möglich'); const sn=await r.ref('zoo_backup/'+me()+'/'+en.slot+'/j').once('value'); j=sn.val(); } if(!j) return toast('❌ Sicherung nicht gefunden',3000);
        const a=stat(zoo()), b=stat(JSON.parse(j));
        const row=(nm,x,y)=>{ const d=y-x, c=d>0?'#66bb6a':d<0?'#ef5350':'#cfd8dc', sg=d>0?'▲ +':d<0?'▼ ':'＝ '; return '<tr><td style="text-align:left;padding:4px 6px">'+nm+'</td><td>'+fmt(x)+'</td><td>'+fmt(y)+'</td><td style="color:'+c+';font-weight:900">'+(d===0?'＝':sg+fmt(Math.abs(d)).replace(/^-/,''))+'</td></tr>'; };
        const o=modal('zs-cmp','<div style="font-size:1.8rem">🔍</div><div style="font:900 1.05rem Arial;color:#ffd54f">'+(en.src==='local'?'💽 Gerät-Kopie':S.lab(en.slot))+' · '+new Date(en.t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</div><table style="width:100%;font-size:.84rem;margin:8px 0;text-align:center;border-collapse:collapse"><tr style="opacity:.7"><td></td><td>Jetzt</td><td>Sicherung</td><td>Unterschied</td></tr>'+row('🔄 Rebirth',a.reb,b.reb)+row('🐾 Tiere',a.n,b.n)+row('🌀 MT',a.mt,b.mt)+row('⭐ TE',a.te,b.te)+row('🛠️ Upgrades',a.up,b.up)+'</table><div style="font-size:.72rem;opacity:.75">Grün = die Sicherung hat mehr, rot = weniger.</div>'+(en.src==='local'?'<button id="zs-cml" style="'+GR+'">♻️ Diesen Stand laden</button>':'')+'<button id="zs-cmx" style="'+GY+'">Schliessen</button>');
        $('zs-cmx').onclick=()=>o.remove(); const l=$('zs-cml'); if(l) l.onclick=()=>{ if(confirm('Diesen Stand laden? Dein jetziger Stand wird vorher gesichert.')) B.loadObj(j); };
      }catch(e){ toast('❌ Vergleich nicht möglich',3000); } };
    // ── 🕰️ Zeitreise-Sicherungsfenster ──
    B.open=async function(){ const o=modal('zs-bk','<div style="font-size:2rem">💾</div><div style="font:900 1.1rem Arial;color:#ffd54f">Sicherung</div><div style="font-size:.78rem;opacity:.9;margin:4px 0">Gesichert wird jede Stunde, jeden Tag, vor Rebirth/Zucht/Verkauf/Kauf, bei plötzlichem Verlust – und zusätzlich auf diesem Gerät. Schiebe den Regler durch die Zeit.</div><div id="zs-bkl" style="font-size:.8rem;text-align:left;margin:6px 0">Lade …</div><button id="zs-bkn" style="'+GR+'">💾 Jetzt sichern</button><button id="zs-bkf" style="'+BL+'">📤 Als Datei speichern</button><button id="zs-bki" style="'+BL+'">📥 Aus Datei laden</button><button id="zs-bkr" style="'+BL+'">🆘 Wiederherstellung anfragen</button><button id="zs-bkx" style="'+GY+'">Schliessen</button>');
      $('zs-bkx').onclick=()=>o.remove(); $('zs-bkn').onclick=function(){ B.nowBtn(this); }; $('zs-bkr').onclick=()=>B.request(); $('zs-bkf').onclick=()=>B.fileExport(); $('zs-bki').onclick=()=>B.fileImport();
      let en=[]; try{ const v=await B.list(me()); Object.keys(v).forEach(s=>{ const m=v[s]; en.push({src:'cloud',slot:s,t:m.t,reb:m.reb,n:m.n,mt:m.mt}); }); }catch(e){}
      try{ (await B.localList()).forEach(x=>en.push(x)); }catch(e){}
      en.sort((a,b)=>a.t-b.t); const l=$('zs-bkl'); if(!l) return; if(!en.length){ l.textContent='Noch keine Sicherung – die erste kommt gleich automatisch.'; return; }
      l.innerHTML='<input id="zs-sl" type="range" min="0" max="'+(en.length-1)+'" value="'+(en.length-1)+'" style="width:100%"><div style="display:flex;justify-content:space-between;font-size:.66rem;opacity:.65"><span>älter</span><span>'+en.length+' Stände</span><span>neuer</span></div><div id="zs-sc" style="margin-top:6px;padding:8px;border-radius:10px;background:rgba(255,255,255,.07)"></div>';
      const draw=()=>{ const e=en[+$('zs-sl').value]; $('zs-sc').innerHTML='<b>'+(e.src==='local'?'💽 Gerät · '+(e.slot==='cur'?'Letzter Stand':'Stunden-Kopie'):S.lab(e.slot))+'</b> · '+new Date(e.t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'<br><span style="opacity:.85">Rebirth '+e.reb+' · '+e.n+' Tiere · '+fmt(e.mt)+' MT</span><button id="zs-sv" style="'+BL+'">🔍 Mit jetzt vergleichen</button>'+(e.src==='local'?'<button id="zs-sg" style="'+GR+'">♻️ Diesen Stand laden</button>':''); $('zs-sv').onclick=()=>B.compare(e); const g=$('zs-sg'); if(g) g.onclick=()=>{ if(confirm('Diesen Stand laden? Dein jetziger Stand wird vorher gesichert.')) B.loadObj(e.j); }; };
      $('zs-sl').oninput=draw; draw(); };
    // ── 🛡️ Sicherung vor riskanten Aktionen ──
    let lastAct=0; const pre=(kind,gap)=>{ try{ const now=Date.now(); lastAct=now; const k='zs_pre_'+kind; if(now-(+lsGet(k,'0'))<gap) return; lsSet(k,String(now)); B.write('pre_'+kind,false,'vor '+kind); }catch(e){} };
    const hookFn=(o,fn,kind,gap)=>{ try{ if(!o||typeof o[fn]!=='function'||o[fn].__zsw) return; const f=o[fn]; const w=function(){ pre(kind,gap); return f.apply(this,arguments); }; w.__zsw=1; o[fn]=w; }catch(e){} };
    const hookAll=()=>{ try{ hookFn(ZP,'_doReb','reb',30000); }catch(e){} try{ hookFn(ZP,'_sell','sell',5*60000); }catch(e){} try{ if(typeof BreedMachine!=='undefined') hookFn(BreedMachine,'_breed','breed',5*60000); }catch(e){} try{ hookFn(ZG,'_buyMarketOffer','trade',5*60000); }catch(e){} };
    setTimeout(hookAll,5000); setTimeout(hookAll,20000); setTimeout(hookAll,60000);
    // ── 🚨 Verlust-Alarm ──
    B._good=null;
    setInterval(()=>{ try{ const z=zoo(); if(!z||document.hidden) return; const st=stat(z), now=Date.now();
        if(B._good&&B._good.n>=6&&st.n<=B._good.n*.7&&st.reb>=B._good.reb&&now-lastAct>120000){
          if(now-(+lsGet('zs_alarm','0'))>10*60000){ lsSet('zs_alarm',String(now)); const g=B._good; B.write('alarm',true,'Verlust '+g.n+'→'+st.n,g.j);
            toast('⚠️ Plötzlicher Verlust erkannt ('+g.n+' → '+st.n+' Tiere). Dein letzter guter Stand wurde gesichert.',6000);
            const r=RTD(); if(r) try{ r.ref('zoo_bugs').push({from:String(ZS.player),t:now,txt:'⚠️ Verlust-Alarm: Tiere '+g.n+' → '+st.n+', Rebirth '+st.reb+' (Sicherung „Vor Verlust“ liegt bereit)',ver:'alarm',reb:st.reb,mt:Math.round(st.mt),te:Math.round(st.te),inc:0,pos:[0,0],errs:[]}); }catch(e){} }
          B._good={n:st.n,reb:st.reb,j:null,t:now}; B._good.j=snapJSON(); return; }
        if(!B._good||now-B._good.t>=60000){ if(!tiny(z)) B._good={n:st.n,reb:st.reb,j:snapJSON(),t:now}; } }catch(e){} },5000);
    // ── 💽 Beim Start/Schliessen + Neustart-Prüfung ──
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) B.local(false); }); window.addEventListener('pagehide',()=>{ B.local(false); });
    setTimeout(async()=>{ try{ const z=zoo(); const cur=await IDB.get(me()+'|cur'); if(!cur||!z||window.__zsAsked) return; const st=stat(z); if(cur.n>=6&&st.n<cur.n*.5&&Date.now()-cur.t<14*864e5){ window.__zsAsked=1;
        const o=modal('zs-ask','<div style="font-size:2.2rem">💽</div><div style="font:900 1.1rem Arial;color:#ffd54f">Mehr Tiere auf diesem Gerät gefunden</div><div style="margin:8px 0;font-size:.88rem">Jetzt: '+st.n+' Tiere · Gerät-Sicherung vom '+new Date(cur.t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+': '+cur.n+' Tiere (Rebirth '+cur.reb+'). Fehlt etwas?</div><button id="zs-ay" style="'+GR+'">🔍 Vergleichen &amp; laden</button><button id="zs-an2" style="'+GY+'">Nein, alles gut</button>');
        $('zs-an2').onclick=()=>o.remove(); $('zs-ay').onclick=()=>{ o.remove(); B.compare({src:'local',slot:'cur',t:cur.t,j:cur.j}); }; } }catch(e){} },20000);
    setInterval(()=>{ try{ B.local(true); }catch(e){} },10*60000); setTimeout(()=>{ try{ B.local(true); }catch(e){} },35000);
    // ── 📤 Datei-Sicherung: beim (Neu-)Start erinnern, wenn die letzte >3 Tage her ist ──
    setTimeout(()=>{ try{ const z=zoo(); if(!z||tiny(z)||window.__zsFB) return; if(Date.now()-(+lsGet('zs_lastfile','0'))<3*864e5) return; window.__zsFB=1;
        const d=document.createElement('div'); d.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:690;background:rgba(20,30,50,.96);color:#fff;border:2px solid #ffd54f;border-radius:14px;padding:10px 14px;font:700 .82rem Arial;max-width:92vw;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.6)';
        d.innerHTML='📤 Datei-Sicherung fällig (letzte vor mehr als 3 Tagen)<br><button id="zs-fy" style="margin:6px 4px 0;padding:7px 12px;border:none;border-radius:10px;background:#43a047;color:#fff;font:900 .8rem Arial;cursor:pointer">Jetzt speichern</button><button id="zs-fn" style="margin:6px 4px 0;padding:7px 12px;border:none;border-radius:10px;background:rgba(255,255,255,.2);color:#fff;font:900 .8rem Arial;cursor:pointer">Später</button>'; document.body.appendChild(d);
        $('zs-fy').onclick=()=>{ B.fileExport(); d.remove(); }; $('zs-fn').onclick=()=>{ lsSet('zs_lastfile',String(Date.now()-2*864e5)); d.remove(); }; setTimeout(()=>{ try{ d.remove(); }catch(e){} },30000); }catch(e){} },45000);
    setInterval(()=>{ try{ S.track(); }catch(e){} },5000);
    setInterval(()=>{ try{ S.pushHist(); }catch(e){} },120000);
    setInterval(()=>{ try{ B.auto(); }catch(e){} },10*60000);
    setTimeout(()=>{ try{ B.auto(); B.listen(); S.track(); }catch(e){} },25000);
    setInterval(()=>{ try{ B.listen(); }catch(e){} },60000);
    S.ver='v776';
  }
  wait();
})();
