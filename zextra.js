/* ═══ ZExtra (v773): Zoo-Kiosk, Streichel-Zoo, Ambiente-Sound, Geheimnis-Karte mit Schatzpunkten ═══ */
(function(){
  'use strict';
  if(window.ZShop) return;
  const $=id=>document.getElementById(id);
  const MC={}; const mb=(c,o)=>{ const k=c+(o?JSON.stringify(o):''); return MC[k]||(MC[k]=new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}))); };
  const bx=(w,h,d,c,x,y,z,g,o)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mb(c,o)); m.position.set(x,y,z); g.add(m); return m; };
  const cy=(a,b,h,c,x,y,z,g,s,o)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s||10),mb(c,o)); m.position.set(x,y,z); g.add(m); return m; };
  const sp=(c,r,x,y,z,g,o)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),mb(c,o)); m.position.set(x,y,z); g.add(m); return m; };
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  const emoTex={}; const emo=e=>{ if(emoTex[e]) return emoTex[e]; const c=cv(128,128), g=c.getContext('2d'); g.font='96px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(e,64,68); return emoTex[e]=new THREE.CanvasTexture(c); };
  const signTex=(t,w,h,bg,fg,sz)=>{ const c=cv(w,h), g=c.getContext('2d'); g.fillStyle=bg; g.fillRect(0,0,w,h); g.strokeStyle='#fff'; g.lineWidth=6; g.strokeRect(5,5,w-10,h-10); g.fillStyle=fg; g.font='900 '+(sz||h*.45)+'px Arial Black,Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,w/2,h/2+2); const x=new THREE.CanvasTexture(c); x.anisotropy=4; return x; };
  const price=p=>{ try{ return $mt(p); }catch(e){ return String(Math.round(p)); } };
  const zoo=()=>{ try{ return ZS.zoo; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||2500); }catch(e){} };
  const btn=(id,txt,css)=>{ let b=$(id); if(b) return b; b=document.createElement('button'); b.id=id; b.textContent=txt; b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:240px;z-index:130;display:none;padding:11px 22px;border:none;border-radius:28px;font:900 .95rem Arial;box-shadow:0 4px 0 rgba(0,0,0,.35),0 8px 16px rgba(0,0,0,.4);'+css; document.body.appendChild(b); return b; };
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // gemeinsamer Einkommens-Schnitt pro Besuch-Tick (für Preise/Belohnungen)
  const Shop=window.ZShop={tick:0,lvl:0,pos:null};
  const tickInc=()=>Math.max(Shop.tick||0,0);
  // ═══ Kiosk ═══
  const MAXL=5;
  const kpos=()=>{ const slot=(typeof ZS.mySlot==='number')?ZS.mySlot:0, l=ZG._slotEncPos(slot), a=l.angle, rx=Math.cos(a), rz=Math.sin(a), tx=-rz, tz=rx; return {x:l.center.x-rx*10+tx*17,z:l.center.z-rz*10+tz*17,rx,rz,tx,tz,ang:a}; };
  Shop.cost=()=>Math.max(500,Math.round(tickInc()*150*(Shop.lvl+1)));
  Shop.build=function(){ try{ const z=zoo(); if(!z||typeof ZS.mySlot!=='number'||!ZG.scene) return; const L=(z.shop&&z.shop.l)||0; Shop.lvl=L; const kp=kpos(); const key=L+'|'+Math.round(kp.x)+','+Math.round(kp.z); if(Shop._key===key) return; Shop._key=key; if(Shop.g) ZG.scene.remove(Shop.g);
    const g=new THREE.Group(); g.position.set(kp.x,0,kp.z); g.rotation.y=Math.atan2(-kp.tx,-kp.tz); // lokale +z zeigt zum Tor (−tangente)
    Shop.pos={x:kp.x,z:kp.z,sx:kp.x-kp.tx*3.6,sz:kp.z-kp.tz*3.6};
    const gold=L>=5, roofC=gold?0xffc107:0xd32f2f;
    bx(5.6,.25,4.2,0xd9d2c3,0,.12,0,g); bx(4.6,1.3,2.0,0xf5e6c4,0,.9,-.6,g); bx(4.8,.15,2.2,0x8d6e63,0,1.6,-.6,g); // Sockel/Theke
    [-2.2,2.2].forEach(s=>bx(.2,3.2,.2,0xeeeeee,s,1.8,1.3,g)); [-2.2,2.2].forEach(s=>bx(.2,3.2,.2,0xeeeeee,s,1.8,-1.9,g));
    for(let i=0;i<8;i++) bx(.62,.14,3.6,i%2?0xffffff:roofC,-2.17+i*.62,3.5+(i%2?0:0),-.3,g); const rf=bx(5.2,.22,4.0,roofC,0,3.7,-.3,g); rf.rotation.x=.06;
    for(let i=0;i<8;i++) bx(.62,.5,.08,i%2?0xffffff:roofC,-2.17+i*.62,3.2,1.5,g);
    bx(4.4,2.2,.12,0x6d4c41,0,2.0,-2.05,g); [[-1.4,2.4],[0,2.0],[1.4,2.4]].forEach((q,i)=>{ bx(1.0,.1,.6,0x8d6e63,q[0],q[1],-1.8,g); }); [0xff5c8a,0x4fc3f7,0xffd54f,0x81c784,0xba68c8].forEach((c,i)=>{ bx(.4,.5,.3,c,-1.8+i*.9,2.7,-1.75,g); });
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.0),new THREE.MeshBasicMaterial({map:signTex('🍦 EIS & SOUVENIRS',512,120,'#0d47a1','#fff',44),side:THREE.DoubleSide})); sg.position.set(0,4.6,.3); g.add(sg);
    const coneG=(x,col)=>{ const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.6,8),mb(0xd9a441)); c.rotation.x=Math.PI; c.position.set(x,2.3,1.0); g.add(c); sp(col,.26,x,2.7,1.0,g); sp(col,.18,x,2.95,1.0,g); };
    coneG(-.6,0xff8fb1); coneG(.6,0xfff176);
    if(L>=2){ cy(.05,.05,5,0x9e9e9e,3.1,2.5,1.2,g,6); bx(1.4,.9,.05,0xe53935,3.8,4.6,1.2,g); }
    if(L>=3){ [-1,1].forEach((s,i)=>{ cy(.03,.03,2.2,0xeeeeee,s*3.0,3.3,1.6,g,4); sp([0xff5252,0x4fc3f7][i],.42,s*3.0,4.7,1.6,g).scale.y=1.2; }); bx(2.2,.9,1.0,0xf5e6c4,-4.2,.55,.6,g); bx(2.3,.1,1.1,0x8d6e63,-4.2,1.05,.6,g); for(let i=0;i<4;i++) sp([0xffb74d,0x81d4fa,0xf48fb1,0xc5e1a5][i],.22,-4.8+i*.4,1.35,.6,g); }
    if(L>=4){ for(let i=0;i<14;i++){ const b=sp(i%2?0xfff59d:0xffcc80,.1,-2.6+i*.4,3.55-Math.abs(i-6.5)*.03,1.55,g); } }
    if(L>=5){ cy(1.2,1.4,.3,0xcfc7dc,5.2,.15,.8,g,16); cy(.2,.3,1.3,0xe9e3f5,5.2,.9,.8,g,8); sp(0xffd54f,.5,5.2,1.8,.8,g); }
    const lb=ZG._txt('🍦 Kiosk Lv. '+L,.5,'#fff'); lb.scale.set(5,1.2,1); lb.position.set(0,6.0,0); g.add(lb);
    ZG.scene.add(g); Shop.g=g; }catch(e){ console.warn('ZShop',e); } };
  Shop.open=function(){ const z=zoo(); if(!z) return; let o=$('zshop-ov'); if(o) o.remove(); const L=(z.shop&&z.shop.l)||0; const cost=Shop.cost(), can=(z.mt||0)>=cost&&L<MAXL;
    o=document.createElement('div'); o.id='zshop-ov'; o.style.cssText='position:fixed;inset:0;z-index:600;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif';
    const star='⭐'.repeat(L)+'☆'.repeat(MAXL-L);
    o.innerHTML='<div style="width:min(92vw,380px);background:#1b2438;border:3px solid #ffd54f;border-radius:18px;padding:16px;color:#fff;text-align:center"><div style="font-size:2.4rem">🍦</div><div style="font-weight:900;font-size:1.1rem;color:#ffd54f">Zoo-Kiosk</div><div style="margin:4px 0;letter-spacing:.2em">'+star+'</div>'
      +'<div style="font-size:.85rem;line-height:1.4;margin:8px 0;opacity:.9">Besucher kaufen Eis und Souvenirs. Jede Stufe bringt <b>+3 %</b> Extra-Geld auf deine Besucher-Einnahmen.<br>Jetzt: <b style="color:#7dffb0">+'+(L*3)+' %</b>'+(L<MAXL?' → nächste Stufe <b style="color:#7dffb0">+'+((L+1)*3)+' %</b>':' (Maximum)')+'</div>'
      +(L<MAXL?'<button id="zshop-up" style="width:100%;padding:11px;border:none;border-radius:12px;background:'+(can?'linear-gradient(135deg,#43a047,#2e7d32)':'#555')+';color:#fff;font:900 .95rem Arial">'+(L===0?'🏗️ Kiosk bauen':'⬆️ Ausbauen')+' – '+price(cost)+' MT</button>':'')
      +'<button id="zshop-x" style="margin-top:8px;width:100%;padding:9px;border:none;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font-weight:800">Schliessen</button></div>';
    document.body.appendChild(o); $('zshop-x').onclick=()=>o.remove(); const up=$('zshop-up'); if(up) up.onclick=()=>{ const c=Shop.cost(); if((z.mt||0)<c){ toast('❌ Zu wenig MT!'); return; } z.mt-=c; z.shop={l:L+1}; Shop.lvl=L+1; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} Shop.build(); o.remove(); toast('🍦 Kiosk auf Stufe '+(L+1)+' ausgebaut!',3000); try{ ZGfx.confetti(60); }catch(e){} Shop.open(); }; };
  // ═══ Streichel-Zoo ═══
  const Pet=window.ZPet={X:-62,Z:-48,R:9,list:[]};
  const PETS=[['🐰',-3,2],['🐑',3,-2],['🐥',-1,-4],['🐖',4,3],['🐐',-4,-2],['🐹',1,4]];
  Pet.build=function(){ try{ if(Pet.g||!ZG.scene) return; const g=new THREE.Group(); g.position.set(Pet.X,0,Pet.Z); const R=Pet.R;
    const fl=new THREE.Mesh(new THREE.CircleGeometry(R,32),mb(0x8fd36a)); fl.rotation.x=-Math.PI/2; fl.position.y=.08; g.add(fl); const fl2=new THREE.Mesh(new THREE.RingGeometry(R-1.2,R,32),mb(0xc8b27a)); fl2.rotation.x=-Math.PI/2; fl2.position.y=.09; g.add(fl2);
    for(let i=0;i<24;i++){ const a=i/24*6.283; if(Math.abs(a-Math.PI/2)<.3) continue; const x=Math.cos(a)*R, z=Math.sin(a)*R; bx(.25,1.1,.25,0x9c6b3c,x,.55,z,g); const nx=Math.cos(a+.131)*R, nz=Math.sin(a+.131)*R; if(!(Math.abs(a+.262-Math.PI/2)<.3)){ const r=bx(Math.hypot(nx-x,nz-z),.14,.14,0xb98550,(x+nx)/2,.85,(z+nz)/2,g); r.rotation.y=-Math.atan2(nz-z,nx-x); } }
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:signTex('🐾 STREICHEL-ZOO',512,128,'#2e7d32','#fff',46),side:THREE.DoubleSide})); sg.position.set(0,3.4,R+.2); g.add(sg); bx(.25,3,.25,0x9c6b3c,-2.6,1.5,R+.2,g); bx(.25,3,.25,0x9c6b3c,2.6,1.5,R+.2,g);
    [[-6,-3],[6,-4],[5,5],[-6,5]].forEach(q=>{ cy(.15,.2,1.3,0x6d4c1d,q[0],.65,q[1],g,6); sp(0x43a047,1.0,q[0],2.0,q[1],g); });
    Pet.list=PETS.map((p,i)=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:emo(p[0]),transparent:true})); s.scale.set(1.7,1.7,1); s.position.set(p[1],.9,p[2]); g.add(s); return {s,x:p[1],z:p[2],tx:p[1],tz:p[2],ph:i*1.3,cd:0,e:p[0]}; });
    ZG.scene.add(g); Pet.g=g; }catch(e){ console.warn('ZPet',e); } };
  Pet.pet=function(){ const z=zoo(); if(!z||!Pet.g) return; const lx=ZG.pl.x-Pet.X, lz=ZG.pl.z-Pet.Z; let best=null,bd=99; Pet.list.forEach(p=>{ const d=Math.hypot(p.x-lx,p.z-lz); if(d<bd){ bd=d; best=p; } }); if(!best||bd>7) return toast('🐾 Geh näher an ein Tier heran!',1800);
    const now=Date.now(); if(best.cd>now){ return toast('💤 '+best.e+' mag gerade nicht mehr (noch '+Math.ceil((best.cd-now)/1000)+' s)',1800); } best.cd=now+40000;
    for(let i=0;i<5;i++){ const h=new THREE.Sprite(new THREE.SpriteMaterial({map:emo('💖'),transparent:true})); h.scale.set(.7,.7,1); const bp=best.s.position; h.position.set(bp.x+(Math.random()-.5)*1.2,bp.y+1.2,bp.z); Pet.g.add(h); const t0=performance.now(), dx=(Math.random()-.5)*1.6; const tick=()=>{ const k=(performance.now()-t0)/1100; if(k>=1){ Pet.g.remove(h); return; } h.position.y=bp.y+1.2+k*2.2; h.position.x+=dx*.01; h.material.opacity=1-k; requestAnimationFrame(tick); }; setTimeout(tick,i*90); }
    best.jump=performance.now(); z.pet=z.pet||{n:0,b:0}; z.pet.n++; const rew=Math.max(20,Math.round(tickInc()*2)); z.mt+=rew; try{ ZG._updHUD&&ZG._updHUD(); }catch(e){}
    toast(best.e+' 💖 Gestreichelt! +'+price(rew)+' MT',1800);
    if(z.pet.n%15===0&&Date.now()>(z.pet.b||0)){ z.pet.b=Date.now()+30*60000; try{ ZTread.tBoost('money',1.3,3); }catch(e){} toast('🥰 Die Tiere lieben dich! Geld ×1,3 · 3 Min',4000); try{ ZGfx.confetti(80); }catch(e){} }
    try{ ZS.save&&ZS.save(); }catch(e){} };
  Pet.frame=function(dt,t){ if(!Pet.g) return; Pet.list.forEach(p=>{ if(Math.hypot(p.tx-p.x,p.tz-p.z)<.2||Math.random()<.002){ const a=Math.random()*6.283, r=Math.random()*6.4; p.tx=Math.cos(a)*r; p.tz=Math.sin(a)*r; } const dx=p.tx-p.x, dz=p.tz-p.z, d=Math.hypot(dx,dz)||1; p.x+=dx/d*.6*dt; p.z+=dz/d*.6*dt; const hop=Math.abs(Math.sin(t*5+p.ph))*.25; const j=p.jump?Math.max(0,1-(performance.now()-p.jump)/500):0; p.s.position.set(p.x,.9+hop*(d>.3?1:.2)+j*.9,p.z); }); };
  // ═══ Ambiente-Sound (Vögel, Grillen, Gondel-Surren, Regen) ═══
  const Amb=window.ZAmb={};
  Amb._ctx=()=>{ try{ const c=window.ZSound&&ZSound.ctx; if(!c||c.state!=='running') return null; if(ZSound.style==='off') return null; return c; }catch(e){ return null; } };
  Amb._tick=function(){ const c=Amb._ctx(); if(!c){ if(Amb.m) Amb.m.gain.value=0; return; } try{
      if(!Amb.m){ Amb.m=c.createGain(); Amb.m.connect(c.destination); const o=c.createOscillator(); o.type='sawtooth'; o.frequency.value=62; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=180; Amb.hum=c.createGain(); Amb.hum.gain.value=0; o.connect(lp); lp.connect(Amb.hum); Amb.hum.connect(Amb.m); o.start();
        const n=c.sampleRate*2, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; const ns=c.createBufferSource(); ns.buffer=b; ns.loop=true; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=2600; bp.Q.value=.4; Amb.rain=c.createGain(); Amb.rain.gain.value=0; ns.connect(bp); bp.connect(Amb.rain); Amb.rain.connect(Amb.m); ns.start(); }
      Amb.m.gain.value=.6; const pl=ZG.pl, ds=Math.hypot(pl.x,pl.z); Amb.hum.gain.setTargetAtTime(Math.max(0,.05*(1-Math.min(1,ds/70))),c.currentTime,.4); Amb.rain.gain.setTargetAtTime(Math.min(.05,(window.ZFx?ZFx.wet:0)*.05),c.currentTime,.8);
      const h=new Date().getHours(), day=h>=7&&h<19, now=performance.now(); if(now<(Amb._n||0)) return; Amb._n=now+(day?2500+Math.random()*4500:900+Math.random()*1200);
      const chirp=(f0,f1,d,v,at)=>{ const o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(f0,at); o.frequency.exponentialRampToValueAtTime(f1,at+d); g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(v,at+.01); g.gain.exponentialRampToValueAtTime(.0001,at+d); o.connect(g); g.connect(Amb.m); o.start(at); o.stop(at+d+.02); };
      const t=c.currentTime+.02; if(day&&(!window.ZFx||ZFx.wet<.3)){ const n=2+Math.floor(Math.random()*4), base=2600+Math.random()*1600; for(let i=0;i<n;i++) chirp(base,base*(1.2+Math.random()*.4),.09,.035,t+i*.13); }
      else if(!day){ for(let i=0;i<3;i++) chirp(4300,4500,.05,.02,t+i*.09); }
    }catch(e){} };
  // ═══ Geheimnis-Karte + Schatzpunkte ═══
  const MapX=window.ZSecMap={};
  const TRE=[{x:125,z:-115,h:'Weit im Osten, fast am Rand der Welt – dort wo das Gras flüstert.'},{x:-140,z:125,h:'Im Südwesten, jenseits der Gehege-Ringe. Nur ein Hügelchen aus Erde.'},{x:175,z:70,h:'Im Osten, auf Höhe des Marktplatzes, aber sehr weit draussen.'}];
  const CAVE={x:-205,z:-60,h:'Ein moosbewachsener Hügel im Westen, weit ausserhalb des Zoo-Rings. Eine Steintür verbirgt eine Schatzkammer – ein Rätsel öffnet sie.'};
  const sec=()=>{ const z=zoo(); if(!z) return {}; return z.sec||(z.sec={}); };
  MapX.build=function(){ try{ if(MapX.g||!ZG.scene) return; const g=new THREE.Group(); TRE.forEach((p,i)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1.1,8,6),mb(0x7a5230)); m.scale.y=.35; m.position.set(p.x,.2,p.z); g.add(m); const a=bx(1.6,.08,.22,0x4e342e,p.x,.5,p.z,g); a.rotation.y=.8; const b=bx(1.6,.08,.22,0x4e342e,p.x,.5,p.z,g); b.rotation.y=-.8; }); ZG.scene.add(g); MapX.g=g; }catch(e){} };
  MapX.poll=function(){ const z=zoo(); if(!z||!ZG.pl) return; const s=sec(), pl=ZG.pl; let ch=false; if(!s.cave&&dist(pl,CAVE)<35){ s.cave=1; ch=true; toast('🗺️ Neuer Ort auf der Karte: Geheime Höhle!',3500); } if(!s.pet&&dist(pl,{x:Pet.X,z:Pet.Z})<35){ s.pet=1; ch=true; toast('🗺️ Neuer Ort auf der Karte: Streichel-Zoo!',3500); } if(ch){ try{ ZS.save&&ZS.save(); }catch(e){} } };
  MapX.dig=function(){ const z=zoo(), s=sec(), pl=ZG.pl; const i=TRE.findIndex(p=>dist(pl,p)<4.5); if(i<0) return; const k='t'+i; if((s[k]||0)>Date.now()) return toast('🕳️ Hier hast du schon gegraben – komm später wieder.',2500); s[k]=Date.now()+12*3600000; const rew=Math.max(300,Math.round(tickInc()*60)); z.mt+=rew; try{ ZG._updHUD&&ZG._updHUD(); ZS.save&&ZS.save(); ZGfx.confetti(100); }catch(e){} toast('⛏️ Schatz gefunden! +'+price(rew)+' MT',4000); };
  MapX.open=function(){ let o=$('zmap-ov'); if(o){ o.remove(); return; } const z=zoo(); if(!z) return; const s=sec(); o=document.createElement('div'); o.id='zmap-ov'; o.style.cssText='position:fixed;inset:0;z-index:600;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font-family:Georgia,serif';
    const W=Math.min(340,innerWidth-40); o.innerHTML='<div style="background:#e9d9ac;border:4px solid #8d6e3f;border-radius:14px;padding:10px;max-width:min(94vw,380px);color:#3b2a10;text-align:center;max-height:94vh;overflow:auto"><div style="font:900 1.15rem Georgia;margin-bottom:4px">🗺️ Geheimnis-Karte</div><canvas id="zmap-c" width="'+W*2+'" height="'+W*2+'" style="width:'+W+'px;height:'+W+'px;border-radius:10px"></canvas><div id="zmap-h" style="font-size:.78rem;text-align:left;margin-top:6px;line-height:1.35"></div><button id="zmap-x" style="margin-top:8px;padding:8px 22px;border:none;border-radius:10px;background:#8d6e3f;color:#fff;font:800 .9rem Arial">Schliessen</button></div>';
    document.body.appendChild(o); $('zmap-x').onclick=()=>o.remove(); o.onclick=e=>{ if(e.target===o) o.remove(); };
    const c=$('zmap-c'), g=c.getContext('2d'), S=W*2, WR=(ZG.WR||335), k=S/2/(WR+10), cx=S/2, cz=S/2; const X=x=>cx+x*k, Y=y=>cz+y*k;
    g.fillStyle='#e9d9ac'; g.fillRect(0,0,S,S); g.beginPath(); g.arc(cx,cz,WR*k,0,6.283); g.fillStyle='#b9d79a'; g.fill(); g.lineWidth=5; g.strokeStyle='#8d6e3f'; g.stroke();
    g.setLineDash([10,8]); g.strokeStyle='rgba(60,90,40,.6)'; g.lineWidth=3; g.beginPath(); g.arc(X(0),Y(55),140*k,0,6.283); g.stroke(); g.setLineDash([]);
    const ic=(e,x,y,sz)=>{ g.font=(sz||30)+'px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(e,X(x),Y(y)); };
    ic('🚡',0,0,34); ic('🏪',0,30,26);
    try{ const l=ZG._slotEncPos(typeof ZS.mySlot==='number'?ZS.mySlot:0); ic('🏠',l.center.x,l.center.z,30); }catch(e){}
    const hints=[]; hints.push('🚡 <b>Gondelstation</b> – in der Mitte. 🏪 Marktplatz davor.');
    if(s.pet){ ic('🐰',Pet.X,Pet.Z,32); hints.push('🐰 <b>Streichel-Zoo</b> – im Nordwesten, nahe der Mitte.'); } else { g.fillStyle='rgba(120,80,30,.3)'; g.beginPath(); g.arc(X(Pet.X+10),Y(Pet.Z-8),38*k+16,0,6.283); g.fill(); ic('❓',Pet.X+10,Pet.Z-8,30); hints.push('❓ Irgendwo im Nordwesten laufen kleine Tiere in einem Gehege herum.'); }
    if(s.cave){ ic('🗿',CAVE.x,CAVE.z,32); hints.push('🗿 <b>Geheime Höhle</b> – '+(s.cave?'entdeckt. ':'')+CAVE.h); } else { g.fillStyle='rgba(120,80,30,.3)'; g.beginPath(); g.arc(X(CAVE.x+18),Y(CAVE.z-22),55*k+16,0,6.283); g.fill(); ic('❓',CAVE.x+18,CAVE.z-22,30); hints.push('❓ '+CAVE.h); }
    TRE.forEach((p,i)=>{ const done=(s['t'+i]||0)>Date.now(); const off={x:(i%2?-1:1)*22,z:(i===1?-18:16)}; if(done){ ic('✅',p.x,p.z,26); hints.push('✅ Schatz '+(i+1)+' – gegraben (wieder in '+Math.ceil((s['t'+i]-Date.now())/3600000)+' Std).'); } else { g.fillStyle='rgba(120,80,30,.28)'; g.beginPath(); g.arc(X(p.x+off.x),Y(p.z+off.z),44*k+14,0,6.283); g.fill(); ic('❌',p.x+off.x,p.z+off.z,28); hints.push('❌ <b>Schatz '+(i+1)+'</b>: '+p.h); } });
    const pl=ZG.pl; g.save(); g.translate(X(pl.x),Y(pl.z)); g.rotate(-ZG.yaw+Math.PI); g.fillStyle='#d32f2f'; g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.moveTo(0,-14); g.lineTo(10,10); g.lineTo(0,5); g.lineTo(-10,10); g.closePath(); g.fill(); g.stroke(); g.restore();
    $('zmap-h').innerHTML=hints.map(h=>'<div style="margin:2px 0">'+h+'</div>').join('')+'<div style="margin-top:4px;opacity:.7">Tipp: Mit „⛏️ Graben" direkt auf einem Erdhügel findest du den Schatz. Rote Pfeile = du.</div>'; };
  // ═══ UI + Frame ═══
  let uiOk=false; const ui=()=>{ if(uiOk) return; uiOk=true;
    btn('zx-shop','🍦 Kiosk','background:linear-gradient(135deg,#ffd54f,#ff9800);color:#2a1700').onclick=()=>Shop.open();
    btn('zx-pet','🤲 Streicheln','background:linear-gradient(135deg,#f48fb1,#ec407a);color:#fff').onclick=()=>Pet.pet();
    btn('zx-dig','⛏️ Graben','background:linear-gradient(135deg,#a1887f,#6d4c41);color:#fff').onclick=()=>MapX.dig();
    const m=document.createElement('button'); m.id='zx-map'; m.textContent='🗺️'; m.title='Geheimnis-Karte'; m.style.cssText='position:fixed;right:10px;bottom:190px;z-index:129;width:46px;height:46px;border-radius:50%;border:3px solid #8d6e3f;background:#e9d9ac;font-size:1.4rem;box-shadow:0 3px 8px rgba(0,0,0,.4)'; m.onclick=()=>MapX.open(); document.body.appendChild(m); };
  let last=performance.now(), upT=0;
  const frame=()=>{ const now=performance.now(), dt=Math.min(.1,(now-last)/1000); last=now; try{ Pet.frame(dt,now/1000); }catch(e){} upT+=dt; if(upT<.3) return; upT=0; try{ const z=zoo(), pl=ZG.pl; if(!z||!pl) return; if(!Shop._b||(Shop._key&&false)){ Shop._b=1; } Shop.build(); const riding=window.ZStation&&ZStation.riding; const nS=Shop.pos&&dist(pl,Shop.pos)<10&&pl.y<4&&!riding, nP=Pet.g&&dist(pl,{x:Pet.X,z:Pet.Z})<Pet.R+3&&!riding, nD=TRE.some(p=>dist(pl,p)<4.5)&&!riding;
      const sh=$('zx-shop'), pe=$('zx-pet'), di=$('zx-dig'); if(sh) sh.style.display=nS?'block':'none'; if(pe) pe.style.display=nP?'block':'none'; if(di) di.style.display=nD?'block':'none'; const mp=$('zx-map'); if(mp) mp.style.display=riding?'none':'block'; }catch(e){} };
  const boot=()=>{ try{ if(typeof ZG==='undefined'||!ZG.scene||!ZG.renderer||!ZG.cam||!zoo()||typeof ZS.mySlot!=='number') return setTimeout(boot,1000);
      ui(); Pet.build(); MapX.build(); Shop.build(); const r=ZG.renderer, o=r.render.bind(r); r.render=function(s,c){ if(s===ZG.scene){ try{ frame(); }catch(e){} } return o(s,c); };
      const vi=ZG._visitor; ZG._visitor=function(){ const z=zoo(), m0=z?z.mt:0; const res=vi.apply(this,arguments); try{ if(z){ const d=z.mt-m0; if(d>0){ Shop.tick=Shop.tick?Shop.tick*.8+d*.2:d; const L=(z.shop&&z.shop.l)||0; if(L>0){ const b=d*.03*L; z.mt+=b; z.te=(z.te||0)+b; } } } }catch(e){} return res; };
      setInterval(()=>{ try{ Amb._tick(); }catch(e){} },700); setInterval(()=>{ try{ MapX.poll(); }catch(e){} },1500);
    }catch(e){ setTimeout(boot,1500); } };
  window.addEventListener('load',()=>setTimeout(boot,2200));
})();

/* ═══ ♟️ Schach-Engine (v942): 0x88-Brett, Regeln inkl. Rochade/en passant/Umwandlung, Alpha-Beta-Suche ═══ */
function ChessEngine(){
  /* 0x88-Brett: Index = Reihe*16+Linie, Reihe 0 = 8. Rang. Figuren: 1 B,2 S,3 L,4 T,5 D,6 K (weiß +, schwarz −). */
  const E={}; const B=new Int8Array(128); let turn=1,cast=0,ep=-1,half=0,full=1; const U=[]; const P={};
  const KN=[-33,-31,-18,-14,14,18,31,33], DG=[-17,-15,15,17], ST=[-16,-1,1,16], AL=[-17,-16,-15,-1,1,15,16,17];
  const CRM=new Int8Array(128).fill(15); CRM[116]=12; CRM[112]=13; CRM[119]=14; CRM[4]=3; CRM[0]=7; CRM[7]=11;
  const mk=(f,t,pr,fl)=>f|(t<<8)|((pr||0)<<16)|((fl||0)<<20);
  const F=m=>m&255, T=m=>(m>>8)&255, PR=m=>(m>>16)&15, FL=m=>(m>>20)&15; // Flags: 1 Doppelschritt, 2 en passant, 4 kurze, 8 lange Rochade
  const on=s=>(s&0x88)===0;
  E.clear=()=>{ B.fill(0); turn=1; cast=0; ep=-1; half=0; full=1; U.length=0; };
  const CH='.PNBRQK';
  E.load=fen=>{ E.clear(); const p=String(fen||'').trim().split(/\s+/); const rows=(p[0]||'').split('/'); for(let r=0;r<8;r++){ let f=0; for(const ch of (rows[r]||'')){ if(/\d/.test(ch)) f+=+ch; else { const i=CH.indexOf(ch.toUpperCase()); if(i>0&&f<8){ B[r*16+f]=ch===ch.toUpperCase()?i:-i; } f++; } } }
    turn=p[1]==='b'?-1:1; const c=p[2]||'-'; cast=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);
    ep=(p[3]&&p[3]!=='-')?((8-+p[3][1])*16+(p[3].charCodeAt(0)-97)):-1; half=+p[4]||0; full=+p[5]||1; };
  E.fen=()=>{ let s=''; for(let r=0;r<8;r++){ let e=0; for(let f=0;f<8;f++){ const v=B[r*16+f]; if(!v){ e++; continue; } if(e){ s+=e; e=0; } const ch=CH[Math.abs(v)]; s+=v>0?ch:ch.toLowerCase(); } if(e) s+=e; if(r<7) s+='/'; }
    const c=(cast&1?'K':'')+(cast&2?'Q':'')+(cast&4?'k':'')+(cast&8?'q':''); return s+' '+(turn>0?'w':'b')+' '+(c||'-')+' '+(ep>=0?String.fromCharCode(97+(ep&7))+(8-(ep>>4)):'-')+' '+half+' '+full; };
  E.key=()=>E.fen().split(' ').slice(0,4).join(' ');
  E.start=()=>E.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  E.turn=()=>turn; E.sq=s=>B[s]; E.cast=()=>cast; E.ep=()=>ep;
  E.cells=()=>{ const a=new Array(64); for(let r=0;r<8;r++) for(let f=0;f<8;f++) a[r*8+f]=B[r*16+f]; return a; };
  const kingSq=c=>{ for(let r=0;r<8;r++) for(let f=0;f<8;f++){ if(B[r*16+f]===6*c) return r*16+f; } return -1; };
  const att=(sq,by)=>{ // greift Seite `by` das Feld sq an?
    let s; const pw=by>0?[15,17]:[-15,-17]; for(const d of pw){ s=sq+d; if(on(s)&&B[s]===by) return true; }
    for(const d of KN){ s=sq+d; if(on(s)&&B[s]===2*by) return true; }
    for(const d of AL){ s=sq+d; if(on(s)&&B[s]===6*by) return true; }
    for(const d of DG){ s=sq+d; while(on(s)){ const v=B[s]; if(v){ if(v===3*by||v===5*by) return true; break; } s+=d; } }
    for(const d of ST){ s=sq+d; while(on(s)){ const v=B[s]; if(v){ if(v===4*by||v===5*by) return true; break; } s+=d; } }
    return false; };
  E.attacked=att;
  E.inCheck=(c)=>{ c=c||turn; const k=kingSq(c); return k>=0&&att(k,-c); };
  const gen=(capOnly)=>{ const L=[]; const me=turn;
    for(let r=0;r<8;r++) for(let f=0;f<8;f++){ const s=r*16+f, v=B[s]; if(!v||(v>0)!==(me>0)) continue; const a=Math.abs(v);
      if(a===1){ const dir=me>0?-16:16, st=me>0?6:1, pr=me>0?1:6; let t=s+dir;
        if(on(t)&&!B[t]){ if(r===pr){ if(!capOnly||true){ for(const q of [5,4,3,2]) L.push(mk(s,t,q)); } } else if(!capOnly){ L.push(mk(s,t)); if(r===st&&!B[t+dir]) L.push(mk(s,t+dir,0,1)); } }
        for(const d of [dir-1,dir+1]){ t=s+d; if(!on(t)) continue; if(B[t]&&(B[t]>0)!==(me>0)){ if(r===pr){ for(const q of [5,4,3,2]) L.push(mk(s,t,q)); } else L.push(mk(s,t)); } else if(t===ep&&!B[t]) L.push(mk(s,t,0,2)); } }
      else if(a===2||a===6){ const D=a===2?KN:AL; for(const d of D){ const t=s+d; if(!on(t)) continue; if(!B[t]){ if(!capOnly) L.push(mk(s,t)); } else if((B[t]>0)!==(me>0)) L.push(mk(s,t)); }
        if(a===6&&!capOnly){ const hr=me>0?7:0, ks=hr*16+4; if(s===ks&&!att(s,-me)){ if((cast&(me>0?1:4))&&!B[ks+1]&&!B[ks+2]&&B[ks+3]===4*me&&!att(ks+1,-me)&&!att(ks+2,-me)) L.push(mk(s,ks+2,0,4));
            if((cast&(me>0?2:8))&&!B[ks-1]&&!B[ks-2]&&!B[ks-3]&&B[ks-4]===4*me&&!att(ks-1,-me)&&!att(ks-2,-me)) L.push(mk(s,ks-2,0,8)); } } }
      else { const D=a===3?DG:a===4?ST:AL; for(const d of D){ let t=s+d; while(on(t)){ if(!B[t]){ if(!capOnly) L.push(mk(s,t)); } else { if((B[t]>0)!==(me>0)) L.push(mk(s,t)); break; } t+=d; } } } }
    return L; };
  E.make=m=>{ const f=F(m),t=T(m),fl=FL(m),pr=PR(m), v=B[f]; let cap=B[t], capSq=t;
    U.push([m,cap,cast,ep,half,v]); if(fl===2){ capSq=t+(turn>0?16:-16); cap=B[capSq]; U[U.length-1][1]=cap; B[capSq]=0; }
    B[t]=pr?pr*turn:v; B[f]=0; if(fl===4){ B[t-1]=B[t+1]; B[t+1]=0; } else if(fl===8){ B[t+1]=B[t-2]; B[t-2]=0; }
    cast&=CRM[f]&CRM[t]; ep=fl===1?(f+t)>>1:-1; half=(Math.abs(v)===1||cap)?0:half+1; if(turn<0) full++; turn=-turn; };
  E.undo=()=>{ const [m,cap,c,e,h,v]=U.pop(); const f=F(m),t=T(m),fl=FL(m); turn=-turn; if(turn<0) full--; B[f]=v; B[t]=0; cast=c; ep=e; half=h;
    if(fl===2){ B[t+(turn>0?16:-16)]=cap; } else B[t]=cap; if(fl===4){ B[t+1]=B[t-1]; B[t-1]=0; } else if(fl===8){ B[t-2]=B[t+1]; B[t+1]=0; } };
  E.pseudo=gen;
  E.legal=()=>{ const L=gen(false), R=[]; const me=turn; for(const m of L){ E.make(m); const k=kingSq(me); if(k<0||!att(k,-me)) R.push(m); E.undo(); } return R; };
  const legalCap=()=>{ const L=gen(true), R=[]; const me=turn; for(const m of L){ E.make(m); const k=kingSq(me); if(k<0||!att(k,-me)) R.push(m); E.undo(); } return R; };
  const name=s=>String.fromCharCode(97+(s&7))+(8-(s>>4));
  E.uci=m=>name(F(m))+name(T(m))+(PR(m)?'..nbrq'[0]&&'xxnbrq'[PR(m)]:'');
  E.parse=u=>{ const L=E.legal(); return L.find(m=>E.uci(m)===u)||0; };
  E.moves=()=>E.legal().map(m=>({f:(F(m)>>4)*8+(F(m)&7),t:(T(m)>>4)*8+(T(m)&7),p:PR(m),m}));
  E.cellOf=s=>(s>>4)*8+(s&7);
  E.perft=d=>{ if(!d) return 1; let n=0; for(const m of E.legal()){ E.make(m); n+=E.perft(d-1); E.undo(); } return n; };
  E.status=(reps)=>{ const L=E.legal(); if(!L.length) return E.inCheck()?{over:1,res:'mate',win:-turn}:{over:1,res:'stalemate',win:0};
    if(half>=100) return {over:1,res:'50',win:0}; // material
    const pcs=[]; for(let r=0;r<8;r++) for(let f=0;f<8;f++){ const v=Math.abs(B[r*16+f]); if(v&&v!==6) pcs.push(v+''+(((r+f)&1))); }
    if(!pcs.length||(pcs.length===1&&/^[23]/.test(pcs[0]))) return {over:1,res:'insuf',win:0};
    if(reps&&reps>=3) return {over:1,res:'rep',win:0}; return {over:0}; };
  // ── Bewertung & Suche ──
  const VAL=[0,100,320,330,500,900,0];
  const PST1=[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0];
  const PSTN=[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50];
  const PSTB=[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20];
  const PSTK=[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20];
  const pst=(a,i,w)=>{ const idx=w?i:(63-i); return a[idx]; };
  const evalW=()=>{ let s=0; for(let r=0;r<8;r++) for(let f=0;f<8;f++){ const v=B[r*16+f]; if(!v) continue; const a=Math.abs(v), w=v>0, i=r*8+f; let x=VAL[a]; x+=a===1?pst(PST1,i,w):a===2?pst(PSTN,i,w):a===3?pst(PSTB,i,w):a===6?pst(PSTK,i,w):0; s+=w?x:-x; } return s; };
  let nodes=0, tEnd=0, abort=false;
  const order=L=>{ const sc=m=>{ const cap=Math.abs(B[T(m)]); let s=0; if(cap) s+=10*VAL[cap]-VAL[Math.abs(B[F(m)])]/10+1000; if(PR(m)) s+=VAL[PR(m)]; if(FL(m)===2) s+=1100; return s; }; return L.map(m=>[sc(m),m]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); };
  const qs=(al,be,d)=>{ nodes++; const st=evalW()*turn; if(d<=0) return st; if(st>=be) return be; if(st>al) al=st; const me=turn;
    for(const m of order(legalCap())){ E.make(m); const sc=-qs(-be,-al,d-1); E.undo(); if(sc>=be) return be; if(sc>al) al=sc; } return al; };
  const nm=(d,al,be,ply)=>{ if((++nodes&2047)===0&&Date.now()>tEnd) abort=true; if(abort) return 0;
    const inc=E.inCheck(); if(inc) d++; if(d<=0) return qs(al,be,4);
    const L=order(E.legal()); if(!L.length) return inc?-30000+ply:0; if(half>=100) return 0; let best=-Infinity;
    for(const m of L){ E.make(m); const sc=-nm(d-1,-be,-al,ply+1); E.undo(); if(abort) return 0; if(sc>best){ best=sc; if(sc>al) al=sc; } if(al>=be) break; } return best; };
  E.search=(o)=>{ o=o||{}; const L0=E.legal(); if(!L0.length) return 0; if(o.rnd&&Math.random()<o.rnd) return L0[Math.floor(Math.random()*L0.length)]; const md=o.depth||2, noise=o.noise||0; tEnd=Date.now()+(o.ms||1500); abort=false; nodes=0;
    let scored=L0.map(m=>[0,m]), bestMove=L0[0];
    for(let d=1; d<=md; d++){ const res=[]; let al=-Infinity; const ordered=order(scored.map(x=>x[1])); if(d>1&&bestMove){ const i=ordered.indexOf(bestMove); if(i>0){ ordered.splice(i,1); ordered.unshift(bestMove); } }
      for(const m of ordered){ E.make(m); let sc=-nm(d-1,-Infinity,Infinity,1); E.undo(); if(abort) break; if(noise) sc+=(Math.random()-.5)*2*noise; res.push([sc,m]); }
      if(abort&&d>1) break; if(res.length===ordered.length){ res.sort((a,b)=>b[0]-a[0]); scored=res; bestMove=res[0][1]; } if(abort) break; if(res[0]&&res[0][0]>29000) break; }
    if(noise&&scored.length>1&&o.pick){ const top=scored.slice(0,o.pick); return top[Math.floor(Math.random()*top.length)][1]; } return bestMove; };
  const matW=()=>{ let s=0; for(let r=0;r<8;r++) for(let f=0;f<8;f++){ const v=B[r*16+f]; if(v) s+=(v>0?1:-1)*VAL[Math.abs(v)]; } return s; };
  const qm=(al,be,d)=>{ const st=matW()*turn; if(d<=0) return st; if(st>=be) return be; if(st>al) al=st; for(const m of order(legalCap())){ E.make(m); const sc=-qm(-be,-al,d-1); E.undo(); if(sc>=be) return be; if(sc>al) al=sc; } return al; };
  E.mat=()=>matW();
  /* Wie viel Material (in Hundertstel-Bauern) gibt der Zug m nach dem besten Schlagabtausch her? >0 = Opfer */
  E.sacAmount=m=>{ const me=turn, before=matW()*me; E.make(m); const after=-qm(-Infinity,Infinity,6); E.undo(); return before-after; };
  /* Bewertet ALLE erlaubten Züge (Sicht des Spielers am Zug): [[uci,Punkte],…] absteigend */
  E.analyse=o=>{ o=o||{}; const L=E.legal(), d=o.depth||3; tEnd=Date.now()+(o.ms||1500); abort=false; nodes=0; const res=[]; for(const m of order(L)){ E.make(m); const sc=-nm(d-1,-Infinity,Infinity,1); E.undo(); if(abort) break; res.push([E.uci(m),sc]); } res.sort((a,b)=>b[1]-a[1]); return {done:!abort&&res.length===L.length,list:res}; };
  E.nodes=()=>nodes;
  return E;
}


/* ═══ ♟️ v942: SCHACH – Computer-Gegner (4 Stufen), Tutorial mit Sternen, Rätsel + Editor (Admin), 2D-Figuren als SVG ═══ */
(function(){
  'use strict';
  if(window.ZChess) return;
  const Z=window.ZChess={};
  const $=id=>document.getElementById(id);
  const zoo=()=>{ try{ return ZS.zoo; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||2800); }catch(e){} };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
  const isAdm=()=>{ try{ return !!(ZS.isAdmin||/^bu:[)3]$/i.test(String(ZS.player||''))||(typeof ZAdmin!=='undefined'&&ZAdmin._hasAccess)); }catch(e){ return false; } };
  const LOCAL={};
  const cs=()=>{ const z=zoo()||LOCAL; if(!z.chess) z.chess={}; const c=z.chess; if(typeof c.elo!=='number') c.elo=1000; if(typeof c.belo!=='number') c.belo=c.elo; ['done','fl','les','npc'].forEach(k=>{ if(!c[k]) c[k]={}; }); ['w','l','d','tutR'].forEach(k=>{ if(!c[k]) c[k]=0; }); if(!c.col) c.col=1; return c; };
  const save=()=>{ try{ ZS.save&&ZS.save(); }catch(e){} try{ ZG._updHUD&&ZG._updHUD(); }catch(e){} };
  const price=p=>{ try{ return $mt(p); }catch(e){ return String(Math.round(p)); } };
  const rebBase=()=>{ try{ const r=Math.min((ZS.zoo&&ZS.zoo.reb)||0,7); return (typeof REB_COST!=='undefined'?REB_COST[r]:100000); }catch(e){ return 100000; } };
  const giveMT=(n)=>{ try{ const z=zoo(); if(z){ z.mt=(z.mt||0)+n; save(); } }catch(e){} };

  /* ── 2D-Figuren (eigene Zeichnungen, SVG) ── */
  const SPR='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
   +'<symbol id="zcP" viewBox="0 0 100 100"><circle cx="50" cy="26" r="13"/><path d="M41 40 H59 L57 49 Q70 57 71 82 H29 Q30 57 43 49 Z"/><rect x="21" y="80" width="58" height="11" rx="5"/><path class="d" d="M38 50 H62"/></symbol>'
   +'<symbol id="zcR" viewBox="0 0 100 100"><path d="M26 12 H39 V22 H44 V12 H56 V22 H61 V12 H74 V38 H26 Z"/><path d="M34 38 H66 L69 76 H31 Z"/><rect x="20" y="76" width="60" height="14" rx="5"/><path class="d" d="M26 38 H74 M32 50 H68"/></symbol>'
   +'<symbol id="zcN" viewBox="0 0 100 100"><path d="M24 90 C24 66 36 56 46 44 C38 44 32 48 28 54 L16 48 C16 40 24 34 30 28 L34 14 L44 22 C50 14 58 10 64 12 C82 20 88 44 82 66 C80 76 80 84 80 90 Z"/><circle class="e" cx="52" cy="28" r="3.6"/><path class="d" d="M20 46 L26 50 M60 40 C66 46 68 56 66 66"/></symbol>'
   +'<symbol id="zcB" viewBox="0 0 100 100"><circle cx="50" cy="12" r="7"/><path d="M50 19 C32 32 28 48 36 60 C39 64 42 66 42 72 H58 C58 66 61 64 64 60 C72 48 68 32 50 19 Z"/><rect x="30" y="71" width="40" height="9" rx="4"/><rect x="21" y="79" width="58" height="12" rx="5"/><path class="d" d="M42 40 L58 26"/></symbol>'
   +'<symbol id="zcQ" viewBox="0 0 100 100"><path d="M23 40 L34 68 L38 36 L46 64 L50 30 L54 64 L62 36 L66 68 L77 40 L73 78 H27 Z"/><circle cx="23" cy="35" r="5.5"/><circle cx="38" cy="31" r="5.5"/><circle cx="50" cy="25" r="5.5"/><circle cx="62" cy="31" r="5.5"/><circle cx="77" cy="35" r="5.5"/><rect x="21" y="78" width="58" height="13" rx="5"/><path class="d" d="M30 70 H70"/></symbol>'
   +'<symbol id="zcK" viewBox="0 0 100 100"><rect x="46" y="4" width="8" height="26" rx="2"/><rect x="37" y="12" width="26" height="8" rx="2"/><path d="M50 30 C28 30 22 46 29 58 L33 76 H67 L71 58 C78 46 72 30 50 30 Z"/><rect x="21" y="76" width="58" height="14" rx="5"/><path class="d" d="M34 52 H66 M30 64 H70"/></symbol>'
   +'</defs></svg>';
  const PN=['','P','N','B','R','Q','K'], PNAME=['','Bauer','Springer','Läufer','Turm','Dame','König'];
  const pcSvg=(v,cls)=>v?'<svg class="zc-pc '+(v>0?'zc-w':'zc-b')+(cls?' '+cls:'')+'" viewBox="0 0 100 100"><use href="#zc'+PN[Math.abs(v)]+'"/></svg>':'';

  const CSS='.zc-ov{position:fixed;inset:0;z-index:2147482000;background:radial-gradient(ellipse at 50% 30%,rgba(255,196,120,.22),transparent 62%),url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22180%22 height=%22180%22 viewBox=%220 0 180 180%22%3E%3Cg fill=%22%23ffe0a3%22 opacity=%22.07%22 font-size=%2242%22 font-family=%22serif%22%3E%3Ctext x=%2214%22 y=%2252%22%3E%E2%99%9E%3C/text%3E%3Ctext x=%22104%22 y=%2252%22%3E%E2%99%9C%3C/text%3E%3Ctext x=%2260%22 y=%22142%22%3E%E2%99%9D%3C/text%3E%3Ctext x=%22140%22 y=%22150%22%3E%E2%99%9F%3C/text%3E%3Ctext x=%226%22 y=%22160%22%3E%E2%99%9B%3C/text%3E%3C/g%3E%3C/svg%3E") 0 0/180px 180px,linear-gradient(160deg,#2b1d16,#171011 60%,#0e0b0c);color:#fff;font-family:Arial,sans-serif;display:flex;flex-direction:column}'
   +'.zc-top{display:flex;align-items:center;gap:8px;padding:8px 10px;background:rgba(0,0,0,.35);flex:0 0 auto}.zc-top b{font-size:1rem;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   +'.zc-tb{border:none;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font:800 .8rem Arial;padding:8px 11px;cursor:pointer}.zc-tb.hl{background:#f9a825;color:#222}.zc-tb.x{background:#c62828}'
   +'.zc-body{flex:1;overflow:auto;padding:10px;--bs:min(94vw,calc(100dvh - 250px),560px)}'
   +'@media (orientation:landscape) and (max-height:560px){.zc-body{--bs:min(58vw,calc(100dvh - 70px),560px)}}'
   +'.zc-main{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start}.zc-side{width:min(94vw,340px);display:flex;flex-direction:column;gap:7px}'
   +'.zc-bd{box-shadow:0 10px 34px rgba(0,0,0,.65),0 0 0 6px rgba(93,64,55,.55);display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));width:var(--bs);height:var(--bs);border:3px solid var(--sb,#5d4037);border-radius:6px;overflow:hidden;position:relative;flex:0 0 auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}'
   +'.zc-sq{position:relative;min-width:0;min-height:0;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--sl,#ecd9b0);cursor:pointer}.zc-sq.dk{background:var(--sd,#a9794f)}'
   +'.zc-sq.lm{box-shadow:inset 0 0 0 100px rgba(255,235,59,.38)}.zc-sq.sel{box-shadow:inset 0 0 0 100px rgba(76,175,80,.5)}.zc-sq.ck{background:radial-gradient(circle,#ff1744 0%,#ff1744 30%,transparent 75%),var(--sl,#ecd9b0)}.zc-sq.dk.ck{background:radial-gradient(circle,#ff1744 0%,#ff1744 30%,transparent 75%),var(--sd,#a9794f)}'
   +'.zc-sq.hint{box-shadow:inset 0 0 0 100px rgba(0,229,255,.45)}'
   +'.zc-pc{width:92%;height:92%;pointer-events:none;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round;filter:drop-shadow(0 1.5px 1px rgba(0,0,0,.45))}'
   +'.zc-w{--pf:var(--wf,#fffdf5);--ps:var(--ws,#1e1e1e);color:var(--wd,#555);filter:var(--wg,none)}.zc-b{--pf:var(--kf,#46423f);--ps:var(--ks,#000);color:var(--kd,#e0e0e0);filter:var(--kg,none)}'
   +'.zc-pc use{fill:var(--pf);stroke:var(--ps)}#zc-spr .d{fill:none;stroke:currentColor;stroke-width:2.6}#zc-spr .e{fill:currentColor;stroke:none}'
   +'.zc-dot{position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(30,30,30,.32);pointer-events:none}.zc-ring{position:absolute;inset:4%;border-radius:50%;border:4px solid rgba(30,30,30,.4);pointer-events:none}'
   +'.zc-st{position:absolute;font-size:calc(var(--bs)/13);pointer-events:none;animation:zcp 1.2s infinite}@keyframes zcp{50%{transform:scale(1.18)}}'
   +'.zc-cf{position:absolute;left:2px;bottom:0;font:700 9px Arial;color:rgba(0,0,0,.45);pointer-events:none}.zc-cr{position:absolute;right:2px;top:0;font:700 9px Arial;color:rgba(0,0,0,.45);pointer-events:none}'
   +'.zc-card{background:rgba(255,255,255,.1);border-radius:14px;padding:11px;text-align:left}.zc-btn{display:block;width:100%;border:none;border-radius:12px;background:#2e7d32;color:#fff;font:900 .92rem Arial;padding:11px;cursor:pointer;margin-top:6px}.zc-btn.g{background:rgba(255,255,255,.16)}.zc-btn.r{background:#c62828}.zc-btn.o{background:#ef6c00}.zc-btn.b{background:#1565c0}'
   +'.zc-lv{display:flex;gap:10px;align-items:center;text-align:left}.zc-lv .i{font-size:2rem}.zc-lv small{display:block;opacity:.8;font-weight:600;margin-top:2px;font-size:.74rem}'
   +'.zc-dlg{position:absolute;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:5;padding:10px}.zc-dlg>div{background:#2a1f12;border:3px solid #FFD700;border-radius:16px;padding:14px;max-width:320px;width:100%;text-align:center}'
   +'.zc-pr{display:flex;gap:6px;justify-content:center;margin-top:8px}.zc-pr button{width:62px;height:62px;border:none;border-radius:10px;background:#ecd9b0;cursor:pointer;padding:3px}.zc-pr svg{width:100%;height:100%}'
   +'.zc-in{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:none;font-size:.9rem;margin-top:3px}.zc-lab{font:800 .74rem Arial;opacity:.85;margin-top:7px;display:block}'
   +'.zc-say{display:flex;gap:8px;align-items:flex-start;background:rgba(255,255,255,.14);border-radius:14px;padding:8px 10px;font-size:.82rem;line-height:1.35;margin-top:6px}.zc-say .av{font-size:1.7rem;line-height:1}.zc-say.o{background:rgba(255,213,79,.16)}'
   +'.zc-chip{display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,.16);border-radius:20px;padding:4px 9px;margin:3px 3px 0 0;font:800 .78rem Arial}.zc-chip i{cursor:pointer;font-style:normal;color:#ff8a80}'
   +'.zc-pal{display:flex;flex-wrap:wrap;gap:4px;width:var(--bs)}.zc-pal button{width:calc(var(--bs)/8 - 3px);height:calc(var(--bs)/8 - 3px);min-width:34px;min-height:34px;border:2px solid transparent;border-radius:8px;background:#ecd9b0;padding:2px;cursor:pointer}.zc-pal button.on{border-color:#e53935;background:#ffe082}.zc-pal svg{width:100%;height:100%}'+'.zc-br{position:fixed;inset:0;z-index:2147483300;background:radial-gradient(circle at 50% 46%,rgba(60,30,110,.55),rgba(0,0,0,.93) 70%);animation:zcfi .35s both,zcfo .5s 4.5s forwards;overflow:hidden;font-family:Arial,sans-serif;color:#fff;text-align:center}'+'.zc-bc{position:absolute;inset:0;width:100%;height:100%}.zc-bar{position:absolute;left:0;right:0;background:#000;height:0;z-index:3}.zc-bar.t{top:0;animation:zcbar .7s .1s forwards}.zc-bar.b{bottom:0;animation:zcbar .7s .1s forwards}'+'@keyframes zcbar{to{height:13vh}}@keyframes zcfi{from{opacity:0}to{opacity:1}}@keyframes zcfo{to{opacity:0}}'+'.zc-bp{position:absolute;left:50%;top:30%;width:26vmin;height:26vmin;transform:translate(-50%,-50%) scale(0);animation:zcpz 4.6s .3s both;filter:drop-shadow(0 0 3vmin #ffd54f) drop-shadow(0 0 7vmin rgba(255,193,7,.8));z-index:2}.zc-bp svg{width:100%;height:100%;stroke-width:3}'+'@keyframes zcpz{0%{transform:translate(-50%,-50%) scale(0) rotate(-25deg)}18%{transform:translate(-50%,-50%) scale(1.45) rotate(6deg)}30%{transform:translate(-50%,-50%) scale(1) rotate(0)}100%{transform:translate(-50%,-50%) scale(1.12)}}'+'.zc-bt{position:absolute;left:0;right:0;top:52%;z-index:4;padding:0 4vw}.zc-bk{font:900 clamp(.8rem,2.6vmin,1.4rem) Arial;letter-spacing:.35em;color:#ffd54f;opacity:0;animation:zcup .6s .9s forwards}'+'.zc-bm{font:900 clamp(1.7rem,8.5vmin,4.6rem) Arial;margin:1.2vmin 0;background:linear-gradient(180deg,#fff,#ffd54f 55%,#ff9800);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 4vmin rgba(255,193,7,.55);opacity:0;animation:zcpop .75s 1.15s cubic-bezier(.2,1.6,.4,1) forwards}'+'.zc-bs{font:800 clamp(.9rem,3vmin,1.6rem) Arial;max-width:34em;margin:0 auto;opacity:0;animation:zcup .8s 2.1s forwards;text-shadow:0 2px 8px #000}.zc-bx{position:absolute;bottom:1.5vh;left:0;right:0;font-size:.7rem;opacity:.5;z-index:5}'+'@keyframes zcup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes zcpop{0%{opacity:0;transform:scale(2.8);filter:blur(10px)}100%{opacity:1;transform:scale(1);filter:none}}'

  /* ── Brett-Komponente ── */
  function Board(){
    const el=document.createElement('div'); el.className='zc-bd'; const sq=[];
    for(let k=0;k<64;k++){ const d=document.createElement('div'); d.className='zc-sq'; el.appendChild(d); sq.push(d); }
    const B={el,flip:false,onclick:null,cells:new Array(64).fill(0),sel:-1,dots:[],caps:[],last:[],check:-1,stars:[],hint:[]};
    el.addEventListener('click',e=>{ const t=e.target.closest('.zc-sq'); if(t&&B.onclick) B.onclick(+t.dataset.i); });
    B.render=function(){ for(let k=0;k<64;k++){ const i=B.flip?63-k:k, r=i>>3, f=i&7, d=sq[k]; d.dataset.i=i;
      d.className='zc-sq'+(((r+f)&1)?' dk':'')+(B.last.includes(i)?' lm':'')+(B.sel===i?' sel':'')+(B.check===i?' ck':'')+(B.hint.includes(i)?' hint':'');
      let h=''; const lastRow=B.flip?(r===0):(r===7), firstCol=B.flip?(f===7):(f===0);
      if(firstCol) h+='<span class="zc-cr">'+(8-r)+'</span>'; if(lastRow) h+='<span class="zc-cf">'+'abcdefgh'[f]+'</span>';
      if(B.stars.includes(i)) h+='<span class="zc-st">⭐</span>';
      h+=pcSvg(B.cells[i]); if(B.dots.includes(i)) h+=B.caps.includes(i)?'<i class="zc-ring"></i>':'<i class="zc-dot"></i>'; d.innerHTML=h; } };
    return B;
  }
  const sqName=i=>'abcdefgh'[i&7]+(8-(i>>3));
  const cellOf=n=>(8-+n[1])*8+(n.charCodeAt(0)-97);
  const findKing=(b,c)=>b.indexOf(6*c);

  /* ── Computer-Gegner & Zug-Analyse im Hintergrund-Thread (2 Worker: Zug / Analyse) ── */
  const WKS={mv:null,an:null}, CBS={}; let WKfail=false, RID=0;
  function wkCall(kind,fen,params,cb,syncFn){
    if(WKfail){ if(syncFn) syncFn(); return; }
    try{ let w=WKS[kind]; if(!w){ const src='const E=('+ChessEngine.toString()+')();onmessage=e=>{const d=e.data;try{E.load(d.fen);if(d.k==="an"){postMessage({id:d.id,r:E.analyse(d.p)})}else{const m=E.search(d.p);postMessage({id:d.id,u:m?E.uci(m):""})}}catch(x){postMessage({id:d.id,u:"",r:null})}}';
        w=WKS[kind]=new Worker(URL.createObjectURL(new Blob([src],{type:'application/javascript'})));
        w.onmessage=e=>{ const f=CBS[e.data.id]; if(f){ delete CBS[e.data.id]; f(e.data); } };
        w.onerror=()=>{ WKfail=true; try{ w.terminate(); }catch(x){} WKS[kind]=null; Object.keys(CBS).forEach(k=>{ const f=CBS[k]; delete CBS[k]; try{ f({failed:1}); }catch(x){} }); }; }
      const id=++RID; CBS[id]=d=>{ if(d&&d.failed){ if(syncFn) syncFn(); } else cb(d); }; w.postMessage({id,k:kind,fen,p:params}); }
    catch(e){ WKfail=true; if(syncFn) syncFn(); }
  }
  function aiThink(fen,params,cb){
    const sync=()=>setTimeout(()=>{ try{ const E=ChessEngine(); E.load(fen); const m=E.search(Object.assign({},params,{ms:Math.min(params.ms||1000,900),depth:Math.min(params.depth||2,4)})); cb(m?E.uci(m):''); }catch(e){ cb(''); } },30);
    wkCall('mv',fen,params,d=>cb(d&&d.u||''),sync);
  }

  /* ── Overlay & Navigation ── */
  let OV=null, BODY=null, TITLE=null, S={};
  function ensure(){
    if(!$('zc-css')){ const st=document.createElement('style'); st.id='zc-css'; st.textContent=CSS; document.head.appendChild(st); }
    if(!$('zc-spr')){ const d=document.createElement('div'); d.id='zc-spr'; d.innerHTML=SPR; document.body.appendChild(d); }
  }
  Z.open=function(){
    try{ if(window.Tutorial&&Tutorial._active){ toast('Das geht im Tutorial noch nicht.'); return; } }catch(e){}
    ensure(); if(OV) OV.remove();
    OV=document.createElement('div'); OV.className='zc-ov';
    OV.innerHTML='<div class="zc-top"><button class="zc-tb" id="zc-back" style="display:none">←</button><b id="zc-title">♟️ Schach</b><button class="zc-tb hl" id="zc-tut">🎓 Tutorial</button><button class="zc-tb x" id="zc-x">✖</button></div><div class="zc-body" id="zc-body"></div>';
    document.body.appendChild(OV); BODY=$('zc-body'); TITLE=$('zc-title');
    applySkin(); $('zc-x').onclick=Z.close; $('zc-tut').onclick=()=>scrMenu(); $('zc-back').onclick=()=>{ if(S.back) S.back(); };
    if(cs().coach===undefined) scrCoachPick(true); else scrLevels();
  };
  Z.close=function(){ if(S.ref&&S.cb){ try{ S.ref.off('value',S.cb); }catch(e){} } if(S.timer) clearTimeout(S.timer); if(S.ckT) clearInterval(S.ckT); S={}; if(OV){ OV.remove(); OV=null; } };
  function head(t,back){ TITLE.textContent=t; const b=$('zc-back'); b.style.display=back?'':'none'; S.back=back||null; }
  function resetS(keep){ if(S.ref&&S.cb){ try{ S.ref.off('value',S.cb); }catch(e){} } if(S.timer) clearTimeout(S.timer); if(S.ckT) clearInterval(S.ckT); const k=keep?{puz:S.puz}:{}; S=k; S.gen=(Z._gen=(Z._gen||0)+1); }

  /* ═══ 1) Gegner-Auswahl: 14 benannte Gegner von Elo 400 bis 2500 ═══ */
  const NPC=[
    {id:'piepsi',n:'Piepsi',e:'🐣',r:400,d:'Zieht fast wild durcheinander – perfekt zum Reinschnuppern.',p:{depth:1,ms:150,noise:700,pick:10,rnd:.6}},
    {id:'hans',n:'Hans',e:'🐢',r:600,d:'Der Anfänger: kennt die Regeln, patzt aber oft.',p:{depth:1,ms:200,noise:380,pick:6,rnd:.3}},
    {id:'lena',n:'Lena',e:'🐰',r:800,d:'Schlägt gern, übersieht aber Fallen.',p:{depth:1,ms:250,noise:260,pick:4,rnd:.12}},
    {id:'max',n:'Max',e:'🐶',r:1000,d:'Spielt solide, vergisst aber manchmal, Figuren zu decken.',p:{depth:1,ms:300,noise:170,pick:3,rnd:.06}},
    {id:'fiona',n:'Fiona',e:'🦊',r:1200,d:'Denkt schon zwei Züge voraus.',p:{depth:2,ms:600,noise:120,pick:3,rnd:.03}},
    {id:'tim',n:'Tim',e:'🐼',r:1350,d:'Vereinsspieler – Taktik hat er drauf.',p:{depth:2,ms:700,noise:45,pick:2}},
    {id:'eule',n:'Herr Eule',e:'🦉',r:1500,d:'Der starke Spieler: ruhig, klug, gefährlich.',p:{depth:3,ms:1200,noise:35,pick:2}},
    {id:'kira',n:'Kira',e:'🐯',r:1650,d:'Greift mutig an und rechnet genau.',p:{depth:3,ms:1400,noise:10}},
    {id:'leo',n:'Leo',e:'🦁',r:1800,d:'Sieht Taktiken bis vier Züge voraus.',p:{depth:4,ms:1500}},
    {id:'wolf',n:'Wolfgang',e:'🐺',r:1950,d:'Erfahrener Meister – macht kaum Fehler.',p:{depth:5,ms:2000}},
    {id:'hai',n:'Hai-Peter',e:'🦈',r:2100,d:'Wittert jeden Fehler und beißt zu.',p:{depth:5,ms:2600}},
    {id:'drago',n:'Drache Drago',e:'🐉',r:2250,d:'Feuerspeiender Großmeister.',p:{depth:6,ms:3000}},
    {id:'robo',n:'Robo-X',e:'🤖',r:2400,d:'Rechnet wie eine Maschine – kein Zurück!',p:{depth:7,ms:3500}},
    {id:'mischa',n:'Königin Mischa',e:'👑',r:2500,d:'Die Legende – der stärkste Gegner im Zoo.',p:{depth:8,ms:4500}}
  ];
  Z._NPC=NPC;
  const KF=44, UNDO_MAX=2100;
  const expS=(r,elo)=>1/(1+Math.pow(10,(r-elo)/400));
  const gains=(r,elo)=>{ const ex=expS(r,elo); return {w:Math.max(3,Math.round(KF*(1-ex))),d:Math.round(KF*(.5-ex)),l:-Math.max(2,Math.round(KF*ex))}; };
  const recIdx=elo=>{ let bi=0; NPC.forEach((n,i)=>{ if(Math.abs(n.r-elo)<Math.abs(NPC[bi].r-elo)) bi=i; }); return bi; };
  const npcIdx=id=>Math.max(0,NPC.findIndex(n=>n.id===id));
  const dayKey=()=>new Date().toISOString().slice(0,10), dayNum=()=>Math.floor(Date.now()/86400000);
  function npcRow(i,rec){ const n=NPC[i], c=cs(), g=gains(n.r-hcPts(),c.elo), st=c.npc[n.id];
    return '<button class="zc-btn g zc-lv" data-n="'+i+'" style="'+(rec?'border:2px solid #ffd54f;background:rgba(255,213,79,.18);':'')+'"><span class="i">'+n.e+'</span><span style="flex:1"><b>'+esc(n.n)+'</b> <span style="opacity:.75;font-weight:700">· Elo '+n.r+'</span>'+(st&&st.w?' ✅':'')+'<small>'+esc(n.d)+'</small><small style="color:#a5d6a7">Sieg +'+g.w+' · Remis '+(g.d>=0?'+':'')+g.d+' · Niederlage '+g.l+'</small></span></button>'; }
  function scrLevels(){
    resetS(); head('♟️ Schach'); const c=cs(); try{ checkBadges(); }catch(e){} const rec=recIdx(c.elo); const gen=S.gen; pushEloSoon();
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card" style="text-align:center">Dein Schach-Elo: <b style="color:#ffd54f;font-size:1.3rem">'+c.elo+'</b> · '+rankOf(c.elo).e+' '+rankOf(c.elo).n+'<br><small style="opacity:.75">'+c.w+' Siege · '+c.d+' Remis · '+c.l+' Niederlagen</small></div>'
      +invCard()+(cs().pg?'<button class="zc-btn o" id="zc-rs2">▶ Laufende Spieler-Partie fortsetzen</button>':'')+'<div id="zc-daily"></div>'
      +(()=>{ const co=coachOf(); return '<button class="zc-btn b zc-lv" id="zc-coach"><span class="i">'+(co?co.e:'🎓')+'</span><span><b>'+(co?'Coach-Training mit '+esc(co.n):'Coach wählen')+'</b><small>Rätsel gemeinsam lösen · gegen den Coach spielen · Kommentare</small></span></button>'; })()
      +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="zc-mis" style="margin:6px 0 0">🧠 Fehler-Trainer ('+((c.mis||[]).length)+')</button><button class="zc-btn g" id="zc-es" style="margin:6px 0 0">🏁 Endspiele</button><button class="zc-btn g" id="zc-op" style="margin:6px 0 0">📖 Eröffnungen</button></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="zc-bg" style="margin:6px 0 0">🏅 Abzeichen ('+Object.keys(c.bd||{}).length+'/'+BADGES.length+')</button><button class="zc-btn g" id="zc-sk" style="margin:6px 0 0">🎨 Skins</button></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn o" id="zc-pv" style="margin:6px 0 0">👥 Gegen Spieler</button><button class="zc-btn g" id="zc-lv2" style="margin:6px 0 0">👀 Zuschauen</button></div>'
      +'<button class="zc-btn g" id="zc-cn" style="margin:6px 0 0">🛠️ Eigenen Gegner bauen'+(cs().cn?' ('+cs().cn.e+')':'')+'</button>'
      +'<button class="zc-btn b" id="zc-lp" style="margin:6px 0 0">🎓 Lern-Pfad ('+lpN(cs())+'/6 Kapitel)</button>'
      +'<button class="zc-btn o" id="zc-tn" style="margin:6px 0 0">🏆 Tages-Turnier'+(cs().tn&&cs().tn.d===dayKey()?(cs().tn.done?' ✅':cs().tn.out?' (vorbei)':' ('+cs().tn.rd+'/3)'):' – heute neu!')+'</button>'
      +'<button class="zc-btn g zc-lv" id="zc-ahn"><span class="i">🤷</span><span><b>Ahnungslos</b><small>Ich weiß nicht, wie Schach geht – zeig es mir!</small></span></button>'
      +'<div style="font:900 1rem Arial;margin:12px 0 2px">🎯 Dein passender Gegner</div>'+npcRow(rec,true)
      +'<div style="font:800 .8rem Arial;margin:10px 0 2px">⚖️ Vorsprung für dich (Handicap):</div><div style="display:flex;gap:4px">'+[['','Keiner'],['q','Dame'],['r','Turm'],['b','Läufer'],['n','Springer'],['p','Bauer']].map(a=>'<button class="zc-btn '+((c.hc||'')===a[0]?'b':'g')+'" data-hc="'+a[0]+'" style="margin:0;flex:1;padding:6px 1px;font-size:.72rem">'+a[1]+'</button>').join('')+'</div>'+(c.hc?'<small style="opacity:.8">Der Gegner startet ohne '+HC[c.hc].n+'. Der Elo-Gewinn wird angepasst.</small>':'')
      +'<div style="font:800 .8rem Arial;margin:10px 0 2px">⏱ Bedenkzeit:</div><div style="display:flex;gap:4px">'+[[0,'Ohne Uhr'],[180,'3 Min'],[300,'5 Min'],[600,'10 Min']].map(a=>'<button class="zc-btn '+((c.tc||0)===a[0]?'b':'g')+'" data-tc="'+a[0]+'" style="margin:0;flex:1;padding:6px 1px;font-size:.72rem">'+a[1]+'</button>').join('')+'</div>'+(c.tc?'<small style="opacity:.8">⚡ Blitz zählt für deine eigene Blitz-Elo: <b>'+c.belo+'</b> (kein Zug zurück).</small>':'')
      +'<div style="font:800 .8rem Arial;margin:10px 0 2px">Deine Farbe:</div><div style="display:flex;gap:6px">'+[[1,'⚪ Weiß'],[-1,'⚫ Schwarz'],[0,'🎲 Zufall']].map(a=>'<button class="zc-btn '+(c.col===a[0]?'b':'g')+'" data-c="'+a[0]+'" style="margin-top:0">'+a[1]+'</button>').join('')+'</div>'
      +'<div style="display:flex;gap:6px;margin-top:8px"><button class="zc-btn o" id="zc-gomenu" style="margin:0">🧩 Rätsel &amp; Tutorial</button><button class="zc-btn b" id="zc-board" style="margin:0">🏆 Rangliste</button></div>'
      +'<div style="font:900 1rem Arial;margin:14px 0 2px">Alle Gegner</div>'+NPC.map((n,i)=>i===rec?'':npcRow(i,false)).join('')+'</div>';
    BODY.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>scrGame(+b.dataset.n));
    BODY.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ cs().col=+b.dataset.c; save(); scrLevels(); });
    BODY.querySelectorAll('[data-hc]').forEach(b=>b.onclick=()=>{ cs().hc=b.dataset.hc||null; save(); scrLevels(); }); BODY.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{ cs().tc=+b.dataset.tc||0; save(); scrLevels(); }); $('zc-op').onclick=()=>scrOpenings(); $('zc-bg').onclick=()=>scrBadges(); bindPv(); $('zc-cn').onclick=()=>scrCustom(); $('zc-tn').onclick=()=>scrTourney(); $('zc-lp').onclick=()=>scrLp(); $('zc-sk').onclick=()=>scrSkins(); $('zc-mis').onclick=()=>scrMis(); $('zc-es').onclick=()=>scrEndgames();
    $('zc-coach').onclick=()=>{ if(coachOf()) scrCoachMenu(); else scrCoachPick(false); }; $('zc-ahn').onclick=()=>scrLesson(firstOpenLesson()); $('zc-gomenu').onclick=()=>scrMenu(); $('zc-board').onclick=()=>scrBoard();
    loadPuzzles(l=>{ if(!OV||S.gen!==gen) return; dailyCard($('zc-daily'),l); });
  }

  /* ═══ 2) Partie gegen einen benannten Gegner ═══ */
  function scrGame(ni,opt){
    resetS(); const gen=S.gen; const c=cs(); const co0=coachOf(); const es=opt&&opt.es; const tc=es?0:((opt&&opt.tc!==undefined)?opt.tc:(c.tc||0)); const hc=(es||(opt&&opt.coach))?null:((opt&&opt.hc!==undefined)?opt.hc:(c.hc||null)); const HCd=hc&&HC[hc]; let npc=(opt&&opt.custom&&cs().cn)?customNpc():(opt&&opt.coach&&co0)?Object.assign({},NPC[ni],{id:'coach_'+co0.id,n:co0.n,e:co0.e,d:'Dein Coach spielt gegen dich und kommentiert jeden Zug.',coachy:1}):NPC[ni];
    if(es) npc={id:'es_'+es.id,n:'Computer',e:'🖥️',r:1000,d:es.tip,p:{depth:3,ms:500,noise:0},coachy:1}; else if(HCd) npc=Object.assign({},npc,{id:npc.id+'_hc'+hc,r:Math.max(200,npc.r-HCd.pts)}); const human=es?1:(opt&&opt.hum)?opt.hum:(c.col===0?(Math.random()<.5?1:-1):c.col);
    const E=ChessEngine(); if(es) E.load(es.f); else if(HCd) E.load(hcFen(hc,human)); else E.start(); const bd=Board(); bd.flip=human<0; S={opt:Object.assign({},opt,{hc,tc}),tc,clk:{w:tc*1000,b:tc*1000,last:0,run:false},start:E.fen(),gen,E,bd,npc,ni,human,over:false,busy:false,reps:{},hist:[],back:scrLevels,sel:-1,brl:0,an:null,cache:{},brk:{}};
    head(es?'🏁 '+es.n:'♟️ '+npc.e+' '+npc.n+(HCd?' ohne '+HCd.n:'')+' ('+npc.r+')',()=>{ if(!S.over&&S.hist.length>1&&!confirm('Partie abbrechen? (zählt als Aufgabe)')) return; if(!S.over&&S.hist.length>1) finish(-1,'Aufgegeben'); scrLevels(); });
    const g=gains(npc.r,tc?c.belo:c.elo);
    BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><b>'+npc.e+' '+esc(npc.n)+'</b>'+(es?'':' · Elo '+npc.r)+'<div style="font-size:.74rem;opacity:.8;margin-top:2px">'+esc(npc.d)+'</div><div style="font-size:.74rem;color:#a5d6a7;margin-top:3px">'+(es?'Ziel: Matt in höchstens '+es.par+' Zügen = ⭐⭐⭐ · kein Elo-Einsatz':(tc?'⚡ Blitz '+(tc/60)+' Min · ':'')+'Sieg +'+g.w+' · Remis '+(g.d>=0?'+':'')+g.d+' · Niederlage '+g.l+' Elo'+(HCd?' · ohne '+HCd.n+' (zählt wie Elo '+npc.r+')':''))+'</div></div><div class="zc-card" id="zc-clk" style="display:none"></div><div class="zc-card" id="zc-st" style="font-weight:800">…</div><div id="zc-cb" class="zc-say" style="display:none"></div><div id="zc-ob" class="zc-say o" style="display:none"></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="zc-un" style="margin:0">↩ Zug zurück</button><button class="zc-btn g" id="zc-fl" style="margin:0">🔃 Drehen</button><button class="zc-btn g" id="zc-mu" style="margin:0;flex:0 0 48px">'+(c.cmute?'🔇':'🔊')+'</button></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn r" id="zc-rs" style="margin:0">🏳 Aufgeben</button><button class="zc-btn b" id="zc-nw" style="margin:0">🔄 Neu</button></div><button class="zc-btn o" id="zc-ana" style="display:none">🔍 Partie analysieren (mit Erklärung)</button>'
      +'<div class="zc-card" style="font-size:.74rem;opacity:.85">Tipp: Figur antippen → Punkte zeigen, wohin sie darf. Spielst du ein geniales Opfer, gibt es eine Überraschung ✨. Rechts oben ist das 🎓 Tutorial.</div></div></div>';
    $('zc-bw').appendChild(bd.el); bd.onclick=i=>gameClick(i);
    $('zc-mu').onclick=()=>{ c.cmute=!c.cmute; save(); $('zc-mu').textContent=c.cmute?'🔇':'🔊'; if(c.cmute){ ['zc-cb','zc-ob'].forEach(i=>{ const e=$(i); if(e) e.style.display='none'; }); } else coachSay('open'); };
    $('zc-un').onclick=()=>undo(); $('zc-fl').onclick=()=>{ bd.flip=!bd.flip; sync(); };
    $('zc-rs').onclick=()=>{ if(S.over||S.hist.length<2) return; if(confirm('Wirklich aufgeben?')) finish(-1,'Du hast aufgegeben.'); };
    $('zc-ana').onclick=()=>scrAnalysis({start:S.start,hist:S.hist.slice(),human:S.human,npc:S.npc,cache:S.cache,brk:S.brk});
    $('zc-nw').onclick=()=>{ if(!S.over&&S.hist.length>1&&!confirm('Neue Partie? Die laufende zählt als Niederlage.')) return; if(!S.over&&S.hist.length>1) finish(-1,'Aufgegeben'); scrGame(ni,opt); };
    sync(); coachSay('open'); oppSay('open'); if(E.turn()!==human) aiTurn(); else startAn();
  }
  const noUndo=()=>(S.npc&&S.npc.r>=UNDO_MAX)||!!S.tc;
  function sync(){ const {E,bd}=S; bd.cells=E.cells(); bd.check=E.inCheck()?findKing(bd.cells,E.turn()):-1; bd.render(); const el=$('zc-st'); if(!el) return;
    let t; if(S.over) t=S.msg; else if(S.busy) t=S.brillNow?'✨ Was für ein Zug!':'🤔 '+S.npc.n+' denkt …'; else t=(E.turn()===S.human?'👉 Du bist dran':'⏳ '+S.npc.n+' ist dran')+(E.inCheck()?' · ⚠️ SCHACH!':'');
    el.textContent=t; clkShow(); const u=$('zc-un'); if(u) u.style.opacity=(noUndo()||S.hist.length<2)?.35:1; }
  function gameClick(i){ if(S.over||S.busy||S.E.turn()!==S.human) return; const {E,bd}=S; const mv=E.moves(); const own=(bd.cells[i]>0)===(S.human>0)&&bd.cells[i]!==0;
    if(S.sel>=0){ const ms=mv.filter(m=>m.f===S.sel&&m.t===i); if(ms.length){ if(ms.length>1||ms[0].p){ promoAsk(S.human,p=>{ const m=ms.find(x=>x.p===p); if(m) playHuman(m); }); } else playHuman(ms[0]); return; } }
    if(own){ S.sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]||((m.m>>20)&15)===2).map(m=>m.t); }
    else { S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; }
    bd.render(); }
  function afterMove(m){ const {E,bd}=S; S.hist.push(m); if(S.hist.length===1) clkStart(); const k=E.key(); S.reps[k]=(S.reps[k]||0)+1; bd.last=[m.f,m.t]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; sync();
    const st=E.status(S.reps[k]); if(st.over){ S.over=true; endMsg(st); } }
  /* ── Genialer Zug erkennen (Opfer / stiller Matt-Zug): Analyse läuft im Hintergrund, solange der Spieler überlegt ── */
  function startAn(){ const {E}=S, gen=S.gen; S.an=null; if(S.over||E.turn()!==S.human) return; const fen=E.fen();
    wkCall('an',fen,{depth:3,ms:1800},d=>{ if(!OV||S.gen!==gen||!d||!d.r||!d.r.done) return; S.an={fen,list:d.r.list}; S.cache[fen]=d.r.list; },null); }
  function judge(m){ const {E}=S, an=S.an; if(!an||an.fen!==E.fen()||(S.brl||0)>=2) return null; const u=E.uci(m.m); const me=an.list.find(x=>x[0]===u); if(!me) return null;
    const best=an.list[0][1], sc=me[1], matMe=E.mat()*E.turn(); const sac=E.sacAmount(m.m); const capt=((m.m>>20)&15)===2||E.sq((m.m>>8)&255)!==0; const piece=Math.abs(E.sq(m.m&255));
    E.make(m.m); const chk=E.inCheck(); E.undo();
    if(sc>=28000&&30000-sc>=3&&sc>=best-1&&!chk&&!capt) return {kind:'mate',k:Math.round((30000-sc+1)/2),piece,col:S.human};
    if(sac>=250&&sc>=best-60&&sc-(matMe-sac)>=200) return {kind:'sac',sac,piece,col:S.human,mate:sc>=28000};
    return null; }
  function playHuman(m){ const {E}=S; let br=null; try{ br=judge(m); }catch(e){} let cm=null; try{ cm=commentHuman(m,br); }catch(e){} clkTick(); if(S.over) return; E.make(m.m); afterMove(m); if(S.over) return; if(cm) coachSay(cm.k,cm.o);
    if(br){ try{ award('brill'); if(br.kind==='sac'&&br.sac>=850) award('qsac'); }catch(e){} S.brk[S.hist.length-1]=br.kind; S.brl++; S.busy=true; S.brillNow=true; sync(); const gen=S.gen; brilliant(br,()=>{ if(!OV||S.gen!==gen) return; S.busy=false; S.brillNow=false; aiTurn(); }); } else aiTurn(); }
  function aiTurn(){ const {E}=S, gen=S.gen; S.busy=true; sync(); const t0=Date.now();
    aiThink(E.fen(),npcParams(),u=>{ const wait=Math.max(0,450-(Date.now()-t0)); S.timer=setTimeout(()=>{ if(!OV||S.gen!==gen||S.over) return; S.busy=false; const m=u&&E.moves().find(x=>E.uci(x.m)===u)||E.moves()[0]; if(!m){ sync(); return; } let ai=null; try{ ai=commentAI(m); }catch(e){} clkTick(); if(S.over) return; E.make(m.m); afterMove(m); if(!S.over){ aiSay(ai); startAn(); } },wait); }); }
  function undo(){ const {E,bd}=S; if(S.over||S.busy||noUndo()||S.hist.length<2){ if(noUndo()) toast('Gegen '+S.npc.n+' gibt es kein Zurück!'); return; }
    let n=E.turn()===S.human?2:1; if(S.hist.length<n) return; for(let i=0;i<n;i++){ const k=E.key(); S.reps[k]=Math.max(0,(S.reps[k]||1)-1); E.undo(); S.hist.pop(); } const l=S.hist[S.hist.length-1]; bd.last=l?[l.f,l.t]:[]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; sync(); startAn(); }
  function endMsg(st){ let res;
    if(st.res==='mate'){ res=st.win===S.human?1:-1; finish(res,st.win===S.human?'♚ Schachmatt – du hast gewonnen! 🎉':'♚ Schachmatt – '+S.npc.n+' gewinnt.'); }
    else finish(0,'🤝 Remis ('+({stalemate:'Patt',50:'50-Züge-Regel',insuf:'zu wenig Material',rep:'Stellungswiederholung'}[st.res]||'')+').'); }
  function finish(res,msg){ if(S.fin) return; if(S.opt&&S.opt.es){ esFinish(res,msg); return; } S.fin=true; S.over=true; const c=cs(); const R=S.npc.r; const K=S.tc?'belo':'elo'; const g=gains(R,c[K]); const cu=!!S.npc.cust; const dl=cu?0:(res>0?g.w:res<0?g.l:g.d); if(!cu){ c[K]=Math.max(100,c[K]+dl); if(res>0) c.w++; else if(res<0) c.l++; else c.d++; }
    const ns=c.npc[S.npc.id]||(c.npc[S.npc.id]={w:0,l:0,d:0}); if(res>0) ns.w++; else if(res<0) ns.l++; else ns.d++;
    let extra=''; if(res>0&&!cu){ const day=dayKey(); const z=zoo()||LOCAL; if(!z.chessD||z.chessD.d!==day) z.chessD={d:day,n:0}; if(z.chessD.n<8){ z.chessD.n++; const mt=Math.round(rebBase()*.002*Math.pow(R/600,1.8)); giveMT(mt); extra=' · 🪙 +'+price(mt)+' MT'; } else extra=' · (heute keine MT mehr)'; }
    save(); pushElo(); try{ harvest({start:S.start,hist:S.hist,human:S.human,cache:S.cache,npc:S.npc}); }catch(e){} try{ c.st=res>0?(c.st||0)+1:0; if(cu) throw 0; if(res>0&&S.tc) c.bz=(c.bz||0)+1; if(res>0&&S.opt&&S.opt.hc) c.hw=(c.hw||0)+1; checkBadges(); }catch(e){} try{ coachSay(res>0?'win':res<0?'lose':'draw'); if(res!==0) oppSay(res>0?'lose':'win'); }catch(e){} S.msg=cu?msg+'  (Übungspartie – ohne Elo)':msg+(S.tc?'  ⚡ Blitz-Elo ':'  Elo ')+(dl>=0?'+':'')+dl+' → '+c[K]+extra; const el=$('zc-st'); if(el) el.textContent=S.msg; if(S.bd) S.bd.render();
    const gen=S.gen, ni=S.ni, npc=S.npc, text=S.msg; setTimeout(()=>{ if(!OV||S.gen!==gen||!$('zc-bw')) return; const rec=recIdx(cs().elo); const G={start:S.start,hist:S.hist.slice(),human:S.human,npc:S.npc,cache:S.cache,brk:S.brk}; const ab=$('zc-ana'); if(ab&&G.hist.length>=2) ab.style.display=''; const opt=S.opt; const btns=(opt&&opt.tn)?[[res>0?'🏆 Weiter im Turnier':res<0?'📋 Turnier-Ergebnis':'🔁 Remis – Wiederholung mit getauschten Farben',()=>tnAfter(res,ni,opt,S.human)]]:[['🔄 Revanche gegen '+npc.n,()=>scrGame(ni,opt)]]; if(G.hist.length>=2) btns.push(['🔍 Analyse mit Erklärung',()=>scrAnalysis(G),'o']); if(rec!==ni&&!(opt&&opt.tn)) btns.push(['🎯 Passender Gegner: '+NPC[rec].e+' '+NPC[rec].n+' ('+NPC[rec].r+')',()=>scrGame(rec),'o']); if(!(opt&&opt.tn)) btns.push(['📋 Gegner wählen',()=>scrLevels(),'b']); dialog($('zc-bw'),res>0?'🎉 Gewonnen!':res<0?'😔 Verloren':'🤝 Remis',esc(text),btns); },900); }
  function promoAsk(color,cb){ const w=document.createElement('div'); w.className='zc-dlg'; w.innerHTML='<div><b>Verwandle den Bauern in …</b><div class="zc-pr">'+[5,4,3,2].map(p=>'<button data-p="'+p+'">'+pcSvg(p*color)+'</button>').join('')+'</div></div>'; (BODY.querySelector('#zc-bw')||BODY).appendChild(w); w.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ w.remove(); cb(+b.dataset.p); }); }
  function dialog(host,title,text,btns){ const w=document.createElement('div'); w.className='zc-dlg'; w.innerHTML='<div><div style="font:900 1.15rem Arial">'+title+'</div><div style="font-size:.85rem;margin:8px 0;opacity:.9">'+text+'</div>'+btns.map((b,i)=>'<button class="zc-btn '+(b[2]||'')+'" data-i="'+i+'">'+b[0]+'</button>').join('')+'</div>'; host.appendChild(w); w.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{ w.remove(); btns[+x.dataset.i][1](); }); return w; }

  /* ── ✨ Trailer-Animation (5 Sek.) bei genialem Zug ── */
  function brilliant(b,done){
    ensure(); const ov=document.createElement('div'); ov.className='zc-br';
    const title=b.kind==='sac'?(b.mate?'OPFER ZUM MATT!':'BRILLANTES OPFER!'):'GENIALER STILLER ZUG!';
    const sub=b.kind==='sac'?('Du gibst ca. '+Math.max(1,Math.round(b.sac/100))+' Bauern Material her – und stehst am Ende trotzdem besser!'+(b.mate?' Das führt sogar zum Matt!':'')):('Das ist der Anfang vom Ende: Matt in '+b.k+' Zügen!');
    ov.innerHTML='<canvas class="zc-bc"></canvas><div class="zc-bar t"></div><div class="zc-bar b"></div><div class="zc-bp">'+pcSvg(b.col*b.piece)+'</div><div class="zc-bt"><div class="zc-bk">✨ ZUG DES SPIELS ✨</div><div class="zc-bm">'+title+'</div><div class="zc-bs">'+esc(sub)+'</div></div><div class="zc-bx">Tippen zum Überspringen</div>';
    document.body.appendChild(ov); const cv=ov.querySelector('canvas'), W=cv.width=Math.min(innerWidth,1280), H=cv.height=Math.round(W*innerHeight/innerWidth), cx=W/2, cy=H*.33, ctx=cv.getContext('2d');
    const rnd=n=>{ const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }; const t0=performance.now(); let fin=false, raf=0;
    const end=()=>{ if(fin) return; fin=true; cancelAnimationFrame(raf); ov.remove(); done(); };
    ov.onclick=()=>{ if(performance.now()-t0>900) end(); }; setTimeout(end,5000);
    const R=Math.hypot(W,H);
    const frame=now=>{ if(fin) return; const t=now-t0; ctx.clearRect(0,0,W,H);
      const fa=Math.min(1,t/700); ctx.save(); ctx.translate(cx,cy);
      for(let i=0;i<20;i++){ const a=i*Math.PI/10+t*.00035, w=.07; const g=ctx.createLinearGradient(0,0,Math.cos(a)*R,Math.sin(a)*R); g.addColorStop(0,'rgba(255,224,130,'+(.34*fa)+')'); g.addColorStop(1,'rgba(255,193,7,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a-w)*R,Math.sin(a-w)*R); ctx.lineTo(Math.cos(a+w)*R,Math.sin(a+w)*R); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      for(let i=0;i<70;i++){ const sp=.04+rnd(i)*.09, r=((t*sp+rnd(i+9)*R*.8)%(R*.8)), a=rnd(i+3)*6.283+t*.0002*(rnd(i+5)-.5); const x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r, tw=.4+.6*Math.abs(Math.sin(t*.006+i)), sz=(2+rnd(i+7)*5)*(1-r/(R*.8)*.6)*(W/700+.4); ctx.fillStyle='rgba(255,'+(215+rnd(i)*40|0)+',140,'+tw*fa+')'; ctx.beginPath(); ctx.moveTo(x,y-sz*2); ctx.lineTo(x+sz*.5,y-sz*.5); ctx.lineTo(x+sz*2,y); ctx.lineTo(x+sz*.5,y+sz*.5); ctx.lineTo(x,y+sz*2); ctx.lineTo(x-sz*.5,y+sz*.5); ctx.lineTo(x-sz*2,y); ctx.lineTo(x-sz*.5,y-sz*.5); ctx.closePath(); ctx.fill(); }
      if(t<380){ ctx.fillStyle='rgba(255,255,255,'+(.9*(1-t/380))+')'; ctx.fillRect(0,0,W,H); }
      if(t>1100&&t<4300){ for(let i=0;i<46;i++){ const tt=(t-1100)/1000+rnd(i)*2, x=rnd(i+1)*W, y=((tt*H*.45)%(H*1.2))-H*.1; ctx.fillStyle='hsl('+(rnd(i+2)*60+20|0)+',100%,'+(60+rnd(i+4)*25|0)+'%)'; ctx.save(); ctx.translate(x,y); ctx.rotate(tt*3+i); ctx.fillRect(-4,-2,8,4); ctx.restore(); } }
      raf=requestAnimationFrame(frame); };
    raf=requestAnimationFrame(frame); }

  /* ═══ Rangliste ═══ */
  const keyOf=n=>{ try{ return $rtdbKey(n); }catch(e){ return String(n||'').toLowerCase(); } };
  let _pe=0;
  function pushElo(){ try{ const r=RT(); if(!r||!ZS.player) return; const c=cs(); _pe=Date.now(); r.ref('zoo_chess_elo/'+keyOf(ZS.player)).set({n:String(ZS.player),e:c.elo,b:c.belo,rt:rankOf(c.elo).e+' '+rankOf(c.elo).n,bt:(()=>{ const b=BADGES.find(x=>x.id===c.ttl); return b?b.e+' '+b.n:''; })(),w:c.w,l:c.l,d:c.d,at:Date.now()}).catch(()=>{}); }catch(e){} }
  function pushEloSoon(){ if(Date.now()-_pe>20*60000) pushElo(); }
  function scrBoard(){
    resetS(); head('🏆 Rangliste',scrLevels); const gen=S.gen; BODY.innerHTML='<div id="zc-bd2" style="max-width:440px;margin:0 auto;opacity:.8">Lade Rangliste …</div>'; pushElo();
    const r=RT(); const render=(list)=>{ if(!OV||S.gen!==gen||!$('zc-bd2')) return; $('zc-bd2').style.opacity=1; const me=String(ZS.player||'').toLowerCase(); list.sort((a,b)=>b.e-a.e||String(a.n).localeCompare(String(b.n)));
      const pos=list.findIndex(x=>String(x.n).toLowerCase()===me); const row=(x,i)=>'<div class="zc-card" style="display:flex;gap:8px;align-items:center;margin-top:5px;'+(String(x.n).toLowerCase()===me?'border:2px solid #ffd54f;':'')+'"><b style="width:2.2em;font-size:1.05rem">'+(i===0?'👑':i===1?'🥈':i===2?'🥉':(i+1)+'.')+'</b><span style="flex:1;font-weight:800;overflow:hidden;text-overflow:ellipsis">'+esc(x.n)+'<small style="display:block;opacity:.7;font-weight:600">'+(x.rt?esc(x.rt)+' · ':'')+(x.bt?esc(x.bt)+' · ':'')+(x.w||0)+' S · '+(x.d||0)+' R · '+(x.l||0)+' N</small></span><b style="color:#ffd54f;font-size:1.1rem">'+x.e+'</b></div>';
      $('zc-bd2').innerHTML=(list.length?'<div class="zc-card" style="text-align:center">👑 Schach-Meister: <b>'+esc(list[0].n)+'</b> ('+list[0].e+')</div>':'<div class="zc-card">Noch niemand in der Rangliste – spiel eine Partie!</div>')+list.slice(0,30).map(row).join('')+(pos>=30?'<div style="text-align:center;opacity:.6">…</div>'+row(list[pos],pos):'')+(pos<0?'<div class="zc-card" style="margin-top:8px;text-align:center">Du stehst noch nicht in der Liste – spiel eine Partie!</div>':''); };
    if(!r){ const c=cs(); render([{n:String(ZS.player||'Du'),e:c.elo,w:c.w,l:c.l,d:c.d}]); return; }
    const to=setTimeout(()=>render([]),4000);
    r.ref('zoo_chess_elo').once('value').then(sn=>{ clearTimeout(to); const v=sn.val()||{}; const l=Object.keys(v).map(k=>v[k]).filter(x=>x&&typeof x.e==='number'); const c=cs(); const me=String(ZS.player||'').toLowerCase(); if(ZS.player&&!l.some(x=>String(x.n).toLowerCase()===me)) l.push({n:String(ZS.player),e:c.elo,w:c.w,l:c.l,d:c.d}); render(l); }).catch(()=>render([])); }

  /* ═══ Tages-Rätsel ═══ */
  function dailyOf(list){ if(!list||!list.length) return null; const n=list.length; for(let k=0;k<n;k++){ const p=list[(dayNum()+k)%n]; if(!((p.min||0)>cs().elo&&!isAdm())) return p; } return list[dayNum()%n]; }
  function dailyCard(host,list){ if(!host) return; const p=dailyOf(list); if(!p) return; const d=cs().dly||{last:'',streak:0}; const done=d.last===dayKey(); const y=new Date(Date.now()-864e5).toISOString().slice(0,10); const st=(d.last===dayKey()||d.last===y)?d.streak:0;
    host.innerHTML='<button class="zc-btn zc-lv" id="zc-dly" style="background:linear-gradient(135deg,#e65100,#ff9800);margin-top:10px"><span class="i">🔥</span><span style="flex:1"><b>Tages-Rätsel</b>'+(done?' ✅ heute geschafft':'')+'<small>'+esc(p.t)+' · Serie: '+st+' Tag'+(st===1?'':'e')+' · '+(done?'morgen gibt es ein neues':'Bonus-MT, doppelt im 1. Versuch')+'</small></span></button>';
    $('zc-dly').onclick=()=>scrPuzzle(p,false,scrLevels,true); }

  /* ═══ 3) Tutorial: Figuren lernen (Sterne einsammeln) ═══ */
  const LES=[
    {k:'R',n:'Turm',e:'🏰',fen:'8/8/8/8/8/8/8/R7 w - - 0 1',stars:['a5','e5','e1'],t:'Der <b>Turm</b> zieht beliebig weit <b>geradeaus</b>: vor, zurück, links oder rechts – aber nie schräg. Sammle die 3 ⭐!'},
    {k:'B',n:'Läufer',e:'⛪',fen:'8/8/8/8/8/8/8/2B5 w - - 0 1',stars:['g5','d8','a5'],t:'Der <b>Läufer</b> zieht beliebig weit <b>schräg</b> (diagonal). Er bleibt immer auf Feldern der gleichen Farbe. Sammle die 3 ⭐!'},
    {k:'Q',n:'Dame',e:'👸',fen:'8/8/8/8/8/8/8/3Q4 w - - 0 1',stars:['d5','h5','e2'],t:'Die <b>Dame</b> ist die stärkste Figur: Sie zieht wie Turm <b>und</b> Läufer zusammen – geradeaus und schräg, beliebig weit.'},
    {k:'N',n:'Springer',e:'🐴',fen:'8/8/8/8/8/8/8/1N6 w - - 0 1',stars:['c3','d5','f4'],t:'Der <b>Springer</b> zieht in <b>L-Form</b>: 2 Felder in eine Richtung und 1 zur Seite. Er ist die einzige Figur, die über andere springen darf.'},
    {k:'K',n:'König',e:'🤴',fen:'8/8/8/8/8/8/8/4K3 w - - 0 1',stars:['e2','f3','g4'],t:'Der <b>König</b> zieht nur <b>1 Feld</b> in jede Richtung. Er ist am wichtigsten: Wird er schachmatt gesetzt, ist die Partie verloren.'},
    {k:'P',n:'Bauer',e:'♟️',fen:'8/8/2n5/8/8/8/3P4/8 w - - 0 1',stars:['d4','d5','c6'],t:'Der <b>Bauer</b> geht <b>1 Feld vor</b> (vom Start aus auch 2). Schlagen darf er nur <b>schräg nach vorne</b>. Sammle ⭐ auf d4 und d5 – und schlage den schwarzen Springer auf c6!',pawn:1}
  ];
  Z._LES=LES;
  const firstOpenLesson=()=>{ const l=cs().les; for(let i=0;i<LES.length;i++) if(!l[LES[i].k]) return i; return 0; };
  function scrLesson(i){
    resetS(); const L=LES[i], gen=S.gen; const E=ChessEngine(); E.load(L.fen); const bd=Board(); const stars=L.stars.map(cellOf); S={gen,E,bd,i,stars:stars.slice(),got:0,back:()=>scrMenu(),stage:1};
    head('🎓 '+L.n+' ('+(i+1)+'/'+LES.length+')',()=>scrMenu());
    BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><div style="font:900 1.1rem Arial">'+L.e+' '+L.n+'</div><div style="font-size:.84rem;margin-top:5px;line-height:1.35">'+L.t+'</div></div><div class="zc-card" id="zc-st" style="font:900 1.1rem Arial;text-align:center">⭐ 0 / 3</div>'
      +'<div class="zc-card" style="font-size:.76rem;opacity:.9">Tippe die Figur an: Die <b>Punkte</b> zeigen alle Felder, auf die sie ziehen darf. Tippe dann auf ein Feld mit einem ⭐.</div><button class="zc-btn g" id="zc-rs">🔄 Von vorn</button></div></div>';
    $('zc-bw').appendChild(bd.el); $('zc-rs').onclick=()=>scrLesson(i); bd.onclick=c=>lessonClick(c); lsync(); }
  function lsync(){ const {E,bd,stars}=S; bd.cells=E.cells(); bd.stars=stars; bd.render(); const el=$('zc-st'); if(el) el.textContent=S.stage===2?'🎯 Bring den Bauern ans Ende!':'⭐ '+S.got+' / 3'; }
  function lessonClick(i){ const {E,bd}=S; if(S.done) return; const mv=E.moves(); const own=bd.cells[i]>0;
    if(S.sel>=0){ const ms=mv.filter(m=>m.f===S.sel&&m.t===i); if(ms.length){ if(ms[0].p){ promoAsk(1,p=>{ const m=ms.find(x=>x.p===p); if(m) lessonMove(m); }); } else lessonMove(ms[0]); return; } }
    if(own){ S.sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]).map(m=>m.t); } else { S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; }
    bd.render(); }
  function lessonMove(m){ const {E,bd,stars}=S; E.make(m.m); E.load(E.fen().replace(/ b /,' w ').replace(/ [a-h][36] /,' - ')); bd.last=[m.f,m.t]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; const k=stars.indexOf(m.t); let promo=m.p>0;
    if(k>=0){ stars.splice(k,1); S.got++; try{ ZGfx.confetti&&ZGfx.confetti(20); }catch(e){} }
    lsync();
    const L=LES[S.i];
    if(L.pawn){ if(S.stage===1&&S.got>=3){ S.stage=2; lsync(); const el=$('zc-st'); S.sel=-1; dialog($('zc-bw'),'🌟 Jetzt kommt das Besondere!','Der Bauer darf weiter: Bring ihn bis ganz nach oben (Reihe 8)! Dort <b>verwandelt</b> er sich in eine Dame, einen Turm, einen Läufer oder einen Springer – du darfst wählen.',[['Los geht\'s!',()=>{}]]); lsync(); return; }
      if(S.stage===2&&promo){ lessonDone(); } return; }
    if(S.got>=3) lessonDone(); }
  function lessonDone(){ S.done=true; const i=S.i, L=LES[i]; const c=cs(); c.les[L.k]=1; const all=LES.every(l=>c.les[l.k]); let extra='';
    if(all&&!c.tutR){ c.tutR=1; const mt=Math.round(rebBase()*.02); giveMT(mt); extra='<br>🪙 Belohnung: +'+price(mt)+' MT'; } save();
    const nxt=LES[i+1]; const btns=[]; if(nxt) btns.push(['Weiter: '+nxt.e+' '+nxt.n+' ▶',()=>scrLesson(i+1)]); else btns.push(['♟️ Jetzt gegen Hans spielen',()=>scrGame(npcIdx('hans')),'o']);
    btns.push(['🔄 Nochmal üben',()=>scrLesson(i),'g']); btns.push(['📋 Zur Übersicht',()=>scrMenu(),'b']);
    setTimeout(()=>{ if(!OV||S.i!==i) return; dialog($('zc-bw'),'🎉 '+(nxt?L.n+' geschafft!':'Tutorial geschafft! 🏆'),(L.pawn?'Du hast gelernt, wie sich der Bauer verwandelt!':'Super gemacht!')+extra,btns); },350); }

  /* ═══ 4) Menü: Tutorial & Rätsel ═══ */
  const BUILTIN=[
    {id:'b1',t:'Matt in 1: Grundreihe',d:'Weiß ist am Zug und setzt matt. Der schwarze König ist hinter seinen Bauern eingesperrt!',f:'6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',sol:['a1a8'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:1,b:1},
    {id:'b2',t:'Matt in 1: Die Dame schlägt zu',d:'Weiß setzt in einem Zug matt – der eigene König hilft mit!',f:'7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',sol:['g1g7'],near:['g1h1'],elo:[30,15,5,0],fail:-10,rew:1,o:2,b:1},
    {id:'b4',t:'Schäfermatt',d:'Der Klassiker! Weiß ist am Zug und setzt matt: Die Dame schlägt auf f7, geschützt vom Läufer.',f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',sol:['h5f7'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:4,b:1},
    {id:'b5',t:'Narrenmatt',d:'Das schnellste Matt der Welt: Schwarz ist am Zug und setzt matt!',f:'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',sol:['d8h4'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:5,b:1},
    {id:'b6',t:'Erstickungsmatt',d:'Der König wird von den eigenen Figuren erstickt. Weiß setzt mit dem Springer matt!',f:'6rk/6pp/8/6N1/8/8/8/7K w - - 0 1',sol:['g5f7'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:6,b:1},
    {id:'b7',t:'Leiter-Matt',d:'Zwei Türme bauen eine Leiter: Der eine sperrt die 7. Reihe, der andere setzt matt!',f:'7k/R7/8/8/8/8/8/1R5K w - - 0 1',sol:['b1b8'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:7,b:1},
    {id:'b8',t:'Dame und Turm',d:'Der weiße König hilft mit: Setze den schwarzen König mit dem Turm matt!',f:'k7/8/1K6/8/8/8/8/7R w - - 0 1',sol:['h1h8'],near:[],elo:[30,15,5,0],fail:-10,rew:1,o:8,b:1},
    {id:'b9',t:'Damengabel',d:'Ein Springerzug greift König UND Dame gleichzeitig an – Weiß gewinnt die Dame!',f:'4k3/7q/8/8/4N3/8/8/4K3 w - - 0 1',sol:['e4f6'],near:[],elo:[40,20,10,0],fail:-10,rew:2,o:9,b:1},
    {id:'b3',t:'Springergabel',d:'Weiß ist am Zug: Greife mit einem Springer-Zug König UND Turm gleichzeitig an!',f:'r3k3/8/1P6/3N4/8/8/8/4K3 w - - 0 1',sol:['d5c7'],near:[],elo:[40,20,10,0],fail:-10,rew:2,o:3,b:1},
    {id:'b10',t:'Matt in 2: Springer und Turm',d:'Matt in 2: Finde den 1. Zug. Der Gegner antwortet – dann setzt du matt! (Tipp: Der Springer nimmt dem König Felder.)',f:'7k/7N/8/p7/5p2/8/6R1/7K w - - 0 1',sol:['h7f6'],seq:['h7f6', 'a5a4', 'g2g8'],mate:2,near:[],elo:[50,25,10,0],fail:-10,rew:2,o:10,b:1},
    {id:'b11',t:'Matt in 2: Königsmarsch',d:'Matt in 2: Finde den 1. Zug. Der Gegner antwortet – dann setzt du matt! Auch der König darf mitspielen!',f:'7k/7N/6b1/6K1/3R3p/p7/8/8 w - - 0 1',sol:['g5g6'],seq:['g5g6', 'h8g8', 'd4d8'],mate:2,near:[],elo:[50,25,10,0],fail:-10,rew:2,o:11,b:1},
    {id:'b12',t:'Matt in 2: Turmlift',d:'Matt in 2: Finde den 1. Zug. Der Gegner antwortet – dann setzt du matt!',f:'b5k1/8/8/5R2/3p4/2pR4/8/3K4 w - - 0 1',sol:['d3g3'],seq:['d3g3', 'g8h8', 'f5h5'],mate:2,near:[],elo:[50,25,10,0],fail:-10,rew:2,o:12,b:1},
    {id:'b13',t:'Matt in 2: Umwandlungs-Falle',d:'Matt in 2: Finde den 1. Zug. Der Gegner antwortet – dann setzt du matt! Schwarz hat Ideen mit seinen Bauern …',f:'7k/8/8/8/1R3K2/4R3/1p1p3n/8 w - - 0 1',sol:['b4b7'],seq:['b4b7', 'b2b1q', 'e3e8'],mate:2,near:[],elo:[50,25,10,0],fail:-10,rew:2,o:13,b:1}
  ];
  Z._BUILTIN=BUILTIN;
  function loadPuzzles(cb){ const r=RT(); const done=l=>{ l.sort((a,b)=>(a.o||0)-(b.o||0)||String(a.id).localeCompare(String(b.id))); S.puz=l; cb(l); }; if(!r) return done(BUILTIN.slice()); let fin=false; const to=setTimeout(()=>{ if(!fin){ fin=true; done(BUILTIN.slice()); } },4000);
    r.ref('zoo_chess_puzzles').once('value').then(s=>{ if(fin) return; fin=true; clearTimeout(to); const v=s.val()||{}; const l=BUILTIN.slice(); Object.keys(v).forEach(k=>{ const p=v[k]; if(p&&p.f&&p.sol){ p.id=k; l.push(p); } }); l.sort((a,b)=>(a.o||0)-(b.o||0)||String(a.id).localeCompare(String(b.id))); done(l); }).catch(()=>{ if(!fin){ fin=true; clearTimeout(to); done(BUILTIN.slice()); } }); }
  function scrMenu(){
    resetS(); head('🎓 Tutorial & Rätsel',scrLevels); const c=cs();
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div id="zc-daily"></div><button class="zc-btn b" id="zc-board" style="margin:6px 0 10px">🏆 Rangliste</button><div style="font:900 1rem Arial;margin-bottom:4px">📘 Figuren lernen</div><div id="zc-ls"></div><div style="font:900 1rem Arial;margin:14px 0 4px">🧩 Rätsel</div><div id="zc-pz" style="opacity:.8">Lade Rätsel …</div></div>';
    $('zc-ls').innerHTML=LES.map((l,i)=>'<button class="zc-btn g zc-lv" data-i="'+i+'" style="margin-top:4px"><span class="i" style="font-size:1.5rem">'+l.e+'</span><span><b>'+l.n+'</b></span><span style="margin-left:auto">'+(c.les[l.k]?'✅':'▶')+'</span></button>').join('');
    $('zc-ls').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scrLesson(+b.dataset.i));
    $('zc-board').onclick=()=>scrBoard();
    const gen=S.gen; loadPuzzles(l=>{ if(!OV||S.gen!==gen||!$('zc-pz')) return; dailyCard($('zc-daily'),l); const st=p=>{ const d=c.done[p.id]; return (p.min||0)>c.elo&&!isAdm()?'🔒':d===1?'✅':d===2?'❌':'▶'; };
      $('zc-pz').style.opacity=1; $('zc-pz').innerHTML=l.map((p,k)=>'<div style="display:flex;gap:4px;margin-top:4px"><button class="zc-btn g zc-lv" data-p="'+k+'" style="margin:0;flex:1"><span class="i" style="font-size:1.3rem">🧩</span><span><b>'+(k+1)+'. '+esc(p.t)+'</b><small>'+((p.min||0)>0?'🔒 ab '+p.min+' Elo · ':'')+'Belohnung bis +'+(p.elo&&p.elo[0]||0)+' Elo · '+('⭐'.repeat(p.rew||1))+'</small></span><span style="margin-left:auto">'+st(p)+'</span></button>'
        +((isAdm()&&!p.b)?'<button class="zc-tb" data-e="'+k+'">✏️</button><button class="zc-tb x" data-d="'+k+'">🗑</button>':'')+'</div>').join('')
        +(isAdm()?'<button class="zc-btn o" id="zc-new">🛠 Neues Rätsel erstellen (Editor)</button>':'');
      $('zc-pz').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ const q=S.puz[+b.dataset.p]; if((q.min||0)>cs().elo&&!isAdm()){ toast('🔒 Dieses Rätsel braucht mindestens '+q.min+' Elo (du hast '+cs().elo+').',3500); return; } scrPuzzle(q); });
      $('zc-pz').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>scrEditor(S.puz[+b.dataset.e]));
      $('zc-pz').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ const p=S.puz[+b.dataset.d]; if(confirm('Rätsel „'+p.t+'" wirklich löschen?')){ const r=RT(); if(r) r.ref('zoo_chess_puzzles/'+p.id).remove().then(()=>scrMenu()); } });
      const nb=$('zc-new'); if(nb) nb.onclick=()=>scrEditor(null); });
  }

  /* ═══ 5) Rätsel lösen ═══ */
  const eloFor=(p,a)=>{ const e=p.elo||[30,15,5,0]; return e[Math.min(a,e.length-1)]||0; };
  function scrPuzzle(p,preview,backFn,daily){
    const keepP=S.puz; resetS(); S.puz=keepP; const gen=S.gen; const E=ChessEngine(); E.load(p.f); const bd=Board(); const human=E.turn(); bd.flip=human<0; const c=cs();
    const practice=!!preview||!!p.coach||!!p.mis||!!p.lp||c.done[p.id]===1||c.done[p.id]===2;
    S=Object.assign(S,{gen,E,bd,p,human,att:0,sel:-1,finished:false,practice,preview:!!preview,daily:!!daily,back:backFn||scrMenu});
    head((daily?'🔥 Tages-Rätsel':'🧩 '+p.t),backFn||scrMenu);
    BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><div style="font:900 1.05rem Arial">🧩 '+esc(p.t)+'</div><div style="font-size:.84rem;margin-top:5px;line-height:1.35">'+esc(p.d||'')+'</div><div style="margin-top:6px;font-weight:800;font-size:.8rem">'+(human>0?'⚪ Weiß':'⚫ Schwarz')+' ist am Zug'+(p.seq&&p.seq.length>2?' · 🎯 '+(p.mate?'Matt in '+p.mate:Math.ceil(p.seq.length/2)+' Züge – folge dem Plan'):'')+'</div></div>'
      +'<div class="zc-card" id="zc-st" style="font-weight:800;font-size:.85rem">'+(practice?(p.lp?'🎓 Lern-Pfad – ohne Elo, kleine MT-Belohnung beim ersten Lösen':p.mis?'🧠 Fehler-Trainer – ohne Elo, kleine MT-Belohnung bei Erfolg':p.coach?'🤝 Gemeinsames Rätsel – ohne Elo, kleine MT-Belohnung bei Erfolg':preview?'👁 Vorschau – ohne Elo':'🔁 Übungsmodus – keine Elo/Belohnung mehr'):'🎯 1. Versuch: +'+eloFor(p,0)+' Elo')+'</div><div id="zc-cb" class="zc-say" style="display:none"></div>'+(p.coach?'<button class="zc-btn b" id="zc-hint" style="margin-top:6px">💡 Tipp vom Coach</button>':'')+'</div></div>';
    $('zc-bw').appendChild(bd.el); bd.onclick=i=>pzClick(i); psync(); if(p.coach){ $('zc-hint').onclick=coachHint; coachSay('puz_intro',null,1); } }
  function psync(){ const {E,bd}=S; bd.cells=E.cells(); bd.check=E.inCheck()?findKing(bd.cells,E.turn()):-1; bd.render(); }
  function pzClick(i){ if(S.finished||S.wait) return; const {E,bd}=S; const mv=E.moves(); const own=bd.cells[i]!==0&&(bd.cells[i]>0)===(S.human>0);
    if(S.sel>=0){ const ms=mv.filter(m=>m.f===S.sel&&m.t===i); if(ms.length){ if(ms[0].p){ promoAsk(S.human,pr=>{ const m=ms.find(x=>x.p===pr); if(m) pzMove(m); }); } else pzMove(ms[0]); return; } }
    if(own){ S.sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]||((m.m>>20)&15)===2).map(m=>m.t); } else { S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; }
    bd.render(); }
  const sqOf=u=>(8-(+u[1]))*8+(u.charCodeAt(0)-97);
  function verifyMate(fen,rem,u,cb){ const d=Math.max(1,2*rem-1); const chk=l=>{ const e=l&&l.find(x=>x[0]===u); return !!(e&&e[1]>=30000-d); };
    wkCall('an',fen,{depth:d,ms:6000},r=>cb(chk(r&&r.r&&r.r.list)),()=>setTimeout(()=>{ try{ const X=ChessEngine(); X.load(fen); cb(chk(X.analyse({depth:Math.min(d,3),ms:3000}).list)); }catch(e){ cb(false); } },30)); }
  function pzMove(m){ const {E,bd,p}=S; const u=E.uci(m.m); bd.hint=[]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[];
    const seq=p.seq&&p.seq.length>2?p.seq:null;
    if(!seq){ S.att++;
      if((p.sol||[]).includes(u)){ E.make(m.m); bd.last=[m.f,m.t]; psync(); S.finished=true; solved(); return; }
      if((p.near||[]).includes(u)){ E.make(m.m); bd.last=[m.f,m.t]; psync(); const el=$('zc-st'); if(el) el.textContent='🔁 Fast richtig! Probier es nochmal – kein Abzug.'+(S.practice?'':' (Nächster Versuch: +'+eloFor(p,S.att)+' Elo)'); S.finished=true;
        setTimeout(()=>{ if(!OV||S.p!==p) return; E.load(p.f); bd.last=[]; S.finished=false; psync(); },1400); return; }
      if(p.mis){ S.wait=true; const gen0=S.gen; verifyEq(E.fen(),u,p.bs,okk=>{ if(!OV||S.gen!==gen0||S.p!==p) return; S.wait=false; E.make(m.m); bd.last=[m.f,m.t]; psync(); S.finished=true; if(okk) solved(); else failed(); }); return; }
      E.make(m.m); bd.last=[m.f,m.t]; psync(); S.finished=true; failed(); return; }
    /* ── mehrzügig: Zugfolge, Computer antwortet automatisch ── */
    const ply=S.ply||0, gen=S.gen, fen0=E.fen(); if(ply===0) S.att++; if(S.onSeq===undefined) S.onSeq=true;
    const rem=p.mate?p.mate-ply/2:0, exp=ply===0?(p.sol||[]):[seq[ply]], nH=Math.ceil(seq.length/2);
    const apply=()=>{ E.make(m.m); bd.last=[m.f,m.t]; psync(); };
    const wrong=()=>{ S.wait=false; apply(); S.finished=true; failed(S.onSeq?exp[0]:''); };
    const ok=()=>{ apply(); S.ply=ply+1; if((E.legal().length===0&&E.inCheck())||(S.onSeq&&S.ply>=seq.length)){ S.finished=true; S.wait=false; solved(); return; }
      S.wait=true; const el=$('zc-st'); if(el) el.textContent='✅ Richtig! Der Gegner antwortet …';
      const play=ru=>setTimeout(()=>{ if(!OV||S.gen!==gen||S.p!==p) return; const rm=(ru&&E.moves().find(x=>E.uci(x.m)===ru))||E.moves()[0]; if(!rm){ S.wait=false; return; } E.make(rm.m); bd.last=[rm.f,rm.t]; S.ply++; S.wait=false; psync();
        const e2=$('zc-st'); if(e2) e2.textContent='👉 Weiter! Finde den nächsten Zug (Zug '+(Math.floor(S.ply/2)+1)+' von '+nH+')'; },650);
      if(S.onSeq&&S.ply<seq.length) play(seq[S.ply]);
      else wkCall('an',E.fen(),{depth:4,ms:2500},d=>{ const l=d&&d.r&&d.r.list; play(l&&l.length?l[0][0]:''); },()=>setTimeout(()=>{ try{ const X=ChessEngine(); X.load(E.fen()); const l=X.analyse({depth:3,ms:1500}).list; play(l.length?l[0][0]:''); }catch(e){ play(''); } },30)); };
    if(exp.includes(u)){ S.onSeq=S.onSeq&&u===seq[ply]; ok(); return; }
    if(ply===0&&(p.near||[]).includes(u)){ E.make(m.m); bd.last=[m.f,m.t]; psync(); const el=$('zc-st'); if(el) el.textContent='🔁 Fast richtig! Probier es nochmal – kein Abzug.'+(S.practice?'':' (Nächster Versuch: +'+eloFor(p,S.att)+' Elo)'); S.wait=true;
      setTimeout(()=>{ if(!OV||S.p!==p||S.gen!==gen) return; E.load(p.f); bd.last=[]; S.ply=0; S.onSeq=true; S.wait=false; psync(); },1400); return; }
    if(p.mate&&rem>=1){ if(rem===1){ E.make(m.m); const mt=E.legal().length===0&&E.inCheck(); E.undo(); if(mt){ S.onSeq=false; ok(); } else wrong(); return; }
      S.wait=true; const el=$('zc-st'); if(el) el.textContent='🤔 Ich prüfe deinen Zug …'; verifyMate(fen0,rem,u,res=>{ if(!OV||S.gen!==gen||S.p!==p) return; if(res){ S.onSeq=false; ok(); } else wrong(); }); return; }
    wrong(); }
  function solved(){ const {p}=S, c=cs(); let t='✅ Richtig!'; try{ if(!S.preview){ if(p.mis) c.mc=(c.mc||0)+1; if(p.coach) c.cc=(c.cc||0)+1; if(p.mate>=2) c.pm=(c.pm||0)+1; } }catch(e){} setTimeout(()=>{ try{ checkBadges(); }catch(e){} },900);
    if(!S.practice){ const e=eloFor(p,S.att-1); c.elo=Math.max(100,c.elo+e); c.done[p.id]=1; const mt=Math.round(rebBase()*.01*(p.rew||1)); giveMT(mt); save(); t+=' Elo '+(e>=0?'+':'')+e+' → '+c.elo+' · 🪙 +'+price(mt)+' MT'; pushElo(); try{ ZGfx.confetti&&ZGfx.confetti(60); }catch(e){} } else if(p.coach) t+=coachReward(); else if(p.mis){ t+=coachReward(); const c2=cs(); c2.mis=(c2.mis||[]).filter(x=>x.f!==p.f); save(); } else if(p.lp) t+=lpDone(p); else t+=' (Übung)';
    if(S.daily&&!S.preview){ const d=c.dly||(c.dly={last:'',streak:0}); if(d.last!==dayKey()){ const y=new Date(Date.now()-864e5).toISOString().slice(0,10); d.streak=(d.last===y)?d.streak+1:1; d.last=dayKey(); const bm=Math.round(rebBase()*.01*(1+Math.min(d.streak,10)*.4)*(S.att===1?2:1)); giveMT(bm); save(); t+=' · 🔥 Tages-Bonus +'+price(bm)+' MT (Serie: '+d.streak+')'; } else t+=' · (Tages-Bonus schon abgeholt)'; }
    const el=$('zc-st'); if(el) el.textContent=t; try{ coachSay('puz_ok',null,!!p.coach); }catch(e){}
    const nxt=p.coach?coachPuz():p.mis?misPuz():S.puz&&S.puz[S.puz.findIndex(x=>x.id===p.id)+1]; const btns=[]; if(nxt&&!S.preview) btns.push(['Nächstes Rätsel ▶',()=>scrPuzzle(nxt,false,S.back)]); btns.push(['📋 Zur Übersicht',()=>S.back(),'b']);
    setTimeout(()=>{ if(OV&&S.p===p) dialog($('zc-bw'),'🎉 Richtig gelöst!',esc(t),btns); },500); }
  function failed(hu){ const {p,E}=S, c=cs(); let t='❌ Leider falsch.'; try{ coachSay('puz_bad',null,!!p.coach); }catch(e){}
    if(!S.practice){ const e=p.fail||0; c.elo=Math.max(100,c.elo+e); c.done[p.id]=2; save(); pushElo(); t+=' Elo '+e+' → '+c.elo; }
    const el=$('zc-st'); if(el) el.textContent=t;
    const sol=hu===undefined?((p.sol||[])[0]||''):hu; if(sol){ S.bd.hint=[sqOf(sol.slice(0,2)),sqOf(sol.slice(2,4))]; S.bd.render(); } setTimeout(()=>{ if(OV&&S.p===p) dialog($('zc-bw'),'❌ Falsch',esc(t)+(sol?'<br>Der richtige Zug war: <b>'+esc(sol.slice(0,2)+' → '+sol.slice(2,4))+'</b> (blau markiert).':'<br>Das führt nicht zum Ziel.'),[['🔁 Nochmal üben (ohne Elo)',()=>scrPuzzle(p,false,S.back)],['📋 Zur Übersicht',()=>S.back(),'b']]); },600); }

  /* ═══ 6) Rätsel-Editor (Admin) ═══ */
  function scrEditor(p,state){
    if(!isAdm()){ toast('Nur für den Admin.'); return; }
    resetS(true); const gen=S.gen;
    const ST=state||Object.assign({id:p?p.id:'',t:p?p.t:'',d:p?p.d:'',o:p?(p.o||0):((S.puz||[]).length+1),rew:p?(p.rew||1):1,min:p?(p.min||0):0,elo:p?(p.elo||[50,25,10,0]).slice():[50,25,10,0],fail:p?(p.fail||0):-10,sol:p?(p.sol||[]).slice():[],near:p?(p.near||[]).slice():[],seq:(p&&p.seq&&p.seq.length>2)?p.seq.slice():[],lfin:!!(p&&p.seq&&p.seq.length>2),cells:null,turn:1,mode:1,pal:1},{});
    if(!state){ if(p&&p.f){ const E=ChessEngine(); E.load(p.f); ST.cells=E.cells(); ST.turn=E.turn(); } else { const E=ChessEngine(); E.start(); ST.cells=E.cells(); ST.turn=1; } }
    S.ed=ST; S.back=scrMenu;
    function fenOf(){ let s=''; for(let r=0;r<8;r++){ let e=0; for(let f=0;f<8;f++){ const v=ST.cells[r*8+f]; if(!v){ e++; continue; } if(e){ s+=e; e=0; } const ch=PN[Math.abs(v)]; s+=v>0?ch:ch.toLowerCase(); } if(e) s+=e; if(r<7) s+='/'; } return s+' '+(ST.turn>0?'w':'b')+' - - 0 1'; }
    function check(){ const E=ChessEngine(); E.load(fenOf()); const k1=ST.cells.filter(v=>v===6).length, k2=ST.cells.filter(v=>v===-6).length; if(k1!==1||k2!==1) return 'Es muss genau 1 weißer und 1 schwarzer König da sein.'; if(E.inCheck(-E.turn())) return 'Die Seite, die NICHT am Zug ist, steht im Schach – das ist unmöglich.'; if(!E.legal().length) return 'Der Spieler am Zug hat keinen erlaubten Zug.'; if(ST.cells.some((v,i)=>Math.abs(v)===1&&((i>>3)===0||(i>>3)===7))) return 'Bauern dürfen nicht in der 1. oder 8. Reihe stehen.'; return ''; }
    const mvTxt=u=>u.slice(0,2)+' → '+u.slice(2,4)+(u[4]?' ='+u[4].toUpperCase():'');
    function draw(){ if(!OV||S.gen!==gen) return; head(p?'🛠 Rätsel bearbeiten':'🛠 Neues Rätsel',()=>{ if(confirm('Editor verlassen? Nicht gespeicherte Änderungen gehen verloren.')) scrMenu(); });
      const bd=Board(); bd.cells=ST.cells.slice(); S.bd=bd;
      BODY.innerHTML='<div class="zc-main"><div style="width:var(--bs)"><div id="zc-bw" style="position:relative"></div><div id="zc-pal" class="zc-pal" style="margin-top:6px"></div></div><div class="zc-side" id="zc-form"></div></div>';
      $('zc-bw').appendChild(bd.el); bd.render();
      const pal=$('zc-pal'); const items=[6,5,4,3,2,1,-6,-5,-4,-3,-2,-1,0];
      if(ST.mode===1){ pal.innerHTML=items.map(v=>'<button data-v="'+v+'" class="'+(ST.pal===v?'on':'')+'">'+(v?pcSvg(v):'🧹')+'</button>').join(''); pal.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ readForm(); ST.pal=+b.dataset.v; draw(); });
        bd.onclick=i=>{ ST.cells[i]=(ST.cells[i]===ST.pal)?0:ST.pal; bd.cells=ST.cells.slice(); bd.render(); }; } else pal.innerHTML='';
      const f=$('zc-form'); let h='';
      h+='<div style="display:flex;gap:6px"><button class="zc-btn '+(ST.mode===1?'b':'g')+'" id="m1" style="margin:0">1 · Aufstellen</button><button class="zc-btn '+(ST.mode===2?'b':'g')+'" id="m2" style="margin:0">2 · Züge festlegen</button></div>';
      if(ST.mode===1){ h+='<div class="zc-card"><label class="zc-lab" style="margin-top:0">Titel (was ist zu tun?)</label><input class="zc-in" id="e-t" maxlength="60" value="'+esc(ST.t)+'" placeholder="z. B. Setze Schwarz in einem Zug matt">'
          +'<label class="zc-lab">Beschreibung / Hinweis (optional)</label><input class="zc-in" id="e-d" maxlength="160" value="'+esc(ST.d)+'" placeholder="z. B. Achte auf die Grundreihe!">'
          +'<label class="zc-lab">Am Zug</label><div style="display:flex;gap:6px"><button class="zc-btn '+(ST.turn>0?'b':'g')+'" id="e-w" style="margin:0">⚪ Weiß</button><button class="zc-btn '+(ST.turn<0?'b':'g')+'" id="e-b" style="margin:0">⚫ Schwarz</button></div>'
          +'<div style="display:flex;gap:6px;margin-top:6px"><button class="zc-btn g" id="e-st" style="margin:0">Grundstellung</button><button class="zc-btn g" id="e-cl" style="margin:0">Brett leeren</button></div>'
          +'<div style="font-size:.72rem;opacity:.8;margin-top:6px">Wähle unter dem Brett eine Figur und tippe aufs Brett. Nochmal auf dasselbe Feld = wieder entfernen. 🧹 = Radierer.</div></div>'
          +'<button class="zc-btn" id="e-next">Weiter: Züge festlegen ▶</button>'; }
      else { h+='<div class="zc-card"><b>Spiele jetzt die Züge auf dem Brett</b> (<b>'+(ST.turn>0?'⚪ Weiß':'⚫ Schwarz')+'</b> ist am Zug) und sage jeweils, ob er <b>✅ richtig</b> oder <b>🔁 fast richtig</b> ist. Jeder andere Zug gilt später als <b>falsch</b>.'
          +'<div id="e-pend" style="margin-top:8px"></div></div>'
          +'<div class="zc-card"><b>🎯 Mehrzügige Linie</b><div style="font-size:.72rem;opacity:.8;margin:2px 0 4px">Das Ziel muss <b>kein Matt</b> sein – es kann auch Figur gewinnen, Umwandlung, Befreiung usw. sein (beschreibe es im Titel). Spiele den 1. Zug, dann „▶ Linie aufnehmen“, danach die <b>Antwort des Gegners</b> und deinen nächsten Zug – bis „Linie fertig“. Endet die Linie mit Matt, werden auch andere Matt-Wege akzeptiert; sonst zählt genau deine Zugfolge. Im Spiel antwortet der Computer automatisch.</div><div>'+(ST.seq.map((u,k)=>'<span class="zc-chip">'+(k%2?'🤖 ':'👤 ')+mvTxt(u)+'</span>').join('')||'<small style="opacity:.7">keine (normales 1-Zug-Rätsel)</small>')+(ST.seq.length&&ST.lfin?' <b style="color:#a5d6a7">✔ fertig</b>':'')+'</div>'+(ST.seq.length?'<div style="display:flex;gap:6px;margin-top:6px"><button class="zc-btn g" id="l-back" style="margin:0">↩ Letzten Linien-Zug</button><button class="zc-btn g" id="l-del" style="margin:0">🗑 Linie löschen</button></div>':'')+'</div>'
          +'<div class="zc-card"><b>✅ Richtige Züge</b><div>'+(ST.sol.map((u,k)=>'<span class="zc-chip">'+mvTxt(u)+' <i data-ds="'+k+'">✕</i></span>').join('')||'<small style="opacity:.7">noch keiner</small>')+'</div>'
          +'<b style="display:block;margin-top:8px">🔁 Fast richtig (nochmal probieren, kein Abzug)</b><div>'+(ST.near.map((u,k)=>'<span class="zc-chip">'+mvTxt(u)+' <i data-dn="'+k+'">✕</i></span>').join('')||'<small style="opacity:.7">keine</small>')+'</div></div>'
          +'<div class="zc-card"><label class="zc-lab" style="margin-top:0">Elo-Gewinn je Versuch</label><div style="display:flex;gap:5px">'+[0,1,2,3].map(k=>'<div style="flex:1"><small style="opacity:.75">'+(k<3?(k+1)+'.':'ab 4.')+'</small><input class="zc-in" type="number" data-el="'+k+'" value="'+ST.elo[k]+'" style="margin-top:1px"></div>').join('')+'</div>'
          +'<label class="zc-lab">Elo-Abzug bei komplett falschem Zug (negativ, z. B. −10)</label><input class="zc-in" type="number" id="e-fail" value="'+ST.fail+'">'
          +'<label class="zc-lab">Belohnung (1–5 ⭐, in MT)</label><input class="zc-in" type="number" min="1" max="5" id="e-rew" value="'+ST.rew+'"><label class="zc-lab">🔒 Benötigtes Elo, um das Rätsel zu spielen (0 = für alle)</label><input class="zc-in" type="number" min="0" id="e-min" value="'+(ST.min||0)+'"><label class="zc-lab">Reihenfolge-Nummer</label><input class="zc-in" type="number" id="e-o" value="'+ST.o+'"></div>'
          +'<button class="zc-btn" id="e-save">💾 Rätsel speichern</button><button class="zc-btn b" id="e-test">▶ Ausprobieren</button>'; }
      f.innerHTML=h; $('m1').onclick=()=>{ readForm(); ST.mode=1; draw(); }; $('m2').onclick=()=>{ readForm(); goMode2(); };
      if(ST.mode===1){ $('e-w').onclick=()=>{ readForm(); ST.turn=1; draw(); }; $('e-b').onclick=()=>{ readForm(); ST.turn=-1; draw(); };
        $('e-st').onclick=()=>{ readForm(); const E=ChessEngine(); E.start(); ST.cells=E.cells(); draw(); }; $('e-cl').onclick=()=>{ readForm(); ST.cells=new Array(64).fill(0); draw(); }; $('e-next').onclick=()=>{ readForm(); goMode2(); }; }
      else { initMoves(bd); const lb=$('l-back'); if(lb){ lb.onclick=()=>{ ST.seq.pop(); ST.lfin=false; ST.pend=null; draw(); }; $('l-del').onclick=()=>{ ST.seq=[]; ST.lfin=false; ST.pend=null; draw(); }; } f.querySelectorAll('[data-ds]').forEach(b=>b.onclick=()=>{ ST.sol.splice(+b.dataset.ds,1); draw(); }); f.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>{ ST.near.splice(+b.dataset.dn,1); draw(); });
        $('e-save').onclick=()=>{ readForm(); doSave(); }; $('e-test').onclick=()=>{ readForm(); const e=check(); if(e||!ST.sol.length){ toast(e||'Lege zuerst mindestens einen richtigen Zug fest.',3500); return; } if(ST.seq.length>1&&!ST.lfin){ toast('Linie erst fertig machen.',3000); return; } const tp=Object.assign({id:'test',t:ST.t||'Test',d:ST.d,f:fenOf(),sol:ST.sol,near:ST.near,elo:ST.elo,fail:ST.fail,rew:ST.rew},lineExtra()); scrPuzzle(tp,true,()=>{ ST.pend=null; scrEditor(p,ST); }); }; } }
    function readForm(){ const g=id=>$(id); if(g('e-t')) ST.t=g('e-t').value.trim(); if(g('e-d')) ST.d=g('e-d').value.trim(); document.querySelectorAll('[data-el]').forEach(x=>{ ST.elo[+x.dataset.el]=Math.round(+x.value||0); }); if(g('e-fail')) ST.fail=Math.round(+g('e-fail').value||0); if(g('e-rew')) ST.rew=Math.max(1,Math.min(5,Math.round(+g('e-rew').value||1))); if(g('e-o')) ST.o=Math.round(+g('e-o').value||0); if(g('e-min')) ST.min=Math.max(0,Math.round(+g('e-min').value||0)); }
    function goMode2(){ const e=check(); if(e){ toast('⚠️ '+e,4500); ST.mode=1; draw(); return; } ST.mode=2; ST.pend=null; draw(); }
    function initMoves(bd){ const E=ChessEngine(); E.load(fenOf()); const ply=ST.lfin?0:ST.seq.length;
      for(let k=0;k<ply;k++){ const m=E.moves().find(x=>E.uci(x.m)===ST.seq[k]); if(!m) break; E.make(m.m); }
      bd.cells=E.cells(); bd.flip=ST.turn<0; bd.check=E.inCheck()?findKing(bd.cells,E.turn()):-1; let sel=-1; const mv=E.moves(); bd.render();
      const pend=$('e-pend'); const humanPly=ply%2===0;
      const showPend=()=>{ if(!ST.pend){ pend.innerHTML='<small style="opacity:.75">'+(humanPly?'Tippe auf eine Figur und dann auf das Zielfeld.':'Jetzt: die <b>Antwort des Gegners</b> spielen (oder 🤖 vorschlagen lassen).')+'</small>'+(humanPly?'':'<button class="zc-btn b" id="p-ai" style="margin:4px 0 0">🤖 Beste Verteidigung vorschlagen</button>'); const ab=$('p-ai'); if(ab) ab.onclick=()=>{ ab.textContent='🤔 …'; const fen=E.fen(); const ap=l=>{ if(!l||!l.length||S.ed!==ST) return; ST.pend=l[0][0]; const m=E.moves().find(x=>E.uci(x.m)===ST.pend); if(m){ bd.last=[m.f,m.t]; bd.hint=[m.f,m.t]; bd.render(); } showPend(); };
            wkCall('an',fen,{depth:4,ms:2500},d=>ap(d&&d.r&&d.r.list),()=>setTimeout(()=>{ try{ const X=ChessEngine(); X.load(fen); ap(X.analyse({depth:3,ms:1500}).list); }catch(e){} },30)); }; return; }
        const un=mvTxt(ST.pend);
        if(!humanPly) pend.innerHTML='<div style="font-weight:900">🤖 Antwort: '+un+'</div><button class="zc-btn" id="p-rep" style="margin:4px 0 0">▶ Antwort speichern</button><button class="zc-btn g" id="p-no" style="margin-top:4px">Abbrechen</button>';
        else pend.innerHTML='<div style="font-weight:900">Zug: '+un+'</div>'+(ply===0?'<button class="zc-btn" id="p-ok" style="margin:4px 0 0">✅ Richtig (1-Zug-Rätsel / weitere Lösung)</button><button class="zc-btn b" id="p-rec" style="margin:4px 0 0">▶ Richtig – Linie aufnehmen (mehrzügig)</button><button class="zc-btn o" id="p-near" style="margin:4px 0 0">🔁 Fast richtig</button>':'<button class="zc-btn" id="p-fin" style="margin:4px 0 0">✅ Richtig – Linie fertig</button><button class="zc-btn b" id="p-rec" style="margin:4px 0 0">▶ Richtig – es geht weiter</button>')+'<button class="zc-btn g" id="p-no" style="margin-top:4px">Abbrechen</button>';
        const addList=(arr)=>{ const other=arr===ST.sol?ST.near:ST.sol; const k=other.indexOf(ST.pend); if(k>=0) other.splice(k,1); if(!arr.includes(ST.pend)) arr.push(ST.pend); ST.pend=null; draw(); };
        const q=id=>$(id); if(q('p-no')) q('p-no').onclick=()=>{ ST.pend=null; draw(); };
        if(q('p-ok')) q('p-ok').onclick=()=>addList(ST.sol); if(q('p-near')) q('p-near').onclick=()=>addList(ST.near);
        if(q('p-rep')) q('p-rep').onclick=()=>{ ST.seq.push(ST.pend); ST.pend=null; draw(); };
        if(q('p-rec')) q('p-rec').onclick=()=>{ const u=ST.pend; if(ply===0){ ST.seq=[u]; ST.lfin=false; const k=ST.near.indexOf(u); if(k>=0) ST.near.splice(k,1); ST.sol=[u].concat(ST.sol.filter(x=>x!==u)); } else ST.seq.push(u); ST.pend=null; draw(); };
        if(q('p-fin')) q('p-fin').onclick=()=>{ ST.seq.push(ST.pend); ST.lfin=true; ST.pend=null; if(!ST.sol.includes(ST.seq[0])) ST.sol.unshift(ST.seq[0]); draw(); toast('✔ Linie fertig ('+Math.ceil(ST.seq.length/2)+' Züge)',2500); }; }; showPend();
      bd.onclick=i=>{ const own=bd.cells[i]!==0&&(bd.cells[i]>0)===(E.turn()>0);
        if(sel>=0){ const ms=mv.filter(m=>m.f===sel&&m.t===i); if(ms.length){ const fin=m=>{ ST.pend=E.uci(m.m); sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; bd.last=[m.f,m.t]; bd.render(); showPend(); }; if(ms[0].p) promoAsk(E.turn(),pr=>{ const m=ms.find(x=>x.p===pr); if(m) fin(m); }); else fin(ms[0]); return; } }
        if(own){ sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]||((m.m>>20)&15)===2).map(m=>m.t); } else { sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; } bd.render(); }; }
    const lineExtra=()=>{ if(ST.seq.length<3||!ST.lfin) return {}; const E=ChessEngine(); E.load(fenOf()); for(const u of ST.seq){ const m=E.moves().find(x=>E.uci(x.m)===u); if(!m) return {}; E.make(m.m); } const mate=E.legal().length===0&&E.inCheck(); return mate?{seq:ST.seq,mate:(ST.seq.length+1)/2}:{seq:ST.seq}; };
    function doSave(){ const e=check(); if(e){ toast('⚠️ '+e,4500); return; } if(!ST.t){ toast('Bitte gib einen Titel ein (was ist zu tun?).',3500); ST.mode=1; draw(); return; } if(!ST.sol.length){ toast('Lege mindestens einen richtigen Zug fest.',3500); return; }
      if(ST.seq.length&&!ST.lfin&&ST.seq.length>1){ toast('Die mehrzügige Linie ist nicht fertig – beende sie mit „Linie fertig“ oder lösche sie.',4500); return; }
      const r=RT(); if(!r){ toast('Keine Cloud-Verbindung – Speichern nicht möglich.',3500); return; } const id=ST.id||('p'+Date.now());
      const o={t:ST.t,d:ST.d||'',f:fenOf(),sol:ST.sol,near:ST.near,elo:ST.elo,fail:ST.fail,rew:ST.rew,min:ST.min||0,o:ST.o,by:String(ZS.player||''),at:Date.now()}; Object.assign(o,lineExtra());
      r.ref('zoo_chess_puzzles/'+id).set(o).then(()=>{ toast('✅ Rätsel gespeichert!',2500); scrMenu(); }).catch(()=>toast('Speichern fehlgeschlagen.',3000)); }
    draw();
  }

  /* ═══ 8) Analyse nach der Partie: jeder eigene Zug bewertet + Erklärung ═══ */
  const ANM=['','Bauer','Springer','Läufer','Turm','Dame','König'], ADEIN=['','deinen Bauern','deinen Springer','deinen Läufer','deinen Turm','deine Dame','deinen König'], AEIN=['','einen Bauern','einen Springer','einen Läufer','einen Turm','eine Dame','einen König'], AVL=[0,1,3,3,5,9,0], asq=i=>String.fromCharCode(97+(i&7))+(8-(i>>3));
  const CLS={brill:['✨','Brillant','#ffd54f'],best:['⭐','Bester Zug','#81d4fa'],good:['✅','Gut','#a5d6a7'],inacc:['❓','Ungenau','#fff176'],mist:['❌','Fehler','#ffb74d'],blun:['💥','Patzer','#ef5350'],none:['•','Nicht bewertet','#bbb']};
  const fmtEv=v=>{ if(v>=28000) return '♚ Matt'; if(v<=-28000) return '♚ Matt gegen dich'; const x=Math.round(v/10)/10; return (x>0?'+':'')+String(x).replace('.',',')+' Bauern'; };
  function explain(fen,u,list,bk){
    const E=ChessEngine(); E.load(fen); const cells=E.cells(), mvs=E.moves(); const best=list[0], me=list.find(x=>x[0]===u);
    if(!me) return {cls:'none',loss:0,ev:best[1],txt:'Diese Stellung konnte auf diesem Gerät nicht ganz durchgerechnet werden.',bu:best[0],bn:''};
    const find=uu=>mvs.find(m=>E.uci(m.m)===uu), nm=uu=>{ const m=find(uu); return m?ANM[Math.abs(cells[m.f])]+' '+asq(m.f)+'–'+asq(m.t):uu; };
    const capOf=(c,x)=>c[x.t]?Math.abs(c[x.t]):(((x.m>>20)&15)===2?1:0);
    const gainOf=x=>{ const cap=capOf(cells,x); if(!cap) return 0; const att=Math.abs(cells[x.f]); E.make(x.m); const rec=E.moves().some(y=>y.t===x.t); E.undo(); return AVL[cap]-(rec?AVL[att]:0); };
    const sp=me[1], bs=best[1], loss=Math.max(0,bs-sp), bm=find(best[0]), pm=find(u);
    let hang=null; if(pm){ E.make(pm.m); const oc=E.cells(); let bg=0; for(const x of E.moves()){ const cap=capOf(oc,x); if(!cap) continue; const att=Math.abs(oc[x.f]); E.make(x.m); const rec=E.moves().some(y=>y.t===x.t); E.undo(); const g=AVL[cap]-(rec?AVL[att]:0); if(g>bg){ bg=g; hang={g,sq:x.t,cap}; } } E.undo(); if(bg<2) hang=null; }
    let bg=bm?gainOf(bm):0, bchk=false, bmate=false; if(bm){ E.make(bm.m); bchk=E.inCheck(); bmate=bchk&&E.legal().length===0; E.undo(); }
    let pg=pm?gainOf(pm):0;
    let cls,txt; const bestTxt='<b>'+esc(nm(best[0]))+'</b>';
    if(bs>=28000&&sp<28000){ const k=Math.round((30000-bs+1)/2); cls='blun'; txt='Matt verpasst! Mit '+bestTxt+' hättest du '+(k===1?'sofort matt gesetzt':'in '+k+' Zügen matt gesetzt')+'.'; }
    else if(sp<=-28000){ const k=Math.ceil((30000+sp)/2); cls='blun'; txt='Dieser Zug erlaubt Matt in '+k+(k===1?' Zug':' Zügen')+'! Besser war '+bestTxt+'.'; }
    else {
      cls=bk?'brill':loss<=15?'best':loss<=50?'good':loss<=120?'inacc':loss<=300?'mist':'blun';
      if(cls==='brill') txt=bk==='mate'?'Ein genialer stiller Zug: Er führt zu einem erzwungenen Matt.':'Ein brillantes Opfer! Du gibst Material her und bekommst dafür eine viel bessere Stellung.';
      else if(cls==='best'||cls==='good'){ if(sp>=28000){ const k=Math.round((30000-sp+1)/2); txt='Starker Zug – du setzt in '+k+(k===1?' Zug':' Zügen')+' matt!'; } else if(pg>=2){ txt='Du schlägst '+AEIN[Math.min(5,Math.max(1,capOf(cells,pm)))]+' und gewinnst Material.'; } else if(pm&&(E.make(pm.m),E.inCheck()&&(E.undo(),true)||(E.undo(),false))) txt='Ein gutes Schach, das den Gegner unter Druck setzt.'; else txt=cls==='best'?'Genau der Zug, den auch der Computer gewählt hätte.':'Ein guter Zug. Noch etwas stärker wäre '+bestTxt+' gewesen.'; }
      else { let why; if(hang&&hang.g>=2) why='Dadurch konnte der Gegner '+ADEIN[hang.cap]+' auf '+asq(hang.sq)+' '+(hang.g>=AVL[hang.cap]?'ungedeckt':'günstig')+' schlagen.'; else if(bmate) why='Mit '+bestTxt+' wäre sogar Matt möglich gewesen.'; else if(bg>=2) why='Mit '+bestTxt+' hättest du '+AEIN[Math.min(5,Math.max(1,capOf(cells,bm)))]+' gewonnen.'; else if(bchk) why='Das Schach mit '+bestTxt+' war stärker.'; else why='Besser war '+bestTxt+'.';
        txt=({inacc:'Ungenau. ',mist:'Fehler! ',blun:'Patzer! '})[cls]+why+(why.indexOf('Besser')<0&&why.indexOf(bestTxt)<0?' Besser war '+bestTxt+'.':'')+' <small>(Stellung danach ca. '+fmtEv(sp)+' statt '+fmtEv(bs)+')</small>'; } }
    return {cls,loss,ev:bs,txt,bu:best[0],bn:nm(best[0])};
  }
  function scrAnalysis(G){
    resetS(); const gen=S.gen; head('🔍 Analyse: '+G.npc.n,scrLevels);
    const E=ChessEngine(); if(G.start) E.load(G.start); else E.start(); const items=[]; G.hist.forEach((h,i)=>{ if(E.turn()===G.human) items.push({i,fen:E.fen(),u:E.uci(h.m),f:h.f,t:h.t}); E.make(h.m); });
    if(!items.length){ BODY.innerHTML='<div class="zc-card">Es gibt noch keine eigenen Züge zum Analysieren.</div>'; return; }
    BODY.innerHTML='<div class="zc-card" style="max-width:420px;margin:30px auto;text-align:center"><div style="font:900 1.1rem Arial">🔍 Ich analysiere deine Partie …</div><div id="za-p" style="margin-top:8px;font-weight:800">0 / '+items.length+'</div><div style="height:8px;background:rgba(255,255,255,.18);border-radius:6px;margin-top:8px;overflow:hidden"><div id="za-b" style="height:100%;width:0;background:#4fc3f7"></div></div><small style="opacity:.7;display:block;margin-top:8px">Jeder deiner Züge wird mit dem besten Zug verglichen.</small></div>';
    let k=0; const next=()=>{ if(!OV||S.gen!==gen) return; if(k>=items.length) return show(); const it=items[k], c=G.cache[it.fen]; const p=$('za-p'); if(p) p.textContent=k+' / '+items.length; const bb=$('za-b'); if(bb) bb.style.width=Math.round(k/items.length*100)+'%';
      if(c){ it.list=c; k++; setTimeout(next,0); return; }
      wkCall('an',it.fen,{depth:3,ms:1500},d=>{ if(!OV||S.gen!==gen) return; const l=d&&d.r&&d.r.list; it.list=l&&l.length?l:null; if(it.list&&d.r.done) G.cache[it.fen]=it.list; k++; setTimeout(next,0); },
        ()=>setTimeout(()=>{ try{ const X=ChessEngine(); X.load(it.fen); const r=X.analyse({depth:2,ms:700}); it.list=r.list.length?r.list:null; }catch(e){ it.list=null; } k++; next(); },20)); };
    next();
    function show(){ try{ harvest(G); award('ana1'); }catch(e){} items.forEach(it=>{ if(it.list){ const r=explain(it.fen,it.u,it.list,G.brk[it.i]); Object.assign(it,r); } else Object.assign(it,{cls:'none',loss:0,ev:0,txt:'Nicht bewertet.',bu:''}); });
      const rated=items.filter(x=>x.cls!=='none'); const acc=rated.length?Math.round(rated.reduce((a,x)=>a+100*Math.exp(-x.loss/220),0)/rated.length):0; const cnt={}; items.forEach(x=>cnt[x.cls]=(cnt[x.cls]||0)+1);
      try{ if(rated.length>=8&&acc>=90) award('acc90'); }catch(e){} let cur=Math.max(0,items.findIndex(x=>x.cls==='mist'||x.cls==='blun')); if(cur<0) cur=0; const bd=Board(); bd.flip=G.human<0;
      BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><div style="font:900 1.05rem Arial">🎯 Genauigkeit: '+acc+' %</div><div style="margin-top:4px;font-size:.8rem;font-weight:800">'+['brill','best','good','inacc','mist','blun'].filter(c=>cnt[c]).map(c=>CLS[c][0]+' '+cnt[c]+' '+CLS[c][1]).join(' · ')+'</div><svg id="za-g" viewBox="0 0 300 74" style="width:100%;margin-top:6px;background:rgba(0,0,0,.25);border-radius:8px;cursor:pointer"></svg><small style="opacity:.7">Stellungs-Bewertung für dich (oben = du stehst besser). Tippe in die Kurve.</small></div><div class="zc-card" id="za-c"></div>'
        +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="za-pv" style="margin:0">◀</button><button class="zc-btn g" id="za-nx" style="margin:0">▶</button></div><div style="display:flex;gap:6px"><button class="zc-btn o" id="za-er" style="margin:0">⏭ Nächster Fehler</button><button class="zc-btn b" id="za-hl" style="margin:0">⭐ Highlight</button></div></div></div>';
      $('zc-bw').appendChild(bd.el);
      const draw=()=>{ const it=items[cur], X=ChessEngine(); X.load(it.fen); bd.cells=X.cells(); bd.check=X.inCheck()?findKing(bd.cells,X.turn()):-1; bd.last=[it.f,it.t]; bd.hint=it.bu?[sqOf(it.bu.slice(0,2)),sqOf(it.bu.slice(2,4))]:[]; if(it.bu&&it.bu===it.u) bd.hint=[]; bd.render(); const cl=CLS[it.cls]; const mm=X.moves().find(m=>X.uci(m.m)===it.u); const pn=mm?ANM[Math.abs(bd.cells[mm.f])]+' '+asq(mm.f)+'–'+asq(mm.t):it.u;
        $('za-c').innerHTML='<div style="font:900 .78rem Arial;opacity:.8">Dein '+(Math.floor(it.i/2)+1)+'. Zug ('+(cur+1)+' von '+items.length+')</div><div style="font:900 1.05rem Arial;margin-top:2px">'+esc(pn)+'</div><div style="margin-top:5px;display:inline-block;background:'+cl[2]+';color:#222;border-radius:14px;padding:2px 10px;font:900 .8rem Arial">'+cl[0]+' '+cl[1]+'</div><div style="font-size:.86rem;margin-top:7px;line-height:1.4">'+it.txt+'</div><div style="font-size:.7rem;opacity:.75;margin-top:6px">🟨 dein Zug'+(bd.hint.length?' · 🟦 bester Zug':'')+' · Stellung davor: '+fmtEv(it.ev)+'</div>';
        const g=$('za-g'); const W=300,H=74,n=items.length, xs=i=>n===1?150:10+280*i/(n-1), ys=v=>H/2-Math.max(-600,Math.min(600,v))/600*(H/2-6);
        g.innerHTML='<line x1="0" x2="300" y1="'+H/2+'" y2="'+H/2+'" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 3"/><polyline fill="none" stroke="#4fc3f7" stroke-width="2" points="'+items.map((x,i)=>xs(i)+','+ys(x.ev)).join(' ')+'"/>'+items.map((x,i)=>'<circle cx="'+xs(i)+'" cy="'+ys(x.ev)+'" r="'+(i===cur?5:(x.cls==='mist'||x.cls==='blun'||x.cls==='brill')?3.5:2)+'" fill="'+CLS[x.cls][2]+'" stroke="'+(i===cur?'#fff':'none')+'" stroke-width="2"/>').join('');
        g.onclick=e=>{ const r=g.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width*300; let bi=0,bd2=1e9; items.forEach((_,i)=>{ const d=Math.abs(xs(i)-x); if(d<bd2){ bd2=d; bi=i; } }); cur=bi; draw(); }; };
      $('za-pv').onclick=()=>{ cur=(cur-1+items.length)%items.length; draw(); }; $('za-nx').onclick=()=>{ cur=(cur+1)%items.length; draw(); };
      const jump=pred=>{ for(let d=1;d<=items.length;d++){ const j=(cur+d)%items.length; if(pred(items[j])){ cur=j; draw(); return; } } toast('Nichts weiter gefunden.',1800); };
      $('za-er').onclick=()=>jump(x=>x.cls==='mist'||x.cls==='blun'); $('za-hl').onclick=()=>jump(x=>x.cls==='brill'||(x.cls==='best'&&(x.ev>=28000||/gewinnst|setzt/.test(x.txt))));
      draw(); }
  }

  /* ═══ 9) Coach & Gegner-Persönlichkeit ═══ */
  const COACH=[{"id": "baerbel", "e": "🐻", "n": "Bärbel", "d": "Sanft und ermutigend – lobt viel und tröstet bei Fehlern.", "off": -1, "L": {"brill": ["Wow, das war wunderschön! Ich bin so stolz auf dich! ✨", "Ein Opfer – und was für eins! Bravo!", "Das war ganz große Kunst, mein Schatz!"], "best": ["Genau so! Das ist der beste Zug.", "Prima, das hätte ich auch gespielt.", "Sehr gut gesehen!"], "good": ["Schöner Zug, gut gemacht.", "Das passt, mach weiter so!", "Solide und sicher 👍"], "inacc": ["Hm, geht schon. Es gab etwas Besseres: {b}. Nicht schlimm!", "Ein bisschen ungenau, aber keine Sorge.", "Fast! Probier beim nächsten Mal {b}."], "mist": ["Oje, das war ein Fehler. Besser wäre {b} gewesen – aber du lernst ja!", "Kopf hoch! Mit {b} wäre es besser gelaufen.", "Das kann passieren. Schau mal nach {b}."], "blun": ["Autsch! Das war ein Patzer. Atme durch, du schaffst das! (Besser: {b})", "Oh nein … aber gib nicht auf! {b} war der Zug.", "Nicht schlimm, Fehler gehören dazu. Merk dir {b}."], "cap": ["Du schlägst {a} – gut gemacht!", "Ein Schlag auf {s}. Schön!", "Material gewonnen, prima!"], "chk": ["Schach! Der Gegner muss aufpassen.", "Schach – nett gemacht!", "Und Schach!"], "cast": ["Rochade! Dein König ist jetzt sicher.", "Gute Idee, den König in Sicherheit zu bringen.", "Rochade – so mag ich das."], "promo": ["Umwandlung! Dein Bauer ist ganz groß geworden! 🎉", "Wunderbar, eine neue Figur!", "Der Bauer hat es geschafft!"], "open": ["Hallo! Ich schaue dir zu. Viel Spaß – und denk an die Mitte!", "Los geht’s! Ich drücke dir die Daumen.", "Bereit? Entwickle erst deine Figuren!"], "ai_cap": ["Oje, {n} ist weg. Nicht ärgern!", "Auf {s} wurde geschlagen. Schau, ob du zurückschlagen kannst.", "Hm, schade um {n}."], "ai_chk": ["Schach! Ganz ruhig, wie kannst du dich retten?", "Du stehst im Schach – schau alle Möglichkeiten an.", "Achtung, Schach!"], "ai": ["Mal sehen, was der Gegner vorhat …", "Interessanter Zug. Schau, was er bedroht.", "Dein Gegner zieht. Bleib wachsam!"], "win": ["Gewonnen!! Ich bin so stolz auf dich! 🎉", "Matt! Das hast du toll gemacht!", "Super Partie, Gratulation!"], "lose": ["Nicht traurig – du lernst bei jeder Partie. Schau dir die Analyse an!", "Das war knapp. Nächstes Mal klappt’s!", "Verloren, aber du bleibst dran – das ist wichtig."], "draw": ["Remis – auch das ist ein guter Kampf.", "Unentschieden, das ist okay.", "Keiner hat gewonnen – schön gekämpft."], "hint1": ["Hmm, ich glaube, wir sollten {a} ziehen …", "Tipp: Es geht um {a}.", "Denk mal an {a}!"], "hint2": ["Sie steht auf {s}. Wohin darf sie?", "Die Figur auf {s} ist wichtig!", "Ich glaube, es ist die Figur auf {s}."], "hint3": ["Ich zeige dir den Zug: {b}. Probier ihn aus!", "Der Zug ist {b}. Du schaffst das!", "Hier: {b}."], "puz_ok": ["Das haben wir zusammen geschafft! 🎉", "Super gelöst, du bist toll!", "Richtig! Ein tolles Team!"], "puz_bad": ["Fast! Probier es noch mal, ich helfe dir.", "Das war es nicht, aber du bist nah dran. Brauchst du einen Tipp?", "Kein Problem, nochmal!"], "puz_intro": ["Schau mal, ich habe ein Rätsel für uns! Wir lösen es zusammen.", "Ich habe etwas Kniffliges gefunden. Denken wir gemeinsam!", "Für uns beide: ein Rätsel! Tipps bekommst du bei mir."]}}, {"id": "falk", "e": "🦅", "n": "Kommandant Falk", "d": "Streng und direkt – sagt dir klar, was falsch war.", "off": 1, "L": {"brill": ["Hervorragend! Das nenne ich Kampfgeist!", "Ein Opfer mit Plan. Respekt, Soldat!", "Brillant. Genau so wird gewonnen!"], "best": ["Korrekt. Weiter so.", "Richtig. Das war der beste Zug.", "Gut. Konzentriert bleiben."], "good": ["Akzeptabel. Aber es geht noch besser.", "Solide. Nicht nachlassen.", "In Ordnung."], "inacc": ["Ungenau! {b} war präziser.", "Schlampig. Besser: {b}.", "Das war nicht optimal. Merke dir {b}."], "mist": ["Fehler! {b} musste es sein. Konzentration!", "Das kostet dich. {b} war richtig.", "Unnötig. Hier war {b} Pflicht."], "blun": ["Patzer! Das darf nicht passieren. {b}!", "Schwerer Fehler. Sofort analysieren! ({b})", "Inakzeptabel. Der Zug war {b}."], "cap": ["Du schlägst {a}. Gut so.", "Material gewonnen. Weiter.", "Schlag auf {s}. Zielstrebig."], "chk": ["Schach. Drück ihn weiter.", "Schach – Druck aufbauen!", "Schach! Nicht lockerlassen."], "cast": ["Rochade. Pflicht!", "König in Sicherheit. Gut.", "Rochade – richtig."], "promo": ["Umwandlung. Jetzt ist es entschieden!", "Bauer durchgebracht. Stark.", "Neue Figur. Nutze sie!"], "open": ["Antreten! Kontrolliere die Mitte.", "Konzentration. Keine Eröffnungsfehler!", "Los. Zeig, was du kannst."], "ai_cap": ["Verlust: {n}. Zurückholen!", "Du verlierst {n}. Das darf nicht sein.", "Achtung: {n} weg. Reagiere!"], "ai_chk": ["Schach! Reagiere sofort.", "Du stehst im Schach. Prüfe jede Antwort!", "Schach. Keine Panik, Zug für Zug."], "ai": ["Der Gegner zieht. Beobachte seinen Plan.", "Aufpassen: Was bedroht er?", "Analysiere seine Absicht."], "win": ["Sieg! Verdient. Weiter trainieren.", "Matt. Saubere Arbeit.", "Gewonnen. Das war diszipliniert."], "lose": ["Verloren. Analysiere die Fehler – sofort!", "Niederlage. Daraus lernst du mehr als aus einem Sieg.", "Das reicht nicht. Nochmal!"], "draw": ["Remis. Da war mehr drin.", "Unentschieden. Hätte besser sein können.", "Remis. Akzeptabel."], "hint1": ["Denk nach. Ich würde {a} ziehen.", "Hinweis: Es geht um {a}.", "Klartext: {a}."], "hint2": ["Die Figur steht auf {s}.", "Schau auf {s}!", "Das Feld ist {s}."], "hint3": ["Der Zug: {b}. Ausführen!", "{b}. Los!", "Befehl: {b}."], "puz_ok": ["Gelöst. Gute Teamarbeit.", "Richtig. Nächstes!", "Aufgabe erfüllt."], "puz_bad": ["Falsch. Nochmal, konzentriert.", "Nein. Denk genauer nach.", "Das war es nicht. Neuer Versuch!"], "puz_intro": ["Aufgabe für uns beide. Konzentration!", "Neues Rätsel. Wir lösen es gemeinsam.", "Antreten zum Rätsel – ich helfe, wenn nötig."]}}, {"id": "paul", "e": "🦜", "n": "Quatsch-Paul", "d": "Lustig und verrückt – macht Witze zu jedem Zug.", "off": 0, "L": {"brill": ["WAAAS?! Das war ja Wahnsinn! 🤯", "Ein Opfer?! Du Verrückter, ich liebe es!", "Boom! Hollywood hat angerufen!"], "best": ["Bingo! Wie ein Profi, quak!", "Der Computer nickt anerkennend 🤖", "Treffer, versenkt!"], "good": ["Nicht schlecht, Specht!", "Das sah gut aus, wie ein Papagei im Anzug.", "Jawoll, schicker Zug!"], "inacc": ["Hihi, ein bisschen wackelig. {b} wäre cooler gewesen.", "Naja, geht so – {b} hätte geglitzert!", "Fast, aber {b} hat mehr Glitzer."], "mist": ["Ups! Das war ein Bock. Probier {b} nächstes Mal!", "Huch, die Figur hatte keine Lust. {b} bitte!", "Aua-ha! {b} war der Plan."], "blun": ["KRACH! Das war ein Totalschaden 💥 {b}!", "Oh nein, oh nein, oh nein! {b}!!", "Das Schachbrett hat gerade gelacht. {b} wäre es gewesen."], "cap": ["Mampf! {a} gefuttert 😋", "Nom nom, {a} weg!", "Schlag auf {s}, platsch!"], "chk": ["Schach, Schach, Schachtelhalm!", "Buh! Schach!", "Der König erschrickt 😱"], "cast": ["Rochade! Der König zieht ins Haus 🏠", "Turm und König tauschen die Wohnung!", "Tüdelü, Rochade!"], "promo": ["Der Bauer wird befördert! Gehaltserhöhung! 💰", "Hurra, ein neues Spielzeug!", "Umwandlung – Abrakadabra!"], "open": ["Hallo Welt, quak! Los geht’s!", "Spielen wir Schach oder Schach-Chaos? Beides!", "Tadaaa! Die Partie beginnt!"], "ai_cap": ["Mampf – {n} ist weg! Räche dich!", "Ups, {n} wurde gefuttert.", "Tschüss, {n}! 👋"], "ai_chk": ["Hilfe, Schach! Renn, König, renn!", "Der König bekommt Gänsehaut!", "Schach! Nicht in Ohnmacht fallen!"], "ai": ["Hmmm, was kocht der Gegner da?", "Ich rieche einen Plan … oder Suppe.", "Er zieht, wir staunen."], "win": ["GEWONNEN!!! Konfetti!! 🎉🎉", "Matt, du Held! Party!", "Hurra, du hast ihn plattgemacht!"], "lose": ["Autsch, das war ein Rums. Nächste Runde, ich bring Kekse!", "Verloren, aber wir sind trotzdem cool.", "Haha, das Brett hat gewonnen. Revanche!"], "draw": ["Remis! Keiner gewinnt, alle essen Kuchen 🍰", "Unentschieden, wie langweilig-schön!", "Patt-ata-patt, remis!"], "hint1": ["Psst! Ich schätze, wir ziehen {a}!", "Mein Federkleid sagt: {a}!", "Flüstertipp: {a}."], "hint2": ["Sie wohnt auf {s}!", "Schau mal auf {s}, da blinkt was!", "Feld {s} ist verdächtig …"], "hint3": ["Okay, okay: {b}! 🦜", "Hier: {b}. Nicht weitersagen!", "{b} – tadaaa!"], "puz_ok": ["Jaaa! Wir sind ein geniales Team! 🎉", "Gelöst! High five 🖐", "Richtig! Ich tanze gleich!"], "puz_bad": ["Hoppla, falsch! Aber wir probieren’s nochmal!", "Nope! Fast ein Volltreffer!", "Daneben – wie ein Pinguin im Flug!"], "puz_intro": ["Ich hab was Knackiges für uns! Wir lösen das zusammen!", "Rätselzeit! Ich helfe dir, versprochen.", "Schau, ein Rätsel! Mal sehen, wer’s zuerst sieht!"]}}], OQ={"shy": {"open": ["Oh… hallo. Ich bin ein bisschen nervös.", "Sei bitte nett zu mir!"], "cap": ["Hihi, ich hab was erwischt!", "Oh, das war Glück!"], "chk": ["Äh… Schach? Entschuldigung!", "Huch, das ist ja Schach!"], "win": ["Wirklich? Ich hab gewonnen?!", "Oh, das war Glück, ehrlich!"], "lose": ["Puh, du bist gut! Gut gespielt.", "Okay… ich übe weiter."]}, "nice": {"open": ["Hallo! Auf ein faires Spiel!", "Viel Spaß, ich freu mich!"], "cap": ["Danke für die Figur!", "Das nehme ich gern."], "chk": ["Schach, aber ganz freundlich!", "Und Schach – sorry!"], "win": ["Gutes Spiel! Revanche?", "Das war knapp, danke!"], "lose": ["Glückwunsch, toll gespielt!", "Du warst besser, Respekt."]}, "cool": {"open": ["Na dann, zeig mal, was du hast.", "Locker bleiben, Partie läuft."], "cap": ["Kleiner Preis für mich.", "Danke fürs Geschenk."], "chk": ["Schach. Easy.", "Tja, Schach."], "win": ["Hab ich dir doch gesagt.", "Gewonnen. Wie erwartet."], "lose": ["Okay, das saß. Respekt.", "Nächstes Mal bin ich dran."]}, "proud": {"open": ["Du wagst es, gegen mich zu spielen?", "Das wird kurz."], "cap": ["Noch eine Figur für mich!", "Du schenkst mir alles."], "chk": ["Schach! Zittere!", "Schach – und gleich ist Schluss!"], "win": ["Wie erwartet. Niemand schlägt mich!", "Du hattest keine Chance."], "lose": ["Unmöglich! Das… war Zufall!", "Na gut, du hast es verdient. Diesmal."]}, "wise": {"open": ["Uhu. Ein Spiel beginnt mit Geduld.", "Setz dich. Wir haben Zeit."], "cap": ["Hm. Ein kleiner Gewinn.", "Material ist Wissen."], "chk": ["Schach. Überlege gut.", "Der König steht im Schach."], "win": ["Erfahrung schlägt Eile.", "Lerne aus diesem Spiel."], "lose": ["Gut. Du hast viel gelernt.", "Respekt. Ich gratuliere."]}, "robot": {"open": ["BEEP. Partie initialisiert.", "Berechne Zugfolgen …"], "cap": ["Material +1. Bewertung steigt.", "Schlag registriert."], "chk": ["Schach. Berechne Matt.", "WARNUNG: Königsangriff."], "win": ["Sieg berechnet. Wahrscheinlichkeit: 100 %.", "Matt. Analyse abgeschlossen."], "lose": ["FEHLER. Neu berechnen …", "Niederlage. Lerne dazu."]}}, NTY={"piepsi": "shy", "hans": "shy", "lena": "nice", "max": "nice", "fiona": "nice", "tim": "cool", "kira": "cool", "leo": "cool", "wolf": "proud", "hai": "proud", "drago": "proud", "mischa": "proud", "eule": "wise", "robo": "robot"};
  const POOL=["8/5k2/1R6/3K4/7p/3Q3p/8/8|d3h7 f7e8 b6b8", "7k/B7/Q6p/8/1p3K2/8/8/8|a6g6 h6h5 a7d4", "6k1/3p3p/R7/K3pQ2/8/8/8/8|f5d7 g8f8 a6a8", "3Q4/1k5p/4R3/8/3p4/6K1/4r3/8|e6b6 b7a7 d8b8", "8/k7/2Q5/5K2/4R3/8/2p4p/3r4|e4a4 a7b8 a4a8", "R7/4k3/1P5p/1p4p1/4K3/5p2/2Q5/8|e4e5 e7d7 c2c7", "1Q6/6kp/3P4/3K1R2/8/8/1p6/8|b8f8 g7g6 f8f6", "3k4/8/pp2Q3/3p4/2P4R/8/K3p3/8|h4h7 d5c4 e6d7", "1k6/5P2/8/6Qp/8/1p5R/4K3/8|g5e7 b8a8 f7f8q", "k7/8/4B1p1/3pK3/3Q4/8/8/8|d4b6 g6g5 e6d5", "k7/2p5/8/7R/p7/6K1/8/2Q5|c1c7 a4a3 h5h8", "2k5/5R2/7p/1n6/8/1p2K3/1P6/5Q2|f1b5 c8d8 b5b8", "7Q/5p2/k7/8/7p/1K6/3r1B2/8|h8a8 a6b5 a8a4", "1B3k1N/7p/8/6Q1/3p4/p7/6Kp/8|b8d6 f8e8 g5e7", "k7/4p3/3N4/6p1/7B/3K4/3Q4/8|d2g2 a8b8 g2b7", "1k6/8/7p/1P6/2p3R1/1p6/4K1Q1/8|g4g7 b8c8 g2a8", "7k/P7/1p6/5Q2/3p4/8/4K3/8|a7a8q h8g7 a8f8", "5k2/8/4B1p1/1K6/3Q3p/1N6/8/8|d4d7 g6g5 d7f7", "2k5/Q3p3/4R3/8/2pK4/3p4/8/8|e6e7 c8d8 a7c7", "8/n1p2R1p/7k/8/8/8/4Q1K1/8|e2g4 a7c8 f7f6", "2k5/5p1r/6B1/3N4/1Q1K4/8/6p1/8|g6f5 c8d8 b4b8", "8/1p6/1p4k1/2pQ4/1p2K1N1/B7/8/8|a3b2 b6b5 d5f5", "3k4/8/4P3/p3Q3/1R6/3pn3/7K/8|e5d6 d8c8 d6b8", "8/p2Q4/7k/K1R5/1p6/8/3p4/8|d7g4 d2d1q c5h5", "6k1/8/R7/3p4/1K6/2p4p/4R3/8|e2e7 g8f8 e7c7 f8e8 a6a8", "2k5/6P1/8/R2K2P1/4p3/8/6n1/8|d5c6 c8d8 g7g8q d8e7 a5a7", "k3N3/8/2p5/8/8/2Q1K3/n7/8|c3c6 a8b8 e8d6 b8a7 c6b7", "8/4P3/p3p1kp/8/8/8/5QK1/8|e7e8q g6g5 e8e6 a6a5 e6f5", "k7/8/6Q1/8/3N1p2/8/7K/8|g6b6 f4f3 d4c6 f3f2 b6a7", "6Q1/3P4/3k4/8/8/2pK4/8/8|d7d8q d6e5 d8d5 e5f6 g8f7", "6k1/8/P7/7p/3Q4/8/8/2K5|d4d7 g8f8 a6a7 f8g8 a7a8q", "4k3/1Q6/8/2P5/p5K1/8/8/8|g4f5 e8d8 f5e6 d8e8 b7a8"];
  const NOM=['','ein Bauer','ein Springer','ein Läufer','ein Turm','eine Dame','ein König'];
  const coachOf=()=>COACH.find(x=>x.id===cs().coach)||null;
  const pk=a=>a&&a.length?a[Math.floor(Math.random()*a.length)]:'';
  const fl=(t,o)=>String(t).replace(/\{(\w)\}/g,(m,k)=>o&&o[k]!==undefined?o[k]:'');
  const bubble=(id,av,name,txt)=>{ const el=$(id); if(!el||!txt) return; el.style.display=''; el.innerHTML='<span class="av">'+av+'</span><span><b>'+esc(name)+'</b><br>'+esc(txt)+'</span>'; };
  function coachSay(k,o,force){ const co=coachOf(); if(!co||(cs().cmute&&!force)) return; bubble('zc-cb',co.e,co.n,fl(pk(co.L[k]),o)); }
  function oppSay(k){ const n=S.npc; if(!n||n.coachy||cs().cmute) return; const t=OQ[NTY[n.id]||'cool']; if(t&&t[k]) bubble('zc-ob',n.e,n.n,pk(t[k])); }
  function commentHuman(m,br){ const {E}=S; const fen=E.fen(), u=E.uci(m.m), cells=E.cells(); const capC=cells[m.t]?Math.abs(cells[m.t]):(((m.m>>20)&15)===2?1:0), mover=Math.abs(cells[m.f]), fg=(m.m>>20)&15;
    let cls=null,bn=''; if(S.an&&S.an.fen===fen){ const r=explain(fen,u,S.an.list,br?br.kind:null); cls=r.cls; bn=r.bn||''; }
    E.make(m.m); const chk=E.inCheck(); E.undo(); const o={a:AEIN[capC]||'',s:asq(m.t),b:bn,p:ANM[mover]}; let k;
    if(cls==='brill'||cls==='blun'||cls==='mist'||cls==='inacc') k=cls; else if(fg===4||fg===8) k='cast'; else if(m.p) k='promo'; else if(chk) k='chk'; else if(capC) k='cap'; else if(cls==='best'||cls==='good') k=cls; else k='good';
    return {k,o}; }
  function commentAI(m){ const {E}=S; const cells=E.cells(); const capC=cells[m.t]?Math.abs(cells[m.t]):(((m.m>>20)&15)===2?1:0); E.make(m.m); const chk=E.inCheck(); E.undo(); return {capC,chk,s:asq(m.t)}; }
  function aiSay(ai){ if(!ai) return; if((ai.chk||ai.capC)&&Math.random()<.5) oppSay(ai.chk?'chk':'cap'); }
  function coachPuz(){ const i=Math.floor(Math.random()*POOL.length); const [fen,sq]=POOL[i].split('|'); const seq=sq.split(' '), mate=Math.ceil(seq.length/2);
    return {id:'cp'+i,t:'Coach-Rätsel: Matt in '+mate,d:'Weiß ist am Zug und setzt in '+mate+' Zügen matt. Dein Coach hilft dir mit Tipps!',f:fen+' w - - 0 1',sol:[seq[0]],seq,mate,near:[],elo:[0,0,0,0],fail:0,rew:1,coach:1}; }
  function coachReward(){ const z=zoo()||LOCAL; const d=dayKey(); if(!z.chessC||z.chessC.d!==d) z.chessC={d,n:0}; if(z.chessC.n>=5) return ' · (heute keine Coach-MT mehr)'; z.chessC.n++; const mt=Math.max(1,Math.round(rebBase()*.004)); giveMT(mt); return ' · 🪙 +'+price(mt)+' MT'; }
  function coachHint(){ const {E,bd,p}=S; if(S.finished||S.wait) return; const seq=p.seq&&p.seq.length>2?p.seq:null; const ply=S.ply||0; let u=null;
    if(!seq) u=(p.sol||[])[0]; else if(S.onSeq!==false) u=ply===0?(p.sol||[])[0]:seq[ply];
    if(!u){ bubble('zc-cb',(coachOf()||{e:'🎓'}).e,(coachOf()||{n:'Coach'}).n,'Du gehst gerade einen eigenen Weg – ich glaube an dich, such den Mattzug selbst!'); return; }
    if(S.hk!==ply){ S.hk=ply; S.hn=0; } S.hn++; const mm=E.moves().find(x=>E.uci(x.m)===u); if(!mm) return; const pc=Math.abs(bd.cells[mm.f]);
    const o={a:AEIN[pc],s:asq(mm.f),b:ANM[pc]+' '+asq(mm.f)+'–'+asq(mm.t)};
    if(S.hn===1) coachSay('hint1',o,1); else if(S.hn===2){ bd.hint=[mm.f]; bd.render(); coachSay('hint2',o,1); } else { bd.hint=[mm.f,mm.t]; bd.render(); coachSay('hint3',o,1); } }
  function scrCoachPick(first){
    resetS(); head('🎓 Wähle deinen Coach',first?null:scrLevels); const c=cs();
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card" style="text-align:center">Dein Coach löst Rätsel mit dir, spielt gegen dich und kommentiert jeden Zug. Du kannst ihn jederzeit stummschalten oder wechseln.</div>'
      +COACH.map(co=>'<button class="zc-btn g zc-lv" data-co="'+co.id+'" style="'+(c.coach===co.id?'border:2px solid #ffd54f;':'')+'"><span class="i" style="font-size:2rem">'+co.e+'</span><span style="flex:1"><b>'+esc(co.n)+'</b><small>'+esc(co.d)+'</small><small style="font-style:italic;opacity:.9">„'+esc(co.L.open[0])+'“</small></span></button>').join('')
      +'<button class="zc-btn g" data-co="none" style="margin-top:8px">🚫 Ohne Coach spielen</button></div>';
    BODY.querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>{ c.coach=b.dataset.co; save(); if(first||c.coach==='none') scrLevels(); else scrCoachMenu(); }); }
  function scrCoachMenu(){
    const co=coachOf(); if(!co){ scrCoachPick(false); return; } resetS(); head('🎓 Coach-Training',scrLevels); const c=cs(); const ni=Math.max(0,Math.min(NPC.length-1,recIdx(c.elo)+co.off)); const r=NPC[ni].r;
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card" style="display:flex;gap:10px;align-items:center"><span style="font-size:2.4rem">'+co.e+'</span><span><b>'+esc(co.n)+'</b><br><small style="opacity:.85">'+esc(co.d)+'</small></span></div><div id="zc-cb" class="zc-say"></div>'
      +'<button class="zc-btn" id="cm-pz"><span class="i">🧩</span><span><b>Rätsel gemeinsam lösen</b><small>'+esc(co.n)+' stellt ein Matt-Rätsel, du bekommst Tipps – ohne Elo-Risiko</small></span></button>'
      +'<button class="zc-btn b" id="cm-gm"><span class="i">♟️</span><span><b>Gegen '+esc(co.n)+' spielen</b><small>Spielt etwa auf Elo '+r+' und kommentiert jeden Zug (echte Elo!)</small></span></button>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="cm-mu" style="margin:6px 0 0">'+(c.cmute?'🔇 Kommentare: aus':'🔊 Kommentare: an')+'</button><button class="zc-btn g" id="cm-ch" style="margin:6px 0 0">👥 Coach wechseln</button></div></div>';
    coachSay('open',null,1);
    $('cm-pz').onclick=()=>scrPuzzle(coachPuz(),false,scrCoachMenu); $('cm-gm').onclick=()=>scrGame(ni,{coach:1});
    $('cm-mu').onclick=()=>{ c.cmute=!c.cmute; save(); scrCoachMenu(); }; $('cm-ch').onclick=()=>scrCoachPick(false); }

  /* ═══ 10) Fehler-Trainer · Endspiel-Training · Handicap ═══ */
  const HC={q:{n:'Dame',pts:500},r:{n:'Turm',pts:350},b:{n:'Läufer',pts:250},n:{n:'Springer',pts:250},p:{n:'Bauer',pts:120}};
  const hcPts=()=>{ const h=cs().hc; return h&&HC[h]?HC[h].pts:0; };
  function hcFen(k,h){ const opBlack=h>0; let b=(opBlack?'rnbqkbnr':'RNBQKBNR').split(''), p=(opBlack?'pppppppp':'PPPPPPPP').split(''); let cast='KQkq';
    if(k==='q') b[3]='.'; else if(k==='r'){ b[0]='.'; cast=opBlack?'KQk':'Kkq'; } else if(k==='b') b[2]='.'; else if(k==='n') b[1]='.'; else if(k==='p') p[5]='.';
    const cp=a=>a.join('').replace(/\.+/g,m=>m.length); const mine=opBlack?'PPPPPPPP/RNBQKBNR':'pppppppp/rnbqkbnr'; 
    const fen=opBlack?cp(b)+'/'+cp(p)+'/8/8/8/8/'+mine+' w '+cast+' - 0 1':'rnbqkbnr/pppppppp/8/8/8/8/'+cp(p)+'/'+cp(b)+' w '+cast+' - 0 1'; return fen; }
  function harvest(G){ const c=cs(); c.mis=c.mis||[]; const E=ChessEngine(); if(G.start) E.load(G.start); else E.start(); let n=0;
    G.hist.forEach(h=>{ if(E.turn()===G.human){ const fen=E.fen(), l=G.cache&&G.cache[fen]; if(l&&l.length){ const u=E.uci(h.m), me=l.find(x=>x[0]===u); if(me){ const loss=l[0][1]-me[1]; if(loss>=200&&l[0][1]>-300&&l[0][0]!==u&&!c.mis.some(x=>x.f===fen)){ c.mis.push({f:fen,u:l[0][0],s:l[0][1],l:Math.min(loss,3000),n:(G.npc&&G.npc.n)||'',t:Date.now()}); n++; } } } } E.make(h.m); });
    if(c.mis.length>25) c.mis=c.mis.slice(-25); if(n) save(); }
  function misPuz(){ const l=cs().mis||[]; if(!l.length) return null; const x=l[Math.floor(Math.random()*l.length)];
    return {id:'mis'+x.t,t:'Fehler-Trainer',d:'Hier hast du '+(x.n?'gegen '+x.n+' ':'')+'einen Fehler gemacht ('+(x.l>=2900?'Matt verpasst oder große Figur verloren':'ca. '+String(Math.round(x.l/10)/10).replace('.',',')+' Bauern verschenkt')+'). Finde den besten Zug!',f:x.f,sol:[x.u],near:[],elo:[0,0,0,0],fail:0,rew:1,mis:1,bs:x.s}; }
  function verifyEq(fen,u,bs,cb){ const chk=l=>{ const e=l&&l.find(x=>x[0]===u); return !!(e&&e[1]>=l[0][1]-40); };
    wkCall('an',fen,{depth:3,ms:3000},r=>cb(chk(r&&r.r&&r.r.list)),()=>setTimeout(()=>{ try{ const X=ChessEngine(); X.load(fen); cb(chk(X.analyse({depth:2,ms:1500}).list)); }catch(e){ cb(false); } },30)); }
  function scrMis(){
    resetS(); head('🧠 Fehler-Trainer',scrLevels); const c=cs(); const n=(c.mis||[]).length;
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card"><div style="font:900 1.1rem Arial">🧠 Deine gesammelten Fehler: '+n+'</div><div style="font-size:.82rem;margin-top:6px;line-height:1.4">Nach jeder Partie merke ich mir deine größten Patzer. Hier bekommst du genau diese Stellungen als Rätsel zurück – finde diesmal den besten Zug! Auch gleichwertig gute Züge zählen. Gelöste Fehler verschwinden aus der Liste.</div></div>'
      +(n?'<button class="zc-btn" id="ms-go">▶ Fehler üben ('+n+')</button><button class="zc-btn g" id="ms-clr">🗑 Liste leeren</button>':'<div class="zc-card" style="opacity:.85">Noch nichts gesammelt. Spiele ein paar Partien – die Analyse läuft im Hintergrund mit. Wenn du einen großen Fehler machst, landet er hier.</div>')+'</div>';
    if(n){ $('ms-go').onclick=()=>scrPuzzle(misPuz(),false,scrLevels); $('ms-clr').onclick=()=>{ if(confirm('Alle gesammelten Fehler löschen?')){ cs().mis=[]; save(); scrMis(); } }; } }
  const ES=[
    {id:'kq',n:'Dame + König gegen König',f:'8/8/8/3k4/8/8/8/Q3K3 w - - 0 1',par:14,tip:'Treibe den König mit der Dame an den Rand – aber Vorsicht vor Patt! Dann hilft dein König.'},
    {id:'krr',n:'Zwei Türme: Leiter-Matt',f:'4k3/8/8/8/8/8/8/R3K2R w - - 0 1',par:4,tip:'Ein Turm sperrt eine Reihe, der andere gibt Schach – und umgekehrt.'},
    {id:'kp7',n:'Bauer kurz vor der Umwandlung',f:'8/4P3/4K3/8/8/8/8/6k1 w - - 0 1',par:7,tip:'Wandle den Bauern in eine Dame um – und setze matt, ohne Patt zu geben.'},
    {id:'kr',n:'Turm + König gegen König',f:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',par:25,tip:'Der Turm sperrt, der König kommt nach. Drängle den König Stück für Stück zum Rand.'},
    {id:'kpk',n:'Bauer + König: Opposition',f:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',par:18,tip:'Dein König steht vor dem Bauern – nutze die Opposition, wandle um und setze matt.'},
    {id:'kbb',n:'Zwei Läufer + König',f:'4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1',par:32,tip:'Die Läufer sperren Diagonalen, der König drängt in die Ecke. Geduld!'}];
  function scrEndgames(){
    resetS(); head('🏁 Endspiel-Training',scrLevels); const c=cs(); c.es=c.es||{};
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card">Du spielst Weiß und musst den Computer <b>mattsetzen</b>. Je weniger Züge, desto mehr Sterne. Kein Elo-Risiko, die erste Verbesserung jedes Sterns gibt MT.</div>'
      +ES.map((e,i)=>'<button class="zc-btn g zc-lv" data-e="'+i+'"><span class="i">🏁</span><span style="flex:1"><b>'+esc(e.n)+'</b><small>⭐⭐⭐ ab Matt in '+e.par+' Zügen</small></span><span>'+(c.es[e.id]?'⭐'.repeat(c.es[e.id]):'▶')+'</span></button>').join('')+'</div>';
    BODY.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>scrGame(0,{es:ES[+b.dataset.e]})); }
  function esFinish(res,msg){ if(S.fin) return; S.fin=true; S.over=true; const es=S.opt.es, c=cs(); c.es=c.es||{}; const mv=Math.ceil(S.hist.length/2); let stars=0,t=msg;
    if(res>0){ stars=mv<=es.par?3:mv<=Math.round(es.par*1.6)?2:1; const old=c.es[es.id]||0; t+=' · '+'⭐'.repeat(stars)+' ('+mv+' Züge)'; if(stars>old){ c.es[es.id]=stars; const mt=Math.max(1,Math.round(rebBase()*.006*(stars-old))); giveMT(mt); t+=' · 🪙 +'+price(mt)+' MT'; save(); } }
    else if(res===0) t+=' Kein Matt – versuche es noch einmal (Patt vermeiden!).'; else t='Aufgegeben.';
    try{ checkBadges(); }catch(e){} S.msg=t; const el=$('zc-st'); if(el) el.textContent=t; if(S.bd) S.bd.render(); try{ coachSay(res>0?'win':res<0?'lose':'draw'); }catch(e){}
    const gen=S.gen, i=ES.findIndex(x=>x.id===es.id); setTimeout(()=>{ if(!OV||S.gen!==gen||!$('zc-bw')) return; const btns=[['🔁 Nochmal',()=>scrGame(0,{es})]]; if(ES[i+1]&&res>0) btns.push(['Nächstes Endspiel ▶',()=>scrGame(0,{es:ES[i+1]}),'o']); btns.push(['📋 Übersicht',()=>scrEndgames(),'b']); dialog($('zc-bw'),res>0?'🏁 Geschafft!':'Endspiel',esc(t),btns); },900); }

  /* ═══ 11) Blitz-Uhr ═══ */
  const fmtT=ms=>{ const s=Math.ceil(Math.max(0,ms)/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function clkShow(){ const el=$('zc-clk'); if(!el||!S.tc||!S.clk) return; const k=S.clk, me=S.human>0?'w':'b', op=me==='w'?'b':'w', turn=S.E.turn()>0?'w':'b';
    const cell=(side,label)=>'<div style="flex:1;text-align:center;border-radius:10px;padding:5px;background:'+(turn===side&&!S.over&&k.run?'rgba(255,213,79,.3)':'rgba(255,255,255,.08)')+'"><small>'+label+'</small><div style="font:900 1.5rem monospace;'+(k[side]<20000?'color:#ef5350':'')+'">'+fmtT(k[side])+'</div></div>';
    el.style.display='flex'; el.style.gap='8px'; el.innerHTML=cell(op,S.npc.e+' '+esc(S.npc.n))+cell(me,'Du'); }
  function clkTick(){ const k=S.clk; if(!S.tc||S.over||!k||!k.run) return; const now=Date.now(), el=now-k.last; k.last=now; if(S.brillNow) return; const side=S.E.turn()>0?'w':'b'; k[side]-=el;
    if(k[side]<=0){ k[side]=0; clkShow(); const mine=S.human>0?'w':'b'; if(side===mine) finish(-1,'⏱ Deine Zeit ist abgelaufen.'); else finish(1,'⏱ '+S.npc.n+' hat keine Zeit mehr – du gewinnst!'); return; } clkShow(); }
  function clkStart(){ if(!S.tc||!S.clk||S.clk.run) return; S.clk.run=true; S.clk.last=Date.now(); const gen=S.gen; const iv=setInterval(()=>{ if(!OV||S.gen!==gen||S.over){ clearInterval(iv); return; } clkTick(); },250); S.ckT=iv; }
  function npcParams(){ const p=S.npc.p; if(!S.tc) return p; const side=S.human>0?'b':'w'; const rem=S.clk[side]; return Object.assign({},p,{ms:Math.round(Math.max(120,Math.min(p.ms||1000,rem/28))),depth:rem<15000?Math.min(p.depth||2,3):p.depth}); }
  /* ═══ 12) Eröffnungsschule ═══ */
  const OPS=[{"id": "ital", "n": "Italienische Partie", "e": "🇮🇹", "col": 1, "d": "Ein Klassiker für Weiß: schnelle Entwicklung und Druck auf f7.", "L": [["e2e4", "Du besetzt die Mitte und öffnest Linien für Dame und Läufer."], ["e7e5", "Schwarz antwortet gleich – die Mitte ist umkämpft."], ["g1f3", "Der Springer greift den Bauern e5 an und entwickelt eine Figur."], ["b8c6", "Schwarz deckt den Bauern e5."], ["f1c4", "Der Läufer zielt auf f7, den schwächsten Punkt in Schwarz' Lager."], ["f8c5", "Schwarz entwickelt seinen Läufer ebenso – das ist die Italienische Partie."], ["c2c3", "Du bereitest d2–d4 vor, um die Mitte zu übernehmen."], ["g8f6", "Schwarz greift e4 an und entwickelt weiter."], ["d2d4", "Der Mittelstoß! Du greifst Läufer c5 und Bauer e5 gleichzeitig an."], ["e5d4", "Schwarz schlägt – dafür öffnet sich die Mitte."], ["c3d4", "Du schlägst mit dem Bauern zurück und hast wieder ein starkes Zentrum."], ["c5b4", "Schach! Der Läufer will deinen Aufbau stören."], ["c1d2", "Du blockst das Schach mit dem Läufer."], ["b4d2", "Schwarz tauscht den Läufer."], ["b1d2", "Du schlägst mit dem Springer zurück – so bleibt dein Zentrum stark. Geschafft: Ab hier beginnt das Mittelspiel!"]]}, {"id": "span", "n": "Spanische Partie", "e": "🇪🇸", "col": 1, "d": "Die Lieblingseröffnung vieler Profis – Druck auf das Zentrum.", "L": [["e2e4", "Du besetzt die Mitte."], ["e7e5", "Schwarz hält dagegen."], ["g1f3", "Der Springer greift e5 an."], ["b8c6", "Schwarz deckt e5."], ["f1b5", "Der Läufer greift den Springer an, der e5 deckt – so beginnt die Spanische Partie."], ["a7a6", "Schwarz fragt den Läufer: Was hast du vor?"], ["b5a4", "Du ziehst dich zurück und behältst die Spannung."], ["g8f6", "Schwarz greift e4 an."], ["e1g1", "Rochade! Dein König ist sicher und der Turm kommt ins Spiel."], ["f8e7", "Schwarz deckt e5 und macht Platz für seine Rochade."], ["f1e1", "Der Turm deckt den Bauern e4."], ["b7b5", "Schwarz vertreibt den Läufer."], ["a4b3", "Der Läufer geht auf die schöne Diagonale a2–g8."], ["d7d6", "Schwarz stützt e5 solide."], ["c2c3", "Du bereitest d2–d4 vor."], ["e8g8", "Auch Schwarz rochiert. Eröffnung geschafft!"]]}, {"id": "dame", "n": "Damengambit", "e": "♕", "col": 1, "d": "Du bietest einen Bauern an – bekommst dafür die Kontrolle über die Mitte.", "L": [["d2d4", "Du startest mit dem Damenbauern."], ["d7d5", "Schwarz tut dasselbe."], ["c2c4", "Das Damengambit: Du greifst d5 an. Nimmt Schwarz, holst du den Bauern zurück."], ["e7e6", "Schwarz deckt d5 solide."], ["b1c3", "Der Springer erhöht den Druck auf d5."], ["g8f6", "Schwarz entwickelt und deckt d5 ein zweites Mal."], ["c1g5", "Der Läufer fesselt den Springer f6."], ["f8e7", "Schwarz entfesselt sich und bereitet die Rochade vor."], ["e2e3", "Du öffnest den Läufer f1 und stützt die Mitte."], ["e8g8", "Schwarz rochiert."], ["g1f3", "Der letzte Springer kommt ins Spiel."], ["b8d7", "Schwarz entwickelt seine letzte Leichtfigur. Gut gemacht!"]]}, {"id": "lond", "n": "Londoner System", "e": "🇬🇧", "col": 1, "d": "Ein einfaches, solides Aufbau-System, das du fast immer spielen kannst.", "L": [["d2d4", "Du besetzt die Mitte."], ["d7d5", "Schwarz antwortet gleich."], ["c1f4", "Der Läufer geht VOR den Bauern e3 heraus – das ist die Idee des Londoner Systems."], ["g8f6", "Schwarz entwickelt."], ["e2e3", "Jetzt ist der Läufer f4 sicher und der Läufer f1 wird frei."], ["e7e6", "Schwarz baut solide auf."], ["g1f3", "Du entwickelst den Springer."], ["c7c5", "Schwarz greift dein Zentrum von der Seite an."], ["c2c3", "Du stützt d4 mit dem Bauern."], ["b8c6", "Schwarz erhöht den Druck auf d4."], ["b1d2", "Der Springer deckt e4 und d4 vom Feld d2 aus."], ["f8d6", "Schwarz greift deinen Läufer f4 an. Du hast ein solides Spiel!"]]}, {"id": "sizi", "n": "Sizilianische Verteidigung", "e": "🌋", "col": -1, "d": "Die schärfste Antwort auf 1.e4 – du spielst Schwarz und kämpfst um den Sieg.", "L": [["e2e4", "Weiß zieht e4. Jetzt bist du mit Schwarz dran!"], ["c7c5", "Die Sizilianische Verteidigung: Du kämpfst gegen d4 mit einem Flügelbauern."], ["g1f3", "Weiß entwickelt und bereitet d4 vor."], ["d7d6", "Du stützt e5 und öffnest den Läufer c8."], ["d2d4", "Weiß öffnet die Mitte."], ["c5d4", "Du schlägst – ein Flügelbauer gegen einen Mittelbauern getauscht."], ["f3d4", "Weiß schlägt mit dem Springer zurück."], ["g8f6", "Du greifst e4 an und entwickelst dich."], ["b1c3", "Weiß deckt e4."], ["a7a6", "Das ist die Najdorf-Variante: a6 verhindert Sb5 und bereitet b5 vor."]]}, {"id": "franz", "n": "Französische Verteidigung", "e": "🇫🇷", "col": -1, "d": "Solide und zäh: Schwarz baut eine feste Bauernkette auf.", "L": [["e2e4", "Weiß beginnt mit e4."], ["e7e6", "Die Französische Verteidigung: Du bereitest d7–d5 vor."], ["d2d4", "Weiß baut ein Bauernzentrum auf."], ["d7d5", "Jetzt greifst du das Zentrum an."], ["b1c3", "Weiß deckt e4."], ["f8b4", "Du fesselst den Springer c3 – er deckt e4!"], ["e4e5", "Weiß rückt vor und nimmt dem Springer f6 das Feld."], ["c7c5", "Du greifst die Bauernkette an der Basis an."], ["a2a3", "Weiß fragt den Läufer."], ["b4c3", "Du tauschst den Läufer gegen den Springer."], ["b2c3", "Weiß schlägt zurück – seine Bauern sind jetzt etwas schwächer."], ["g8e7", "Du entwickelst den Springer nach e7. Gut gespielt!"]]}, {"id": "schaef", "n": "Schäfermatt abwehren", "e": "🐑", "col": -1, "d": "Ein Anfänger-Trick: Lerne, wie du den schnellen Angriff auf f7 stoppst.", "L": [["e2e4", "Weiß öffnet mit e4."], ["e7e5", "Du spielst dasselbe."], ["d1h5", "Achtung! Die Dame greift schon an: Sie zielt auf e5 und f7."], ["b8c6", "Du deckst e5 mit dem Springer."], ["f1c4", "Jetzt droht Dxf7 matt! Läufer und Dame zielen beide auf f7."], ["g7g6", "Du greifst die Dame an und gewinnst Zeit."], ["h5f3", "Die Dame weicht aus und zielt weiter auf f7."], ["g8f6", "Der Springer deckt f7 und blockiert die Linie. Das Matt ist abgewehrt!"], ["d2d3", "Weiß baut ruhig auf."], ["d7d6", "Du stützt e5 und entwickelst weiter – du stehst gut!"]]}];
  function scrOpenings(){
    resetS(); head('📖 Eröffnungsschule',scrLevels); const c=cs(); c.op=c.op||{};
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card">Spiele die ersten Züge einer berühmten Eröffnung nach. Der Computer antwortet mit dem Buch-Zug, und zu jedem Zug steht eine Erklärung. ⭐⭐⭐ gibt es ohne Fehler und ohne Hinweis.</div>'
      +OPS.map((o,i)=>'<button class="zc-btn g zc-lv" data-o="'+i+'"><span class="i">'+o.e+'</span><span style="flex:1"><b>'+esc(o.n)+'</b><small>'+(o.col>0?'⚪ Du spielst Weiß':'⚫ Du spielst Schwarz')+' · '+esc(o.d)+'</small></span><span>'+(c.op[o.id]?'⭐'.repeat(c.op[o.id]):'▶')+'</span></button>').join('')+'</div>';
    BODY.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>scrOpening(+b.dataset.o)); }
  function scrOpening(i){
    resetS(); const gen=S.gen; const o=OPS[i]; const E=ChessEngine(); E.start(); const bd=Board(); bd.flip=o.col<0; S={gen,E,bd,o,i,step:0,mist:0,hints:0,human:o.col,sel:-1,wait:false,done:false,back:scrOpenings}; head('📖 '+o.n,scrOpenings);
    BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><b>'+o.e+' '+esc(o.n)+'</b><div style="font-size:.76rem;opacity:.85;margin-top:3px">'+esc(o.d)+'</div><div id="op-pr" style="margin-top:6px;font-weight:800;font-size:.8rem"></div></div><div class="zc-card" id="op-tx" style="font-size:.86rem;line-height:1.4;min-height:60px">'+(o.col>0?'Du bist Weiß und beginnst. Spiele den ersten Zug!':'Weiß beginnt. Gleich bist du dran …')+'</div><div id="zc-cb" class="zc-say" style="display:none"></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn b" id="op-h" style="margin:0">💡 Hinweis</button><button class="zc-btn g" id="op-r" style="margin:0">🔁 Neu</button></div></div></div>';
    $('zc-bw').appendChild(bd.el); bd.onclick=opClick; $('op-h').onclick=opHint; $('op-r').onclick=()=>scrOpening(i); osync();
    if(o.col<0){ S.wait=true; setTimeout(()=>{ if(OV&&S.gen===gen) opReply(); },800); } }
  function osync(){ const {E,bd,o}=S; bd.cells=E.cells(); bd.check=E.inCheck()?findKing(bd.cells,E.turn()):-1; bd.render(); const el=$('op-pr'); if(el){ const tot=o.L.filter((x,k)=>(k%2===0)===(o.col>0)).length, did=o.L.slice(0,S.step).filter((x,k)=>(k%2===0)===(o.col>0)).length; el.textContent='Zug '+Math.min(did+1,tot)+' von '+tot+' · Fehler: '+S.mist; } }
  function opText(t,kind){ const el=$('op-tx'); if(el) el.innerHTML=(kind==='ok'?'✅ <b>Richtig!</b> ':kind==='opp'?'↩ <b>Gegner:</b> ':'❌ ')+esc(t); }
  function opClick(i){ if(S.done||S.wait) return; const {E,bd}=S; const mv=E.moves(); const own=bd.cells[i]!==0&&(bd.cells[i]>0)===(S.human>0);
    if(S.sel>=0){ const ms=mv.filter(m=>m.f===S.sel&&m.t===i); if(ms.length){ opTry(ms[0]); return; } }
    if(own){ S.sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]).map(m=>m.t); } else { S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; } bd.render(); }
  function opTry(m){ const {E,bd,o}=S; const u=E.uci(m.m), exp=o.L[S.step]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; bd.hint=[]; const gen=S.gen;
    if(u===exp[0]){ E.make(m.m); bd.last=[m.f,m.t]; S.step++; opText(exp[1],'ok'); osync(); if(S.step>=o.L.length){ opDone(); return; } S.wait=true; setTimeout(()=>{ if(OV&&S.gen===gen) opReply(); },1000); }
    else { S.mist++; osync(); opText('Das ist zwar ein erlaubter Zug, aber nicht der Zug dieser Eröffnung. '+(S.mist>=2?'Tipp: Nutze „💡 Hinweis“!':'Versuch es noch einmal!'),'bad'); try{ coachSay('puz_bad'); }catch(e){} } }
  function opReply(){ const {E,bd,o}=S; const exp=o.L[S.step]; if(!exp) return; const m=E.moves().find(x=>E.uci(x.m)===exp[0]); if(!m) return; E.make(m.m); bd.last=[m.f,m.t]; S.step++; S.wait=false; opText(exp[1],'opp'); osync(); if(S.step>=o.L.length) opDone(); }
  function opHint(){ const {E,bd,o}=S; if(S.done||S.wait) return; const exp=o.L[S.step]; if(!exp) return; if(S.hk!==S.step){ S.hk=S.step; S.hn=0; } S.hn++; S.hints++; const f=sqOf(exp[0].slice(0,2)), t=sqOf(exp[0].slice(2,4)); bd.hint=S.hn===1?[f]:[f,t]; bd.render(); const el=$('op-tx'); if(el) el.textContent=S.hn===1?'💡 Zieh die markierte Figur.':'💡 Und zwar auf das markierte Feld.'; }
  function opDone(){ S.done=true; const {o,i}=S, c=cs(); c.op=c.op||{}; const pen=S.mist+(S.hints>0?1:0); const stars=pen===0?3:pen<=2?2:1; const old=c.op[o.id]||0; let t='🎉 Eröffnung geschafft! '+'⭐'.repeat(stars); if(stars>old){ c.op[o.id]=stars; const mt=Math.max(1,Math.round(rebBase()*.006*(stars-old))); giveMT(mt); t+=' · 🪙 +'+price(mt)+' MT'; save(); }
    try{ coachSay('puz_ok'); }catch(e){} try{ checkBadges(); }catch(e){} const gen=S.gen; setTimeout(()=>{ if(!OV||S.gen!==gen||!$('zc-bw')) return; const btns=[['🔁 Nochmal',()=>scrOpening(i)]]; if(OPS[i+1]) btns.push(['Nächste Eröffnung ▶',()=>scrOpening(i+1),'o']); btns.push(['📋 Übersicht',()=>scrOpenings(),'b']); dialog($('zc-bw'),'📖 Gut gelernt!',esc(t)+'<br><small>Fehler: '+S.mist+' · Hinweise: '+S.hints+'</small>',btns); },900); }

  /* ═══ 13) Abzeichen · Titel · Skins ═══ */
  const BOARDS=[{"id": "holz", "n": "Klassisch Holz", "e": "🪵", "l": "#ecd9b0", "d": "#a9794f", "b": "#5d4037", "cost": 0}, {"id": "gruen", "n": "Turnier-Grün", "e": "🌿", "l": "#eeeed2", "d": "#769656", "b": "#3b5323", "cost": 0.08}, {"id": "eis", "n": "Eisblau", "e": "🧊", "l": "#e3f2fd", "d": "#64b5f6", "b": "#1565c0", "cost": 0.08}, {"id": "sand", "n": "Wüste", "e": "🏜️", "l": "#f6e7c1", "d": "#d2a85a", "b": "#8d6e2f", "cost": 0.1}, {"id": "rosa", "n": "Zuckerwatte", "e": "🍬", "l": "#ffe4ef", "d": "#f48fb1", "b": "#ad1457", "cost": 0.1}, {"id": "nacht", "n": "Nacht", "e": "🌙", "l": "#8e8aa8", "d": "#3a3558", "b": "#1a1830", "cost": 0.15}, {"id": "neon", "n": "Neon-Arena", "e": "⚡", "l": "#2b3a55", "d": "#0d1426", "b": "#00e5ff", "badge": "brill"}], PIECES=[{"id": "klassik", "n": "Klassisch", "e": "♟️", "cost": 0}, {"id": "holz", "n": "Holzfiguren", "e": "🪵", "wf": "#f5deb3", "ws": "#5d4037", "wd": "#8d6e63", "kf": "#6d4c41", "ks": "#2b1a12", "kd": "#d7b899", "cost": 0.1}, {"id": "eisfeuer", "n": "Eis & Feuer", "e": "❄️", "wf": "#b3e5fc", "ws": "#01579b", "wd": "#0277bd", "kf": "#ff7043", "ks": "#7f1d00", "kd": "#ffe0b2", "cost": 0.15}, {"id": "neon", "n": "Neon", "e": "🌈", "wf": "#69f0ae", "ws": "#004d40", "wd": "#00695c", "kf": "#ff4081", "ks": "#4a0027", "kd": "#ffd1e3", "wg": "drop-shadow(0 0 4px #69f0ae)", "kg": "drop-shadow(0 0 4px #ff4081)", "cost": 0.2}, {"id": "gold", "n": "Gold & Silber", "e": "🥇", "wf": "#ffd54f", "ws": "#7a5b00", "wd": "#a67c00", "kf": "#cfd8dc", "ks": "#37474f", "kd": "#607d8b", "badge": "e1800"}, {"id": "drache", "n": "Drachenschuppen", "e": "🐉", "wf": "#ffcc80", "ws": "#bf360c", "wd": "#e65100", "kf": "#2e7d32", "ks": "#0b2a0e", "kd": "#a5d6a7", "badge": "drago"}], RANKS=[[0, "Bauer-Lehrling", "🌱"], [800, "Bauer", "♟️"], [1100, "Springer", "♞"], [1300, "Läufer", "♝"], [1500, "Turm", "♜"], [1750, "Dame", "♛"], [2000, "König", "♚"], [2300, "Großmeister", "🏆"]];
  const BADGES=[{id:"w1",e:"🥇",n:"Erster Sieg",d:"Gewinne deine erste Partie.",ck:(c,ES,OPS)=>!!(c.w>=1)},{id:"w10",e:"🏅",n:"Zehn Siege",d:"Gewinne 10 Partien.",ck:(c,ES,OPS)=>!!(c.w>=10)},{id:"w50",e:"🎖️",n:"Schach-Veteran",d:"Gewinne 50 Partien.",ck:(c,ES,OPS)=>!!(c.w>=50)},{id:"st3",e:"🔥",n:"Hattrick",d:"3 Siege in Folge.",ck:(c,ES,OPS)=>!!((c.st||0)>=3)},{id:"st5",e:"🔥",n:"Feuerserie",d:"5 Siege in Folge.",ck:(c,ES,OPS)=>!!((c.st||0)>=5)},{id:"st10",e:"☄️",n:"Unaufhaltsam",d:"10 Siege in Folge.",ck:(c,ES,OPS)=>!!((c.st||0)>=10)},{id:"e1200",e:"📈",n:"Elo 1200",d:"Erreiche 1200 Elo.",ck:(c,ES,OPS)=>!!(c.elo>=1200)},{id:"e1500",e:"📈",n:"Elo 1500",d:"Erreiche 1500 Elo.",ck:(c,ES,OPS)=>!!(c.elo>=1500)},{id:"e1800",e:"🚀",n:"Elo 1800",d:"Erreiche 1800 Elo. (Schaltet das Gold-Set frei)",ck:(c,ES,OPS)=>!!(c.elo>=1800)},{id:"e2100",e:"🌟",n:"Elo 2100",d:"Erreiche 2100 Elo.",ck:(c,ES,OPS)=>!!(c.elo>=2100)},{id:"robo",e:"🤖",n:"Maschinenstürmer",d:"Besiege Robo-X.",ck:(c,ES,OPS)=>!!((c.npc.robo||{}).w>0)},{id:"drago",e:"🐉",n:"Drachentöter",d:"Besiege Drache Drago. (Schaltet die Drachenschuppen frei)",ck:(c,ES,OPS)=>!!((c.npc.drago||{}).w>0)},{id:"mischa",e:"👑",n:"Königsmörder",d:"Besiege Königin Mischa.",ck:(c,ES,OPS)=>!!((c.npc.mischa||{}).w>0)},{id:"brill",e:"✨",n:"Brillant!",d:"Spiele einen genialen Zug. (Schaltet Neon-Arena frei)",ck:null},{id:"qsac",e:"👸",n:"Damenopfer",d:"Opfere die Dame mit Erfolg.",ck:null},{id:"pz10",e:"🧩",n:"Rätselfreund",d:"Löse 10 Rätsel.",ck:(c,ES,OPS)=>!!(Object.values(c.done||{}).filter(v=>v===1).length>=10)},{id:"m2",e:"♚",n:"Matt in 2",d:"Löse ein Matt-in-2/3-Rätsel.",ck:(c,ES,OPS)=>!!((c.pm||0)>=1)},{id:"m2x",e:"🧠",n:"Matt-Meister",d:"Löse 10 mehrzügige Matt-Rätsel.",ck:(c,ES,OPS)=>!!((c.pm||0)>=10)},{id:"d3",e:"📅",n:"Tages-Fan",d:"3 Tage in Folge das Tages-Rätsel.",ck:(c,ES,OPS)=>!!(((c.dly||{}).streak||0)>=3)},{id:"d7",e:"🗓️",n:"Wochen-Held",d:"7 Tage in Folge das Tages-Rätsel.",ck:(c,ES,OPS)=>!!(((c.dly||{}).streak||0)>=7)},{id:"es1",e:"🏁",n:"Endspiel-Anfänger",d:"Gewinne ein Endspiel.",ck:(c,ES,OPS)=>!!(Object.keys(c.es||{}).length>=1)},{id:"esall",e:"🏆",n:"Endspiel-Profi",d:"Alle Endspiele mit 3 Sternen.",ck:(c,ES,OPS)=>!!(ES.every(e=>(c.es||{})[e.id]===3))},{id:"op1",e:"📖",n:"Eröffnungs-Schüler",d:"Schließe eine Eröffnung ab.",ck:(c,ES,OPS)=>!!(Object.keys(c.op||{}).length>=1)},{id:"opall",e:"🎓",n:"Eröffnungs-Meister",d:"Alle 7 Eröffnungen abgeschlossen.",ck:(c,ES,OPS)=>!!(OPS.every(o=>(c.op||{})[o.id]))},{id:"bz1",e:"⚡",n:"Blitzer",d:"Gewinne eine Blitzpartie.",ck:(c,ES,OPS)=>!!((c.bz||0)>=1)},{id:"hc1",e:"⚖️",n:"Gentleman",d:"Gewinne mit Handicap-Vorsprung.",ck:(c,ES,OPS)=>!!((c.hw||0)>=1)},{id:"mis10",e:"🔍",n:"Fehler-Jäger",d:"Löse 10 Fehler im Fehler-Trainer.",ck:(c,ES,OPS)=>!!((c.mc||0)>=10)},{id:"co5",e:"🤝",n:"Teamplayer",d:"Löse 5 Rätsel gemeinsam mit dem Coach.",ck:(c,ES,OPS)=>!!((c.cc||0)>=5)},{id:"ana1",e:"🧐",n:"Analytiker",d:"Analysiere eine Partie.",ck:null},{id:"acc90",e:"🎯",n:"Präzision",d:"90 % Genauigkeit in einer Analyse (mind. 8 Züge).",ck:null},{id:"lp3",e:"📚",n:"Fleißiger Schüler",d:"Schaffe 3 Kapitel im Lern-Pfad.",ck:(c,ES,OPS)=>lpN(c)>=3},{id:"lpall",e:"🎓",n:"Taktik-Profi",d:"Schaffe alle 6 Kapitel im Lern-Pfad.",ck:(c,ES,OPS)=>lpN(c)>=6},{id:"tur1",e:"🏆",n:"Turniersieger",d:"Gewinne ein Tages-Turnier.",ck:(c,ES,OPS)=>!!((c.tw||0)>=1)},{id:"pvp1",e:"🤝",n:"Duellant",d:"Gewinne eine Partie gegen einen anderen Spieler.",ck:(c,ES,OPS)=>!!((c.pw||0)>=1)},{id:"pvp10",e:"⚔️",n:"Arena-Champion",d:"10 Siege gegen andere Spieler.",ck:(c,ES,OPS)=>!!((c.pw||0)>=10)},{id:"spec1",e:"👀",n:"Zuschauer",d:"Sieh einer Partie anderer Spieler zu.",ck:null}];
  const rankOf=elo=>{ let r=RANKS[0]; RANKS.forEach(x=>{ if(elo>=x[0]) r=x; }); return {n:r[1],e:r[2]}; };
  function award(id){ const c=cs(); c.bd=c.bd||{}; if(c.bd[id]) return; const b=BADGES.find(x=>x.id===id); if(!b) return; c.bd[id]=Date.now(); save(); toast('🏅 Neues Abzeichen: '+b.e+' '+b.n,4000); pushEloSoon(); }
  function checkBadges(){ const c=cs(); BADGES.forEach(b=>{ if(b.ck&&!(c.bd&&c.bd[b.id])){ let ok=false; try{ ok=b.ck(c,ES,OPS); }catch(e){} if(ok) award(b.id); } }); }
  function applySkin(){ if(!OV) return; const c=cs(), sk=c.sk||{}; const b=BOARDS.find(x=>x.id===sk.b)||BOARDS[0], p=PIECES.find(x=>x.id===sk.p)||PIECES[0]; const set=(k,v)=>{ if(v) OV.style.setProperty(k,v); else OV.style.removeProperty(k); };
    set('--sl',b.l); set('--sd',b.d); set('--sb',b.b); set('--wf',p.wf); set('--ws',p.ws); set('--wd',p.wd); set('--wg',p.wg); set('--kf',p.kf); set('--ks',p.ks); set('--kd',p.kd); set('--kg',p.kg); }
  function scrBadges(){
    resetS(); head('🏅 Abzeichen & Titel',scrLevels); const c=cs(); checkBadges(); c.bd=c.bd||{}; const n=BADGES.filter(b=>c.bd[b.id]).length, rk=rankOf(c.elo);
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card" style="text-align:center"><div style="font-size:2.2rem">'+rk.e+'</div><b style="font-size:1.1rem">'+rk.n+'</b><br><small style="opacity:.8">Dein Rang-Titel (nach Elo '+c.elo+'). Nächster Rang: '+(RANKS.find(x=>x[0]>c.elo)?RANKS.find(x=>x[0]>c.elo)[1]+' ab '+RANKS.find(x=>x[0]>c.elo)[0]+' Elo':'du bist ganz oben!')+'</small></div>'
      +'<div class="zc-card"><b>'+n+' von '+BADGES.length+' Abzeichen</b><div style="font-size:.74rem;opacity:.8;margin-top:3px">Tippe auf ein erspieltes Abzeichen, um es als Titel neben deinem Namen in der Rangliste zu tragen.</div></div>'
      +BADGES.map(b=>{ const got=!!c.bd[b.id], on=c.ttl===b.id; return '<button class="zc-btn g zc-lv" data-b="'+b.id+'" style="'+(got?'':'opacity:.5;')+(on?'border:2px solid #ffd54f;':'')+'"><span class="i" style="'+(got?'':'filter:grayscale(1)')+'">'+b.e+'</span><span style="flex:1"><b>'+esc(b.n)+'</b><small>'+esc(b.d)+'</small></span><span>'+(on?'📌':got?'✅':'🔒')+'</span></button>'; }).join('')+'</div>';
    BODY.querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>{ const id=el.dataset.b; if(!c.bd[id]){ toast('Noch nicht erspielt.',1800); return; } c.ttl=(c.ttl===id)?null:id; save(); pushElo(); scrBadges(); }); }
  function scrSkins(){
    resetS(); head('🎨 Skins',scrLevels); const c=cs(); const sk=c.sk||(c.sk={own:{},b:'holz',p:'klassik'}); sk.own=sk.own||{}; const cost=x=>Math.round(rebBase()*(x.cost||0)); const mtNow=(zoo()||LOCAL).mt||0;
    const st=(kind,x)=>{ if((kind==='b'?sk.b:sk.p)===x.id) return 'on'; if(x.badge) return (c.bd&&c.bd[x.badge])?'free':'lock'; if(!x.cost) return 'free'; return sk.own[kind+':'+x.id]?'free':'buy'; };
    const bname=id=>{ const b=BADGES.find(x=>x.id===id); return b?b.e+' '+b.n:id; };
    const btn=(kind,x)=>{ const s=st(kind,x); return s==='on'?'<span style="font-weight:900;color:#a5d6a7">✓ Angezogen</span>':s==='free'?'<button class="zc-btn b" data-k="'+kind+'" data-i="'+x.id+'" data-a="eq" style="margin:0">Anziehen</button>':s==='buy'?'<button class="zc-btn o" data-k="'+kind+'" data-i="'+x.id+'" data-a="buy" style="margin:0">Kaufen · '+price(cost(x))+' MT</button>':'<span style="font-size:.72rem;opacity:.85">🔒 Abzeichen: '+esc(bname(x.badge))+'</span>'; };
    const bprev=x=>'<div style="flex:0 0 auto;display:grid;grid-template-columns:repeat(2,34px);grid-template-rows:repeat(2,34px);border:3px solid '+x.b+';border-radius:5px;overflow:hidden"><div style="background:'+x.l+'"></div><div style="background:'+x.d+'"></div><div style="background:'+x.d+'"></div><div style="background:'+x.l+'"></div></div>';
    const pv=x=>'--wf:'+(x.wf||'#fffdf5')+';--ws:'+(x.ws||'#1e1e1e')+';--wd:'+(x.wd||'#555')+';--kf:'+(x.kf||'#46423f')+';--ks:'+(x.ks||'#000')+';--kd:'+(x.kd||'#e0e0e0')+';'+(x.wg?'--wg:'+x.wg+';':'--wg:none;')+(x.kg?'--kg:'+x.kg+';':'--kg:none;');
    const pprev=x=>'<div style="'+pv(x)+'flex:0 0 auto;display:grid;grid-template-columns:repeat(2,38px);grid-template-rows:38px;border-radius:6px;overflow:hidden"><div class="zc-sq" style="width:38px;height:38px">'+pcSvg(5)+'</div><div class="zc-sq dk" style="width:38px;height:38px">'+pcSvg(-2)+'</div></div>';
    const row=(kind,x,prev)=>'<div class="zc-card" style="display:flex;gap:10px;align-items:center;margin-top:5px">'+prev+'<span style="flex:1"><b>'+x.e+' '+esc(x.n)+'</b></span>'+btn(kind,x)+'</div>';
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card" style="text-align:center">🪙 Du hast <b>'+price(mtNow)+' MT</b></div><div style="font:900 1rem Arial;margin:10px 0 2px">🟫 Bretter</div>'+BOARDS.map(x=>row('b',x,bprev(x))).join('')+'<div style="font:900 1rem Arial;margin:12px 0 2px">♟️ Figuren</div>'+PIECES.map(x=>row('p',x,pprev(x))).join('')+'</div>';
    BODY.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{ const kind=el.dataset.k, x=(kind==='b'?BOARDS:PIECES).find(y=>y.id===el.dataset.i); if(!x) return;
      if(el.dataset.a==='buy'){ const cc=cost(x), z=zoo()||LOCAL; if((z.mt||0)<cc){ toast('Nicht genug MT ('+price(cc)+' nötig).',2800); return; } z.mt=(z.mt||0)-cc; sk.own[kind+':'+x.id]=1; }
      if(kind==='b') sk.b=x.id; else sk.p=x.id; save(); applySkin(); scrSkins(); }); }

  /* ═══ 14) Schach gegen andere Spieler (Einladung, Uhr, Elo für beide) & Zuschauen ═══ */
  const PV='zoo_chess_pvp/', PI='zoo_chess_inv/', PL='zoo_chess_live/';
  let INV=null, _invOn=false;
  const myKey=()=>keyOf(ZS.player);
  const markInv=on=>{ try{ const hb=document.getElementById('hb-chess'); if(!hb) return; const d=hb.querySelector('.zc-dot'); if(on&&!d) hb.insertAdjacentHTML('beforeend','<span class="zc-dot" style="position:absolute;top:-4px;right:-4px;background:#f44336;color:#fff;border-radius:50%;width:18px;height:18px;font:900 .7rem/18px Arial;text-align:center">!</span>'); else if(!on&&d) d.remove(); }catch(e){} };
  function startInvListen(){ if(_invOn) return; const r=RT(); if(!r||!ZS.player) return; _invOn=true;
    try{ r.ref(PI+myKey()).on('value',sn=>{ const v=sn.val(); if(v&&v.g&&Date.now()-(v.at||0)<10*60000){ const isNew=!INV||INV.g!==v.g; INV=v; markInv(true); if(isNew){ toast('♟️ '+v.from+' lädt dich zu einer Schach-Partie ein! Tippe auf ♟️ Schach.',7000); if(OV&&S.menu) scrLevels(); } } else { INV=null; markInv(false); } }); }catch(e){ _invOn=false; } }
  { const iv=setInterval(()=>{ try{ startInvListen(); }catch(e){} if(_invOn) clearInterval(iv); },5000); }
  function invCard(){ if(!INV) return ''; return '<div class="zc-card" style="border:2px solid #ffd54f"><b>♟️ '+esc(INV.from)+' lädt dich zu einer Partie ein</b><div style="font-size:.76rem;opacity:.85">'+(INV.tc?'⏱ '+INV.tc/60+' Minuten pro Spieler':'ohne Uhr')+'</div><div style="display:flex;gap:6px;margin-top:6px"><button class="zc-btn" id="zc-iy" style="margin:0">✅ Annehmen</button><button class="zc-btn g" id="zc-in" style="margin:0">❌ Ablehnen</button></div></div>'; }
  function bindPv(){ const q=id=>$(id); if(q('zc-pv')) q('zc-pv').onclick=()=>scrPvp(); if(q('zc-lv2')) q('zc-lv2').onclick=()=>scrLive(); if(q('zc-iy')) q('zc-iy').onclick=acceptInvite; if(q('zc-in')) q('zc-in').onclick=declineInvite; if(q('zc-rs2')) q('zc-rs2').onclick=()=>scrPvpGame(cs().pg); S.menu=true; }
  function acceptInvite(){ const r=RT(), v=INV; if(!r||!v) return; r.ref(PV+v.g).once('value').then(sn=>{ const rec=sn.val(); if(!rec||rec.st!=='invite'){ toast('Die Einladung ist nicht mehr gültig.',3000); INV=null; markInv(false); r.ref(PI+myKey()).remove(); scrLevels(); return; }
      const up={st:'play',at:Date.now()}; if(rec.wk===myKey()) up.ew=cs().elo; else up.eb=rec.tc?cs().belo:cs().elo; if(rec.wk===myKey()&&rec.tc) up.ew=cs().belo; if(rec.bk===myKey()&&!rec.tc) up.eb=cs().elo;
      r.ref(PV+v.g).update(up).then(()=>{ r.ref(PI+myKey()).remove(); INV=null; markInv(false); cs().pg=v.g; save(); scrPvpGame(v.g); }); }).catch(()=>toast('Verbindung fehlgeschlagen.',3000)); }
  function declineInvite(){ const r=RT(), v=INV; if(!r||!v) return; r.ref(PV+v.g).update({st:'declined'}).catch(()=>{}); r.ref(PI+myKey()).remove(); INV=null; markInv(false); scrLevels(); }
  function scrPvp(){
    resetS(); head('👥 Gegen einen Spieler',scrLevels); const c=cs(); const r=RT(); const gen=S.gen; S.pvTc=c.tc||0; S.pvCol=0;
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto">'+invCard()+(c.pg?'<button class="zc-btn o" id="zc-rs2">▶ Laufende Partie fortsetzen</button>':'')
      +'<div class="zc-card"><b>Einen Freund einladen</b><div style="font-size:.76rem;opacity:.85;margin:2px 0 6px">Dein Freund muss gerade im Zoo online sein. Er bekommt die Einladung sofort und sieht ein rotes ❗ am Schach-Knopf.</div><label class="zc-lab" style="margin-top:0">Spielername</label><input class="zc-in" id="pv-n" maxlength="24" placeholder="Name genau eintippen">'
      +'<div id="pv-ch" style="margin-top:4px"></div>'
      +'<label class="zc-lab">Bedenkzeit</label><div style="display:flex;gap:4px">'+[[0,'Ohne Uhr'],[180,'3 Min'],[300,'5 Min'],[600,'10 Min']].map(a=>'<button class="zc-btn '+(S.pvTc===a[0]?'b':'g')+'" data-t="'+a[0]+'" style="margin:0;flex:1;padding:6px 1px;font-size:.72rem">'+a[1]+'</button>').join('')+'</div>'
      +'<label class="zc-lab">Deine Farbe</label><div style="display:flex;gap:4px">'+[[0,'🎲 Zufall'],[1,'⚪ Weiß'],[-1,'⚫ Schwarz']].map(a=>'<button class="zc-btn '+(S.pvCol===a[0]?'b':'g')+'" data-pc="'+a[0]+'" style="margin:0;flex:1;padding:6px 1px;font-size:.72rem">'+a[1]+'</button>').join('')+'</div>'
      +'<button class="zc-btn" id="pv-go" style="margin-top:10px">📨 Einladung senden</button><small style="opacity:.75;display:block">Die Elo-Änderung gilt für beide Spieler ('+(S.pvTc?'Blitz-Elo':'normale Elo')+'). Gegen denselben Spieler zählt die Elo höchstens 3× pro Tag.</small></div>'
      +'<button class="zc-btn g" id="pv-live">👀 Laufende Partien ansehen</button></div>';
    BODY.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ S.pvTc=+b.dataset.t; BODY.querySelectorAll('[data-t]').forEach(x=>x.className='zc-btn '+(+x.dataset.t===S.pvTc?'b':'g')); });
    BODY.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{ S.pvCol=+b.dataset.pc; BODY.querySelectorAll('[data-pc]').forEach(x=>x.className='zc-btn '+(+x.dataset.pc===S.pvCol?'b':'g')); });
    bindPv(); S.menu=false; $('pv-live').onclick=()=>scrLive(); $('pv-go').onclick=()=>sendInvite($('pv-n').value.trim(),S.pvTc,S.pvCol);
    if(r) r.ref('zoo_chess_elo').once('value').then(sn=>{ if(!OV||S.gen!==gen||!$('pv-ch')) return; const v=sn.val()||{}; const me=myKey(); const names=Object.keys(v).filter(k=>k!==me).map(k=>v[k]).filter(x=>x&&x.n).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,10).map(x=>x.n); $('pv-ch').innerHTML=names.length?'<small style="opacity:.75">Spieler im Schach:</small><br>'+names.map(n=>'<span class="zc-chip" data-nm="'+esc(n)+'" style="cursor:pointer">'+esc(n)+'</span>').join(''):''; $('pv-ch').querySelectorAll('[data-nm]').forEach(ch=>ch.onclick=()=>{ $('pv-n').value=ch.dataset.nm; }); }).catch(()=>{}); }
  function sendInvite(name,tc,col){ const r=RT(); if(!r){ toast('Keine Cloud-Verbindung.',3000); return; } if(!name){ toast('Bitte einen Spielernamen eintippen.',2500); return; } const ok=keyOf(name); if(!ok||ok===myKey()){ toast('Das bist du selbst 😉',2500); return; }
    const me=String(ZS.player||'Ich'), c=cs(); const meWhite=col===0?Math.random()<.5:col>0; const gid='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5); const myE=tc?c.belo:c.elo;
    const rec={w:meWhite?me:name,b:meWhite?name:me,wk:meWhite?myKey():ok,bk:meWhite?ok:myKey(),ew:meWhite?myE:0,eb:meWhite?0:myE,tc,st:'invite',mv:'',tw:tc*1000,tb:tc*1000,at:Date.now(),from:myKey()};
    r.ref(PV+gid).set(rec).then(()=>r.ref(PI+ok).set({from:me,g:gid,tc,at:Date.now()})).then(()=>{ scrWait(gid,name); }).catch(()=>toast('Senden fehlgeschlagen.',3000)); }
  function scrWait(gid,name){
    resetS(); head('📨 Einladung gesendet',()=>cancelInv(gid)); const gen=S.gen; const r=RT(); S.gid=gid;
    BODY.innerHTML='<div class="zc-card" style="max-width:420px;margin:30px auto;text-align:center"><div style="font-size:2.4rem">⏳</div><b>Warte auf '+esc(name)+' …</b><div style="font-size:.8rem;opacity:.8;margin-top:6px">Die Einladung gilt 10 Minuten. Du kannst den Bildschirm so lassen.</div><button class="zc-btn g" id="pw-c" style="margin-top:12px">Abbrechen</button></div>';
    $('pw-c').onclick=()=>cancelInv(gid);
    S.ref=r.ref(PV+gid); S.cb=sn=>{ const v=sn.val(); if(!OV||S.gen!==gen||!v) return; if(v.st==='play'){ cs().pg=gid; save(); try{ r.ref(PL+gid).set({w:v.w,b:v.b,tc:v.tc,at:Date.now(),n:0}); }catch(e){} scrPvpGame(gid); } else if(v.st==='declined'){ toast(name+' hat abgelehnt.',3500); r.ref(PV+gid).remove(); scrPvp(); } }; S.ref.on('value',S.cb);
    S.timer=setTimeout(()=>{ if(OV&&S.gen===gen){ toast('Keine Antwort – Einladung abgelaufen.',3500); cancelInv(gid); } },10*60000); }
  function cancelInv(gid){ const r=RT(); if(r&&gid){ r.ref(PV+gid).once('value').then(sn=>{ const v=sn.val(); if(v&&v.st==='invite'){ r.ref(PV+gid).remove(); r.ref(PI+(v.bk===myKey()?v.wk:v.bk)).once('value').then(s2=>{ const iv=s2.val(); if(iv&&iv.g===gid) r.ref(PI+(v.bk===myKey()?v.wk:v.bk)).remove(); }); } }).catch(()=>{}); } scrPvp(); }
  function scrLive(){
    resetS(); head('👀 Laufende Partien',scrLevels); const gen=S.gen; const r=RT(); BODY.innerHTML='<div id="lv-b" style="max-width:440px;margin:0 auto;opacity:.8">Lade …</div>';
    if(!r){ $('lv-b').textContent='Keine Cloud-Verbindung.'; return; }
    r.ref(PL).once('value').then(sn=>{ if(!OV||S.gen!==gen||!$('lv-b')) return; const v=sn.val()||{}; const l=Object.keys(v).map(k=>Object.assign({g:k},v[k])).filter(x=>x&&x.w&&Date.now()-(x.at||0)<40*60000).sort((a,b)=>b.at-a.at); $('lv-b').style.opacity=1;
      $('lv-b').innerHTML=l.length?l.map(x=>'<button class="zc-btn g zc-lv" data-g="'+x.g+'"><span class="i">👀</span><span style="flex:1"><b>'+esc(x.w)+' ⚔ '+esc(x.b)+'</b><small>'+(x.tc?'⏱ '+x.tc/60+' Min':'ohne Uhr')+' · '+(x.n||0)+' Züge</small></span></button>').join(''):'<div class="zc-card">Gerade läuft keine Partie. Lade einen Freund ein – andere können dann zuschauen!</div>'; $('lv-b').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>scrPvpGame(b.dataset.g)); }).catch(()=>{ if($('lv-b')) $('lv-b').textContent='Fehler beim Laden.'; }); }
  function scrPvpGame(gid){
    const r=RT(); if(!r||!gid){ toast('Keine Verbindung.',2500); scrPvp(); return; } resetS(); const gen=S.gen; head('👥 Partie wird geladen …',scrPvp); BODY.innerHTML='<div class="zc-card" style="max-width:420px;margin:30px auto;text-align:center">Lade Partie …</div>';
    r.ref(PV+gid).once('value').then(sn=>{ const rec=sn.val(); if(!OV||S.gen!==gen) return; if(!rec||rec.st==='invite'||rec.st==='declined'){ if(cs().pg===gid){ cs().pg=null; save(); } toast('Diese Partie gibt es nicht mehr.',3000); scrPvp(); return; } startPvp(gid,rec,gen); }).catch(()=>{ toast('Laden fehlgeschlagen.',3000); scrPvp(); }); }
  function startPvp(gid,rec,gen){
    const r=RT(), me=myKey(); const side=rec.wk===me?1:rec.bk===me?-1:0; const E=ChessEngine(); E.start(); const bd=Board(); bd.flip=side<0; const oppN=side?(side>0?rec.b:rec.w):null;
    S={gen,pv:1,gid,rec,side,E,bd,n:0,hist:[],reps:{},sel:-1,over:false,tc:rec.tc||0,clk:{w:(rec.tc||0)*1000,b:(rec.tc||0)*1000,last:0,run:false},mvStr:'',back:scrPvp,npc:{n:oppN||'',e:'👤'}};
    head(side?'👥 Gegen '+oppN:'👀 '+rec.w+' ⚔ '+rec.b,()=>{ if(side&&!S.over&&!confirm('Die Partie läuft weiter (deine Uhr auch!). Verlassen? Über „Laufende Partie fortsetzen“ kommst du zurück.')) return; (side?scrLevels:scrLive)(); });
    BODY.innerHTML='<div class="zc-main"><div id="zc-bw" style="position:relative"></div><div class="zc-side"><div class="zc-card"><b>'+(side?'👤 '+esc(oppN):'⚪ '+esc(rec.w)+' ⚔ ⚫ '+esc(rec.b))+'</b>'+(side?'<span style="opacity:.75"> · Elo '+(side>0?rec.eb:rec.ew)+'</span>':'')+'<div style="font-size:.74rem;opacity:.8;margin-top:2px">'+(side?'Du spielst '+(side>0?'⚪ Weiß':'⚫ Schwarz')+(rec.tc?' · ⏱ '+rec.tc/60+' Min':' · ohne Uhr'):(rec.tc?'⏱ '+rec.tc/60+' Min':'ohne Uhr')+' · Zuschauer-Modus')+'</div></div>'
      +'<div class="zc-card" id="zc-clk" style="display:none"></div><div class="zc-card" id="zc-st" style="font-weight:800">…</div><div id="pv-dr"></div>'
      +'<div style="display:flex;gap:6px"><button class="zc-btn g" id="pv-fl" style="margin:0">🔃 Drehen</button>'+(side?'<button class="zc-btn g" id="pv-dro" style="margin:0">🤝 Remis anbieten</button><button class="zc-btn r" id="pv-rs" style="margin:0">🏳 Aufgeben</button>':'')+'</div><div id="pv-ab"></div></div></div>';
    $('zc-bw').appendChild(bd.el); bd.onclick=pvClick; $('pv-fl').onclick=()=>{ bd.flip=!bd.flip; pvSync(); };
    if(side){ $('pv-rs').onclick=()=>{ if(!S.over&&confirm('Wirklich aufgeben?')) pvWrite({r:side>0?'b':'w',why:'resign'}); }; $('pv-dro').onclick=()=>{ if(S.over) return; r.ref(PV+gid).update({dr:{by:side,at:Date.now()}}); toast('Remis angeboten …',2000); }; } else { try{ award('spec1'); }catch(e){} }
    S.ref=r.ref(PV+gid); S.cb=sn=>pvOn(sn.val()); S.ref.on('value',S.cb);
    const gen2=S.gen; const iv=setInterval(()=>{ if(!OV||S.gen!==gen2||S.over){ clearInterval(iv); return; } pvTick(); pvAbortBtn(); },250); S.ckT=iv; pvSync(); }
  const pvLetter=()=>S.side>0?'w':'b';
  function pvSync(){ if(!S.pv) return; const {E,bd}=S; bd.cells=E.cells(); bd.check=E.inCheck()?findKing(bd.cells,E.turn()):-1; bd.render(); const el=$('zc-st'); if(el){ let t; if(S.over) t=S.msg||'Partie beendet'; else if(!S.side) t=(E.turn()>0?'⚪ ':'⚫ ')+(E.turn()>0?S.rec.w:S.rec.b)+' ist am Zug'; else t=E.turn()===S.side?'👉 Du bist dran':'⏳ '+S.npc.n+' ist dran'; if(!S.over&&E.inCheck()) t+=' · ⚠️ SCHACH!'; el.textContent=t; } pvClk(); }
  function pvClk(){ const el=$('zc-clk'); if(!el||!S.tc) return; const k=S.clk, turn=S.E.turn()>0?'w':'b'; const top=S.side<0?'w':'b', bot=S.side<0?'b':'w'; const nm=sd=>S.side?(sd===pvLetter()?'Du':S.npc.n):(sd==='w'?S.rec.w:S.rec.b); const cell=(sd)=>'<div style="flex:1;text-align:center;border-radius:10px;padding:5px;background:'+(turn===sd&&!S.over&&k.run?'rgba(255,213,79,.3)':'rgba(255,255,255,.08)')+'"><small>'+esc(nm(sd))+'</small><div style="font:900 1.5rem monospace;'+(k[sd]<20000?'color:#ef5350':'')+'">'+fmtT(k[sd])+'</div></div>'; el.style.display='flex'; el.style.gap='8px'; el.innerHTML=cell(top)+cell(bot); }
  function pvTick(){ if(!S.pv||S.over||!S.tc||!S.clk.run) return; const now=Date.now(), el=now-S.clk.last; S.clk.last=now; const sd=S.E.turn()>0?'w':'b'; S.clk[sd]-=el; pvClk(); if(!S.side) return; const mine=pvLetter();
    if(sd===mine&&S.clk[sd]<=0){ S.clk[sd]=0; pvWrite({r:mine==='w'?'b':'w',why:'time'}); } else if(sd!==mine&&S.clk[sd]<=-4000){ S.clk[sd]=0; pvWrite({r:mine,why:'time'}); } }
  function pvWrite(res){ if(S.resW||S.over) return; S.resW=1; const r=RT(); if(!r) return; r.ref(PV+S.gid).update({res,st:'done',at:Date.now()}).catch(()=>{ S.resW=0; }); }
  function pvAbortBtn(){ if(S.tc||!S.side||S.over||S.E.turn()===S.side||!S.rec) return; const el=$('pv-ab'); if(!el) return; const idle=Date.now()-(S.rec.at||0); if(idle>90000&&!el.innerHTML) { el.innerHTML='<button class="zc-btn g" id="pv-x" style="margin-top:6px">⏹ Gegner reagiert nicht – Partie abbrechen (ohne Elo)</button>'; $('pv-x').onclick=()=>pvWrite({r:'x',why:'abort'}); } }
  function pvClick(i){ if(S.over||!S.side||S.E.turn()!==S.side) return; const {E,bd}=S; const mv=E.moves(); const own=bd.cells[i]!==0&&(bd.cells[i]>0)===(S.side>0);
    if(S.sel>=0){ const ms=mv.filter(m=>m.f===S.sel&&m.t===i); if(ms.length){ if(ms[0].p) promoAsk(S.side,p=>{ const m=ms.find(x=>x.p===p); if(m) pvMove(m); }); else pvMove(ms[0]); return; } }
    if(own){ S.sel=i; bd.sel=i; const t=mv.filter(m=>m.f===i); bd.dots=t.map(m=>m.t); bd.caps=t.filter(m=>bd.cells[m.t]||((m.m>>20)&15)===2).map(m=>m.t); } else { S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; } bd.render(); }
  function pvApply(m){ const {E,bd}=S; E.make(m.m); S.hist.push(m); S.n++; const k=E.key(); S.reps[k]=(S.reps[k]||0)+1; bd.last=[m.f,m.t]; S.sel=-1; bd.sel=-1; bd.dots=[]; bd.caps=[]; return E.status(S.reps[k]); }
  function pvMove(m){ if(S.over) return; pvTick(); if(S.over) return; const u=S.E.uci(m.m); const st=pvApply(m); if(S.hist.length===1){ S.clk.run=true; S.clk.last=Date.now(); } S.mvStr=(S.mvStr?S.mvStr+' ':'')+u; pvSync();
    const r=RT(); if(r){ r.ref(PV+S.gid).update({mv:S.mvStr,tw:Math.round(S.clk.w),tb:Math.round(S.clk.b),at:Date.now(),dr:null}).catch(()=>toast('Zug konnte nicht gesendet werden!',3000)); r.ref(PL+S.gid).update({at:Date.now(),n:S.n}).catch(()=>{}); }
    if(st.over) pvOver(st); }
  function pvOver(st){ if(!S.side) return; const last=-S.E.turn(); const res=st.res==='mate'?{r:st.win>0?'w':'b',why:'mate'}:{r:'d',why:st.res}; pvWrite(res); }
  function pvOn(rec){ if(!S||!S.pv||!rec){ return; } S.rec=rec; const {E}=S; const list=(rec.mv||'').trim()?rec.mv.trim().split(/\s+/):[]; let st=null, changed=false;
    for(let i=S.n;i<list.length;i++){ const m=E.moves().find(x=>E.uci(x.m)===list[i]); if(!m) break; st=pvApply(m); changed=true; S.mvStr=list.slice(0,i+1).join(' '); }
    if(changed){ S.clk.w=rec.tw; S.clk.b=rec.tb; S.clk.last=Date.now(); if(S.hist.length>=1) S.clk.run=!!S.tc; pvSync(); if(st&&st.over) pvOver(st); }
    if(rec.dr&&S.side&&rec.dr.by!==S.side&&!S.over&&!S.drShown){ S.drShown=1; dialog($('zc-bw'),'🤝 Remis-Angebot',esc(S.npc.n)+' bietet dir Remis an.',[['✅ Annehmen',()=>pvWrite({r:'d',why:'agreed'})],['❌ Ablehnen',()=>{ S.drShown=0; RT().ref(PV+S.gid).update({dr:null}); },'b']]); }
    if(!rec.dr) S.drShown=0;
    if(rec.res&&!S.over) pvFinal(rec); }
  const WHY={mate:'Schachmatt',resign:'Aufgabe',time:'Zeit abgelaufen',agreed:'Remis vereinbart',stalemate:'Patt',50:'50-Züge-Regel',insuf:'zu wenig Material',rep:'Stellungswiederholung',abort:'abgebrochen'};
  function pvFinal(rec){ if(S.over) return; S.over=true; if(S.ckT) clearInterval(S.ckT); const res=rec.res, side=S.side, why=WHY[res.why]||''; const r=RT(); let t, el={dl:0}; const out=res.r==='x'?0:res.r==='d'?0:((res.r==='w')===(side>0)||(!side&&true))?1:-1;
    if(side){ if(res.r==='x') t='⏹ Partie abgebrochen (ohne Elo).'; else { const e=pvElo(rec,side,res.r); const k=rec.tc?'Blitz-Elo':'Elo'; t=(res.r==='d'?'🤝 Remis':((res.r==='w')===(side>0)?'🎉 Du hast gewonnen':'😔 Du hast verloren'))+' ('+why+')'+(e?(e.capped?' · heute schon 3× gegen '+S.npc.n+' – keine Elo-Änderung':' · '+k+' '+(e.dl>=0?'+':'')+e.dl+' → '+e.now):''); } }
    else t=(res.r==='d'?'🤝 Remis':res.r==='w'?'⚪ '+rec.w+' gewinnt':res.r==='b'?'⚫ '+rec.b+' gewinnt':'⏹ abgebrochen')+' ('+why+')';
    S.msg=t; pvSync(); if(r){ try{ r.ref(PL+S.gid).remove(); }catch(e){} } const cc=cs(); if(side&&cc.pg===S.gid){ cc.pg=null; save(); }
    const G={hist:S.hist.slice(),human:side>0?1:-1,npc:S.npc,cache:{},brk:{}}, nm=S.npc.n, tc=S.rec.tc, gen=S.gen, col=side; setTimeout(()=>{ if(!OV||S.gen!==gen||!$('zc-bw')) return; const btns=[]; if(side&&res.r!=='x') btns.push(['🔄 Revanche (Farben getauscht)',()=>sendInvite(nm,tc,-col)]); if(S.hist.length>=2) btns.push(['🔍 Analyse mit Erklärung',()=>scrAnalysis(G),'o']); btns.push(['📋 Zurück',()=>side?scrLevels():scrLive(),'b']); dialog($('zc-bw'),'Partie beendet',esc(t),btns); },900); }
  function pvElo(rec,side,r){ const c=cs(); c.pvd=c.pvd||{}; const gid=S.gid; if(c.pvd[gid]) return null; c.pvd[gid]=1; const ks=Object.keys(c.pvd); if(ks.length>40) delete c.pvd[ks[0]]; const day=dayKey(); if(!c.pvc||c.pvc.d!==day) c.pvc={d:day,m:{}}; const oppK=side>0?rec.bk:rec.wk; const n=c.pvc.m[oppK]||0; c.pvc.m[oppK]=n+1;
    const K=rec.tc?'belo':'elo'; const oppE=(side>0?rec.eb:rec.ew)||1000; const out=r==='d'?0:((r==='w')===(side>0))?1:-1; let dl=0; if(n<3){ const g=gains(oppE,c[K]); dl=out>0?g.w:out<0?g.l:g.d; c[K]=Math.max(100,c[K]+dl); }
    if(out>0){ c.w++; c.pw=(c.pw||0)+1; } else if(out<0) c.l++; else c.d++; try{ checkBadges(); }catch(e){} save(); pushElo(); return {dl,now:c[K],capped:n>=3}; }

  /* ═══ 15) Eigener Gegner (Name, Figur, Stärke, Spielstil) ═══ */
  const CN_EMO=['🦄','🐸','🐙','🦖','🐧','🐝','🦅','🐘','🦋','🐵','🧙','🤠'];
  const CN_ST={norm:{n:'Ausgewogen',t:'Spielt, wie die Stärke es vorgibt.'},wild:{n:'Wild',t:'Rechnet tiefer, patzt aber häufiger – spannende Partien.'},vors:{n:'Vorsichtig',t:'Macht selten Patzer, denkt aber flacher.'}};
  function customNpc(){ const k=cs().cn||{n:'Mein Gegner',e:'🦄',r:1000,st:'norm'}; let b=NPC[0]; NPC.forEach(x=>{ if(x.r<=k.r) b=x; }); const p=Object.assign({},b.p);
    if(k.st==='wild'){ p.noise=(p.noise||0)*1.8+25; p.depth=Math.min(8,(p.depth||1)+1); p.ms=(p.ms||500)*1.2; } else if(k.st==='vors'){ p.noise=(p.noise||0)*.5; p.rnd=(p.rnd||0)*.4; }
    return {id:'custom',n:k.n,e:k.e,r:k.r,d:'Dein selbst gebauter Gegner ('+CN_ST[k.st||'norm'].n+'). Übungspartie ohne Elo.',p,cust:1,ni0:0}; }
  function scrCustom(){
    resetS(); head('🛠️ Eigener Gegner',scrLevels); const c=cs(); const k=Object.assign({n:'Mein Gegner',e:'🦄',r:1000,st:'norm'},c.cn||{});
    const draw=()=>{ BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card"><b>Bau dir deinen eigenen Schach-Gegner</b><div style="font-size:.76rem;opacity:.85;margin:2px 0 6px">Partien gegen ihn sind Übung: sie geben keine Elo und keine MT, du darfst ihn aber so oft ändern, wie du willst.</div>'
      +'<label class="zc-lab" style="margin-top:0">Name</label><input class="zc-in" id="cn-n" maxlength="14" value="'+esc(k.n)+'">'
      +'<label class="zc-lab">Figur</label><div>'+CN_EMO.map(e=>'<span class="zc-chip" data-e="'+e+'" style="cursor:pointer;font-size:1.3rem;'+(k.e===e?'outline:2px solid #ffd54f;':'')+'">'+e+'</span>').join('')+'</div>'
      +'<label class="zc-lab">Stärke: Elo <b id="cn-rv">'+k.r+'</b></label><input type="range" id="cn-r" min="400" max="2500" step="50" value="'+k.r+'" style="width:100%">'
      +'<label class="zc-lab">Spielstil</label><div style="display:flex;gap:4px">'+Object.keys(CN_ST).map(x=>'<button class="zc-btn '+(k.st===x?'b':'g')+'" data-s="'+x+'" style="margin:0;flex:1;padding:6px 1px;font-size:.74rem">'+CN_ST[x].n+'</button>').join('')+'</div><small style="opacity:.8">'+CN_ST[k.st].t+'</small>'
      +'<button class="zc-btn" id="cn-go" style="margin-top:10px">▶ Speichern &amp; spielen</button></div></div>';
      BODY.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ k.n=$('cn-n').value; k.e=b.dataset.e; draw(); });
      BODY.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ k.n=$('cn-n').value; k.st=b.dataset.s; draw(); });
      $('cn-r').oninput=()=>{ k.r=+$('cn-r').value; $('cn-rv').textContent=k.r; };
      $('cn-go').onclick=()=>{ k.n=($('cn-n').value||'Mein Gegner').trim().slice(0,14)||'Mein Gegner'; k.r=+$('cn-r').value; c.cn={n:k.n,e:k.e,r:k.r,st:k.st}; save(); scrGame(0,{custom:1}); }; };
    draw(); }

  /* ═══ 16) Tages-Turnier: 8 Spieler, K.-o., 3 Runden, jeden Tag neu ═══ */
  const TN_RN=['Viertelfinale','Halbfinale','Finale'];
  function tnRand(seed){ let a=seed|0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  function tnGet(){ const c=cs(), day=dayKey(); if(c.tn&&c.tn.d===day) return c.tn; const rnd=tnRand(dayNum()*7919+c.elo), mid=recIdx(c.elo); const lo=Math.max(0,Math.min(NPC.length-7,mid-3)); const pool=NPC.slice(lo,lo+7).map(n=>n.id).sort(()=>rnd()-.5);
    const ops=pool.map(id=>npcIdx(id)).sort((a,b)=>NPC[a].r-NPC[b].r); c.tn={d:day,ops:[ops[2],ops[4],ops[6]],rd:0,out:false,done:false,pz:0,g:0}; save(); return c.tn; }
  function scrTourney(){
    resetS(); head('🏆 Tages-Turnier',scrLevels); const c=cs(), t=tnGet(); const nxt=!t.out&&!t.done;
    const prize=r=>Math.round(rebBase()*.004*(1+r)), champ=Math.round(rebBase()*.03);
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card"><b>Heute: 8 Spieler, K.-o.-System</b><div style="font-size:.78rem;opacity:.85;margin-top:3px">Gewinne 3 Partien hintereinander: Viertelfinale, Halbfinale, Finale. Bei Remis wird mit getauschten Farben wiederholt. Jede Partie zählt für deine Elo. Das Turnier gibt es einmal pro Tag, morgen ist ein neues dran.</div></div>'
      +TN_RN.map((rn,i)=>{ const n=NPC[t.ops[i]]; const st=i<t.rd?'✅ gewonnen':(t.out&&i===t.rd)?'❌ ausgeschieden':(i===t.rd&&!t.done)?'👉 jetzt':'⏳'; return '<div class="zc-card" style="display:flex;align-items:center;gap:8px;'+(i===t.rd&&nxt?'border:2px solid #ffd54f':'')+'"><span style="font-size:1.8rem">'+n.e+'</span><span style="flex:1"><b>'+rn+'</b><br><small>gegen '+esc(n.n)+' · Elo '+n.r+' · Preis '+price(prize(i))+' MT</small></span><span style="font-size:.78rem">'+st+'</span></div>'; }).join('')
      +'<div class="zc-card" style="text-align:center">🏆 Turniersieg: zusätzlich <b>'+price(champ)+' MT</b> + Abzeichen · bisher '+(c.tw||0)+' Turniersiege</div>'
      +(nxt?'<button class="zc-btn" id="tn-go">▶ '+(t.rd===0?'Turnier starten':TN_RN[t.rd]+' spielen')+'</button>':'<div class="zc-card" style="text-align:center;font-weight:800">'+(t.done?'🏆 Du hast das heutige Turnier gewonnen!':'Heute bist du in der '+TN_RN[t.rd]+' ausgeschieden.')+'<br><small style="opacity:.8">Morgen gibt es ein neues Turnier.</small></div>')+'</div>';
    if(nxt) $('tn-go').onclick=()=>tnPlay(); }
  function tnPlay(hum){ const t=tnGet(); scrGame(t.ops[t.rd],{tn:1,hc:null,tc:0,hum:hum||0}); }
  function tnAfter(res,ni,opt,hum){ const t=tnGet(), c=cs(); const prize=r=>Math.round(rebBase()*.004*(1+r));
    if(res===0){ tnPlay(-hum); return; }
    if(res>0){ giveMT(prize(t.rd)); t.rd++; if(t.rd>=3){ t.done=true; c.tw=(c.tw||0)+1; giveMT(Math.round(rebBase()*.03)); try{ checkBadges(); }catch(e){} toast('🏆 Turniersieger! +'+price(Math.round(rebBase()*.03))+' MT',5000); } }
    else t.out=true; save(); scrTourney(); }
  Z._tn={get:tnGet,after:tnAfter};

  /* ═══ 17) Lern-Pfad: 6 Kapitel mit je 5 Rätseln ═══ */
  const LPD={"hang": ["6k1/8/8/8/K7/8/1b1b4/QrR5 b - - 0 1|b1a1", "K7/8/Q7/3k4/8/r1pN4/8/8 b - - 0 1|a3a6", "8/8/4p3/6n1/2n1B1K1/3n4/8/1k6 b - - 0 1|g5e4", "1k6/8/8/8/8/1P6/1nK1N3/6r1 w - - 0 1|e2g1", "8/7p/7k/7p/4rP1p/1K2B3/7P/1B6 w - - 0 1|b1e4"], "m1": ["Kb6/2b3B1/P3N3/1b6/1P5p/8/2P2k2/8 b - - 0 1|b5c6", "8/8/4b3/p7/4r3/5K1k/8/2bNR3 w - - 0 1|e1h1", "8/7p/1b1PR3/5r2/8/K7/8/k7 w - - 0 1|e6e1", "8/8/8/6B1/8/R7/B6K/k7 w - - 0 1|g5f6", "8/8/8/1b6/2N5/3B2R1/7K/2k5 w - - 0 1|g3g1"], "fork": ["8/8/4k3/5N2/8/1K6/2r5/8 w - - 0 1|f5d4", "K7/8/3q3k/8/8/4N3/8/8 w - - 0 1|e3f5", "7k/5Q2/6n1/8/8/5K2/8/8 b - - 0 1|g6e5", "3r3N/8/7k/8/8/6K1/8/8 w - - 0 1|h8f7", "3r4/6k1/8/6N1/2N5/p7/8/1K6 w - - 0 1|g5e6"], "pin": ["B7/3B1k2/4n3/1K6/8/8/8/8 w - - 0 1|a8d5", "3b3K/6NB/8/8/6r1/1b4k1/8/8 b - - 0 1|d8f6", "8/8/8/7K/B4P2/5k2/4n3/4R3 w - - 0 1|a4d1", "4K3/3p3p/7p/2r5/8/k1PQ4/8/8 w - - 0 1|d3d6", "2K5/5k2/5n2/6R1/8/3p4/5RP1/8 w - - 0 1|g5f5"], "disc": ["8/8/7k/8/4B3/1P5K/6n1/7b b - - 0 1|g2f4", "3b4/B2kr3/3p4/1p1P2R1/8/8/8/1K6 b - - 0 1|e7e1", "8/8/8/4b1b1/B4N2/4k1BK/5b2/8 w - - 0 1|f4g2", "1K6/8/8/1n6/5k2/p6B/6R1/5q2 w - - 0 1|g2g4", "8/R7/Bp6/k2K4/8/8/2b5/8 w - - 0 1|a6d3"], "m2": ["8/5k2/1R6/3K4/7p/3Q3p/8/8|d3h7 f7e8 b6b8", "7k/B7/Q6p/8/1p3K2/8/8/8|a6g6 h6h5 a7d4", "6k1/3p3p/R7/K3pQ2/8/8/8/8|f5d7 g8f8 a6a8", "3Q4/1k5p/4R3/8/3p4/6K1/4r3/8|e6b6 b7a7 d8b8", "8/k7/2Q5/5K2/4R3/8/2p4p/3r4|e4a4 a7b8 a4a8"]};
  const LP=[
    {id:'hang',e:'🎯',n:'Ungedeckte Figuren',t:'Eine Figur, die von nichts beschützt wird, ist Beute. Frag dich vor jedem Zug: Wer deckt diese Figur? Wenn niemand, schlag zu – und achte darauf, dass deine eigene Figur danach nicht verloren geht.',d:'Eine gegnerische Figur ist ungedeckt. Schlage sie!'},
    {id:'m1',e:'♚',n:'Matt in 1',t:'Matt heißt: Der König steht im Schach und kann nicht mehr raus – weder ziehen noch schlagen noch dazwischenziehen. Such den Zug, der alle drei Fluchtwege auf einmal schließt.',d:'Setze den gegnerischen König mit einem Zug matt.'},
    {id:'fork',e:'🍴',n:'Gabel',t:'Bei einer Gabel greift eine Figur (oft der Springer) zwei Ziele gleichzeitig an. Der Gegner kann nur eines retten – du nimmst das andere. Besonders stark, wenn eines der Ziele der König ist.',d:'Finde den Zug, der zwei Figuren gleichzeitig angreift.'},
    {id:'pin',e:'📌',n:'Fesselung',t:'Eine gefesselte Figur darf nicht weg, weil dahinter der König (oder eine wertvollere Figur) steht. Läufer, Turm und Dame fesseln über lange Linien. Gefesselte Figuren kann man oft bequem angreifen und gewinnen.',d:'Finde den Zug, der eine Figur fesselt und dir Vorteil bringt.'},
    {id:'disc',e:'💥',n:'Abzug',t:'Beim Abzug ziehst du eine Figur weg und gibst damit einem Läufer, Turm oder einer Dame dahinter freie Bahn. Der Zug der Figur droht selbst etwas – so hat der Gegner zwei Probleme auf einmal.',d:'Ziehe so, dass eine Figur dahinter freie Bahn bekommt und angreift.'},
    {id:'m2',e:'👑',n:'Matt in 2',t:'Jetzt wird es richtig schwer: Du brauchst zwei Züge. Erst ein starker Zug (oft ein Schach oder eine Drohung), der Gegner antwortet, dann folgt das Matt. Denk in Fluchtfeldern des Königs.',d:'Setze in 2 Zügen matt. Der Gegner wehrt sich!'}];
  function lpPuz(ch,k){ return LPD[ch.id].map((x,i)=>{ const [fen,u]=x.split('|'); const m2=ch.id==='m2'; const seq=m2?u.split(' '):null; return {id:'lp_'+ch.id+i,t:'Kapitel '+(k+1)+': '+ch.n+' · '+(i+1)+'/5',d:ch.d,f:m2?fen+' w - - 0 1':fen,sol:[m2?seq[0]:u],seq:seq||undefined,mate:m2?2:undefined,near:[],elo:[0,0,0,0],fail:0,rew:1,lp:ch.id}; }); }
  const lpN=c=>{ const l=c.lp||{}; return LP.filter(ch=>(l[ch.id]||[]).filter(x=>x).length>=5).length; };
  function lpDone(p){ const c=cs(); c.lp=c.lp||{}; const a=c.lp[p.lp]=c.lp[p.lp]||[]; const i=+p.id.slice(-1); if(a[i]) return ' (schon gelöst)'; a[i]=1; const mt=Math.round(rebBase()*.003); giveMT(mt); let t=' · 🪙 +'+price(mt)+' MT'; if(a.filter(x=>x).length>=5){ const b=Math.round(rebBase()*.02); giveMT(b); t+=' · 🎓 Kapitel geschafft! +'+price(b)+' MT'; } save(); try{ checkBadges(); }catch(e){} return t; }
  function scrLp(){
    resetS(); head('🎓 Lern-Pfad',scrLevels); const c=cs(), l=c.lp||{};
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card"><b>Dein Weg zum Taktik-Profi</b><div style="font-size:.78rem;opacity:.85;margin-top:3px">6 Kapitel, jedes erklärt ein Muster und gibt dir 5 Rätsel dazu. Rätsel hier geben keine Elo, aber kleine MT-Belohnungen – und für ein fertiges Kapitel einen Bonus.</div><div style="margin-top:6px;font-weight:800">Geschafft: '+lpN(c)+' / 6 Kapitel</div></div>'
      +LP.map((ch,k)=>{ const n=(l[ch.id]||[]).filter(x=>x).length; return '<button class="zc-btn g zc-lv" data-k="'+k+'"><span class="i">'+ch.e+'</span><span style="flex:1"><b>'+(k+1)+'. '+esc(ch.n)+'</b>'+(n>=5?' ✅':'')+'<small>'+'⭐'.repeat(n)+'☆'.repeat(5-n)+'</small></span></button>'; }).join('')+'</div>';
    BODY.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>scrLpCh(+b.dataset.k)); }
  function scrLpCh(k){
    resetS(); const ch=LP[k]; head(ch.e+' '+ch.n,scrLp); const c=cs(), a=(c.lp||{})[ch.id]||[]; const ps=lpPuz(ch,k); S.puz=ps;
    BODY.innerHTML='<div style="max-width:440px;margin:0 auto"><div class="zc-card"><b>'+ch.e+' Das Muster</b><div style="font-size:.84rem;margin-top:4px;line-height:1.4">'+esc(ch.t)+'</div></div>'
      +ps.map((p,i)=>'<button class="zc-btn g zc-lv" data-i="'+i+'"><span class="i">'+(a[i]?'✅':'🧩')+'</span><span style="flex:1"><b>Rätsel '+(i+1)+'</b><small>'+(a[i]?'gelöst':'offen')+'</small></span></button>').join('')+'</div>';
    BODY.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; scrPuzzle(ps[i],false,()=>scrLpCh(k)); }); }
  // zugänglich für Tests/Hilfe
  Z._lp={LP,lpPuz,scr:scrLp};
  Z._startInv=startInvListen;
  Z._badges=BADGES; Z._award=award; Z._check=checkBadges;
  Z._OPS=OPS;
  Z._ES=ES; Z._hcFen=hcFen; Z._harvest=harvest;
  Z._coachPuz=coachPuz; Z._COACH=COACH;
  Z._explain=explain;
  Z.Engine=ChessEngine; Z._cs=cs; Z._S=()=>S; Z._brill=brilliant; Z._NPCs=NPC;
})();
