/* ZWorld — Welt-Bauer (nur Admin): Objekte im ganzen Zoo platzieren, für alle sichtbar (RTDB zoo_world/objs). (v773)
   ~80 Elemente aus dem Base-Katalog + 35 neue, lebendige (animierte) 3D-Elemente. */
(function(){
  'use strict';
  const MAXW=500;
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||2500); }catch(e){} };
  const ZB=()=>window.ZBases;
  const isAdm=()=>{ try{ return !!(ZB()&&ZB().isEd&&ZB().isEd()); }catch(e){ return false; } };

  /* ═══════════ Lebendige Elemente ═══════════ */
  const LIVE={}; const LCAT=[];
  const TAU=Math.PI*2;
  const emo=(e,sz)=>{ const sp=ZB().sprite(e,1); sp.scale.set(sz,sz,1); sp.position.y=0; return sp; };
  const mk=(geo,col,o)=>new THREE.Mesh(geo,new THREE.MeshLambertMaterial(Object.assign({color:col},o||{})));
  const bs=(geo,col,o)=>new THREE.Mesh(geo,new THREE.MeshBasicMaterial(Object.assign({color:col},o||{})));
  let _glow=null; const glowTex=()=>{ if(_glow) return _glow; const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); const g=x.createRadialGradient(32,32,2,32,32,30); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.4,'rgba(255,255,255,.45)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); return _glow=new THREE.CanvasTexture(c); };
  const glow=(col,sz,op)=>{ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,opacity:op==null?.9:op,depthWrite:false,blending:THREE.AdditiveBlending})); sp.scale.set(sz,sz,1); return sp; };
  const pts=(n,col,size,opts)=>{ const geo=new THREE.BufferGeometry(); const pos=new Float32Array(n*3); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); const o=Object.assign({color:col,size:size,transparent:true,depthWrite:false,sizeAttenuation:true},opts||{}); const m=new THREE.Points(geo,new THREE.PointsMaterial(o)); m.frustumCulled=false; m.userData.pos=pos; return m; };
  const flush=p=>{ p.geometry.attributes.position.needsUpdate=true; };
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const pond=(r,col)=>{ const m=mk(new THREE.CylinderGeometry(r,r,.14,20),col||0x3aa0ff); m.position.y=.08; return m; };
  const NOANI=/^w_(butterflies|birds|bunny|ducks|fishpond|cat|dog|chickens|trampoline)$/; // v941: reine Deko-Tiere ohne Nutzen – nicht mehr bauen/anbieten
  const add=(id,n,ic,grp,fn)=>{ if(NOANI.test(id)) return; LIVE[id]={id,n,ic,build:fn}; let g=LCAT.find(x=>x.g===grp); if(!g){ g={g:grp,items:[]}; LCAT.push(g); } g.items.push({t:id,n,ic,k:'L'}); };
  const GRP_A='🦋 Lebendig: Tiere', GRP_B='✨ Lebendig: Effekte', GRP_C='🎡 Lebendig: Bauten';

  // ── Tiere ──
  add('w_butterflies','Schmetterlinge','🦋',GRP_A,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<6;i++){ const s=emo('🦋',.9); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ s.position.set(Math.cos(t*.6+i*1.1)*3.5+Math.sin(t*1.3+i)*.8,1.3+Math.sin(t*2+i*2)*.6+i*.15,Math.sin(t*.5+i*1.7)*3.5); s.scale.x=.9*(.55+.45*Math.abs(Math.sin(t*9+i))); }); }; return g; });
  add('w_birds','Vogelschwarm','🐦',GRP_A,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<5;i++){ const s=emo('🐦',1.4); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const r=7+i*.8, an=t*(.5-i*.03)+i*1.3; s.position.set(Math.cos(an)*r,9+Math.sin(t*1.5+i)*.7,Math.sin(an)*r); }); }; return g; });
  add('w_bunny','Hüpfender Hase','🐇',GRP_A,()=>{ const g=new THREE.Group(), s=emo('🐇',1.5); g.add(s); g.userData.upd=t=>{ const a=t*.5; s.position.set(Math.cos(a)*4,.8+Math.abs(Math.sin(t*5))*.9,Math.sin(a)*4); s.scale.x=-1.5; }; return g; });
  add('w_ducks','Enten-Teich','🦆',GRP_A,()=>{ const g=new THREE.Group(); g.add(pond(4)); const a=[]; for(let i=0;i<3;i++){ const s=emo('🦆',1.1); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const an=t*.35+i*2.1; s.position.set(Math.cos(an)*2.4,.6+Math.sin(t*3+i)*.06,Math.sin(an)*2.4); }); }; return g; });
  add('w_fishpond','Fisch-Teich','🐟',GRP_A,()=>{ const g=new THREE.Group(); g.add(pond(3.2,0x2a8fd6)); const a=[]; for(let i=0;i<3;i++){ const s=emo('🐟',.9); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const an=t*.6+i*2.1, r=1.4+i*.5; const j=Math.pow(Math.max(0,Math.sin(t*1.1+i*2.4)),6); s.position.set(Math.cos(an)*r,.3+j*2,Math.sin(an)*r); }); }; return g; });
  add('w_cat','Spazier-Katze','🐈',GRP_A,()=>{ const g=new THREE.Group(), s=emo('🐈',1.5); g.add(s); g.userData.upd=t=>{ const p=(t*.12)%2, x=(p<1?p:2-p)*12-6, d=(p<1?1:-1); s.position.set(x,.75+Math.abs(Math.sin(t*6))*.12,0); s.scale.x=-1.5*d; }; return g; });
  add('w_dog','Rennender Hund','🐕',GRP_A,()=>{ const g=new THREE.Group(), s=emo('🐕',1.5); g.add(s); g.userData.upd=t=>{ const a=t*.9; s.position.set(Math.cos(a)*5,.8+Math.abs(Math.sin(t*8))*.25,Math.sin(a)*5); s.scale.x=1.5; }; return g; });
  add('w_chickens','Hühner-Gruppe','🐔',GRP_A,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<3;i++){ const s=emo('🐔',1.1); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ s.position.set(Math.cos(i*2.1+t*.15)*1.6,.55+Math.max(0,Math.sin(t*4+i*2))*.25,Math.sin(i*2.1+t*.15)*1.6); }); }; return g; });
  add('w_bees','Bienen & Blumen','🐝',GRP_A,()=>{ const g=new THREE.Group(); [[-.8,0],[.8,.3],[0,-.8]].forEach(([x,z],i)=>{ const f=emo(['🌻','🌼','🌷'][i],1.3); f.position.set(x,.7,z); g.add(f); }); const a=[]; for(let i=0;i<4;i++){ const s=emo('🐝',.55); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const an=t*3+i*1.6; s.position.set(Math.cos(an)*1.4,1.4+Math.sin(t*5+i)*.35,Math.sin(an)*1.4); }); }; return g; });
  add('w_trampoline','Trampolin-Hase','🐰',GRP_A,()=>{ const g=new THREE.Group(); const d=mk(new THREE.CylinderGeometry(2,2,.2,16),0x2c3e50); d.position.y=.6; g.add(d); const m=mk(new THREE.CylinderGeometry(1.8,1.8,.08,16),0xe74c3c); m.position.y=.72; g.add(m); [[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]].forEach(([x,z])=>{ const l=mk(new THREE.CylinderGeometry(.1,.1,.6,5),0x555555); l.position.set(x,.3,z); g.add(l); });
    const s=emo('🐰',1.4); g.add(s); g.userData.upd=t=>{ s.position.set(0,1.5+Math.abs(Math.sin(t*3))*3.2,0); m.scale.set(1,1,1); }; return g; });
  add('w_seesaw','Wippe mit Kindern','🧒',GRP_A,()=>{ const g=new THREE.Group(); const b=mk(new THREE.CylinderGeometry(.1,.7,1,3),0x7a5230); b.position.y=.5; b.rotation.y=Math.PI/2; g.add(b); const pl=new THREE.Group(); pl.position.y=1.05; g.add(pl); const p=mk(new THREE.BoxGeometry(6,.18,.7),0xc8a165); pl.add(p); const k1=emo('🧒',1.3), k2=emo('👧',1.3); k1.position.set(-2.4,.9,0); k2.position.set(2.4,.9,0); pl.add(k1); pl.add(k2);
    g.userData.upd=t=>{ pl.rotation.z=Math.sin(t*1.6)*.28; }; return g; });
  add('w_cloudwalk','Wolken am Himmel','☁️',GRP_A,()=>{ const g=new THREE.Group(), cl=[]; for(let i=0;i<3;i++){ const c=new THREE.Group(); [[0,0,0,2],[1.8,-.2,0,1.5],[-1.7,-.3,.2,1.4],[.4,.6,.3,1.3]].forEach(([x,y,z,r])=>{ const m=bs(new THREE.SphereGeometry(r,8,6),0xffffff,{transparent:true,opacity:.92}); m.position.set(x,y,z); c.add(m); }); c.position.y=13+i*1.5; g.add(c); cl.push(c); }
    g.userData.upd=t=>{ cl.forEach((c,i)=>{ c.position.x=((t*1.2+i*14)%40)-20; c.position.z=(i-1)*7; }); }; return g; });

  // ── Effekte ──
  add('w_fireflies','Glühwürmchen','✨',GRP_B,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<14;i++){ const s=glow(0xfff176,.9,.9); s.userData.b=[rnd(-5,5),rnd(.6,3),rnd(-5,5),rnd(0,TAU)]; g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const b=s.userData.b; s.position.set(b[0]+Math.sin(t*.7+b[3])*1.2,b[1]+Math.sin(t*1.1+b[3]*2)*.5,b[2]+Math.cos(t*.6+b[3])*1.2); s.material.opacity=.15+.85*Math.max(0,Math.sin(t*2.2+b[3]*3)); }); }; return g; });
  add('w_bubbles','Seifenblasen','🫧',GRP_B,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<10;i++){ const s=emo('🫧',.7+i%3*.2); g.add(s); a.push(s); }
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const p=(t*.12+i/10)%1; s.position.set(Math.sin(t*.9+i*2)*1.4,.3+p*6.5,Math.cos(t*.7+i)*1.4); s.material.opacity=1; }); }; return g; });
  add('w_smoke','Rauchsäule','💨',GRP_B,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<9;i++){ const s=glow(0x9aa0a6,2,.5); g.add(s); a.push(s); } const b=mk(new THREE.CylinderGeometry(.6,.8,.5,8),0x6b6b6b); b.position.y=.25; g.add(b);
    g.userData.upd=t=>{ a.forEach((s,i)=>{ const p=(t*.18+i/9)%1; s.position.set(Math.sin(t+i)*.4*p+p*1.2,.6+p*7,0); const z=1.2+p*3.5; s.scale.set(z,z,1); s.material.opacity=.55*(1-p); }); }; return g; });
  add('w_jet','Fontäne','⛲',GRP_B,()=>{ const g=new THREE.Group(); const b=mk(new THREE.CylinderGeometry(2.6,2.8,.7,16),0x9aa5ab); b.position.y=.35; g.add(b); const w=mk(new THREE.CylinderGeometry(2.3,2.3,.1,16),0x3aa0ff); w.position.y=.72; g.add(w); const N=36, p=pts(N,0x9ad7ff,.38); g.add(p);
    g.userData.upd=t=>{ const q=p.userData.pos; for(let i=0;i<N;i++){ const ph=(t*.8+i/N)%1, an=i*2.4; const c=i%3===0; const r=c?ph*.5:ph*2.2; q[i*3]=Math.cos(an)*r; q[i*3+1]=.8+(c?5*ph*(1-ph)*3.4:4*ph*(1-ph)*3.4); q[i*3+2]=Math.sin(an)*r; } flush(p); }; return g; });
  add('w_firework','Dauer-Feuerwerk','🎆',GRP_B,()=>{ const g=new THREE.Group(); const N=70, p=pts(N,0xffffff,.55,{vertexColors:false}); g.add(p); const dirs=[]; for(let i=0;i<N;i++){ const a=Math.random()*TAU, b=Math.acos(rnd(-1,1)); dirs.push([Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]); } let cyc=-1;
    g.userData.upd=t=>{ const T=3.6, c=Math.floor(t/T), tt=t%T, q=p.userData.pos; if(c!==cyc){ cyc=c; p.material.color.setHSL(Math.random(),1,.6); } if(tt<.9){ const y=tt/.9*11; for(let i=0;i<N;i++){ q[i*3]=0; q[i*3+1]=y; q[i*3+2]=0; } p.material.opacity=1; } else { const e=tt-.9; for(let i=0;i<N;i++){ const d=dirs[i], sp=5.5; q[i*3]=d[0]*sp*e; q[i*3+1]=11+d[1]*sp*e-2.2*e*e; q[i*3+2]=d[2]*sp*e; } p.material.opacity=Math.max(0,1-e/2.2); } flush(p); }; return g; });
  add('w_snow','Schneefall','❄️',GRP_B,()=>{ const g=new THREE.Group(); const N=180, p=pts(N,0xffffff,.28); g.add(p); const b=[]; for(let i=0;i<N;i++) b.push([rnd(-6,6),rnd(0,9),rnd(-6,6),rnd(0,TAU)]);
    g.userData.upd=t=>{ const q=p.userData.pos; for(let i=0;i<N;i++){ const o=b[i], y=9-((t*1.1+o[1])%9); q[i*3]=o[0]+Math.sin(t*.8+o[3])*.5; q[i*3+1]=y; q[i*3+2]=o[2]+Math.cos(t*.6+o[3])*.5; } flush(p); }; return g; });
  add('w_confetti','Konfetti-Regen','🎊',GRP_B,()=>{ const g=new THREE.Group(); const N=130, p=pts(N,0xffffff,.32,{vertexColors:true}); const col=new Float32Array(N*3); const c=new THREE.Color(); for(let i=0;i<N;i++){ c.setHSL(Math.random(),1,.6); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; } p.geometry.setAttribute('color',new THREE.BufferAttribute(col,3)); g.add(p); const b=[]; for(let i=0;i<N;i++) b.push([rnd(-4,4),rnd(0,8),rnd(-4,4),rnd(0,TAU)]);
    g.userData.upd=t=>{ const q=p.userData.pos; for(let i=0;i<N;i++){ const o=b[i]; q[i*3]=o[0]+Math.sin(t*2+o[3])*.6; q[i*3+1]=8-((t*1.6+o[1])%8); q[i*3+2]=o[2]+Math.cos(t*1.7+o[3])*.6; } flush(p); }; return g; });
  add('w_lanterns','Himmelslaternen','🏮',GRP_B,()=>{ const g=new THREE.Group(), a=[]; for(let i=0;i<6;i++){ const l=new THREE.Group(); const b=bs(new THREE.BoxGeometry(.7,.9,.7),0xff9a3c); l.add(b); const gl=glow(0xffb74d,2.4,.8); l.add(gl); g.add(l); a.push(l); }
    g.userData.upd=t=>{ a.forEach((l,i)=>{ const p=(t*.045+i/6)%1; l.position.set(Math.sin(t*.4+i*2)*3+i-2.5,1.5+p*22,Math.cos(t*.3+i)*3); }); }; return g; });
  add('w_balloons','Ballon-Bündel','🎈',GRP_B,()=>{ const g=new THREE.Group(), a=[]; [0xe74c3c,0xf1c40f,0x3498db,0x2ecc71,0xe056fd].forEach((c,i)=>{ const b=new THREE.Group(); const m=mk(new THREE.SphereGeometry(.8,10,8),c); m.scale.y=1.2; m.position.y=4.2; b.add(m); const s=mk(new THREE.CylinderGeometry(.015,.015,4,3),0xffffff); s.position.y=2; b.add(s); b.position.x=(i-2)*.7; g.add(b); a.push(b); }); const w=mk(new THREE.BoxGeometry(.6,.5,.6),0x7a5230); w.position.y=.25; g.add(w);
    g.userData.upd=t=>{ a.forEach((b,i)=>{ b.rotation.z=Math.sin(t*1.1+i)*.09; b.position.y=Math.sin(t*1.4+i*1.3)*.25; }); }; return g; });
  add('w_ripples','Teich mit Wellen','🌊',GRP_B,()=>{ const g=new THREE.Group(); g.add(pond(3.4,0x2f9bd6)); const a=[]; for(let i=0;i<3;i++){ const r=bs(new THREE.RingGeometry(.9,1,24),0xffffff,{transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}); r.rotation.x=-Math.PI/2; r.position.y=.17; g.add(r); a.push(r); }
    g.userData.upd=t=>{ a.forEach((r,i)=>{ const p=(t*.35+i/3)%1; r.scale.setScalar(.3+p*3.1); r.material.opacity=.7*(1-p); }); }; return g; });
  add('w_rainbow','Regenbogen','🌈',GRP_B,()=>{ const g=new THREE.Group(), a=[]; [0xe74c3c,0xe67e22,0xf1c40f,0x2ecc71,0x3498db,0x8e44ad].forEach((c,i)=>{ const t=bs(new THREE.TorusGeometry(8-i*.55,.3,6,32,Math.PI),c,{transparent:true,opacity:.85}); g.add(t); a.push(t); });
    g.userData.upd=t=>{ a.forEach((m,i)=>{ m.material.opacity=.7+.2*Math.sin(t*1.2+i*.7); }); }; return g; });
  add('w_aurora','Polarlicht','🌌',GRP_B,()=>{ const g=new THREE.Group(), a=[]; [0x39ff9a,0x35d0ff,0xb26bff].forEach((c,i)=>{ const m=bs(new THREE.PlaneGeometry(26,7,12,1),c,{transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}); m.position.set(0,13+i*1.5,-i*2); g.add(m); a.push(m); });
    g.userData.upd=t=>{ a.forEach((m,i)=>{ m.material.opacity=.15+.12*Math.sin(t*.8+i*1.7); m.scale.x=1+.08*Math.sin(t*.5+i); m.position.x=Math.sin(t*.3+i)*2; const p=m.geometry.attributes.position; for(let k=0;k<p.count;k++){ const x=p.getX(k); p.setZ(k,Math.sin(t*1.2+x*.35+i)*1.4); } p.needsUpdate=true; }); }; return g; });
  add('w_comet','Komet-Flug','☄️',GRP_B,()=>{ const g=new THREE.Group(), s=emo('☄️',5); g.add(s); g.userData.upd=t=>{ const T=12, p=(t%T)/T; s.visible=p<.5; const q=p/.5; s.position.set(-40+q*80,28-q*14,-12+q*14); }; return g; });
  add('w_star','Goldener Stern','⭐',GRP_B,()=>{ const g=new THREE.Group(); const st=new THREE.Group(); const m=bs(new THREE.OctahedronGeometry(1.3,0),0xffd54f); m.scale.set(1,1.6,1); st.add(m); const m2=bs(new THREE.OctahedronGeometry(1.3,0),0xffe98a); m2.rotation.y=Math.PI/4; m2.scale.set(1,1.6,1); st.add(m2); st.position.y=3.2; g.add(st); const gl=glow(0xffd54f,5,.7); gl.position.y=3.2; g.add(gl);
    g.userData.upd=t=>{ st.rotation.y=t*1.2; st.position.y=3.2+Math.sin(t*1.5)*.35; gl.position.y=st.position.y; gl.scale.setScalar(4.4+Math.sin(t*3)*.8); }; return g; });
  add('w_disco','Disco-Kugel','🪩',GRP_B,()=>{ const g=new THREE.Group(); const p=mk(new THREE.CylinderGeometry(.08,.08,4,5),0x444444); p.position.y=2; g.add(p); const b=mk(new THREE.IcosahedronGeometry(1.2,1),0xcfd8dc,{flatShading:true}); b.position.y=4.4; g.add(b); const a=[]; [0xff4d4d,0x4dff88,0x4da6ff,0xffd24d,0xe056fd,0x4dfff3].forEach((c)=>{ const s=glow(c,1.6,.85); g.add(s); a.push(s); });
    g.userData.upd=t=>{ b.rotation.y=t*.9; a.forEach((s,i)=>{ const an=t*1.4+i*Math.PI/3; s.position.set(Math.cos(an)*2.6,4.4+Math.sin(t*2+i)*.8,Math.sin(an)*2.6); }); }; return g; });
  add('w_lamp','Leuchtende Laterne','💡',GRP_B,()=>{ const g=new THREE.Group(); const p=mk(new THREE.CylinderGeometry(.1,.14,3.6,6),0x2c3e50); p.position.y=1.8; g.add(p); const h=bs(new THREE.SphereGeometry(.35,8,6),0xfff3b0); h.position.y=3.8; g.add(h); const gl=glow(0xfff0a0,3.4,.8); gl.position.y=3.8; g.add(gl);
    g.userData.upd=t=>{ gl.material.opacity=.65+.2*Math.sin(t*3.1)+.08*Math.sin(t*11); }; return g; });
  add('w_campfire','Lagerfeuer lebendig','🔥',GRP_B,()=>{ const g=new THREE.Group(); for(let i=0;i<4;i++){ const l=mk(new THREE.CylinderGeometry(.12,.12,1.3,5),0x6b4a2a); const a=i/4*TAU; l.position.set(Math.cos(a)*.4,.2,Math.sin(a)*.4); l.rotation.z=Math.PI/2.4; l.rotation.y=-a; g.add(l); } const fl=[]; [[0xff6a00,.7,1.8],[0xffa600,.5,1.4],[0xffe066,.3,1]].forEach(([c,r,h])=>{ const m=bs(new THREE.ConeGeometry(r,h,7),c,{transparent:true,opacity:.92}); m.position.y=h/2+.2; g.add(m); fl.push(m); }); const N=14, sp=pts(N,0xffc266,.22); g.add(sp); const gl=glow(0xff9a3c,5,.55); gl.position.y=1; g.add(gl);
    g.userData.upd=t=>{ fl.forEach((m,i)=>{ m.scale.set(1+Math.sin(t*9+i*2)*.12,1+Math.sin(t*13+i)*.2,1+Math.cos(t*11+i)*.12); m.rotation.y=t*2+i; }); const q=sp.userData.pos; for(let i=0;i<N;i++){ const p=(t*.6+i/N)%1; q[i*3]=Math.sin(i*2.7+t)*.5*p; q[i*3+1]=.6+p*4; q[i*3+2]=Math.cos(i*1.9+t)*.5*p; } flush(sp); gl.material.opacity=.45+.15*Math.sin(t*10); }; return g; });

  // ── Bauten ──
  add('w_flag','Wehende Flagge','🚩',GRP_C,()=>{ const g=new THREE.Group(); const p=mk(new THREE.CylinderGeometry(.08,.1,6.5,6),0xcfd2d6); p.position.y=3.25; g.add(p); const seg=[]; for(let i=0;i<6;i++){ const m=mk(new THREE.BoxGeometry(.7,1.6,.04),i%2?0xffffff:0xe74c3c); m.position.set(.35+i*.7,5.6,0); g.add(m); seg.push(m); }
    g.userData.upd=t=>{ seg.forEach((m,i)=>{ m.position.z=Math.sin(t*4-i*.8)*.2*(i+1)/3; m.rotation.y=Math.cos(t*4-i*.8)*.25; }); }; return g; });
  add('w_windmill','Windmühle (dreht sich)','🌬️',GRP_C,()=>{ const g=new THREE.Group(); const t=mk(new THREE.CylinderGeometry(1.2,2,6,8),0xe8dcc8); t.position.y=3; g.add(t); const r=mk(new THREE.ConeGeometry(1.7,1.8,8),0xb5532f); r.position.y=6.9; g.add(r); const d=mk(new THREE.BoxGeometry(.8,1.4,.1),0x6b4a2a); d.position.set(0,.7,1.95); g.add(d); const bl=new THREE.Group(); bl.position.set(0,6,1.5); g.add(bl); const hub=mk(new THREE.CylinderGeometry(.25,.25,.5,8),0x444444); hub.rotation.x=Math.PI/2; bl.add(hub); for(let i=0;i<4;i++){ const w=new THREE.Group(); w.rotation.z=i*Math.PI/2; const b=mk(new THREE.BoxGeometry(.5,3.6,.08),0xf4efe6); b.position.y=2.1; w.add(b); const s=mk(new THREE.BoxGeometry(.1,3.6,.1),0x6b4a2a); s.position.set(-.3,2.1,0); w.add(s); bl.add(w); }
    g.userData.upd=(t,dt)=>{ bl.rotation.z-=dt*.9; }; return g; });
  add('w_ferris','Riesenrad (dreht sich)','🎡',GRP_C,()=>{ const g=new THREE.Group(); const wh=new THREE.Group(); wh.position.y=8; g.add(wh); [-.5,.5].forEach(z=>{ const r=mk(new THREE.TorusGeometry(6,.16,6,36),0xeeeeee); r.position.z=z; wh.add(r); }); const cab=[]; for(let i=0;i<8;i++){ const a=i/8*TAU; const sp=mk(new THREE.BoxGeometry(12,.1,.1),0xcccccc); sp.rotation.z=a; wh.add(sp); const c=new THREE.Group(); c.position.set(Math.cos(a)*6,Math.sin(a)*6,0); const b=mk(new THREE.BoxGeometry(1.1,.9,1.1),[0xe74c3c,0xf1c40f,0x3498db,0x2ecc71][i%4]); b.position.y=-.55; c.add(b); wh.add(c); cab.push(c); }
    [-1,1].forEach(s=>{ const l=mk(new THREE.CylinderGeometry(.18,.22,9,6),0x7a5230); l.position.set(s*3,4,0); l.rotation.z=-s*.33; g.add(l); }); const hub=mk(new THREE.CylinderGeometry(.5,.5,1.4,10),0x444444); hub.rotation.x=Math.PI/2; hub.position.y=8; g.add(hub);
    g.userData.upd=(t,dt)=>{ wh.rotation.z+=dt*.28; cab.forEach(c=>{ c.rotation.z=-wh.rotation.z; }); }; return g; });
  add('w_carousel','Karussell (dreht sich)','🎠',GRP_C,()=>{ const g=new THREE.Group(); const rot=new THREE.Group(); g.add(rot); const b=mk(new THREE.CylinderGeometry(3.4,3.5,.35,20),0xf1c40f); b.position.y=.2; rot.add(b); const hs=[]; for(let i=0;i<6;i++){ const a=i/6*TAU, x=Math.cos(a)*2.3, z=Math.sin(a)*2.3; const p=mk(new THREE.CylinderGeometry(.06,.06,3,5),0xdddddd); p.position.set(x,1.8,z); rot.add(p); const h=emo(['🐴','🦄','🐴'][i%3],1.3); h.position.set(x,1.6,z); rot.add(h); hs.push(h); } const r=mk(new THREE.ConeGeometry(3.9,1.8,16),0xe74c3c); r.position.y=4.2; rot.add(r); const c=mk(new THREE.CylinderGeometry(.3,.3,3.3,8),0xffd54f); c.position.y=2; rot.add(c);
    g.userData.upd=(t,dt)=>{ rot.rotation.y+=dt*.8; hs.forEach((h,i)=>{ h.position.y=1.5+Math.sin(t*3+i*1.1)*.5; }); }; return g; });
  add('w_ufo','UFO (schwebt)','🛸',GRP_C,()=>{ const g=new THREE.Group(); const u=new THREE.Group(); u.position.y=6; g.add(u); const d=mk(new THREE.SphereGeometry(2.2,14,8),0xb0bec5); d.scale.y=.28; u.add(d); const c=mk(new THREE.SphereGeometry(1,12,8,0,TAU,0,Math.PI/2),0x7ad0ff,{transparent:true,opacity:.8}); c.position.y=.2; u.add(c); const ls=[]; for(let i=0;i<6;i++){ const a=i/6*TAU; const l=glow(0xffee58,.9,.9); l.position.set(Math.cos(a)*1.9,-.1,Math.sin(a)*1.9); u.add(l); ls.push(l); } const bm=bs(new THREE.ConeGeometry(2.4,6,16,1,true),0xfff59d,{transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}); bm.position.y=-3; u.add(bm);
    g.userData.upd=t=>{ u.position.y=6+Math.sin(t*1.2)*.5; u.rotation.y=t*.7; bm.material.opacity=.14+.08*Math.sin(t*3); ls.forEach((l,i)=>{ l.material.opacity=.5+.5*Math.abs(Math.sin(t*4+i)); }); }; return g; });
  add('w_robot','Roboter (winkt)','🤖',GRP_C,()=>{ const g=new THREE.Group(); const b=mk(new THREE.BoxGeometry(1.4,1.8,.9),0x90a4ae); b.position.y=1.9; g.add(b); const h=mk(new THREE.BoxGeometry(1,.9,.9),0xb0bec5); h.position.y=3.2; g.add(h); [-.25,.25].forEach(x=>{ const e=bs(new THREE.SphereGeometry(.12,6,5),0x00e5ff); e.position.set(x,3.25,.46); g.add(e); }); [-.45,.45].forEach(x=>{ const l=mk(new THREE.BoxGeometry(.4,1.1,.5),0x607d8b); l.position.set(x,.55,0); g.add(l); }); const arm=new THREE.Group(); arm.position.set(.85,2.6,0); const a=mk(new THREE.BoxGeometry(.3,1.2,.3),0x607d8b); a.position.y=-.5; arm.add(a); g.add(arm); const a2=mk(new THREE.BoxGeometry(.3,1.2,.3),0x607d8b); a2.position.set(-.95,2,0); g.add(a2); const ant=mk(new THREE.CylinderGeometry(.04,.04,.6,4),0x444444); ant.position.y=3.9; g.add(ant); const al=glow(0xff5252,.7,1); al.position.y=4.25; g.add(al);
    g.userData.upd=t=>{ arm.rotation.z=Math.PI*.7+Math.sin(t*5)*.45; al.material.opacity=.4+.6*Math.abs(Math.sin(t*3)); b.position.y=1.9+Math.sin(t*2)*.03; }; return g; });
  add('w_lighthouse','Leuchtturm','🗼',GRP_C,()=>{ const g=new THREE.Group(); const t=mk(new THREE.CylinderGeometry(1.2,1.9,9,10),0xffffff); t.position.y=4.5; g.add(t); [1.5,4,6.5].forEach((y,i)=>{ const s=mk(new THREE.CylinderGeometry(1.7-i*.28,1.78-i*.28,1.1,10),0xe74c3c); s.position.y=y; g.add(s); }); const top=mk(new THREE.CylinderGeometry(1.5,1.5,.3,10),0x444444); top.position.y=9.1; g.add(top); const lan=bs(new THREE.CylinderGeometry(.7,.7,1.1,8),0xfff59d); lan.position.y=9.8; g.add(lan); const r=mk(new THREE.ConeGeometry(1,1,8),0xe74c3c); r.position.y=10.8; g.add(r); const beam=new THREE.Group(); beam.position.y=9.8; g.add(beam); const bm=bs(new THREE.ConeGeometry(1.4,14,12,1,true),0xfff9c4,{transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}); bm.rotation.z=-Math.PI/2; bm.position.x=7; beam.add(bm); const gl=glow(0xfff59d,4,.9); gl.position.y=9.8; g.add(gl);
    g.userData.upd=(t,dt)=>{ beam.rotation.y+=dt*1.1; gl.material.opacity=.6+.3*Math.sin(t*4); }; return g; });
  add('w_swing','Schaukel (schwingt)','🪢',GRP_C,()=>{ const g=new THREE.Group(); [-1.6,1.6].forEach(x=>{ [-.6,.6].forEach(z=>{ const l=mk(new THREE.CylinderGeometry(.08,.08,3.8,5),0x7a5230); l.position.set(x,1.8,z*.9); l.rotation.x=z>0?.18:-.18; g.add(l); }); }); const top=mk(new THREE.CylinderGeometry(.09,.09,3.5,5),0x6b4a2a); top.rotation.z=Math.PI/2; top.position.y=3.65; g.add(top); const sw=new THREE.Group(); sw.position.y=3.6; g.add(sw); [-.5,.5].forEach(x=>{ const r=mk(new THREE.CylinderGeometry(.015,.015,2.6,3),0xdddddd); r.position.set(x,-1.3,0); sw.add(r); }); const s=mk(new THREE.BoxGeometry(1.2,.12,.5),0xc8a165); s.position.y=-2.6; sw.add(s); const k=emo('🧒',1.2); k.position.y=-2; sw.add(k);
    g.userData.upd=t=>{ sw.rotation.x=Math.sin(t*1.7)*.7; }; return g; });
  add('w_pinwheel','Windrad-Blume','🌀',GRP_C,()=>{ const g=new THREE.Group(); const p=mk(new THREE.CylinderGeometry(.06,.08,3,5),0x7cc24a); p.position.y=1.5; g.add(p); const w=new THREE.Group(); w.position.set(0,3.1,.1); g.add(w); [0xe74c3c,0xf1c40f,0x3498db,0x2ecc71].forEach((c,i)=>{ const b=mk(new THREE.BoxGeometry(.9,.9,.04),c); b.position.set(.45,.45,0); const h=new THREE.Group(); h.rotation.z=i*Math.PI/2; h.add(b); w.add(h); });
    g.userData.upd=(t,dt)=>{ w.rotation.z-=dt*3.2; }; return g; });

  setInterval(()=>{ try{ if(window.ZWorld&&ZWorld._wall) ZWorld._wall(); }catch(e){} },8000);
  /* ═══════════ Kern ═══════════ */
  const W=window.ZWorld={
    LIVE, objs:{}, nodes:{}, grp:null, solids:[], open:false, tab:0, pick:null, rot:0, sc:1, col:null, dist:10, lat:0, ghost:null, ring:null, sel:null, mine:[], tap:null, tapMode:false, _inited:false, _t0:performance.now(), _q:'',
    cats(){ const B=ZB(); const base=(B.CAT||[]).filter(c=>!c.adm).map(c=>({g:c.g,items:c.items.filter(i=>i.k!=='s')})); const wall=B.ALL&&B.ALL.wall?[{t:'wall',n:'Mauer (blockt)',ic:'🧱',k:'p'}]:[]; if(wall.length) base.push({g:'🧱 Mauer',items:wall}); return base.concat(LCAT); },
    total(){ return W.cats().reduce((a,c)=>a+c.items.length,0); },
    toggle(){ if(!isAdm()){ toast('Nur für den Admin'); return; } W.open?W.close():W.show(); },
    init(){
      if(W._inited) return; W._inited=true;
      const r=RT(); if(r){ const q=r.ref('zoo_world/objs');
        q.on('child_added',s=>W._set(s.key,s.val())); q.on('child_changed',s=>W._set(s.key,s.val())); q.on('child_removed',s=>W._del(s.key)); }
      else { try{ const l=JSON.parse(localStorage.getItem('zoo_world_local')||'{}'); Object.keys(l).forEach(k=>W._set(k,l[k])); }catch(e){} }
    },
    _ensureGrp(){ if(W.grp||typeof ZG==='undefined'||!ZG.scene) return !!W.grp; W.grp=new THREE.Group(); ZG.scene.add(W.grp); return true; },
    _build(v){
      if(NOANI.test(String(v.t||''))) return null;
      let node=null; const L=LIVE[v.t];
      if(L){ node=L.build(); }
      else { node=ZB().buildObj([v.t,0,0,0,1,v.c||null],'__world',0); }
      if(!node) return null; node.scale.multiplyScalar(v.s||1); node.position.set(v.x,v.y||0,v.z); node.rotation.y=(v.r||0)*Math.PI/180; return node;
    },
    _set(id,v){
      if(!v||!v.t) return; W.objs[id]=v; if(!W._ensureGrp()){ return; }
      W._drop3(id); const n=W._build(v); if(!n) return; n.userData.wid=id; n.userData.ph=Math.random()*TAU; n.userData.by=n.position.y; W.grp.add(n); W.nodes[id]=n; W._solids(); try{ W._wfix(n,v); }catch(e){}
    },
    /* v936: Seen/Teiche, die der Admin gesetzt hat, verschwinden, sobald ein Zoo-Platz in ihnen liegt */
    _slotCs(){ if(W._cs&&W._cs.length) return W._cs; const a=[]; try{ const n=(ZG.RING_SLOTS||20); for(let k=0;k<n;k++){ const e=ZG._slotEncPos(k); a.push({x:e.center.x,z:e.center.z}); } }catch(e){} if(a.length) W._cs=a; return a; },
    _isWater(n,v){ if(v&&(v.t==='pond'||v.t==='w_ducks'||v.t==='w_fishpond'||v.t==='w_ripples')) return true; let w=false; try{ n.traverse(o=>{ if(w||!o.isMesh||!o.material||!o.material.color) return; const gt=o.geometry&&o.geometry.type; if(gt!=='CylinderGeometry'&&gt!=='CircleGeometry'&&gt!=='PlaneGeometry') return; const c=o.material.color; if(c.b>c.r+.15&&c.b>.5){ const bb=new THREE.Box3().setFromObject(o), sz=new THREE.Vector3(); bb.getSize(sz); if(sz.y<.6&&Math.max(sz.x,sz.z)>3) w=true; } }); }catch(e){} return w; },
    _wfix(n,v){ const cs=W._slotCs(); if(!cs.length||!W._isWater(n,v)) return; n.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(n), sz=new THREE.Vector3(), ct=new THREE.Vector3(); bb.getSize(sz); bb.getCenter(ct); const r=Math.max(sz.x,sz.z)/2;
      const hit=cs.some(c=>Math.hypot(ct.x-c.x,ct.z-c.z)<r+20); if(!!n.userData.wgone!==hit){ n.userData.wgone=hit; if(hit) n.visible=false; if(hit) console.log('[Zoo-Plätze] See/Teich "'+(v&&v.t)+'" entfernt (Zoo-Platz liegt darin)'); } },
    _wall(){ Object.keys(W.nodes).forEach(id=>{ try{ W._wfix(W.nodes[id],W.objs[id]); }catch(e){} }); },
    _del(id){ delete W.objs[id]; W._drop3(id); W._solids(); if(W.sel===id) W.sel=null; },
    _drop3(id){ const n=W.nodes[id]; if(n){ try{ W.grp.remove(n); }catch(e){} delete W.nodes[id]; } },
    _solids(){
      const a=[]; Object.keys(W.objs).forEach(id=>{ const v=W.objs[id], n=W.nodes[id]; if(!n||v.t!=='wall') return; const sd=n.userData.solid; if(!sd) return; const k=(v.s||1); a.push({kind:'wall',hx:sd.hx*k,hz:sd.hz*k,x:v.x,z:v.z,th:(v.r||0)*Math.PI/180,owner:'__world'}); });
      W.solids=a;
    },
    // ── Schreiben ──
    _save(id,v){ const r=RT(); if(r) return r.ref('zoo_world/objs/'+id).set(v).catch(e=>toast('❌ '+e.message)); try{ const l=JSON.parse(localStorage.getItem('zoo_world_local')||'{}'); if(v) l[id]=v; else delete l[id]; localStorage.setItem('zoo_world_local',JSON.stringify(l)); }catch(e){} if(v) W._set(id,v); else W._del(id); },
    _newId(){ const r=RT(); return r?r.ref('zoo_world/objs').push().key:('l'+Date.now().toString(36)+Math.floor(Math.random()*1e4)); },
    target(){ if(W.tap) return W.tap; const a=ZG.yaw, fx=-Math.sin(a), fz=-Math.cos(a), rx=Math.cos(a), rz=-Math.sin(a); let x=ZG.pl.x+fx*W.dist+rx*W.lat, z=ZG.pl.z+fz*W.dist+rz*W.lat; const R=(ZG.WR||150)-3, d=Math.hypot(x,z); if(d>R){ x*=R/d; z*=R/d; } return {x:Math.round(x*2)/2,z:Math.round(z*2)/2}; },
    place(){
      if(!W.pick){ toast('Erst links ein Element wählen'); return; } if(Object.keys(W.objs).length>=MAXW){ toast('Maximum '+MAXW+' Objekte erreicht'); return; }
      const t=W.target(), id=W._newId(), v={t:W.pick,x:t.x,z:t.z,r:W.rot,s:W.sc,c:W.col||null,by:ZS.player,at:Date.now()}; if(!v.c) delete v.c; W.mine.push(id); W._save(id,v); toast('📍 Platziert ('+(Object.keys(W.objs).length+(RT()?1:0))+')',1200);
    },
    undo(){ const id=W.mine.pop(); if(!id){ toast('Nichts zum Zurücknehmen'); return; } W._save(id,null); },
    near(n){ const t=W.target(); return Object.keys(W.objs).map(id=>({id,d:Math.hypot(W.objs[id].x-t.x,W.objs[id].z-t.z)})).filter(o=>o.d<9).sort((a,b)=>a.d-b.d).slice(0,n||5); },
    select(){ const l=W.near(6); if(!l.length){ W.sel=null; toast('Nichts in der Nähe vom Zielpunkt'); return; } const i=l.findIndex(o=>o.id===W.sel); W.sel=(i+1<l.length)?l[i+1].id:(i<0?l[0].id:null); if(W.sel){ const v=W.objs[W.sel]; W.rot=v.r||0; W.sc=v.s||1; toast('👆 Gewählt: '+W._name(v.t),1500); } else toast('Auswahl aufgehoben',1200); },
    _name(t){ const c=W.cats(); for(const g of c){ const i=g.items.find(x=>x.t===t); if(i) return i.ic+' '+i.n; } return t; },
    _upd(patch){ const id=W.sel; if(!id||!W.objs[id]) return false; const v=Object.assign({},W.objs[id],patch); clearTimeout(W._ut); W.objs[id]=v; W._set(id,v); W._ut=setTimeout(()=>{ if(W.objs[id]) W._save(id,v); },250); return true; },
    rotate(d){ W.rot=((W.rot+d)%360+360)%360; if(W.sel) W._upd({r:W.rot}); W._ghostUpd(true); },
    scale(f){ W.sc=Math.max(.3,Math.min(5,Math.round(W.sc*f*100)/100)); if(W.sel) W._upd({s:W.sc}); W._ghostUpd(true); },
    setCol(c){ W.col=c; if(W.sel) W._upd({c:c||null}); W._ghostUpd(true); },
    moveHere(){ if(!W.sel){ toast('Erst ein Objekt wählen (👆)'); return; } const t=W.target(); W._upd({x:t.x,z:t.z}); },
    copy(){ if(!W.sel||!W.objs[W.sel]) { toast('Erst ein Objekt wählen (👆)'); return; } const t=W.target(), id=W._newId(), v=Object.assign({},W.objs[W.sel],{x:t.x+2,z:t.z+2,by:ZS.player,at:Date.now()}); W.mine.push(id); W._save(id,v); },
    del(){ if(!W.sel){ const l=W.near(1); if(!l.length){ toast('Nichts in der Nähe'); return; } W.sel=l[0].id; } const id=W.sel; W.sel=null; W._save(id,null); toast('🗑 Gelöscht',1200); },
    async clearAll(){ if(!Object.keys(W.objs).length) return; let ok=true; try{ ok=await new Promise(res=>{ const o=window.confirm?window.confirm('Wirklich ALLE '+Object.keys(W.objs).length+' Welt-Objekte löschen?'):true; res(o); }); }catch(e){} if(!ok) return; const r=RT(); if(r) await r.ref('zoo_world/objs').remove(); else { localStorage.removeItem('zoo_world_local'); Object.keys(W.objs).forEach(id=>W._del(id)); } W.sel=null; W.mine=[]; toast('🧹 Alles gelöscht'); },
    // ── Ghost / Markierung ──
    _ghostUpd(force){
      if(!W.open||!W._ensureGrp()) return; const t=W.target();
      if(W.sel&&W.nodes[W.sel]){ if(W.ghost){ W.ghost.visible=false; } }
      else if(W.pick){ if(force||!W.ghost||W.ghost.userData.k!==W.pick+'|'+W.sc+'|'+W.col){ if(W.ghost) W.grp.remove(W.ghost); const g=W._build({t:W.pick,x:0,z:0,r:0,s:W.sc,c:W.col}); if(g){ g.userData.k=W.pick+'|'+W.sc+'|'+W.col; W.ghost=g; W.grp.add(g); } } if(W.ghost){ W.ghost.visible=true; W.ghost.position.set(t.x,0,t.z); W.ghost.rotation.y=W.rot*Math.PI/180; } }
      else if(W.ghost){ W.ghost.visible=false; }
      if(!W.ring){ W.ring=new THREE.Mesh(new THREE.RingGeometry(1.2,1.5,24),new THREE.MeshBasicMaterial({color:0xffd54f,side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false})); W.ring.rotation.x=-Math.PI/2; W.ring.position.y=.06; W.grp.add(W.ring); }
      W.ring.visible=true; if(W.sel&&W.objs[W.sel]){ const v=W.objs[W.sel]; W.ring.position.set(v.x,.06,v.z); W.ring.scale.setScalar(1.2*(v.s||1)+.6); W.ring.material.color.setHex(0x00e5ff); } else { W.ring.position.set(t.x,.06,t.z); W.ring.scale.setScalar(Math.max(.8,W.sc*1.1)); W.ring.material.color.setHex(0xffd54f); }
    },
    // ── Anzeige-Schleife (Animation + Entfernungs-Culling) ──
    _ANIM:{ sway:['pine','oak','palm','cherry','autumn','bush','birch','bamboo','snowpine','flowerbed'], bob:['balloon','star','comet','shooting','satellite','ufo','rocket','alien','astronaut','galaxy','planet','moon','sun','earth','crystal','lantern','rainbow','tulip','sunflower','hibiscus','mushroom','xmas','telescope','spacecrystal'] },
    frame(dt){
      if(!W.grp) return; const t=(performance.now()-W._t0)/1000, cam=ZG.cam&&ZG.cam.position; if(!cam) return;
      const hide=!!(ZG._jumpActive||ZG._arcadeActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._spaceActive); W.grp.visible=!hide&&!(window.ZLife&&ZLife.cfg&&ZLife.cfg.deco===false); if(hide) return;
      Object.keys(W.nodes).forEach(id=>{ const n=W.nodes[id], v=W.objs[id]; const d=Math.hypot(n.position.x-cam.x,n.position.z-cam.z); n.visible=d<150&&!n.userData.wgone; if(!n.visible||d>90) return;
        if(n.userData.upd){ n.userData.upd(t,dt); return; } const tp=v&&v.t; if(!tp) return; const ph=n.userData.ph;
        if(W._ANIM.sway.indexOf(tp)>=0) n.rotation.z=Math.sin(t*1.3+ph)*.035; else if(W._ANIM.bob.indexOf(tp)>=0) n.position.y=(n.userData.by||0)+Math.sin(t*1.5+ph)*.3; else if(tp==='campfire') n.scale.y=(v.s||1)*(1+Math.sin(t*13+ph)*.07); });
      if(W.open) W._ghostUpd(false); else if(W.ring) W.ring.visible=false, W.ghost&&(W.ghost.visible=false);
      if(W.ghost&&W.ghost.userData.upd&&W.ghost.visible) W.ghost.userData.upd(t,dt);
    },
    // ── UI ──
    close(){ W.open=false; W.tapMode=false; W.tap=null; const p=document.getElementById('zwb-panel'); if(p) p.remove(); const o=document.getElementById('zwb-tapov'); if(o) o.remove(); if(W.ghost) W.ghost.visible=false; if(W.ring) W.ring.visible=false; },
    show(){
      W.open=true; W.init(); W._ensureGrp(); const old=document.getElementById('zwb-panel'); if(old) old.remove();
      const p=document.createElement('div'); p.id='zwb-panel';
      p.style.cssText='position:fixed;left:0;top:56px;bottom:86px;width:248px;z-index:585;background:rgba(14,18,34,.95);border-right:2px solid #9b59b6;border-radius:0 14px 14px 0;color:#fff;font-family:Arial,sans-serif;display:flex;flex-direction:column;box-shadow:4px 0 24px rgba(0,0,0,.45)';
      document.body.appendChild(p); W._ui();
    },
    _ui(){
      const p=document.getElementById('zwb-panel'); if(!p) return; const cats=W.cats(); if(W.tab>=cats.length) W.tab=0; const q=W._q.toLowerCase();
      const items=q?cats.reduce((a,c)=>a.concat(c.items),[]).filter(i=>(i.n+i.t).toLowerCase().indexOf(q)>=0):cats[W.tab].items;
      const btn='style="flex:1;min-width:0;padding:7px 2px;border:none;border-radius:8px;background:#2b3354;color:#fff;font-weight:800;font-size:.7rem;cursor:pointer"';
      const sw=['#ffffff','#e74c3c','#f1c40f','#2ecc71','#3498db','#9b59b6','#e67e22','#2c3e50'];
      p.innerHTML='<div style="display:flex;align-items:center;padding:8px 10px;gap:6px"><div style="flex:1;font-weight:900;color:#e0aaff;font-size:.9rem">🌍 Welt-Bauer <span style="font-size:.62rem;color:#99a">'+Object.keys(W.objs).length+'/'+MAXW+' · '+W.total()+' Elemente</span></div><button id="zwb-x" style="background:#3a2a4a;border:none;color:#fff;border-radius:50%;width:26px;height:26px;cursor:pointer">✕</button></div>'
        +'<input id="zwb-q" placeholder="🔍 suchen …" value="'+W._q.replace(/"/g,'')+'" style="margin:0 8px 6px;padding:6px 8px;border-radius:8px;border:1px solid #445;background:#161c2c;color:#fff;font-size:.78rem">'
        +'<div style="display:flex;gap:4px;flex-wrap:wrap;padding:0 8px 6px;max-height:70px;overflow-y:auto">'+cats.map((c,i)=>'<button data-tab="'+i+'" style="padding:4px 7px;border:none;border-radius:12px;font-size:.62rem;font-weight:800;cursor:pointer;background:'+((!q&&i===W.tab)?'#9b59b6':'#2b3354')+';color:#fff">'+c.g+'</button>').join('')+'</div>'
        +'<div id="zwb-grid" style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:0 8px 8px;align-content:start;-webkit-overflow-scrolling:touch">'+items.map(i=>'<button data-t="'+i.t+'" title="'+i.n+'" style="padding:6px 2px;border-radius:10px;border:2px solid '+(W.pick===i.t?'#ffd54f':'transparent')+';background:#222b4a;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:1.4rem;line-height:1">'+i.ic+'</span><span style="font-size:.55rem;line-height:1.1;text-align:center;word-break:break-word">'+i.n+'</span></button>').join('')+'</div>'
        +'<div style="padding:6px 8px;border-top:1px solid #334;font-size:.66rem">'
          +'<div style="color:#bbc;margin-bottom:3px">Gewählt: <b style="color:#ffd54f">'+(W.sel?('👆 '+W._name((W.objs[W.sel]||{}).t)):(W.pick?W._name(W.pick):'–'))+'</b> · '+W.rot+'° · ×'+W.sc+'</div>'
          +'<div style="display:flex;gap:4px;align-items:center;margin-bottom:3px"><span style="width:44px">Abstand</span><input id="zwb-d" type="range" min="3" max="60" value="'+W.dist+'" style="flex:1"></div>'
          +'<div style="display:flex;gap:4px;align-items:center;margin-bottom:5px"><span style="width:44px">Seitlich</span><input id="zwb-l" type="range" min="-25" max="25" value="'+W.lat+'" style="flex:1"></div>'
          +'<div style="display:flex;gap:4px;margin-bottom:4px"><button id="zwb-rl" '+btn+'>⟲ 15°</button><button id="zwb-rr" '+btn+'>⟳ 15°</button><button id="zwb-sm" '+btn+'>− Grösse</button><button id="zwb-sp" '+btn+'>+ Grösse</button></div>'
          +'<div style="display:flex;gap:3px;margin-bottom:5px;align-items:center"><button data-c="" style="width:22px;height:22px;border-radius:50%;border:2px solid '+(W.col?'#556':'#fff')+';background:linear-gradient(135deg,#fff 50%,#999 50%);cursor:pointer" title="Originalfarbe"></button>'+sw.map(c=>'<button data-c="'+c+'" style="width:22px;height:22px;border-radius:50%;border:2px solid '+(W.col===c?'#fff':'#556')+';background:'+c+';cursor:pointer"></button>').join('')+'</div>'
          +'<div style="display:flex;gap:4px;margin-bottom:4px"><button id="zwb-pl" '+btn.replace('#2b3354','#27ae60')+'>📍 Platzieren</button><button id="zwb-un" '+btn+'>↩️ Zurück</button></div>'
          +'<div style="display:flex;gap:4px;margin-bottom:4px"><button id="zwb-se" '+btn+'>👆 Auswahl</button><button id="zwb-mv" '+btn+'>➡ Hierher</button><button id="zwb-cp" '+btn+'>⧉ Kopie</button><button id="zwb-dl" '+btn.replace('#2b3354','#a93226')+'>🗑</button></div>'
          +'<div style="display:flex;gap:4px"><button id="zwb-tp" '+btn.replace('#2b3354',W.tapMode?'#d68910':'#2b3354')+'>📌 Tippen: '+(W.tapMode?'AN':'aus')+'</button><button id="zwb-ca" '+btn+'>🧹 Alle</button></div>'
        +'</div>';
      const $=s=>p.querySelector(s);
      $('#zwb-x').onclick=()=>W.close();
      $('#zwb-q').oninput=e=>{ W._q=e.target.value; const pos=e.target.selectionStart; W._ui(); const n=p.querySelector('#zwb-q'); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} };
      p.querySelectorAll('button[data-tab]').forEach(b=>b.onclick=()=>{ W._q=''; W.tab=+b.dataset.tab; W._ui(); });
      p.querySelectorAll('button[data-t]').forEach(b=>b.onclick=()=>{ W.pick=b.dataset.t; W.sel=null; W._ghostUpd(true); W._ui(); });
      p.querySelectorAll('button[data-c]').forEach(b=>b.onclick=()=>{ W.setCol(b.dataset.c||null); W._ui(); });
      $('#zwb-d').oninput=e=>{ W.dist=+e.target.value; W.tap=null; }; $('#zwb-l').oninput=e=>{ W.lat=+e.target.value; W.tap=null; };
      $('#zwb-rl').onclick=()=>{ W.rotate(-15); W._ui(); }; $('#zwb-rr').onclick=()=>{ W.rotate(15); W._ui(); };
      $('#zwb-sm').onclick=()=>{ W.scale(1/1.2); W._ui(); }; $('#zwb-sp').onclick=()=>{ W.scale(1.2); W._ui(); };
      $('#zwb-pl').onclick=()=>W.place(); $('#zwb-un').onclick=()=>W.undo();
      $('#zwb-se').onclick=()=>{ W.select(); W._ghostUpd(true); W._ui(); }; $('#zwb-mv').onclick=()=>W.moveHere(); $('#zwb-cp').onclick=()=>W.copy(); $('#zwb-dl').onclick=()=>{ W.del(); W._ui(); };
      $('#zwb-ca').onclick=()=>W.clearAll();
      $('#zwb-tp').onclick=()=>{ W.tapMode=!W.tapMode; W.tap=null; W._tapOv(); W._ui(); };
    },
    // Tippen-Modus: ein Tipp auf den Boden setzt den Zielpunkt
    _tapOv(){
      let o=document.getElementById('zwb-tapov'); if(o) o.remove(); if(!W.tapMode) return;
      o=document.createElement('div'); o.id='zwb-tapov'; o.style.cssText='position:fixed;left:250px;right:0;top:0;bottom:90px;z-index:570;background:rgba(155,89,182,.04)';
      o.addEventListener('pointerdown',ev=>{ try{ ev.preventDefault(); const r=ZG.renderer.domElement.getBoundingClientRect(), nx=((ev.clientX-r.left)/r.width)*2-1, ny=-((ev.clientY-r.top)/r.height)*2+1; const rc=new THREE.Raycaster(); rc.setFromCamera({x:nx,y:ny},ZG.cam); const d=rc.ray.direction, o2=rc.ray.origin; if(d.y>=-.02){ toast('Tippe auf den Boden',1200); return; } const k=-o2.y/d.y, x=o2.x+d.x*k, z=o2.z+d.z*k; const R=(ZG.WR||150)-3, dd=Math.hypot(x,z); const s=dd>R?R/dd:1; W.tap={x:Math.round(x*s*2)/2,z:Math.round(z*s*2)/2}; }catch(e){} });
      document.body.appendChild(o);
    }
  };
  // Initialisieren, sobald der Zoo läuft; Knopf nur für Admin
  setInterval(()=>{ try{
    if(typeof ZG==='undefined'||!ZG.scene||!ZS.zoo||!ZS.player) return;
    W.init(); W._ensureGrp(); const hb=document.getElementById('hb-world-editor'); if(hb) hb.style.display=isAdm()?'':'none'; if(W.open&&!isAdm()) W.close();
    if(Object.keys(W.objs).length&&W.grp&&!Object.keys(W.nodes).length) Object.keys(W.objs).forEach(id=>W._set(id,W.objs[id]));
  }catch(e){} },1500);
  let _lt=performance.now(); const loop=()=>{ try{ const n=performance.now(), dt=Math.min(.1,(n-_lt)/1000); _lt=n; if(W.grp&&typeof ZG!=='undefined'&&ZG.cam) W.frame(dt); }catch(e){} requestAnimationFrame(loop); }; requestAnimationFrame(loop);
})();

;
/* ZCodes — Admin-Codes (v773): Admin erstellt Codes (nur 1 Person oder alle je 1×, mit Belohnung), Spieler lösen sie im Shop unter „Code einlösen“ ein.
   Dazu: Geld-Multi für alle (zoo_cfg/moneyMult). RTDB: zoo_codes/<code>. */
(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const K=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
  const norm=c=>String(c||'').trim().toLowerCase();
  const okCode=c=>/^[a-z0-9äöüß_-]{3,24}$/.test(c);
  const isAdm=()=>{ try{ return !!(window.ZBases&&ZBases.isEd&&ZBases.isEd()); }catch(e){ return false; } };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const RTYPE={mt:{n:'💰 MT',u:'MT'},money:{n:'💰 Geld-Multi',u:'×'},luck:{n:'🍀 Glück',u:'×'},visitor:{n:'👥 Besucher',u:'×'}};
  const descr=r=>r.type==='mt'?('+'+Math.round(r.amount)+' MT'):(RTYPE[r.type]?RTYPE[r.type].n+' ×'+r.amount+' für '+r.mins+' Min':'?');
  const Z=window.ZCodes={
    codes:{}, mm:null, _inited:false, _admL:false,
    init(){
      const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return;
      if(!Z._inited){ Z._inited=true; try{ r.ref('zoo_cfg/moneyMult').on('value',s=>{ Z.mm=s.val()||null; Z._chip(); }); }catch(e){} }
      if(!Z._admL&&isAdm()){ Z._admL=true; try{ r.ref('zoo_codes').on('value',s=>{ Z.codes=s.val()||{}; Z.adminRender(); }); }catch(e){} }
    },
    // Geld-Multi für alle (wird in earn() eingerechnet)
    gm(){ const m=Z.mm; return (m&&m.until>Date.now()&&m.mult>0)?m.mult:1; },
    _chip(){
      let c=document.getElementById('zc-mm'); const m=Z.mm, on=m&&m.until>Date.now();
      if(!on){ if(c) c.style.display='none'; return; }
      if(!c){ c=document.createElement('div'); c.id='zc-mm'; c.style.cssText='position:fixed;left:8px;top:98px;z-index:600;background:rgba(0,0,0,.6);color:#ffd54f;font:800 .72rem Arial;padding:4px 9px;border-radius:14px;pointer-events:none'; document.body.appendChild(c); }
      const left=Math.max(0,Math.ceil((m.until-Date.now())/1000)); c.style.display=''; c.textContent='💰 Geld ×'+m.mult+' (Admin) · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    },
    adminMoney(mult,mins){
      const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } mult=Math.max(1,Math.min(1000,+mult||2)); mins=Math.max(1,Math.min(240,+mins||10));
      r.ref('zoo_cfg/moneyMult').set({mult,until:Date.now()+mins*60000,by:ZS.player,id:Date.now()}).then(()=>{ toast('💰 Geld ×'+mult+' für ALLE ('+mins+' Min) gestartet'); try{ ZG._bigText&&0; }catch(e){} }).catch(e=>toast('❌ '+e.message));
    },
    adminMoneyStop(){ const r=RT(); if(r) r.ref('zoo_cfg/moneyMult').remove().then(()=>toast('⏹️ Geld-Multi beendet')); },
    // ── Codes anlegen/löschen (Admin) ──
    adminCreate(){
      const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } const $=id=>document.getElementById(id);
      let code=norm($('zc-code').value); if(!code){ const a='abcdefghjkmnpqrstuvwxyz23456789'; code=''; for(let i=0;i<6;i++) code+=a[Math.floor(Math.random()*a.length)]; }
      if(!okCode(code)){ toast('❗ Code: 3–24 Zeichen, nur Buchstaben, Zahlen, - und _'); return; }
      const type=$('zc-type').value, amount=+$('zc-amt').value||0, mins=Math.max(1,+$('zc-min').value||10), hrs=Math.max(0,+$('zc-exp').value||0);
      if(amount<=0){ toast('❗ Bitte eine Belohnung > 0 eingeben'); return; }
      const rec={code,scope:$('zc-scope').value==='one'?'one':'all',reward:{type,amount:type==='mt'?Math.round(amount):Math.min(1000,amount),mins:type==='mt'?0:mins},by:ZS.player,at:Date.now(),exp:hrs>0?Date.now()+hrs*3600000:0};
      r.ref('zoo_codes/'+code).transaction(v=>v?undefined:rec,(err,ok)=>{ if(err||!ok){ toast('❗ Diesen Code gibt es schon'); return; } $('zc-code').value=''; toast('🎟️ Code „'+code+'“ erstellt: '+descr(rec.reward)+' · '+(rec.scope==='one'?'nur 1 Person':'alle')); });
    },
    adminDelete(code){ const r=RT(); if(r) r.ref('zoo_codes/'+code).remove().then(()=>toast('🗑 Code gelöscht')); },
    adminRender(){
      const el=document.getElementById('zc-list'); if(!el) return; const l=Object.keys(Z.codes||{}).map(k=>Z.codes[k]).filter(c=>c&&c.code).sort((a,b)=>(b.at||0)-(a.at||0));
      if(!l.length){ el.innerHTML='<div style="font-size:.72rem;color:rgba(255,255,255,.5)">Noch keine Codes.</div>'; return; }
      el.innerHTML=l.map(c=>{ const used=c.scope==='one'?(c.claimedBy?('✅ von '+esc(c.claimedBy.n)):'⏳ frei'):('👥 '+Object.keys(c.used||{}).length+' eingelöst'); const ex=c.exp?(c.exp<Date.now()?' · ⌛ abgelaufen':' · bis '+new Date(c.exp).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})):'';
        return '<div style="display:flex;gap:6px;align-items:center;padding:5px 0;border-top:1px solid rgba(255,255,255,.1);font-size:.74rem"><div style="flex:1;min-width:0"><b style="color:#ffd54f;font-size:.85rem">'+esc(c.code)+'</b> · '+(c.scope==='one'?'1 Person':'alle')+'<br><span style="color:rgba(255,255,255,.65)">'+esc(descr(c.reward||{}))+' · '+used+ex+'</span></div><button onclick="ZCodes.adminDelete(\''+esc(c.code)+'\')" style="background:#6b1f1f;border:none;color:#fff;border-radius:8px;padding:6px 9px;cursor:pointer">🗑</button></div>'; }).join('');
    },
    // ── Einlösen (Spieler) → true, wenn der Code in der Cloud existiert (egal ob erfolgreich) ──
    async redeem(raw){
      const code=norm(raw); if(!okCode(code)) return false; const r=RT(); if(!r||!ZS.zoo){ toast('❌ Keine Verbindung zur Datenbank – Code kann nicht geprüft werden.',3500); return true; }
      let c=null; try{ c=(await r.ref('zoo_codes/'+code).once('value')).val(); }catch(e){ toast('❌ Datenbank-Fehler: '+(e&&e.message||e),4500); try{console.warn('ZCodes',e);}catch(_){} return true; }
      if(!c) return false; const now=Date.now(), z=ZS.zoo, me=K(ZS.player);
      if(c.exp&&c.exp<now){ toast('⌛ Dieser Code ist abgelaufen.',3000); return true; }
      let ok=false;
      if(c.scope==='one'){ ok=await new Promise(res=>r.ref('zoo_codes/'+code+'/claimedBy').transaction(v=>v?undefined:{n:ZS.player,t:now},(e,cm)=>res(!e&&cm))); if(!ok){ const w=(await r.ref('zoo_codes/'+code+'/claimedBy').once('value')).val(); toast('❌ Dieser Code wurde schon'+(w&&w.n?' von '+w.n:'')+' eingelöst.',3500); return true; } }
      else { ok=await new Promise(res=>r.ref('zoo_codes/'+code+'/used/'+me).transaction(v=>v?undefined:now,(e,cm)=>res(!e&&cm))); if(!ok){ toast('❗ Du hast diesen Code schon eingelöst.',3000); return true; } }
      const rw=c.reward||{};
      if(rw.type==='mt'){ z.mt=(z.mt||0)+Math.round(rw.amount||0); }
      else if(RTYPE[rw.type]){ if(!z.mtPassBoosts) z.mtPassBoosts={}; const cur=z.mtPassBoosts[rw.type], base=(cur&&cur.until>now)?cur.until:now; z.mtPassBoosts[rw.type]={mult:rw.amount,until:base+(rw.mins||10)*60000}; }
      try{ ZS.save&&ZS.save(true); ZG._updHUD&&ZG._updHUD(); }catch(e){}
      toast('🎁 Code eingelöst! '+descr(rw),4500); try{ ZG._bigText('🎁 CODE!','#ffd54f',2200); }catch(e){}
      return true;
    }
  };
  setInterval(()=>{ try{ Z.init(); Z._chip(); }catch(e){} },1000);
})();

;
// ZWeather — Wetter im Zoo (ab Rebirth 1): Sonne, Regen, Sturm (mit Blitzen, 3 ❤ Schaden). Zufällig (für alle gleich per Uhr), Admin kann es überschreiben. (v659)
(function(){
  'use strict';
  const TYPES={clear:{ic:'🌤️',n:'Klar'},sun:{ic:'☀️',n:'Sonne'},rain:{ic:'🌧️',n:'Regen'},storm:{ic:'⛈️',n:'STURM'}};
  const R=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
  const rng=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; };
  const W=window.ZWeather={
    TYPES, cur:{type:'clear',dir:0}, ovr:null, _inited:false, _last:null, _ui:null, _rain:null, _strikes:[], _nextStrike:0,
    init(){ if(W._inited) return; const r=R(); if(!r) return; W._inited=true; try{ r.ref('zoo_weather').on('value',s=>{ W.ovr=s.val()||null; }); }catch(e){} },
    // Zufälliges Wetter: alle 8 Minuten neu, bei allen Spielern gleich
    _auto(){ const slot=Math.floor(Date.now()/480000), g=rng(slot*7919+13), r=g(); return {type:r<.3?'clear':r<.6?'sun':r<.85?'rain':'storm',dir:g()*Math.PI*2,auto:1}; },
    calc(){ const o=W.ovr; W.cur=(o&&o.until>Date.now()&&TYPES[o.type])?{type:o.type,dir:+o.dir||0,ovr:1,until:o.until}:W._auto(); return W.cur; },
    on(){ try{ if(typeof ZG==='undefined'||!ZG.scene||!ZG.cam||!ZS.zoo) return false; if(typeof rebHas==='function'&&!rebHas('weather')&&!(W.ovr&&W.ovr.type==='storm'&&W.ovr.until>Date.now())) return false; if(ZG._jumpActive||ZG._arcadeActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive) return false; return true; }catch(e){ return false; } },
    adminSet(type,dirRad,mins){ const r=R(); if(!r) return Promise.reject(new Error('Keine Cloud')); if(!type){ return r.ref('zoo_weather').remove(); } return r.ref('zoo_weather').set({type,dir:(dirRad==null?Math.random()*Math.PI*2:dirRad),until:Date.now()+Math.max(1,mins||10)*60000,by:ZS.player,id:Date.now()}); },
    _mkUI(){
      if(W._ui) return; const d=document.createElement('div'); d.id='zw-ui';
      d.innerHTML='<div id="zw-tint" style="position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity 1.5s"></div><div id="zw-sun" style="position:fixed;top:-20px;right:-20px;font-size:7rem;pointer-events:none;z-index:2;opacity:0;transition:opacity 1.5s;filter:drop-shadow(0 0 30px rgba(255,220,80,.9))">☀️</div>'
        +'<div id="zw-chip" style="position:fixed;left:8px;top:70px;z-index:600;background:rgba(0,0,0,.55);color:#fff;font:700 .72rem Arial;padding:4px 9px;border-radius:14px;display:none;align-items:center;gap:6px;pointer-events:none"><span id="zw-t"></span></div>';
      (document.getElementById('s-zoo')||document.body).appendChild(d); W._ui=d;
    },
    _mkRain(){
      if(W._rain) return; const N=520, pos=new Float32Array(N*6), dr=[]; for(let i=0;i<N;i++) dr.push({x:(Math.random()-.5)*50,y:Math.random()*24,z:(Math.random()-.5)*50});
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xa9d0ff,transparent:true,opacity:.65})); m.frustumCulled=false; m.visible=false; ZG.scene.add(m); W._rain={m,g,dr,N};
    },
    // ⚡ Blitze: Warnkreis am Boden (1,2 s), dann Einschlag. Wer im Kreis steht: 3 Herzen Schaden + „BLITZ"
    _flash(op){ let f=document.getElementById('zw-bolt'); if(!f){ f=document.createElement('div'); f.id='zw-bolt'; f.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:105;background:#fff;opacity:0'; (document.getElementById('s-zoo')||document.body).appendChild(f); } f.style.transition='none'; f.style.opacity=op; setTimeout(()=>{ f.style.transition='opacity .5s'; f.style.opacity=0; },60); },
    _thunder(delay,vol){ setTimeout(()=>{ try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; const c=W._ac=W._ac||new A(); const n=c.sampleRate*1.8, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2); const s=c.createBufferSource(); s.buffer=b; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=380; const g=c.createGain(); g.gain.value=vol; s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(); }catch(e){} },delay); },
    _mkBolt(x,z){
      const g=new THREE.Group(), pts=[]; let px=x, pz=z; for(let i=0;i<=9;i++){ const y=36-i*4; pts.push(new THREE.Vector3(px,Math.max(0,y),pz)); px=x+(i<9?(Math.random()-.5)*5:0); pz=z+(i<9?(Math.random()-.5)*5:0); }
      for(let i=0;i<9;i++){ const a=pts[i], b=pts[i+1], len=a.distanceTo(b); [[.13,0xffffff,1],[.45,0xbfd8ff,.35]].forEach(([r,col,op])=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,5),new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,depthWrite:false})); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()); g.add(m); }); }
      const gl=new THREE.Mesh(new THREE.CircleGeometry(3.2,16),new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.8,depthWrite:false})); gl.rotation.x=-Math.PI/2; gl.position.set(x,.1,z); g.add(gl); return g;
    },
    _strikeTick(dt){
      const now=performance.now(), p=ZG.pl;
      if(now>=W._nextStrike){ W._nextStrike=now+1100+Math.random()*2200;
        const near=Math.random()<.35, R=near?9:34, a=Math.random()*Math.PI*2, d=Math.sqrt(Math.random())*R; const x=p.x+Math.cos(a)*d, z=p.z+Math.sin(a)*d;
        const ring=new THREE.Mesh(new THREE.RingGeometry(1.7,2.5,24),new THREE.MeshBasicMaterial({color:0xfff176,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.set(x,.1,z); ZG.scene.add(ring);
        W._strikes.push({x,z,at:now+1200,ring,bolt:null,end:0}); }
      for(let i=W._strikes.length-1;i>=0;i--){ const s=W._strikes[i];
        if(!s.bolt){ s.ring.material.opacity=.45+.45*Math.abs(Math.sin(now/90)); s.ring.scale.setScalar(1+.12*Math.sin(now/110));
          if(now>=s.at){ ZG.scene.remove(s.ring); s.bolt=W._mkBolt(s.x,s.z); ZG.scene.add(s.bolt); s.end=now+380; const dist=Math.hypot(p.x-s.x,p.z-s.z); W._flash(Math.max(.2,.8-dist/60)); W._thunder(Math.min(1200,dist*18),Math.max(.15,.6-dist/80));
            if(dist<2.7&&!(typeof ZHearts!=='undefined'&&ZHearts.dead)){ try{ ZHearts.hit(3,{name:'Blitz',guard:true}); }catch(e){} try{ ZG._bigText('⚡ BLITZ!','#ffee58',2000); ZP.toast('⚡ BLITZ! −3 ❤',3500); }catch(e){} } } }
        else if(now>=s.end){ ZG.scene.remove(s.bolt); W._strikes.splice(i,1); } }
    },
    _clearStrikes(){ W._strikes.forEach(s=>{ try{ ZG.scene.remove(s.ring); if(s.bolt) ZG.scene.remove(s.bolt); }catch(e){} }); W._strikes=[]; },
    // 💦 Pfützen bei Regen/Sturm (für alle gleich, alle 8 Min neu verteilt). Landest du nach einem Sprung in einer Pfütze, spritzt es.
    _puddles(c,dt){
      const rain=(c.type==='rain'||c.type==='storm');
      if(!rain){ if(W._pg) W._pg.visible=false; W._pj=!!ZG._jumping; return; }
      if(!W._pg){ W._pg=new THREE.Group(); ZG.scene.add(W._pg); W._spl=[]; }
      const slot=Math.floor(Date.now()/480000);
      if(W._pslot!==slot){ W._pslot=slot; while(W._pg.children.length) W._pg.remove(W._pg.children[0]); const g=rng(slot*131+7), R=(ZG.WR||150)-12; W._pgl=[];
        for(let i=0;i<45;i++){ const a=g()*Math.PI*2, d=14+Math.sqrt(g())*(R-14), r=.9+g()*.9, x=Math.cos(a)*d, z=Math.sin(a)*d;
          const m=new THREE.Mesh(new THREE.CircleGeometry(1,18),new THREE.MeshBasicMaterial({color:0x5fa8e8,transparent:true,opacity:.55,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.set(x,.05,z); m.scale.setScalar(r); W._pg.add(m); W._pgl.push({x,z,r}); } }
      W._pg.visible=true;
      const j=!!ZG._jumping; if(W._pj&&!j){ const p=ZG.pl; (W._pgl||[]).forEach(q=>{ if(Math.hypot(p.x-q.x,p.z-q.z)<q.r+.5) W._splash(q.x,q.z,q.r); }); } W._pj=j;
      for(let i=(W._spl||[]).length-1;i>=0;i--){ const o=W._spl[i]; o.t+=dt; const a=o.m.geometry.attributes.position.array; for(let k=0;k<o.v.length;k++){ const v=o.v[k]; v[1]-=14*dt; a[k*3]+=v[0]*dt; a[k*3+1]=Math.max(.05,a[k*3+1]+v[1]*dt); a[k*3+2]+=v[2]*dt; } o.m.geometry.attributes.position.needsUpdate=true; o.m.material.opacity=Math.max(0,1-o.t/.9); if(o.t>.9){ ZG.scene.remove(o.m); W._spl.splice(i,1); } }
    },
    _splash(x,z,r){
      const N=22, geo=new THREE.BufferGeometry(), pos=new Float32Array(N*3), v=[]; for(let i=0;i<N;i++){ pos[i*3]=x; pos[i*3+1]=.2; pos[i*3+2]=z; const a=Math.random()*Math.PI*2, sp=1.2+Math.random()*2.2*(r||1); v.push([Math.cos(a)*sp,4+Math.random()*3.5,Math.sin(a)*sp]); }
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); const m=new THREE.Points(geo,new THREE.PointsMaterial({color:0xbfe3ff,size:.35,transparent:true,depthWrite:false})); m.frustumCulled=false; ZG.scene.add(m); W._spl.push({m,v,t:0});
      W._pc=(W._pc||0)+1; try{ ZP.toast('💦 Platsch!'+(W._pc%5===0?' ('+W._pc+' Pfützen-Sprünge)':''),900); }catch(e){}
    },
    frame(dt){
      const c=W.cur, cam=ZG.cam.position, cx=cam.x, cz=cam.z;
      if((c.type==='rain'||c.type==='storm')&&W._rain){ const q=W._rain, a=q.g.attributes.position.array; q.m.visible=true;
        q.dr.forEach((p,i)=>{ p.y-=30*dt; if(p.y<0){ p.y=22+Math.random()*3; p.x=cx+(Math.random()-.5)*50; p.z=cz+(Math.random()-.5)*50; } if(p.x-cx>25)p.x-=50; if(p.x-cx<-25)p.x+=50; if(p.z-cz>25)p.z-=50; if(p.z-cz<-25)p.z+=50; const o=i*6; a[o]=p.x; a[o+1]=p.y; a[o+2]=p.z; a[o+3]=p.x; a[o+4]=p.y+.9; a[o+5]=p.z; }); q.g.attributes.position.needsUpdate=true; } else if(W._rain) W._rain.m.visible=false;
    },
    _step(){
      const now=performance.now(), dt=Math.min(.1,(now-(W._tt||now))/1000); W._tt=now;
      const ui=W._ui; if(!W.on()){ if(ui){ ui.querySelector('#zw-chip').style.display='none'; ui.querySelector('#zw-tint').style.opacity=0; ui.querySelector('#zw-sun').style.opacity=0; } if(W._rain) W._rain.m.visible=false; if(W._strikes.length) W._clearStrikes(); if(W._pg) W._pg.visible=false; return; }
      W.init(); W._mkUI(); W._mkRain(); const c=W.calc(), T=TYPES[c.type];
      const tint=W._ui.querySelector('#zw-tint'), sun=W._ui.querySelector('#zw-sun'), chip=W._ui.querySelector('#zw-chip');
      tint.style.background=c.type==='storm'?'radial-gradient(ellipse at 50% 38%,rgba(4,7,26,.68),rgba(0,2,12,.88))':c.type==='rain'?'rgba(35,50,85,.4)':c.type==='sun'?'radial-gradient(circle at 90% 0%,rgba(255,220,100,.28),rgba(255,200,80,.06) 60%)':'transparent'; tint.style.opacity=(c.type==='clear')?0:1;
      sun.style.opacity=c.type==='sun'?1:0; chip.style.display='flex'; W._ui.querySelector('#zw-t').textContent=T.ic+' '+T.n+(c.ovr?' (Admin)':'');
      W.frame(dt); W._puddles(c,dt);
      if(c.type==='storm') W._strikeTick(dt); else if(W._strikes.length) W._clearStrikes();
    }
  };
  setInterval(()=>{ try{ W._step(); }catch(e){} },33);
})();

;
/* ZHelp (v773) — 💬 sprechende Fehlermeldungen (Wartezeit-Schätzung) + 🎬 Mini-Tipp-Animation beim ersten Öffnen einer Funktion. */
(function(){
  'use strict';
  const TIPS={
    shop:{t:'Shop',s:['🪙','➜','🛒','➜','🐘'],d:'Hier gibst du Münzen (MT) aus: Tiere, Upgrades, Codes. Tippe auf etwas, um es zu kaufen!'},
    gond:{t:'Gondel',s:['🚡','➜','🎰','➜','🍀'],d:'Die Gondel schenkt dir neue Tiere. Mehr Glück = seltenere Tiere!'},
    trade:{t:'Tauschen',s:['🙂','⇄','🤝','⇄','🙂'],d:'Tausche Tiere mit anderen Spielern. Beide müssen zustimmen.'},
    reb:{t:'Rebirth',s:['🐘','➜','🔄','➜','✨'],d:'Du fängst von vorn an, bekommst aber mehr Einkommen und neue Funktionen.'},
    menu:{t:'Menü',s:['☰','➜','⚙️','➜','📖'],d:'Hier findest du Einstellungen, Profil und Hilfe.'},
    mtpass:{t:'MT-Pass',s:['⭐','➜','🎫','➜','🎁'],d:'Sammle XP und hole dir Belohnungen Stufe für Stufe.'},
    report:{t:'Melden',s:['🚩','➜','📝','➜','✅'],d:'Hier meldest du Spieler, die sich nicht fair verhalten.'},
    basebuild:{t:'Eigene Base bauen',s:['🌳','➜','🏗️','➜','🏡'],d:'Tippe aufs Feld, um Bäume, Deko und Schild zu setzen und deine 5 Gehege zu platzieren. Beim ersten Speichern zahlst du 50 % deines Guthabens – danach darfst du gratis umbauen.'},
    sound:{t:'Ton',s:['🔈','➜','🎚️','➜','🔊'],d:'Hier stellst du Musik und Geräusche ein.'}
  };
  const css=document.createElement('style'); css.textContent='@keyframes zhp-pop{0%{opacity:0;transform:scale(.2) translateY(14px)}60%{opacity:1;transform:scale(1.25)}100%{opacity:1;transform:scale(1)}}@keyframes zhp-fin{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}@keyframes zhp-in{from{opacity:0;transform:translateX(-50%) translateY(30px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}#zhp-tip span.zi{display:inline-block;opacity:0;animation:zhp-pop .5s forwards}';
  document.head.appendChild(css);
  const H=window.ZHelp={
    TIPS, _el:null, _t:0,
    seen(k){ try{ return !!(ZS.zoo&&ZS.zoo.tipsSeen&&ZS.zoo.tipsSeen[k]); }catch(e){ return true; } },
    tip(k,force){
      const T=TIPS[k]; if(!T||typeof ZS==='undefined'||!ZS.zoo) return; try{ if(typeof Tutorial!=='undefined'&&Tutorial._active) return; }catch(e){} if(!force&&H.seen(k)) return;
      if(!force){ if(!ZS.zoo.tipsSeen) ZS.zoo.tipsSeen={}; ZS.zoo.tipsSeen[k]=1; try{ ZS.save&&ZS.save(); }catch(e){} }
      H.hide(); const el=document.createElement('div'); el.id='zhp-tip';
      el.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483000;background:rgba(14,12,34,.97);border:2px solid #ffd54f;border-radius:18px;padding:12px 16px;color:#fff;font-family:Arial,sans-serif;text-align:center;width:min(88vw,330px);box-shadow:0 8px 30px rgba(0,0,0,.6);animation:zhp-in .35s;cursor:pointer';
      el.innerHTML='<div style="font-weight:900;color:#ffd54f;font-size:.85rem">💡 Kurz erklärt: '+T.t+'</div><div style="font-size:2rem;margin:8px 0;white-space:nowrap">'+T.s.map((e,i)=>'<span class="zi" style="animation-delay:'+(.25+i*.5)+'s">'+e+'</span>').join(' ')+'</div><div style="font-size:.82rem;line-height:1.35">'+T.d+'</div><div style="font-size:.66rem;color:rgba(255,255,255,.5);margin-top:6px">Tippen zum Schliessen · wird nur einmal gezeigt</div>';
      el.onclick=H.hide; document.body.appendChild(el); H._el=el; clearTimeout(H._t); H._t=setTimeout(H.hide,8000);
    },
    hide(){ clearTimeout(H._t); if(H._el){ H._el.remove(); H._el=null; } }
  };
  // ── Tipps beim ersten Öffnen einhängen ──
  const hook=(obj,fn,key)=>{ try{ if(!obj||typeof obj[fn]!=='function'||obj[fn]._zh) return false; const o=obj[fn]; const w=function(){ const r=o.apply(this,arguments); try{ const k=typeof key==='function'?key.apply(null,arguments):key; if(k) setTimeout(()=>H.tip(k),350); }catch(e){} return r; }; w._zh=1; obj[fn]=w; return true; }catch(e){ return false; } };
  // ── Sprechende Fehlermeldungen ──
  let last=0, rate=0; const num=s=>{ const m=String(s).match(/([\d][\d'’.,]*)\s*([KMBTkmbt]|Mio|Mrd)?/); if(!m) return NaN; let t=m[1].replace(/['’]/g,''); if(/,\d{1,2}$/.test(t)) t=t.replace(',','.'); else t=t.replace(/[.,](?=\d{3})/g,''); let v=parseFloat(t); const u=(m[2]||'').toLowerCase(); v*=({k:1e3,m:1e6,mio:1e6,b:1e9,mrd:1e9,t:1e12}[u]||1); return v; };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const dur=s=>{ if(s<10) return 'ein paar Sekunden'; if(s<90) return 'ca. '+Math.round(s)+' Sek.'; if(s<5400) return 'ca. '+Math.round(s/60)+' Min.'; if(s<172800) return 'ca. '+(s/3600).toFixed(1).replace('.',',')+' Std.'; return 'sehr, sehr lange 😅'; };
  const JOKES=['Deine Tiere arbeiten schon dran! 🐘','Geduld – der Löwe zählt noch die Münzen. 🦁','Tipp: Schau bei Codes, Events & Gondel vorbei! 🎁','Die Affen verhandeln noch den Preis. 🐒'];
  const hint=msg=>{
    try{
      if(!/^❌/.test(msg)||!/(Zu wenig|Nicht genug|brauch)/i.test(msg)||/Taler|XP|Speed|Rebirth|Wiedergeburt/i.test(msg)||msg.indexOf('\n')>=0) return msg;
      const m=msg.match(/[Bb]rauch\w*\s+(?:mindestens\s+)?([^!.\n]*)/); let cost=m?num(m[1]):NaN, add='';
      if(isFinite(cost)&&cost>0){ const miss=cost-bal(); if(miss>0){ add='\nEs fehlen noch '+fmt(miss); if(rate>0) add+=' – dein Zoo schafft das in '+dur(miss/rate); else add+=' MT'; add+='.'; } }
      if(!add){ add='\n'+JOKES[Math.floor(Math.random()*JOKES.length)]; if(rate>0) add+=' (Zoo verdient ~'+fmt(rate)+'/Sek.)'; }
      return msg+add;
    }catch(e){ return msg; }
  };
  let _hooked=false;
  setInterval(()=>{ try{
    if(typeof ZS==='undefined'||!ZS.zoo) return;
    const b=bal(), n=Date.now(); if(last){ const dt=(n-last.t)/1000, d=b-last.b; if(dt>0.5&&dt<5){ const r=Math.max(0,d)/dt; if(r>0) rate=rate?rate*.8+r*.2:r; } } last={t:n,b};
    if(_hooked) return;
    if(typeof ZP!=='undefined'&&ZP.open&&ZP.toast){
      hook(ZP,'open',p=>TIPS[p]?p:null);
      const ot=ZP.toast; if(!ot._zh){ const nt=function(m,ms){ const t=hint(m); return ot.call(this,t,t!==m?Math.max(ms||2500,3800):ms); }; nt._zh=1; ZP.toast=nt; }
      if(typeof MTPass!=='undefined') hook(MTPass,'open','mtpass');
      _hooked=true;
    }
  }catch(e){} },1000);
})();

;
/* ZTipp (v773) — ⚽ Tippspiel: VfB-Stuttgart-Spiele (OpenLigaDB), Tipp abgeben, bei richtigem Ergebnis +20 % des Guthabens. Tipps liegen in ZS.zoo.tips. */
(function(){
  'use strict';
  const CLUBS=[[65,'1. FC Köln'],[80,'1. FC Union Berlin'],[81,'1. FSV Mainz 05'],[6,'Bayer 04 Leverkusen'],[7,'Borussia Dortmund'],[87,'Borussia Mönchengladbach'],[91,'Eintracht Frankfurt'],[95,'FC Augsburg'],[40,'FC Bayern München'],[9,'FC Schalke 04'],[100,'Hamburger SV'],[1635,'RB Leipzig'],[112,'SC Freiburg'],[31,'SC Paderborn 07'],[198,'SV 07 Elversberg'],[134,'SV Werder Bremen'],[175,'TSG Hoffenheim'],[16,'VfB Stuttgart']];
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const T=window.ZTipp={
    clubs:CLUBS.map(c=>({id:c[0],name:c[1]})), games:[], err:null, at:0, el:null, sel:null, _iv:null, loading:false,
    // Lieblingsverein (ZS.zoo.favClub = {id,name})
    fav(){ try{ const f=ZS.zoo&&ZS.zoo.favClub; return (f&&f.id)?f:null; }catch(e){ return null; } },
    fid(){ const f=T.fav(); return f?f.id:16; }, fname(){ const f=T.fav(); return f?f.name:'VfB Stuttgart'; },
    setFav(id){ const c=T.clubs.find(x=>x.id===+id); if(!c||!ZS.zoo) return; ZS.zoo.favClub={id:c.id,name:c.name}; try{ ZS.save&&ZS.save(true); }catch(e){} T.games=[]; T.at=0; T.err=null; T.sel=null; T.pick=false; T.draw(); T.load(); },
    // Normalisiert ein Spiel: s = Tore des Lieblingsvereins, o = Gegner-Tore (links Lieblingsverein, rechts Gegner – egal ob Heim oder Auswärts)
    _norm(m){
      const home=m.team1&&m.team1.teamId===T.fid(), opp=home?m.team2:m.team1, ko=Date.parse(m.matchDateTimeUTC||m.matchDateTime||'')||0;
      let r1=null,r2=null; const res=(m.matchResults||[]).find(x=>x.resultTypeID===2)||null;
      if(res){ r1=res.pointsTeam1; r2=res.pointsTeam2; }
      else if(m.goals&&m.goals.length){ const g=m.goals[m.goals.length-1]; r1=g.scoreTeam1; r2=g.scoreTeam2; }
      const fin=!!m.matchIsFinished&&res!=null;
      return {id:String(m.matchID),ko,opp:(opp&&(opp.shortName||opp.teamName))||'Gegner',oppFull:(opp&&opp.teamName)||'',league:(m.leagueName||'').replace(/\s*\d{4}\/\d{4}/,''),home,fin,s:r1==null?null:(home?r1:r2),o:r1==null?null:(home?r2:r1),live:!fin&&ko<=Date.now()};
    },
    async load(){
      if(T.loading||!T.fav()) return; T.loading=true; const fid=T.fid();
      try{
        const r=await fetch('https://api.openligadb.de/getmatchesbyteamid/'+fid+'/2/6',{cache:'no-store'}); if(!r.ok) throw new Error('HTTP '+r.status);
        const a=await r.json(); const lim=Date.now()+35*86400000;
        if(fid!==T.fid()){ T.loading=false; return; } T.games=(a||[]).map(T._norm).filter(g=>g.ko&&(g.ko<lim)).sort((x,y)=>x.ko-y.ko); T.err=null; T.at=Date.now();
        T.settle(); T._autoAnim();
      }catch(e){ T.err=(e&&e.message)||'Fehler'; }
      T.loading=false; T.draw();
    },
    // ── 🎉 Sieges-Animation: Stuttgart schiesst ein Tor ──
    anim(s,o,opp,test,club){
      try{
        if(document.getElementById('ztipp-anim')) return;
        if(!document.getElementById('ztipp-css')){ const c=document.createElement('style'); c.id='ztipp-css'; c.textContent='@keyframes za-ball{0%{transform:translate(0,0) scale(1.6);opacity:1}55%{transform:translate(-8px,-150px) scale(1)}100%{transform:translate(18px,-250px) scale(.55)}}@keyframes za-keep{0%{transform:translateX(0)}35%{transform:translateX(0)}60%{transform:translateX(-62px) rotate(-35deg)}100%{transform:translateX(-62px) rotate(-35deg)}}@keyframes za-net{0%,52%{transform:scale(1)}58%{transform:scale(1.06,1.14)}66%{transform:scale(.97)}74%,100%{transform:scale(1)}}@keyframes za-txt{0%,55%{opacity:0;transform:scale(.2) rotate(-8deg)}70%{opacity:1;transform:scale(1.25) rotate(3deg)}85%,100%{opacity:1;transform:scale(1) rotate(-2deg)}}@keyframes za-fall{0%{transform:translateY(-40px) rotate(0);opacity:1}100%{transform:translateY(105vh) rotate(540deg);opacity:.9}}@keyframes za-fl{0%,53%{opacity:0}57%{opacity:.7}100%{opacity:0}}@keyframes za-out{to{opacity:0}}'; document.head.appendChild(c); }
        const el=document.createElement('div'); el.id='ztipp-anim';
        el.style.cssText='position:fixed;inset:0;z-index:2147482000;background:linear-gradient(#0b1d3a 0%,#123a1c 38%,#1f7a34 100%);overflow:hidden;font-family:Arial,sans-serif;cursor:pointer;animation:za-out .6s 5.4s forwards';
        let conf=''; const cs=['⚽','🔴','⚪','🎉','⭐','🔴','⚪']; for(let i=0;i<46;i++) conf+='<span style="position:absolute;top:-30px;left:'+Math.round(Math.random()*100)+'%;font-size:'+(14+Math.round(Math.random()*18))+'px;animation:za-fall '+(2.2+Math.random()*2.4).toFixed(2)+'s '+(2.6+Math.random()*1.6).toFixed(2)+'s linear forwards;opacity:0">'+cs[i%cs.length]+'</span>';
        el.innerHTML='<div style="position:absolute;inset:0;background:#fff;opacity:0;animation:za-fl 4s forwards"></div>'
          +'<div style="position:absolute;left:calc(50% - min(39vw,150px));top:15%;width:min(78vw,300px);height:130px;border:6px solid #fff;border-bottom:none;border-radius:6px 6px 0 0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.35) 0 2px,transparent 2px 12px),repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 2px,transparent 2px 12px);animation:za-net 4s forwards;transform-origin:50% 100%"></div>'
          +'<div style="position:absolute;left:50%;top:calc(15% + 70px);margin-left:20px;font-size:42px;animation:za-keep 4s forwards">🧤</div>'
          +'<div style="position:absolute;left:50%;bottom:20%;margin-left:-20px;font-size:40px;animation:za-ball 1.9s .6s cubic-bezier(.3,.6,.5,1) forwards">⚽</div>'
          +'<div style="position:absolute;left:0;right:0;bottom:6%;text-align:center"><div style="display:inline-block;font-size:clamp(2.2rem,12vw,4rem);font-weight:900;color:#fff;text-shadow:0 0 0 #e32219,3px 3px 0 #e32219,-3px -3px 0 #e32219,3px -3px 0 #e32219,-3px 3px 0 #e32219,0 8px 24px rgba(0,0,0,.6);animation:za-txt 4s forwards;opacity:0">TOOOOR!</div><div style="margin-top:6px;font-size:1.05rem;font-weight:900;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.7);opacity:0;animation:za-txt 4s forwards">⚪🔴 '+esc(club||T.fname())+' '+(s==null?'':s+' : '+o+' ')+esc(opp||'')+(test?' · Test':'')+'</div></div>'+conf;
        el.onclick=()=>el.remove(); document.body.appendChild(el); setTimeout(()=>{ try{ el.remove(); }catch(e){} },6200); setTimeout(()=>T.song(),5500);
      }catch(e){}
    },
    // ── 🎼 Eigenes Siegeslied (original, ~2 Min, "Freizeitpark-Fanfare" in D-Dur, 96 BPM, 48 Takte) ──
    song(){
      try{
        if(T._song) return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
        const ctx=new AC(); if(ctx.state==='suspended') ctx.resume();
        const master=ctx.createGain(); master.gain.value=0; const warm=ctx.createBiquadFilter(); warm.type='lowpass'; warm.frequency.value=3200; warm.Q.value=.3; const comp=ctx.createDynamicsCompressor(); master.connect(warm); warm.connect(comp); comp.connect(ctx.destination);
        const t0=ctx.currentTime+0.2, BEAT=60/96, BAR=BEAT*4, TOTAL=48*BAR;
        master.gain.setValueAtTime(0,t0); master.gain.linearRampToValueAtTime(.55,t0+2.5); master.gain.setValueAtTime(.55,t0+TOTAL-6); master.gain.linearRampToValueAtTime(0,t0+TOTAL);
        const mf=m=>440*Math.pow(2,(m-69)/12);
        const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
        const env=(g,t,a,d,pk,end)=>{ g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(pk,t+a); g.gain.exponentialRampToValueAtTime(Math.max(.0002,end==null?.0002:end),t+d); };
        const tone=(type,m,t,dur,vol,opt)=>{ opt=opt||{}; const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=mf(m); if(opt.det) o.detune.value=opt.det; let n=o; if(opt.lp){ const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=opt.lp; o.connect(f); n=f; }
          const a=opt.a==null?.02:opt.a; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+a); g.gain.setValueAtTime(vol,t+Math.max(a,dur-(opt.r||.12))); g.gain.linearRampToValueAtTime(0,t+dur);
          if(opt.vib){ const l=ctx.createOscillator(), lg=ctx.createGain(); l.frequency.value=5.2; lg.gain.value=opt.vib; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t+dur+.05); }
          n.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.05); };
        const pluck=(m,t,vol)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.value=mf(m); env(g,t,.005,.5,vol,.0005); o.connect(g); g.connect(master); o.start(t); o.stop(t+.55); };
        const timp=(t,vol)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(52,t+.25); env(g,t,.004,.6,vol,.0005); o.connect(g); g.connect(master); o.start(t); o.stop(t+.65); };
        const snare=(t,vol)=>{ const s=ctx.createBufferSource(), g=ctx.createGain(), f=ctx.createBiquadFilter(); s.buffer=nb; f.type='bandpass'; f.frequency.value=1400; env(g,t,.004,.16,vol*.7,.0005); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+.16); };
        const cym=(t,vol)=>{ const s=ctx.createBufferSource(), g=ctx.createGain(), f=ctx.createBiquadFilter(); s.buffer=nb; f.type='bandpass'; f.frequency.value=2600; f.Q.value=.5; env(g,t,.05,1.8,vol*.5,.0005); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+1.7); };
        // Akkorde je Takt (Grundton-MIDI, Moll?) – D-Dur: D A Bm G
        const CH={D:[62,66,69],A:[57,61,64],Bm:[59,62,66],G:[55,59,62]}, ROOT={D:38,A:45,Bm:47,G:43};
        const prog=['D','A','Bm','G','D','A','G','A'], progB=['Bm','G','D','A','Bm','G','A','A'];
        const bars=[]; // [chord, section]
        for(let i=0;i<4;i++) bars.push([prog[i<2?0:i===2?2:3],'intro']);              // 0-3 Intro: D D Bm G
        for(let i=0;i<8;i++) bars.push([prog[i],'A']);                                  // 4-11
        for(let i=0;i<8;i++) bars.push([progB[i],'B']);                                 // 12-19
        ['Bm','G','Bm','G','A','A','A','A'].forEach(c=>bars.push([c,'build']));         // 20-27
        for(let i=0;i<8;i++) bars.push([prog[i],'A2']);                                 // 28-35
        for(let i=0;i<8;i++) bars.push([progB[i],'B2']);                                // 36-43
        ['G','A','D','D'].forEach(c=>bars.push([c,'end']));                             // 44-47
        const MA=[[[0,1.5,69],[1.5,.5,66],[2,1,69],[3,1,74]],[[0,1.5,73],[1.5,.5,69],[2,2,76]],[[0,1,74],[1,1,71],[2,2,78]],[[0,1.5,76],[1.5,.5,74],[2,1,71],[3,1,67]],[[0,1.5,69],[1.5,.5,66],[2,1,69],[3,1,74]],[[0,1.5,76],[1.5,.5,73],[2,1,69],[3,1,73]],[[0,1,71],[1,1,74],[2,2,79]],[[0,2,78],[2,1,76],[3,1,73]]];
        const MB=[[[0,1,78],[1,1,74],[2,1,71],[3,1,74]],[[0,1,79],[1,1,74],[2,2,71]],[[0,1,78],[1,1,74],[2,1,69],[3,1,74]],[[0,2,76],[2,2,73]],[[0,1,78],[1,1,81],[2,1,78],[3,1,74]],[[0,2,79],[2,1,76],[3,1,74]],[[0,1.5,73],[1.5,.5,76],[2,2,81]],[[0,4,81]]];
        bars.forEach((b,i)=>{
          const t=t0+i*BAR, c=b[0], sec=b[1], ch=CH[c], big=(sec==='A2'||sec==='B2'||sec==='end'), mid=(sec!=='intro');
          // Streicher-Teppich
          ch.forEach(m=>{ tone('sawtooth',m,t,BAR,big?.034:.026,{a:.6,r:.6,lp:big?1100:800,det:-5,vib:2}); tone('triangle',m+12,t,BAR,big?.045:.03,{a:.7,r:.6,det:6}); });
          // Bass
          tone('triangle',ROOT[c],t,BEAT*1.9,.2,{a:.02,r:.2}); if(sec!=='intro'&&sec!=='end') tone('triangle',ROOT[c],t+BEAT*2,BEAT*1.9,.17,{a:.02,r:.2});
          // Harfe (Arpeggio)
          if(sec==='intro'||sec==='A'||sec==='B'||sec==='build'){ for(let k=0;k<8;k++){ const m=ch[k%3]+12*(k>=3&&k<6?1:k>=6?1:0)+(sec==='build'&&i>=24?12:0); pluck(m,t+k*BEAT/2,.075); } }
          if(sec==='A'||sec==='A2'||sec==='B2'){ for(let k=1;k<4;k+=2){ ch.forEach(m=>tone('triangle',m,t+k*BEAT,BEAT*.28,.045,{a:.005,r:.12})); } }
          // Pauke / Becken / Snare
          if(sec==='intro'){ timp(t,.3); if(i===3){ for(let k=0;k<8;k++) timp(t+k*BEAT/2,.08+.05*k); cym(t+BAR-.01,.1); } }
          if(sec==='A'||sec==='B') timp(t,.22);
          if(sec==='build'){ timp(t,.28); timp(t+BEAT*2,.22); const stp=BAR/(i<24?4:i<26?8:16); for(let tt=0;tt<BAR-.001;tt+=stp) snare(t+tt,.03+.12*((i-20)/8)+(tt/BAR)*.05); if(i===27) cym(t+BAR-.02,.12); }
          if(big){ timp(t,.34); timp(t+BEAT*2,.28); if(sec!=='end'){ snare(t+BEAT,.08); snare(t+BEAT*3,.1); timp(t+BEAT*2.5,.2); } if(i%2===0||sec==='end') cym(t,.07); }
          if(sec==='end'&&i===47){ cym(t,.2); ch.forEach(m=>tone('sawtooth',m,t,BAR*1.0,.05,{a:.05,r:1.2,lp:1100})); }
          // Melodie
          const mel=sec==='A'?MA[i-4]:sec==='A2'?MA[i-28]:sec==='B'?MB[i-12]:sec==='B2'?MB[i-36]:null;
          if(mel) mel.forEach(n=>{ const st=t+n[0]*BEAT, du=n[1]*BEAT, p=n[2]>77?n[2]-12:n[2]; if(sec==='A'||sec==='B'){ tone('sine',p,st,du*.98,.2,{a:.04,r:.15,vib:5}); tone('triangle',p,st,du*.98,.09,{a:.04,r:.15,vib:5}); } else { tone('sawtooth',p,st,du*.98,.05,{a:.05,r:.15,lp:1000,vib:5}); tone('triangle',p,st,du*.98,.13,{a:.04,r:.15,vib:5}); tone('sine',p-12,st,du*.98,.1,{a:.05,r:.15}); tone('sine',p+12,st,Math.min(du*.98,.5),.022,{a:.01,r:.3}); } });
          if(sec==='end'){ const E=[[0,2,74],[2,2,78]],E2=[[0,2,76],[2,2,79-12]],E3=[[0,1,74],[1,1,66],[2,2,69]],E4=[[0,4,74]]; ((i===44?E:i===45?E2:i===46?E3:E4)).forEach(n=>{ tone('triangle',n[2],t+n[0]*BEAT,n[1]*BEAT*.98,.14,{a:.04,r:.3,vib:5}); tone('sawtooth',n[2],t+n[0]*BEAT,n[1]*BEAT*.98,.04,{a:.06,r:.3,lp:1000}); }); }
          if(sec==='build'){ // ansteigende Linie
            const up=[62,64,66,67,69,71,73,74]; tone('triangle',up[i-20],t,BAR,.12,{a:.2,r:.3,vib:4}); }
        });
        T._song={ctx,master,end:Date.now()+TOTAL*1000+500};
        // Stopp-Knopf
        const b=document.createElement('button'); b.id='ztipp-song'; b.textContent='🎼 Lied stoppen';
        b.style.cssText='position:fixed;right:8px;top:112px;z-index:2147481000;background:rgba(227,34,25,.92);color:#fff;border:none;border-radius:18px;padding:7px 13px;font:800 .75rem Arial;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)';
        b.onclick=()=>T.songStop(); document.body.appendChild(b);
        T._songT=setTimeout(()=>T.songStop(),TOTAL*1000+800);
      }catch(e){ try{ console.warn('ZTipp song',e); }catch(_){} }
    },
    songStop(){ try{ clearTimeout(T._songT); const s=T._song; T._song=null; const b=document.getElementById('ztipp-song'); if(b) b.remove(); if(s){ s.master.gain.cancelScheduledValues(s.ctx.currentTime); s.master.gain.setValueAtTime(s.master.gain.value,s.ctx.currentTime); s.master.gain.linearRampToValueAtTime(0,s.ctx.currentTime+.6); setTimeout(()=>{ try{ s.ctx.close(); }catch(e){} },900); } }catch(e){} },
    _autoAnim(){
      try{
        const sn=(ZS.zoo.tippAnim=ZS.zoo.tippAnim||{}); const first=!Object.keys(sn).length&&!ZS.zoo._tippInit; let play=null, ch=false;
        T.games.forEach(g=>{ if(!g.fin||g.s==null||sn[g.id]) return; sn[g.id]=1; ch=true; if(g.s>g.o&&g.ko>Date.now()-12*3600000&&!first) play=g; });
        ZS.zoo._tippInit=1; if(ch){ try{ ZS.save&&ZS.save(); }catch(e){} }
        if(play) T.anim(play.s,play.o,play.opp,false,T.fname());
      }catch(e){}
    },
    tips(){ try{ if(!ZS.zoo.tips) ZS.zoo.tips={}; return ZS.zoo.tips; }catch(e){ return {}; } },
    // Abgepfiffene Spiele auswerten → 20 % des Guthabens bei richtigem Tipp (einmalig)
    settle(){
      try{
        const tp=T.tips(); let win=0, rw=0;
        T.games.forEach(g=>{ const t=tp[g.id]; if(!t||t.paid||!g.fin||g.s==null) return; t.paid=1;
          if(t.t<g.ko&&t.h===g.s&&t.a===g.o){ const add=Math.floor(bal()*0.2); ZS.zoo.mt=(ZS.zoo.mt||0)+add; t.won=1; t.rw=add; win++; rw+=add; } else t.won=0; });
        if(win||Object.keys(tp).length){ try{ ZS.save&&ZS.save(true); }catch(e){} }
        if(win){ toast('⚽ RICHTIG GETIPPT! +'+fmt(rw)+' MT (20 % deines Guthabens)',6000); try{ ZG._bigText('⚽ TIPP RICHTIG!','#7dffb0',3000); ZG._updHUD&&ZG._updHUD(); }catch(e){} }
      }catch(e){}
    },
    open(){
      if(T.el){ T.close(); return; } if(typeof ZS==='undefined'||!ZS.zoo) return;
      const el=document.createElement('div'); el.id='ztipp';
      el.style.cssText='position:fixed;inset:0;z-index:99991;background:rgba(10,14,24,.98);color:#fff;font-family:Arial,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch';
      document.body.appendChild(el); T.el=el; T.sel=null; T.draw(); T.load();
      clearInterval(T._iv); T._iv=setInterval(()=>{ if(T.el) T.load(); },30000); // lädt sich selbst neu
      try{ if(typeof ZHelp!=='undefined') setTimeout(()=>ZHelp.tip('tipp'),400); }catch(e){}
    },
    close(){ clearInterval(T._iv); if(T.el){ T.el.remove(); T.el=null; } },
    _when(ko){ try{ return new Date(ko).toLocaleString('de-CH',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'}); }catch(e){ return new Date(ko).toLocaleString(); } },
    draw(){
      const el=T.el; if(!el) return; const tp=T.tips(); const g=T.sel&&T.games.find(x=>x.id===T.sel);
      let h='<div style="max-width:440px;margin:0 auto;padding:12px 12px 40px"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><div style="flex:1;font-weight:900;color:#ff6b6b;font-size:1.05rem">⚽ Tippspiel'+(T.fav()?' · '+esc(T.fname()):'')+'</div><button id="zt-x" style="background:rgba(255,255,255,.12);border:none;color:#fff;border-radius:50%;width:34px;height:34px;font-size:1rem;cursor:pointer">✕</button></div>';
      if(!T.fav()||T.pick){
        h+='<div style="font-size:.85rem;margin:2px 0 10px">'+(T.fav()?'Wähle deinen neuen Lieblingsverein:':'<b>Wähle deinen Lieblingsverein!</b><br><span style="font-size:.74rem;color:rgba(255,255,255,.6)">Danach siehst du alle seine Spiele und kannst tippen.</span>')+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'+T.clubs.map(c=>'<button data-club="'+c.id+'" style="padding:11px 8px;border-radius:11px;border:2px solid '+((T.fav()&&T.fav().id===c.id)?'#7dffb0':'rgba(255,255,255,.18)')+';background:rgba(255,255,255,.07);color:#fff;font-weight:800;font-size:.78rem;cursor:pointer">'+esc(c.name)+'</button>').join('')+'</div>'+(T.fav()?'<button id="zt-pc" style="margin-top:10px;background:rgba(255,255,255,.1);border:none;color:#fff;border-radius:8px;padding:7px 12px;cursor:pointer">Abbrechen</button>':'')+'</div>';
        el.innerHTML=h; el.querySelector('#zt-x').onclick=T.close; el.querySelectorAll('[data-club]').forEach(b=>b.onclick=()=>T.setFav(b.dataset.club)); const pc=el.querySelector('#zt-pc'); if(pc) pc.onclick=()=>{ T.pick=false; T.draw(); }; return;
      }
      if(g){
        const t=tp[g.id], can=g.ko>Date.now()&&!g.fin;
        h+='<button id="zt-back" style="background:rgba(255,255,255,.1);border:none;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;margin-bottom:8px">← Alle Spiele</button>'
          +'<div style="text-align:center;font-size:.78rem;color:rgba(255,255,255,.6)">'+esc(g.league)+' · '+T._when(g.ko)+' · '+(g.home?'Heim':'Auswärts')+'</div>'
          +'<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0"><div style="flex:1;text-align:center"><div style="font-weight:900;font-size:.95rem">'+esc(T.fname())+'</div><input id="zt-h" type="number" min="0" max="20" inputmode="numeric" value="'+(t?t.h:0)+'" '+(can?'':'disabled')+' style="width:74px;margin-top:8px;padding:12px 4px;font-size:1.6rem;font-weight:900;text-align:center;border-radius:12px;border:2px solid #ff6b6b;background:#161c2c;color:#fff"></div><div style="font-size:1.6rem;font-weight:900">:</div><div style="flex:1;text-align:center"><div style="font-weight:900;font-size:.95rem">'+esc(g.opp)+'</div><input id="zt-a" type="number" min="0" max="20" inputmode="numeric" value="'+(t?t.a:0)+'" '+(can?'':'disabled')+' style="width:74px;margin-top:8px;padding:12px 4px;font-size:1.6rem;font-weight:900;text-align:center;border-radius:12px;border:2px solid #64b5f6;background:#161c2c;color:#fff"></div></div>';
        if(can) h+='<button id="zt-go" style="display:block;width:100%;padding:12px;border-radius:12px;border:none;background:#ff6b6b;color:#fff;font-weight:900;font-size:1rem;cursor:pointer">'+(t?'Tipp ändern':'Tipp abgeben')+'</button><div style="font-size:.7rem;color:rgba(255,255,255,.55);text-align:center;margin-top:6px">Du kannst bis zum Anpfiff ändern. Richtiges Ergebnis = 20 % deines Guthabens.</div>';
        else h+='<div style="text-align:center;font-weight:800;margin-top:6px">'+(g.fin?'Endstand ':'🔴 läuft · Stand ')+(g.s==null?'?':g.s+' : '+g.o)+'</div>'+(t?'<div style="text-align:center;margin-top:8px">Dein Tipp: <b>'+t.h+' : '+t.a+'</b> '+(t.paid?(t.won?'✅ richtig! +'+fmt(t.rw||0):'❌ leider falsch'):'· wird nach dem Abpfiff ausgewertet')+'</div>':'<div style="text-align:center;margin-top:8px;color:rgba(255,255,255,.55)">Du hast nicht getippt.</div>');
      } else {
        h+='<div style="font-size:.74rem;color:rgba(255,255,255,.6);margin-bottom:8px">Tippe auf ein Spiel und gib dein Ergebnis ein (links '+esc(T.fname())+', rechts Gegner). Nach dem Abpfiff gewinnst du bei richtigem Tipp 20 % deines Guthabens. <a id="zt-ch" style="color:#64b5f6;text-decoration:underline;cursor:pointer">Verein wechseln</a></div>';
        if(T.err&&!T.games.length) h+='<div style="padding:14px;border-radius:10px;background:rgba(255,80,80,.15);font-size:.8rem">❌ Spielplan konnte nicht geladen werden ('+esc(T.err)+'). Prüfe deine Verbindung – es versucht es alle 30 Sek. neu.</div>';
        else if(!T.games.length) h+='<div style="padding:14px;text-align:center;color:rgba(255,255,255,.6)">'+(T.at?'Keine Spiele im nächsten Monat gefunden.':'Lade Spielplan …')+'</div>';
        h+=T.games.map(x=>{ const t=tp[x.id]; const st=x.fin?('Endstand '+x.s+':'+x.o):x.live?'🔴 läuft '+(x.s==null?'':x.s+':'+x.o):'';
          const badge=t?('<span style="font-size:.7rem;background:rgba(125,255,176,.18);border:1px solid #7dffb0;border-radius:8px;padding:2px 7px">'+(t.paid?(t.won?'✅ ':'❌ '):'')+'Tipp '+t.h+':'+t.a+'</span>'):'<span style="font-size:.7rem;color:rgba(255,255,255,.45)">kein Tipp</span>';
          return '<div data-g="'+x.id+'" style="padding:11px 12px;margin:7px 0;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);cursor:pointer"><div style="font-size:.7rem;color:rgba(255,255,255,.55)">'+T._when(x.ko)+' · '+esc(x.league)+'</div><div style="font-weight:900;margin:3px 0">'+esc(T.fname())+' – '+esc(x.oppFull||x.opp)+'</div><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:.78rem;color:#ffd54f">'+st+'</span>'+badge+'</div></div>'; }).join('');
      }
      el.innerHTML=h+'</div>';
      const q=id=>el.querySelector(id); q('#zt-x').onclick=T.close;
      const chg=el.querySelector('#zt-ch'); if(chg) chg.onclick=()=>{ T.pick=true; T.draw(); };
      el.querySelectorAll('[data-g]').forEach(d=>d.onclick=()=>{ T.sel=d.dataset.g; const gg=T.games.find(x=>x.id===T.sel); if(gg&&gg.fin&&gg.s!=null&&gg.s>gg.o) T.anim(gg.s,gg.o,gg.opp,false,T.fname()); T.draw(); });
      if(g){ q('#zt-back').onclick=()=>{ T.sel=null; T.draw(); };
        const go=q('#zt-go'); if(go) go.onclick=()=>{ if(g.ko<=Date.now()){ toast('⏱️ Das Spiel hat schon begonnen.'); T.draw(); return; } const hh=Math.max(0,Math.min(20,Math.floor(+q('#zt-h').value||0))), aa=Math.max(0,Math.min(20,Math.floor(+q('#zt-a').value||0))); const tp=T.tips(); tp[g.id]={h:hh,a:aa,t:Date.now()}; try{ ZS.save&&ZS.save(true); }catch(e){} toast('✅ Tipp gespeichert: '+T.fname()+' '+hh+' : '+aa+' '+g.opp,3000); T.sel=null; T.draw(); }; }
    }
  };
  // Im Hintergrund auswerten, solange offene Tipps existieren
  setInterval(()=>{ try{ if(typeof ZS==='undefined'||!ZS.zoo||!T.fav()) return; const tp=ZS.zoo.tips||{}; const g=T.games, near=g.some(x=>!x.fin&&x.ko<Date.now()+600000&&x.ko>Date.now()-5*3600000); const wait=(Object.keys(tp).some(k=>!tp[k].paid)||near)?180000:(T.at?1800000:0); if(Date.now()-T.at>wait) T.load(); }catch(e){} },30000);
  try{ if(window.ZHelp) ZHelp.TIPS.tipp={t:'Tippspiel',s:['⚽','➜','🔢','➜','💰'],d:'Wähle deinen Lieblingsverein und tippe seine Spiele (links dein Verein, rechts Gegner). Stimmt es nach dem Abpfiff, bekommst du 20 % deines Guthabens!'}; }catch(e){}
})();

;
/* ZFun (v773) — 🧑 Besucher-Wünsche (ab Rebirth 3) + 🎪 Wanderzirkus (alle, automatisch alle 3 Std. 10 Min + Admin-Start). */
(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.scene&&ZG.pl&&typeof ZS!=='undefined'&&ZS.zoo&&ZS.player&&typeof THREE!=='undefined'); }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive); }catch(e){ return false; } };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const boost=(type,mult,mins)=>{ const z=ZS.zoo, now=Date.now(); if(!z.mtPassBoosts) z.mtPassBoosts={}; const cur=z.mtPassBoosts[type], base=(cur&&cur.until>now)?cur.until:now; z.mtPassBoosts[type]={mult:Math.max(mult,(cur&&cur.until>now)?cur.mult:0),until:base+mins*60000}; };
  const giveMT=n=>{ const z=ZS.zoo; z.mt=(z.mt||0)+Math.round(n); };
  const save=()=>{ try{ ZS.save&&ZS.save(true); ZG._updHUD&&ZG._updHUD(); }catch(e){} };
  const spr=(draw,w,h,sx,sy)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const tex=new THREE.CanvasTexture(c); const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}); const s=new THREE.Sprite(m); s.scale.set(sx,sy,1); return s; };
  const rrect=(x,a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
  const chip=(id,top)=>{ let c=document.getElementById(id); if(!c){ c=document.createElement('div'); c.id=id; c.style.cssText='position:fixed;left:8px;top:'+top+'px;z-index:600;background:rgba(0,0,0,.62);color:#fff;font:800 .72rem Arial;padding:5px 10px;border-radius:14px;display:none;cursor:pointer'; document.body.appendChild(c); } return c; };
  const arrow=(tx,tz)=>{ try{ const dx=tx-ZG.pl.x, dz=tz-ZG.pl.z, d=Math.hypot(dx,dz), y=ZG.yaw||0; const f=-(Math.sin(y)*dx)-(Math.cos(y)*dz), r=(Math.cos(y)*dx)-(Math.sin(y)*dz); const a=Math.atan2(r,f); const i=Math.round(a/(Math.PI/4)); const A=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'][((i%8)+8)%8]; return {d,A}; }catch(e){ return {d:999,A:'⬆️'}; } };

  // ═════════════ 🧑 Besucher-Wünsche ═════════════
  const WISHER=['🧑','👩','👨','🧒','👵','👴','🧔'];
  const Wi=window.ZWish={
    w:null, nextAt:0, sp:null,
    _animals(){ try{ return (typeof ANIMALS!=='undefined')?ANIMALS:[]; }catch(e){ return []; } },
    _owned(id){ try{ return (ZS.zoo.enc||[]).some(e=>e&&e.animal&&e.animal.id===id); }catch(e){ return false; } },
    _pick(){
      const A=Wi._animals(), z=ZS.zoo, own=[]; (z.enc||[]).forEach(e=>{ if(e&&e.animal&&e.animal.id&&!own.find(a=>a.id===e.animal.id)) own.push(e.animal); });
      const rare=A.filter(a=>(a.r==='rare'||a.r==='epic')&&a.e);
      if(Math.random()<.3&&rare.length){ const a=rare[Math.floor(Math.random()*rare.length)]; return {a,rare:1}; }
      if(own.length){ const a=own[Math.floor(Math.random()*own.length)]; return {a,rare:0}; }
      if(rare.length){ const a=rare[Math.floor(Math.random()*rare.length)]; return {a,rare:1}; }
      return null;
    },
    spawn(){
      const p=Wi._pick(); if(!p) { Wi.nextAt=Date.now()+60000; return; }
      const ang=Math.random()*Math.PI*2, d=7+Math.random()*6, x=ZG.pl.x+Math.cos(ang)*d, z=ZG.pl.z+Math.sin(ang)*d;
      const who=WISHER[Math.floor(Math.random()*WISHER.length)], a=p.a;
      const s=spr((c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle='rgba(255,255,255,.97)'; rrect(c,8,6,w-16,150,26); c.fill(); c.strokeStyle=p.rare?'#ff9800':'#7dffb0'; c.lineWidth=7; c.stroke(); c.beginPath(); c.moveTo(w/2-16,156); c.lineTo(w/2,184); c.lineTo(w/2+16,156); c.closePath(); c.fillStyle='rgba(255,255,255,.97)'; c.fill();
        c.fillStyle='#222'; c.textAlign='center'; c.font='bold 26px Arial'; c.fillText(p.rare?'Ich suche etwas Seltenes!':'Ich wünsche mir …',w/2,40); c.font='64px Arial'; c.fillText(a.e,w/2,112); c.font='bold 28px Arial'; c.fillText(a.n,w/2,146); c.font='110px Arial'; c.fillText(who,w/2,310); },256,330,2.4,3.1);
      s.position.set(x,1.55,z); ZG.scene.add(s);
      Wi.w={id:String(Date.now()),a:{id:a.id,n:a.n,e:a.e,r:a.r},rare:p.rare,x,z,until:Date.now()+(p.rare?6:3)*60000}; Wi.sp=s;
      toast('🧑 Ein Besucher hat einen Wunsch: '+a.e+' '+a.n+'!',3500); try{ if(typeof ZHelp!=='undefined') ZHelp.tip('wish'); }catch(e){}
    },
    clear(){ try{ if(Wi.sp){ ZG.scene.remove(Wi.sp); Wi.sp.material.map.dispose(); Wi.sp.material.dispose(); } }catch(e){} Wi.sp=null; Wi.w=null; const c=document.getElementById('zwish-chip'); if(c) c.style.display='none'; const b=document.getElementById('zwish-btn'); if(b) b.style.display='none'; Wi.nextAt=Date.now()+(90+Math.random()*90)*1000; },
    fulfil(){
      const w=Wi.w; if(!w) return; if(!Wi._owned(w.a.id)){ toast('Du hast noch kein '+w.a.e+' '+w.a.n+'! Hol dir eins (z. B. in der Gondel).',3800); return; }
      const r=Math.random(), base=Math.max(50,bal()*(w.rare?.03:.01)); let msg;
      if(r<.6){ giveMT(base); msg='+'+fmt(base)+' MT Trinkgeld'; }
      else if(r<.8){ boost('luck',w.rare?3:2,3); msg='🍀 Glück ×'+(w.rare?3:2)+' für 3 Min'; }
      else if(r<.93){ boost('money',w.rare?3:2,3); msg='💰 Geld ×'+(w.rare?3:2)+' für 3 Min'; }
      else { giveMT(base*3); msg='🎉 Jackpot! +'+fmt(base*3)+' MT'; }
      ZS.zoo.wishDone=(ZS.zoo.wishDone||0)+1; save(); toast('🧑 „Danke!“ '+msg,5000); big('🎁 WUNSCH ERFÜLLT!','#7dffb0',2200);
      try{ const old=document.getElementById('zwish-got'); if(old) old.remove(); const d=document.createElement('div'); d.id='zwish-got'; d.style.cssText='position:fixed;left:50%;top:38%;transform:translate(-50%,0) scale(.8);z-index:2147482000;background:rgba(14,30,20,.97);border:2px solid #7dffb0;border-radius:18px;padding:14px 20px;color:#fff;font-family:Arial,sans-serif;text-align:center;width:min(78vw,300px);box-shadow:0 8px 30px rgba(0,0,0,.6);opacity:0;transition:all .3s'; d.innerHTML='<div style="font-size:2.2rem">'+w.a.e+' 🧑 🎁</div><div style="font-weight:900;color:#7dffb0;margin:4px 0">Wunsch erfüllt!</div><div style="font-size:.78rem;color:rgba(255,255,255,.7)">Der Besucher bedankt sich und schenkt dir:</div><div style="font-weight:900;font-size:1.05rem;margin-top:5px;color:#ffd54f">'+msg+'</div>'; document.body.appendChild(d); requestAnimationFrame(()=>{ d.style.opacity='1'; d.style.transform='translate(-50%,0) scale(1)'; }); d.onclick=()=>d.remove(); setTimeout(()=>{ d.style.opacity='0'; setTimeout(()=>d.remove(),400); },5200); }catch(e){}
      Wi.clear();
    },
    tick(){
      try{
        if(!ready()||typeof rebHas!=='function'||!rebHas('wish')){ if(Wi.w) Wi.clear(); return; }
        if(busy()){ return; }
        if(!Wi.w){ if(!Wi.nextAt) Wi.nextAt=Date.now()+25000; if(Date.now()>=Wi.nextAt) Wi.spawn(); return; }
        const w=Wi.w, left=w.until-Date.now(); if(left<=0){ toast('🧑 Der Besucher ist weitergegangen …',2500); Wi.clear(); return; }
        const ar=arrow(w.x,w.z), c=chip('zwish-chip',154), own=Wi._owned(w.a.id); c.style.display='block'; c.style.borderLeft='4px solid '+(w.rare?'#ff9800':'#7dffb0');
        c.textContent='🧑 Wunsch: '+w.a.e+' '+w.a.n+(own?' ✅':' ❌ fehlt')+' · '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0')+' · '+ar.A+' '+Math.round(ar.d)+' m';
        c.onclick=()=>{ if(ar.d<=5) Wi.fulfil(); else toast('Lauf zum Besucher: '+ar.A+' '+Math.round(ar.d)+' m',2200); };
        let b=document.getElementById('zwish-btn'); if(!b){ b=document.createElement('button'); b.id='zwish-btn'; b.style.cssText='position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:620;background:#2ecc71;color:#fff;border:none;border-radius:22px;padding:11px 20px;font:900 .95rem Arial;box-shadow:0 4px 16px rgba(0,0,0,.5);display:none;cursor:pointer'; b.onclick=()=>Wi.fulfil(); document.body.appendChild(b); }
        if(ar.d<=5){ b.style.display='block'; b.textContent='🎁 '+w.a.e+' '+w.a.n+' zeigen'; } else b.style.display='none';
      }catch(e){}
    }
  };
  setInterval(Wi.tick,1000);

  // ═════════════ 🎪 Wanderzirkus ═════════════
  const CX=40, CZ=48, PER=3*3600000, DUR=10*60000;
  const C=window.ZCircus={
    adm:null, grp:null, ann:null, id:null, until:0, ui:null, _t:0, _loop:false,
    _inited:false,
    init(){ if(C._inited) return; const r=RT(); if(!r) return; C._inited=true; try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){} try{ r.ref('zoo_circus').on('value',s=>{ C.adm=s.val()||null; }); }catch(e){} },
    // aktiv? → {id,until}
    state(){ if(window.evGateOk&&!evGateOk()) return null; const n=tn(), a=C.adm; if(a&&a.until>n) return {id:'a'+a.id,until:a.until,adm:1};
      const ph=n%PER; if(ph<DUR) return {id:'t'+Math.floor(n/PER),until:n-ph+DUR}; return null; },
    adminStart(mins){ const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } mins=Math.max(1,Math.min(120,+mins||10)); r.ref('zoo_circus').set({id:String(Date.now()),until:tn()+mins*60000,by:ZS.player}).then(()=>toast('🎪 Wanderzirkus für alle gestartet ('+mins+' Min)')).catch(e=>toast('❌ '+e.message)); },
    adminStop(){ const r=RT(); if(!r) return; r.ref('zoo_circus').set({id:String(Date.now()),until:0,by:ZS.player}).then(()=>toast('⏹️ Zirkus beendet (der automatische Zirkus-Termin bleibt)')); },
    _build(){
      if(C.grp) return; const g=new THREE.Group(); g.position.set(CX,0,CZ);
      const stripes=(()=>{ const c=document.createElement('canvas'); c.width=256; c.height=64; const x=c.getContext('2d'); for(let i=0;i<8;i++){ x.fillStyle=i%2?'#ffffff':'#e32219'; x.fillRect(i*32,0,32,64); } const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.repeat.set(2,1); return t; })();
      const floor=new THREE.Mesh(new THREE.CylinderGeometry(9,9,.06,40),new THREE.MeshBasicMaterial({color:0xd9b77a})); floor.position.y=.03; g.add(floor);
      const body=new THREE.Mesh(new THREE.CylinderGeometry(5,5,2.6,32,1,true),new THREE.MeshBasicMaterial({map:stripes,side:THREE.DoubleSide})); body.position.y=1.3; g.add(body);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(5.6,3.2,32,1,true),new THREE.MeshBasicMaterial({map:stripes,side:THREE.DoubleSide})); roof.position.y=4.2; g.add(roof);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,2.4,8),new THREE.MeshBasicMaterial({color:0xffd54f})); pole.position.y=6.6; g.add(pole);
      const flag=spr((c,w,h)=>{ c.font='90px Arial'; c.textAlign='center'; c.fillText('🚩',w/2,80); },128,128,1.6,1.6); flag.position.set(.7,7.6,0); g.add(flag);
      const sign=spr((c,w,h)=>{ c.fillStyle='rgba(0,0,0,.65)'; rrect(c,4,4,w-8,h-8,22); c.fill(); c.strokeStyle='#ffd54f'; c.lineWidth=5; c.stroke(); c.fillStyle='#ffd54f'; c.font='bold 40px Arial'; c.textAlign='center'; c.fillText('🎪 WANDERZIRKUS',w/2,64); },512,96,6.4,1.2); sign.position.set(0,9,0); g.add(sign);
      // Eingang (dunkles Tor) + Tiere
      const door=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({color:0x2a0a0a,side:THREE.DoubleSide})); door.position.set(0,1.1,5.02); g.add(door);
      const AN=[['🐘','Elefant'],['🦁','Löwe'],['🐅','Tiger'],['🐒','Affe'],['🦓','Zebra'],['🐻','Bär']]; C.an=[];
      AN.forEach((a,i)=>{ const ang=Math.PI*.8+i*(Math.PI*1.4/5), r=7.6; const s=spr((c,w,h)=>{ c.font='120px Arial'; c.textAlign='center'; c.fillText(a[0],w/2,130); c.fillStyle='rgba(0,0,0,.6)'; rrect(c,40,150,176,40,12); c.fill(); c.fillStyle='#fff'; c.font='bold 26px Arial'; c.fillText(a[1],w/2,180); },256,200,2.6,2.0); s.position.set(Math.cos(ang)*r,1.2,Math.sin(ang)*r); s.userData.y0=1.2; s.userData.ph=i; g.add(s); C.an.push(s); });
      ZG.scene.add(g); C.grp=g;
    },
    _destroy(){ try{ if(C.grp){ ZG.scene.remove(C.grp); C.grp.traverse(o=>{ if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } if(o.geometry) o.geometry.dispose(); }); } }catch(e){} C.grp=null; C.an=[]; const c=document.getElementById('zcirc-chip'); if(c) c.style.display='none'; const ob0=document.getElementById('zcirc-open'); if(ob0) ob0.style.display='none'; C.closePanel(); },
    _used(id){ const z=ZS.zoo; if(!z.circ||z.circ.id!==id) z.circ={id,trick:0,wheel:0}; return z.circ; },
    openPanel(){
      const st=C.state(); if(!st) return; const u=C._used(st.id); C.closePanel();
      const el=document.createElement('div'); el.id='zcirc-panel'; el.style.cssText='position:fixed;inset:0;z-index:2147480000;background:rgba(10,4,20,.9);color:#fff;font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:14px';
      el.innerHTML='<div style="width:min(94vw,380px);background:linear-gradient(135deg,#3a0a14,#1a1038);border:2px solid #ffd54f;border-radius:20px;padding:16px;text-align:center"><div style="display:flex;align-items:center"><div style="flex:1;font-weight:900;color:#ffd54f;font-size:1.1rem">🎪 Wanderzirkus</div><button id="zc-x" style="background:rgba(255,255,255,.14);border:none;color:#fff;border-radius:50%;width:32px;height:32px;cursor:pointer">✕</button></div><div id="zc-body" style="margin-top:12px"></div></div>';
      document.body.appendChild(el); C.ui=el; el.querySelector('#zc-x').onclick=C.closePanel; C._home();
    },
    closePanel(){ cancelAnimationFrame(C._raf); if(C.ui){ C.ui.remove(); C.ui=null; } },
    _home(){
      const b=C.ui&&C.ui.querySelector('#zc-body'); if(!b) return; const st=C.state(); if(!st){ C.closePanel(); return; } const u=C._used(st.id);
      b.innerHTML='<div style="font-size:.78rem;color:rgba(255,255,255,.7);margin-bottom:10px">Pro Zirkus-Besuch darfst du jedes einmal probieren.</div>'
        +'<button id="zc-t" '+(u.trick?'disabled':'')+' style="display:block;width:100%;padding:13px;margin:6px 0;border-radius:14px;border:none;background:'+(u.trick?'#555':'#e32219')+';color:#fff;font-weight:900;font-size:1rem;cursor:pointer">🎭 Kunststück einüben'+(u.trick?' ✔ erledigt':'')+'</button>'
        +'<button id="zc-w" '+(u.wheel?'disabled':'')+' style="display:block;width:100%;padding:13px;margin:6px 0;border-radius:14px;border:none;background:'+(u.wheel?'#555':'#8E44AD')+';color:#fff;font-weight:900;font-size:1rem;cursor:pointer">🎡 Glücksrad drehen'+(u.wheel?' ✔ erledigt':'')+'</button>'
        +'<div style="font-size:.74rem;color:rgba(255,255,255,.55);margin-top:8px">Schau dir auch die Zirkustiere draussen an 🐘🦁🐅</div>';
      const t=b.querySelector('#zc-t'), w=b.querySelector('#zc-w'); if(t&&!u.trick) t.onclick=C._trick; if(w&&!u.wheel) w.onclick=C._wheel;
    },
    _trick(){
      const b=C.ui&&C.ui.querySelector('#zc-body'); if(!b) return; const st=C.state(); if(!st) return; const u=C._used(st.id); u.trick=1; save();
      let tries=0, hits=0, zone=.25+Math.random()*.4, pos=0, dir=1, run=true; const W=.2;
      b.innerHTML='<div style="font-weight:800;margin-bottom:8px">Triff die grüne Zone! (3 Versuche)</div><div id="zc-bar" style="position:relative;height:34px;border-radius:17px;background:#2a2342;overflow:hidden"><div id="zc-zone" style="position:absolute;top:0;bottom:0;background:#2ecc71;opacity:.85"></div><div id="zc-mk" style="position:absolute;top:2px;bottom:2px;width:8px;border-radius:4px;background:#fff"></div></div><div id="zc-st" style="margin:8px 0;font-size:.85rem">Versuch 1 von 3 · Treffer: 0</div><button id="zc-go" style="width:100%;padding:13px;border:none;border-radius:14px;background:#ffd54f;color:#000;font-weight:900;font-size:1.05rem;cursor:pointer">🎯 JETZT!</button>';
      const zn=b.querySelector('#zc-zone'), mk=b.querySelector('#zc-mk'), stt=b.querySelector('#zc-st'), go=b.querySelector('#zc-go');
      const setZone=()=>{ zone=.12+Math.random()*(.76-W); zn.style.left=(zone*100)+'%'; zn.style.width=(W*100)+'%'; }; setZone();
      let last=performance.now(); const loop=n=>{ if(!run) return; const dt=(n-last)/1000; last=n; pos+=dir*dt*(.9+tries*.35); if(pos>=1){ pos=1; dir=-1; } if(pos<=0){ pos=0; dir=1; } mk.style.left='calc('+(pos*100)+'% - 4px)'; C._raf=requestAnimationFrame(loop); }; C._raf=requestAnimationFrame(loop);
      go.onclick=()=>{ tries++; const hit=pos>=zone&&pos<=zone+W; if(hit) hits++; stt.textContent=(hit?'✅ Treffer! ':'❌ Daneben! ')+(tries<3?'Versuch '+(tries+1)+' von 3':'')+' · Treffer: '+hits;
        if(tries>=3){ run=false; cancelAnimationFrame(C._raf); go.disabled=true; setTimeout(()=>{ let msg; if(hits>=2){ const rw=Math.max(200,bal()*.02); giveMT(rw); save(); msg='🎭 Bravo! Der Zirkusdirektor schenkt dir <b>+'+fmt(rw)+' MT</b>!'; big('🎭 BRAVO!','#ffd54f',2000); } else msg='Fast! Diesmal hat es nicht gereicht – beim nächsten Zirkus klappt es bestimmt.'; const bb=C.ui&&C.ui.querySelector('#zc-body'); if(bb){ bb.innerHTML='<div style="font-size:1rem;margin:8px 0">'+msg+'</div><button id="zc-b" style="padding:10px 18px;border:none;border-radius:12px;background:#555;color:#fff;font-weight:800;cursor:pointer">Zurück</button>'; bb.querySelector('#zc-b').onclick=C._home; } },700); } else setZone(); };
    },
    _wheel(){
      const b=C.ui&&C.ui.querySelector('#zc-body'); if(!b) return; const st=C.state(); if(!st) return; const u=C._used(st.id); u.wheel=1; save();
      const P=[[35,'mt1','+1 % deines Guthabens'],[15,'mt3','+3 % deines Guthabens'],[15,'luck','🍀 Glück ×2 (5 Min)'],[15,'money','💰 Geld ×2 (5 Min)'],[10,'vis','👥 Besucher ×2 (5 Min)'],[10,'nix','🎊 Konfetti – diesmal nichts']];
      let r=Math.random()*100, pr=P[P.length-1]; for(const p of P){ if(r<p[0]){ pr=p; break; } r-=p[0]; }
      b.innerHTML='<div id="zc-wh" style="font-size:5rem;display:inline-block;transition:transform 2.4s cubic-bezier(.1,.7,.2,1)">🎡</div><div id="zc-wt" style="margin-top:8px;font-weight:800;min-height:40px">Das Rad dreht sich …</div>';
      const wh=b.querySelector('#zc-wh'); setTimeout(()=>{ wh.style.transform='rotate('+(1080+Math.floor(Math.random()*360))+'deg)'; },30);
      setTimeout(()=>{ const bb=C.ui&&C.ui.querySelector('#zc-wt'); let txt=pr[2]; const k=pr[1];
        if(k==='mt1') giveMT(Math.max(100,bal()*.01)); else if(k==='mt3') giveMT(Math.max(300,bal()*.03)); else if(k==='luck') boost('luck',2,5); else if(k==='money') boost('money',2,5); else if(k==='vis') boost('visitor',2,5);
        save(); if(k!=='nix') big('🎡 GEWONNEN!','#ffd54f',2000);
        if(bb){ bb.innerHTML='<div style="font-size:1.05rem">'+esc(txt)+'</div><button id="zc-b" style="margin-top:10px;padding:10px 18px;border:none;border-radius:12px;background:#555;color:#fff;font-weight:800;cursor:pointer">Zurück</button>'; bb.querySelector('#zc-b').onclick=C._home; } },2700);
    },
    tick(){
      try{
        if(!ready()){ return; } C.init(); const st=C.state();
        if(!st){ if(C.grp||C.id){ C._destroy(); C.id=null; } return; }
        if(C.id!==st.id){ C.id=st.id; C.until=st.until; if(C.ann!==st.id&&st.until-tn()>20000){ C.ann=st.id; big('🎪 Der Wanderzirkus ist da!','#ffd54f',3500); toast('🎪 Wanderzirkus im Zoo (Osten)! Noch '+Math.ceil((st.until-tn())/60000)+' Min – Kunststücke, Glücksrad & Zirkustiere.',6000); try{ if(typeof ZHelp!=='undefined') setTimeout(()=>ZHelp.tip('circus'),1800); }catch(e){} } }
        C._build();
        const ar=arrow(CX,CZ), left=Math.max(0,st.until-tn()), c=chip('zcirc-chip',126); c.style.display='block'; c.style.borderLeft='4px solid #e32219';
        c.textContent='🎪 Zirkus · '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0')+' · '+(ar.d<=11?'tippen zum Mitmachen':ar.A+' '+Math.round(ar.d)+' m');
        c.onclick=()=>{ if(ar.d<=11) C.openPanel(); else toast('🎪 Zelt: '+ar.A+' '+Math.round(ar.d)+' m (Osten, hinter dem Eingang)',2600); };
        let ob=document.getElementById('zcirc-open'); if(!ob){ ob=document.createElement('button'); ob.id='zcirc-open'; ob.style.cssText='position:fixed;left:50%;bottom:210px;transform:translateX(-50%);z-index:630;background:#e32219;color:#fff;border:2px solid #ffd54f;border-radius:24px;padding:12px 24px;font:900 1rem Arial;box-shadow:0 4px 16px rgba(0,0,0,.5);cursor:pointer;display:none'; ob.textContent='🎪 Öffnen'; ob.onclick=()=>C.openPanel(); document.body.appendChild(ob); }
        ob.style.display=(ar.d<=11&&!C.ui&&!busy())?'block':'none';
      }catch(e){}
    }
  };
  setInterval(C.tick,1000);
  // Zirkustiere wippen
  const loop=()=>{ try{ if(C.grp&&C.an){ const t=performance.now()/500; C.an.forEach(s=>{ s.position.y=s.userData.y0+Math.abs(Math.sin(t+s.userData.ph))*.35; }); } }catch(e){} requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  try{ if(window.ZHelp){ ZHelp.TIPS.circus={t:'Wanderzirkus',s:['🎪','➜','🎭','➜','🎡'],d:'Der Zirkus ist kurz im Zoo (im Osten). Lauf hin und tippe auf „🎪 Öffnen“: Kunststück üben oder am Glücksrad drehen!'}; ZHelp.TIPS.wish={t:'Besucher-Wunsch',s:['🧑','➜','🐧','➜','🎁'],d:'Ein Besucher wünscht sich ein Tier. Lauf hin und tippe „zeigen“ – du bekommst Trinkgeld!'}; } }catch(e){}
})();

;
/* ZCoaster (v773) — 🎢 Admin-Event: begehbare 3D-Achterbahn (Lift, Ausblick, Abfahrt, Looping, Hügel, Kurven). RTDB zoo_coaster {id,until}. */
(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const isAdm=()=>{ try{ return !!(window.ZBases&&ZBases.isEd&&ZBases.isEd()); }catch(e){ return false; } };
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.scene&&ZG.pl&&ZG.cam&&typeof ZS!=='undefined'&&ZS.zoo&&ZS.player&&typeof THREE!=='undefined'); }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive); }catch(e){ return false; } };
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const smooth=t=>t*t*(3-2*t);
  const G=9.81, X0=-70, ZST=-12;           // Station / Streckenstart (Welt-Koordinaten)
  const SPACING=0.7;

  // ── Strecke (Polylinie, 1 Runde, Start+Ende an der Station) ──
  function raw(){
    const P=[]; const add=(x,y,z)=>P.push(V3(x,y,z));
    const ST=(z0,z1,y,x)=>{ const n=Math.max(2,Math.round(Math.abs(z1-z0)/SPACING)); for(let i=0;i<n;i++) add(x,y,z0+(z1-z0)*i/n); };
    // Station + Lift (ansteigend, ca. 36 m) bis zur Kuppe
    ST(-8,-2,0.9,X0);
    { const z0=-2,z1=34,n=Math.round((z1-z0)/SPACING); for(let i=0;i<n;i++){ const t=i/n; add(X0,0.9+29*t*(0.85+0.15*t),z0+(z1-z0)*t); } }
    // Kuppe (Ausblick): rundet oben ab
    { const n=14; for(let i=0;i<n;i++){ const t=i/n; add(X0+ Math.sin(t*Math.PI)*0.0,29.9+Math.sin(t*Math.PI)*1.3,34+t*6); } }
    // 1. Abfahrt: S-Kurve von 31 m auf 2,5 m
    { const z0=40,z1=58,n=Math.round((z1-z0)/SPACING*1.5); for(let i=0;i<=n;i++){ const t=i/n; add(X0,2.5+28.5*(0.5+0.5*Math.cos(Math.PI*t)),z0+(z1-z0)*t); } }
    // Looping (R=8, seitlicher Versatz 4 m, Vorwärtsdrift)
    { const R=8,n=Math.round(2*Math.PI*R*1.5/SPACING); for(let i=1;i<=n;i++){ const t=2*Math.PI*i/n; add(X0+4*(t/(2*Math.PI)),2.5+R*(1-Math.cos(t)),58+R*Math.sin(t)+2.8*t); } }
    // Rechts-Kehre (R=10, überhöht) → Rückweg bei x=-86
    { const cx=X0+4-10, cz=58+2.8*2*Math.PI, n=Math.round(Math.PI*10/SPACING); for(let i=1;i<=n;i++){ const a=Math.PI*i/n; add(cx+10*Math.cos(a),2.5+1.6*Math.sin(a),cz+10*Math.sin(a)); } }
    // Rückweg mit Hügeln und S-Schwüngen
    { const zs=58+2.8*2*Math.PI, z1=-12, xr=X0+4-20, n=Math.round((zs-z1)/SPACING);
      for(let i=1;i<=n;i++){ const u=i/n, z=zs+(z1-zs)*u; const hill=10.5*Math.exp(-Math.pow((z-52)/6.5,2))+7.5*Math.exp(-Math.pow((z-28)/5.5,2))+9.5*Math.exp(-Math.pow((z-6)/5,2));
        const wig=3.2*Math.sin(4*Math.PI*u)*Math.sin(Math.PI*u); add(xr+wig,2.5+hill*Math.min(1,u*8)*Math.min(1,(1-u)*8),z); } }
    // Linkskehre zurück zur Station
    { const xr=X0+4-20, cx=xr+8, n=Math.round(Math.PI*8/SPACING); for(let i=1;i<=n;i++){ const a=Math.PI*i/n; add(cx-8*Math.cos(a),2.5-1.6*smooth(i/n),-12-8*Math.sin(a)); } }
    // Einfahrt in die Station
    { const n=Math.round(4/SPACING); for(let i=1;i<=n;i++){ add(X0,0.9,-12+4*i/n); } }
    return P;
  }
  function resample(P){ // gleichmässiger Abstand
    const out=[P[0].clone()]; let acc=0; for(let i=1;i<P.length;i++){ let a=P[i-1], b=P[i], d=a.distanceTo(b); while(acc+d>=SPACING){ const t=(SPACING-acc)/d; const q=a.clone().lerp(b,t); out.push(q); a=q; d=a.distanceTo(b); acc=0; } acc+=d; } return out;
  }
  function frames(P){
    const N=P.length, T=[], U=[], R=[]; for(let i=0;i<N;i++){ const a=P[(i+N-1)%N], b=P[(i+1)%N]; T.push(b.clone().sub(a).normalize()); }
    let u=V3(0,1,0); u.sub(T[0].clone().multiplyScalar(u.dot(T[0]))).normalize(); U.push(u);
    for(let i=1;i<N;i++){ const q=new THREE.Quaternion().setFromUnitVectors(T[i-1],T[i]); u=U[i-1].clone().applyQuaternion(q); u.sub(T[i].clone().multiplyScalar(u.dot(T[i]))).normalize(); U.push(u); }
    // Verdrillung am Ende gleichmässig ausgleichen, Banking in Kurven
    const e=U[N-1], s0=U[0]; const ang=Math.atan2(T[0].clone().dot(e.clone().cross(s0)),e.dot(s0));
    for(let i=0;i<N;i++){ const k=(T[(i+1)%N].clone().cross(T[(i+N-1)%N])).y/(2*SPACING); // >0: Linkskurve (grob)
      const bank=Math.max(-.75,Math.min(.75,-k*55)); const roll=ang*(i/(N-1))+((T[i].y>.97||T[i].y<-.97)?0:bank*(1-Math.abs(T[i].y)));
      U[i].applyAxisAngle(T[i],roll); R.push(T[i].clone().cross(U[i]).normalize()); }
    return {T,U,R};
  }
  function sweep(P,F,off,up,w,h){ // Schiene als Quader-Schlauch
    const N=P.length, pos=[], idx=[]; const cs=[[-w,-h],[w,-h],[w,h],[-w,h]];
    for(let i=0;i<N;i++){ const c=P[i].clone().addScaledVector(F.R[i],off).addScaledVector(F.U[i],up); cs.forEach(([a,b])=>{ const v=c.clone().addScaledVector(F.R[i],a).addScaledVector(F.U[i],b); pos.push(v.x,v.y,v.z); }); }
    for(let i=0;i<N-1;i++) for(let k=0;k<4;k++){ const a=i*4+k, b=i*4+(k+1)%4, c=(i+1)*4+k, d=(i+1)*4+(k+1)%4; idx.push(a,c,b,b,c,d); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const spr=(draw,w,h,sx,sy)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const tex=new THREE.CanvasTexture(c); const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}); const s=new THREE.Sprite(m); s.scale.set(sx,sy,1); return s; };

  const C=window.ZCoaster={
    adm:null, local:0, grp:null, P:null, F:null, S:null, L:0, trainG:null, ride:null, id:null, ann:null, _inited:false, view:'ego', _ac:null,
    init(){ if(C._inited) return; const r=RT(); if(!r) return; C._inited=true; try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){} try{ r.ref('zoo_coaster').on('value',s=>{ C.adm=s.val()||null; }); }catch(e){} },
    state(){ const n=tn(), a=C.adm; if(a&&a.until>n) return {id:String(a.id),until:a.until}; if(C.local>Date.now()) return {id:'local',until:C.local}; return null; },
    adminStart(mins){ const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } mins=Math.max(1,Math.min(180,+mins||15)); r.ref('zoo_coaster').set({id:String(Date.now()),until:tn()+mins*60000,by:ZS.player}).then(()=>toast('🎢 Achterbahn für alle gestartet ('+mins+' Min)')).catch(e=>toast('❌ '+e.message)); },
    adminStop(){ const r=RT(); if(r) r.ref('zoo_coaster').set({id:String(Date.now()),until:0,by:ZS.player}).then(()=>toast('⏹️ Achterbahn beendet')); C.local=0; },
    adminLocal(){ C.local=Date.now()+30*60000; toast('🎢 Test: Achterbahn nur bei dir (30 Min)'); },
    // ── Aufbau ──
    _build(){
      if(C.grp) return; const P=resample(raw()); const F=frames(P); C.P=P; C.F=F; const N=P.length;
      const S=new Float32Array(N); for(let i=1;i<N;i++) S[i]=S[i-1]+P[i].distanceTo(P[i-1]); C.S=S; C.L=S[N-1];
      const g=new THREE.Group();
      const matR=new THREE.MeshLambertMaterial({color:0x4aa3ff}), matS=new THREE.MeshLambertMaterial({color:0xd62828}), matT=new THREE.MeshLambertMaterial({color:0x5a4632}), matP=new THREE.MeshLambertMaterial({color:0xb0b0b8});
      [-0.62,0.62].forEach(o=>{ g.add(new THREE.Mesh(sweep(P,F,o,0,.07,.07),matR)); });
      g.add(new THREE.Mesh(sweep(P,F,0,-.5,.17,.17),matS));
      // Schwellen
      const step=4, nt=Math.floor(N/step); const tie=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,.07,.16),matT,nt); const m4=new THREE.Matrix4();
      for(let k=0;k<nt;k++){ const i=k*step; m4.makeBasis(F.R[i],F.U[i],F.T[i]); m4.setPosition(P[i].x,P[i].y-.07,P[i].z); tie.setMatrixAt(k,m4); } g.add(tie);
      // Stützen
      const sup=[]; for(let i=0;i<N;i+=Math.round(9/SPACING)){ if(P[i].y>1.8&&F.U[i].y>-.2) sup.push(i); }
      const col=new THREE.InstancedMesh(new THREE.CylinderGeometry(.17,.21,1,8),matP,sup.length); sup.forEach((i,k)=>{ const h=P[i].y-.7; m4.makeScale(1,h,1); m4.setPosition(P[i].x,h/2,P[i].z); col.setMatrixAt(k,m4); }); g.add(col);
      // Station
      const plat=new THREE.Mesh(new THREE.BoxGeometry(3.4,.6,14),new THREE.MeshLambertMaterial({color:0xcfc2a8})); plat.position.set(X0+3,.3,-7); g.add(plat);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(6.2,.25,14.4),new THREE.MeshLambertMaterial({color:0xd62828})); roof.position.set(X0+1.2,4.3,-7); g.add(roof);
      [[-6,X0-1.7],[-6,X0+4.6],[-13,X0-1.7],[-13,X0+4.6]].forEach(([z,x])=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,4.2,8),matP); p.position.set(x,2.1,z+3); g.add(p); });
      const sign=spr((c,w,h)=>{ c.fillStyle='rgba(0,0,0,.75)'; c.fillRect(0,0,w,h); c.strokeStyle='#ffd54f'; c.lineWidth=6; c.strokeRect(6,6,w-12,h-12); c.fillStyle='#ffd54f'; c.font='bold 46px Arial'; c.textAlign='center'; c.fillText('🎢 RIESEN-ACHTERBAHN',w/2,72); },640,110,8,1.4); sign.position.set(X0+1.2,6.2,-7); g.add(sign);
      g.userData.board={x:X0+2.7,z:-6};
      ZG.scene.add(g); C.grp=g;
      // Zug (3 Wagen)
      const train=new THREE.Group(); C.cars=[];
      for(let k=0;k<3;k++){ const car=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,2.1),new THREE.MeshLambertMaterial({color:k?0xe63946:0xffb703})); body.position.y=.05; car.add(body);
        const back=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,.25),new THREE.MeshLambertMaterial({color:0x222})); back.position.set(0,.6,.8); car.add(back);
        const bar=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,.12),new THREE.MeshLambertMaterial({color:0xcccccc})); bar.position.set(0,.55,-.3); car.add(bar); train.add(car); C.cars.push(car); }
      g.add(train); C.trainG=train; C._poseTrain(C._boardS());
    },
    _boardS(){ return 0; },
    // Pose an Bogenlänge s (Position, T, U, R)
    _pose(s){
      const N=C.P.length, L=C.L; s=((s%L)+L)%L; let lo=0, hi=N-1; const S=C.S; while(hi-lo>1){ const m=(lo+hi)>>1; if(S[m]<=s) lo=m; else hi=m; }
      const t=(s-S[lo])/Math.max(1e-6,S[hi]-S[lo]), i=lo, j=hi%N;
      const p=C.P[i].clone().lerp(C.P[j],t), T=C.F.T[i].clone().lerp(C.F.T[j],t).normalize(), U=C.F.U[i].clone().lerp(C.F.U[j],t).normalize(); U.sub(T.clone().multiplyScalar(U.dot(T))).normalize(); const R=T.clone().cross(U).normalize();
      return {p,T,U,R};
    },
    _poseTrain(s){
      C.cars.forEach((car,k)=>{ const q=C._pose(s-k*2.7); const m=new THREE.Matrix4(); m.makeBasis(q.R,q.U,q.T.clone().negate()); car.position.copy(q.p).addScaledVector(q.U,.45); car.quaternion.setFromRotationMatrix(m); });
    },
    _destroy(){ try{ if(C.grp){ ZG.scene.remove(C.grp); C.grp.traverse(o=>{ if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } if(o.geometry) o.geometry.dispose(); }); } }catch(e){} C.grp=null; C.P=null; C.F=null; C.trainG=null; ['zcoaster-chip','zcoaster-btn'].forEach(id=>{ const e=document.getElementById(id); if(e) e.remove(); }); },
    // ── Fahrt ──
    board(){
      if(C.ride||!C.grp||busy()) return; try{ if(ZG.carrying){ toast('🐾 Setz zuerst dein Tier im Gehege ab!',2500); return; } }catch(e){}
      C.ride={s:0,v:0,t:0,phase:'lift',yaw0:ZG.yaw||0,saved:{x:ZG.pl.x,y:ZG.pl.y,z:ZG.pl.z},tick:0}; C.view='ego'; ZG._coasterRide=true;
      C._ui(); C._audio(true); big('🎢 LOS GEHT’S!','#ffd54f',2200); toast('Zieh am Bildschirm, um dich umzuschauen – oben gibt es eine tolle Aussicht!',4200);
    },
    _end(){ const r=C.ride; if(!r) return; C.ride=null; ZG._coasterRide=false; C._audio(false); const u=document.getElementById('zcoaster-ui'); if(u) u.remove(); ZG.pl.x=X0+4.4; ZG.pl.z=-6; ZG.pl.y=1.7; ZG.pitch=0; ZG.yaw=Math.PI/2; C._poseTrain(C._boardS()); toast('🎢 Das war die Fahrt! Nochmal? Geh zum Bahnsteig.',3500); },
    _ui(){
      let u=document.getElementById('zcoaster-ui'); if(u) u.remove(); u=document.createElement('div'); u.id='zcoaster-ui';
      u.innerHTML='<div id="zcr-info" style="position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:640;background:rgba(0,0,0,.55);color:#fff;font:800 .8rem Arial;padding:5px 12px;border-radius:14px;pointer-events:none"></div>'
        +'<button id="zcr-view" style="position:fixed;right:10px;top:150px;z-index:640;background:rgba(0,0,0,.6);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:16px;padding:8px 12px;font:800 .75rem Arial;cursor:pointer">👁️ Ansicht</button>'
        +'<button id="zcr-exit" style="position:fixed;right:10px;top:192px;z-index:640;background:rgba(150,20,20,.85);color:#fff;border:none;border-radius:16px;padding:8px 12px;font:800 .75rem Arial;cursor:pointer;display:none">🚪 Aussteigen</button>';
      document.body.appendChild(u); u.querySelector('#zcr-view').onclick=()=>{ C.view=C.view==='ego'?'chase':'ego'; };
      u.querySelector('#zcr-exit').onclick=()=>{ if(confirm('Fahrt abbrechen und aussteigen?')) C._end(); };
    },
    _audio(on){
      try{ if(on){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const c=C._ac||(C._ac=new AC()); if(c.state==='suspended') c.resume();
          const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const src=c.createBufferSource(); src.buffer=nb; src.loop=true; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=500; bp.Q.value=.6; const g=c.createGain(); g.gain.value=0; src.connect(bp); bp.connect(g); g.connect(c.destination); src.start(); C._wind={src,bp,g}; }
        else if(C._wind){ const w=C._wind; C._wind=null; try{ w.g.gain.setTargetAtTime(0,C._ac.currentTime,.2); setTimeout(()=>{ try{ w.src.stop(); }catch(e){} },700); }catch(e){} } }catch(e){}
    },
    _click(){ try{ const c=C._ac; if(!c) return; const o=c.createOscillator(), g=c.createGain(); o.type='square'; o.frequency.value=150+Math.random()*30; g.gain.setValueAtTime(.05,c.currentTime); g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.05); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime+.06); }catch(e){} },
    _step(dt){
      const r=C.ride; if(!r) return; dt=Math.min(.1,dt); r.t+=dt;
      const q=C._pose(r.s), y=q.p.y, crestY=31, Lc=C._crestS||(C._crestS=C._findCrest());
      let v;
      if(r.s<Lc-6){ v=4.4; r.phase='lift'; }
      else { r.phase=r.s<Lc+8?'crest':'run'; v=Math.sqrt(Math.max(9,2*G*.86*(crestY-y))); if(r.s<Lc+4) v=Math.min(v,3.2); }
      const rem=C.L-r.s; if(rem<16) v=Math.min(v,Math.max(1.4,rem*.85)); v=Math.min(v,24);
      r.v+= (v-r.v)*Math.min(1,dt*3); if(r.phase==='lift'&&Math.abs(r.v-4.4)<.5) r.tick+=r.v*dt; if(r.tick>1.2){ r.tick=0; C._click(); }
      r.s+=r.v*dt; if(r.s>=C.L-.15){ C._end(); return; }
      C._poseTrain(r.s);
      const seat=C._pose(r.s).p; // Sitz im ersten Wagen
      const qq=C._pose(r.s); const sp=qq.p.clone().addScaledVector(qq.U,.62); ZG.pl.x=sp.x; ZG.pl.z=sp.z; ZG.pl.y=sp.y+1.2;
      const inf=document.getElementById('zcr-info'); if(inf) inf.textContent='🎢 '+Math.round(r.v*3.6)+' km/h · Höhe '+Math.max(0,Math.round(q.p.y-.9))+' m · '+Math.round(r.s/C.L*100)+'%'+(r.phase==='lift'?' · ⬆ Lift':(r.phase==='crest'?' · 🌄 Aussicht!':''));
      const ex=document.getElementById('zcr-exit'); if(ex) ex.style.display=r.t>4?'block':'none';
      if(C._wind){ const k=Math.min(1,r.v/22); C._wind.g.gain.setTargetAtTime(.02+.2*k*k,C._ac.currentTime,.1); C._wind.bp.frequency.setTargetAtTime(300+1500*k,C._ac.currentTime,.1); }
    },
    _findCrest(){ let b=0,by=-1; for(let i=0;i<C.P.length;i++){ if(C.P[i].y>by){ by=C.P[i].y; b=i; } } return C.S[b]; },
    // Kamera (wird nach ZG._camUpdate aufgerufen)
    _cam(){
      const r=C.ride; if(!r||!C.P) return; const q=C._pose(r.s), cam=ZG.cam;
      if(C.view==='ego'){
        cam.position.copy(q.p).addScaledVector(q.U,1.25).addScaledVector(q.T,.15);
        const m=new THREE.Matrix4(); m.makeBasis(q.R,q.U,q.T.clone().negate()); const qf=new THREE.Quaternion().setFromRotationMatrix(m);
        let dy=(ZG.yaw||0)-r.yaw0; while(dy>Math.PI) dy-=2*Math.PI; while(dy<-Math.PI) dy+=2*Math.PI; dy=Math.max(-2.2,Math.min(2.2,dy));
        const qy=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),dy), qx=new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),Math.max(-1.2,Math.min(1.2,ZG.pitch||0)));
        cam.quaternion.copy(qf).multiply(qy).multiply(qx);
      } else {
        const back=C._pose(r.s-8).p; const tgt=q.p.clone().addScaledVector(q.U,.8); cam.position.copy(back).add(V3(0,3.6,0)).addScaledVector(q.U,1.2); cam.lookAt(tgt); cam.up.set(0,1,0);
      }
    },
    tick(){
      try{
        if(!ready()) return; C.init(); const st=C.state();
        if(!st){ if(C.ride) return; if(C.grp){ C._destroy(); C.id=null; } return; }
        if(C.id!==st.id){ C.id=st.id; if(C.ann!==st.id&&st.until-tn()>30000){ C.ann=st.id; big('🎢 Die Riesen-Achterbahn ist da!','#ffd54f',3500); toast('🎢 Admin-Event: Riesen-Achterbahn im Westen des Zoos! Geh zum Bahnsteig und steig ein.',6500); } }
        C._build();
        const b=C.grp.userData.board, dx=b.x-ZG.pl.x, dz=b.z-ZG.pl.z, d=Math.hypot(dx,dz);
        let chip=document.getElementById('zcoaster-chip'); if(!chip){ chip=document.createElement('div'); chip.id='zcoaster-chip'; chip.style.cssText='position:fixed;left:8px;top:182px;z-index:600;background:rgba(0,0,0,.62);color:#fff;font:800 .72rem Arial;padding:5px 10px;border-radius:14px;cursor:pointer;border-left:4px solid #4aa3ff'; chip.onclick=()=>{ if(C.ride) return; const dd=Math.hypot(b.x-ZG.pl.x,b.z-ZG.pl.z); if(dd>12&&!busy()){ ZG.pl.x=b.x+3; ZG.pl.z=b.z; ZG.pl.y=1.7; ZG.yaw=Math.PI/2; toast('📍 Du stehst jetzt am Bahnsteig der Achterbahn.',2500); } else toast('Geh zum Zug am Gleis und tippe auf „Einsteigen“.',2500); }; document.body.appendChild(chip); }
        const left=Math.max(0,st.until-tn()); chip.style.display=C.ride?'none':'block'; chip.textContent='🎢 Achterbahn · '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0')+' · '+(d>12?'tippen = hinbeamen':'am Bahnsteig');
        let btn=document.getElementById('zcoaster-btn'); if(!btn){ btn=document.createElement('button'); btn.id='zcoaster-btn'; btn.style.cssText='position:fixed;left:50%;bottom:210px;transform:translateX(-50%);z-index:630;background:#e63946;color:#fff;border:none;border-radius:24px;padding:12px 22px;font:900 1rem Arial;box-shadow:0 4px 16px rgba(0,0,0,.5);cursor:pointer;display:none'; btn.textContent='🎢 Einsteigen'; btn.onclick=()=>C.board(); document.body.appendChild(btn); }
        btn.style.display=(!C.ride&&d<6&&st.until>tn()&&!busy())?'block':'none';
      }catch(e){}
    }
  };
  setInterval(C.tick,1000);
  let _last=performance.now();
  const loop=()=>{ const n=performance.now(), dt=(n-_last)/1000; _last=n; try{ if(C.ride){ C._step(dt); } }catch(e){} requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  // Kamera nach dem normalen Kamera-Update überschreiben
  const hook=()=>{ try{ if(typeof ZG==='undefined'||!ZG._camUpdate||ZG._camUpdate._zc) return false; const o=ZG._camUpdate; const w=function(){ o.apply(this,arguments); if(C.ride){ try{ C._cam(); }catch(e){} } }; w._zc=1; ZG._camUpdate=w; return true; }catch(e){ return false; } };
  const iv=setInterval(()=>{ if(hook()) clearInterval(iv); },500);
})();

;
/* ZGoals (v773) — 🎯 Tagesziele · 🗂️ gruppierte, einklappbare linke Leiste · ❓ Hilfe-Fenster („Tipps nochmal zeigen“). Für alle Rebirth-Stufen. */
(function(){
  'use strict';
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const ready=()=>{ try{ return !!(typeof ZS!=='undefined'&&ZS.zoo&&typeof ZG!=='undefined'&&ZG.pl&&typeof ZP!=='undefined'&&ZP.open); }catch(e){ return false; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const day=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const hash=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
  // Ziele: ev = Ereignis, n = Anzahl, lvl 0 leicht / 1 mittel / 2 schwer
  const POOL=[
    {id:'shop',lvl:0,e:'🛒',t:'Öffne den Shop',ev:'shop',n:1},
    {id:'gond',lvl:0,e:'🚡',t:'Besuche die Gondel',ev:'gond',n:1},
    {id:'pass',lvl:0,e:'🎫',t:'Schau in den MT-Pass',ev:'mtpass',n:1},
    {id:'walk1',lvl:0,e:'🚶',t:'Laufe 150 Meter',ev:'walk',n:150},
    {id:'buy1',lvl:1,e:'🐾',t:'Kaufe 1 Tier',ev:'buy',n:1},
    {id:'walk2',lvl:1,e:'🏃',t:'Laufe 500 Meter',ev:'walk',n:500},
    {id:'time1',lvl:1,e:'⏱️',t:'Spiele 10 Minuten',ev:'time',n:600},
    {id:'buy3',lvl:2,e:'🐘',t:'Kaufe 3 Tiere',ev:'buy',n:3},
    {id:'time2',lvl:2,e:'🕒',t:'Spiele 25 Minuten',ev:'time',n:1500},
    {id:'walk3',lvl:2,e:'🥾',t:'Laufe 1200 Meter',ev:'walk',n:1200}
  ];
  const PCT=[.01,.02,.03], MINR=[100,300,800];
  const G=window.ZGoals={
    POOL, el:null, _lx:null, _lz:null,
    st(){ const z=ZS.zoo; if(!z) return null; let g=z.goals; if(!g||g.d!==day()){ const d=day(); const used=[]; const ids=[0,1,2].map(l=>{ let L=POOL.filter(q=>q.lvl===l&&!used.includes(q.ev)); if(!L.length) L=POOL.filter(q=>q.lvl===l); const q=L[hash(d+':'+(ZS.player||'')+':'+l)%L.length]; used.push(q.ev); return q.id; }); g=z.goals={d,ids,p:{},done:{},bonus:0}; try{ ZS.save&&ZS.save(); }catch(e){} } return g; },
    quests(){ const g=G.st(); return g?g.ids.map(id=>POOL.find(q=>q.id===id)).filter(Boolean):[]; },
    add(ev,n){ try{ if(!ready()) return; const g=G.st(); if(!g) return; let ch=false; G.quests().forEach(q=>{ if(q.ev!==ev||g.done[q.id]) return; g.p[q.id]=Math.min(q.n,(g.p[q.id]||0)+(n||1)); ch=true; if(g.p[q.id]>=q.n) G._finish(q); }); if(ch){ G._badge(); if(G.el) G.draw(); } }catch(e){} },
    _finish(q){
      const g=G.st(); if(g.done[q.id]) return; g.done[q.id]=1; const z=ZS.zoo, r=Math.max(MINR[q.lvl],Math.floor(bal()*PCT[q.lvl])); z.mt=(z.mt||0)+r;
      big('🎯 Ziel geschafft!','#7CFC00',2200); toast('🎯 '+q.t+' ✓  +'+fmt(r)+' MT',3500);
      if(G.quests().every(x=>g.done[x.id])&&!g.bonus){ g.bonus=1; const b=Math.floor(bal()*.03); z.mt+=b; try{ if(!z.mtPassBoosts) z.mtPassBoosts={}; const cur=z.mtPassBoosts.luck; const base=(cur&&cur.until>Date.now())?cur.until:Date.now(); z.mtPassBoosts.luck={mult:2,until:base+10*60000}; }catch(e){} setTimeout(()=>{ big('🏆 Alle Tagesziele!','#ffd54f',3000); toast('🏆 Bonus: +'+fmt(b)+' MT und 10 Min Glück ×2 🍀',5000); },1600); }
      try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){}
    },
    _badge(){ const b=document.getElementById('zgoals-badge'); if(!b||!ready()) return; const g=G.st(); if(!g) return; const n=g.ids.filter(id=>g.done[id]).length; b.textContent=n+'/3'; b.style.background=n>=3?'#27ae60':'#e63946'; },
    open(){ try{ ['gond','index','shop','reb','enc','menu','adm','sound','report','rank'].forEach(p=>ZP.close(p)); }catch(e){} G.close(); const o=document.createElement('div'); o.id='zgoals'; o.style.cssText='position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px'; o.onclick=e=>{ if(e.target===o) G.close(); }; document.body.appendChild(o); G.el=o; G.draw(); },
    close(){ if(G.el){ G.el.remove(); G.el=null; } },
    draw(){
      const o=G.el; if(!o) return; const g=G.st(); const Ls=['Leicht','Mittel','Schwer'], Cs=['#27ae60','#f39c12','#e74c3c'];
      const rows=G.quests().map(q=>{ const p=g.p[q.id]||0, dn=!!g.done[q.id], pc=Math.round(Math.min(1,p/q.n)*100), r=Math.max(MINR[q.lvl],Math.floor(bal()*PCT[q.lvl]));
        return '<div style="background:rgba(255,255,255,'+(dn?'.04':'.08')+');border-left:4px solid '+Cs[q.lvl]+';border-radius:10px;padding:10px 12px;margin-bottom:8px;'+(dn?'opacity:.7':'')+'"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:1.4rem">'+q.e+'</span><div style="flex:1"><div style="font-weight:900;font-size:.88rem">'+q.t+(dn?' ✅':'')+'</div><div style="font-size:.68rem;color:rgba(255,255,255,.55)">'+Ls[q.lvl]+' · Belohnung ca. '+fmt(r)+' MT</div></div></div><div style="height:8px;border-radius:5px;background:rgba(255,255,255,.12);margin-top:7px;overflow:hidden"><div style="height:100%;width:'+pc+'%;background:'+(dn?'#27ae60':Cs[q.lvl])+'"></div></div><div style="font-size:.64rem;color:rgba(255,255,255,.5);margin-top:3px;text-align:right">'+(q.ev==='walk'?Math.round(p)+' / '+q.n+' m':q.ev==='time'?Math.floor(p/60)+' / '+Math.round(q.n/60)+' Min':p+' / '+q.n)+'</div></div>'; }).join('');
      const all=G.quests().every(x=>g.done[x.id]);
      o.innerHTML='<div style="background:linear-gradient(135deg,#1c2b1f,#10161f);border:1px solid rgba(124,252,0,.4);border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:88vh;overflow-y:auto;color:#fff;font-family:Arial,sans-serif"><div style="display:flex;align-items:center;margin-bottom:6px"><h2 style="flex:1;margin:0;font-size:1.1rem;color:#7CFC00">🎯 Tagesziele</h2><button onclick="ZGoals.close()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer">✕</button></div><div style="font-size:.72rem;color:rgba(255,255,255,.6);margin-bottom:10px">Jeden Tag 3 neue Ziele. Schaffst du alle, gibt es einen Bonus: 3 % deines Guthabens + 10 Min Glück ×2 🍀</div>'+rows+'<div style="text-align:center;font-weight:900;font-size:.8rem;margin-top:4px;color:'+(all?'#7CFC00':'rgba(255,255,255,.5)')+'">'+(all?'🏆 Alle Ziele heute geschafft – bis morgen!':'Noch '+G.quests().filter(x=>!g.done[x.id]).length+' offen')+'</div></div>';
    }
  };
  // ── Ereignisse einhängen + Lauf-/Zeit-Zähler ──
  let hooked=false;
  const hookAll=()=>{
    if(hooked||!ready()) return;
    const wrap=(obj,fn,cb)=>{ try{ if(!obj||typeof obj[fn]!=='function'||obj[fn]._zg) return; const o=obj[fn]; const w=function(){ const r=o.apply(this,arguments); try{ cb.apply(null,arguments); }catch(e){} return r; }; w._zg=1; obj[fn]=w; }catch(e){} };
    wrap(ZP,'open',p=>{ if(p==='shop') G.add('shop'); else if(p==='gond') G.add('gond'); });
    if(typeof MTPass!=='undefined') wrap(MTPass,'open',()=>G.add('mtpass'));
    if(typeof ZNews!=='undefined') wrap(ZNews,'push',t=>{ if(t==='animal_bought') G.add('buy'); });
    hooked=true;
  };
  setInterval(()=>{ try{
    if(!ready()) return; hookAll(); G.st(); G._badge();
    if(document.visibilityState==='visible'){ G.add('time',1); }
    const x=ZG.pl.x,z=ZG.pl.z; if(G._lx!=null&&!ZG._coasterRide){ const d=Math.hypot(x-G._lx,z-G._lz); if(d>0&&d<8) G.add('walk',d); } G._lx=x; G._lz=z;
  }catch(e){} },1000);

  // ── Linke Leiste: gruppieren & einklappen ──
  const css=document.createElement('style'); css.textContent='#hleft .zb-grp{display:flex;flex-direction:column;align-items:center;gap:5px;width:62px}#hleft .zb-grp.zb-c{display:none!important}#hleft .zb-hd .hbb{background:rgba(255,255,255,.14)!important;font-size:1.15rem!important}#zgoals-badge{position:absolute;top:-4px;right:-2px;color:#fff;font:900 .6rem Arial;border-radius:9px;padding:1px 5px;pointer-events:none}';
  document.head.appendChild(css);
  const getC=k=>{ try{ const v=localStorage.getItem('zbar_'+k); if(v!==null) return v==='1'; }catch(e){} return window.innerHeight<720; };
  const setC=(k,v)=>{ try{ localStorage.setItem('zbar_'+k,v?'1':'0'); }catch(e){} };
  let built=false;
  const build=()=>{
    if(built) return true; const hl=document.getElementById('hleft'); if(!hl||!document.getElementById('hb-shop')||!document.getElementById('hb-menu')) return false;
    const by=sel=>{ try{ return hl.querySelector(sel); }catch(e){ return null; } };
    const q=(a)=>by(a), hbs=[...hl.querySelectorAll(':scope > .hb')];
    const find=re=>hbs.find(e=>re.test(e.getAttribute('onclick')||''));
    // neue Knöpfe
    const mk=(id,ic,lb,bg,fn)=>{ const d=document.createElement('div'); d.className='hb'; d.id=id; d.style.position='relative'; d.innerHTML='<div class="hbb" style="background:'+bg+'">'+ic+'</div><div class="hbl">'+lb+'</div>'; d.onclick=fn; return d; };
    const goals=mk('hb-goals','🎯','Ziele','rgba(46,160,67,.9)',()=>G.open()); const bd=document.createElement('span'); bd.id='zgoals-badge'; bd.textContent='0/3'; goals.firstChild.style.position='relative'; goals.appendChild(bd);
    const help=mk('hb-help','❓','Hilfe','rgba(90,110,200,.9)',()=>ZHelpPanel.open());
    const always=[by('#hud-toggle'),goals,q('#hb-shop'),find(/goToMarket/),q('#rewardHbZoo'),q('#hb-footstep-style')].filter(Boolean);
    const gb=mk('hb-guest','📖','Gästebuch','rgba(176,120,60,.95)',()=>ZGuest.open()); const gbd=document.createElement('span'); gbd.id='zguest-badge'; gbd.style.cssText='position:absolute;top:-4px;right:-2px;color:#fff;background:#e63946;font:900 .6rem Arial;border-radius:9px;padding:1px 5px;pointer-events:none;display:none'; gb.appendChild(gbd);
    const sk=mk('hb-skinadm','🎭','Skins (Admin)','rgba(142,36,170,.95)',()=>{ try{ ZSkins.openAdmin(); }catch(e){} }); sk.style.display='none'; setInterval(()=>{ try{ sk.style.display=(window.ZSkins&&ZSkins.isAdm())?'':'none'; }catch(e){} },1500);
    const se=mk('hb-seasonadm','🗓️','Events (Admin)','rgba(255,122,0,.95)',()=>{ try{ ZSeason.openAdmin(); }catch(e){} }); se.style.display='none'; setInterval(()=>{ try{ se.style.display=(window.ZSeason&&ZSeason.isAdm())?'':'none'; }catch(e){} },1500);
    const social=[gb,sk,se,find(/open\('report'\)/),find(/open\('trade'\)/),q('#hb-group-join'),find(/showZooRangliste/),q('#hb-tipp')].filter(Boolean);
    const more=[help,q('#tipsToggleBtn'),q('#hb-mtpass'),find(/DailyCalendar/),find(/open\('sound'\)/),q('#hb-base-editor'),q('#hb-world-editor'),q('#hb-tester-panel'),find(/location\.reload/)].filter(Boolean);
    const menu=q('#hb-menu');
    const group=(k,ic,lb,items)=>{ const hd=mk('hb-grp-'+k,ic,lb+' ▾','rgba(255,255,255,.14)',()=>{}); hd.classList.add('zb-hd'); const c=document.createElement('div'); c.className='hb zb-grp'; c.id='zb-grp-'+k; items.forEach(i=>c.appendChild(i)); const set=v=>{ c.classList.toggle('zb-c',v); hd.querySelector('.hbl').textContent=lb+(v?' ▸':' ▾'); setC(k,v); }; hd.onclick=()=>set(!c.classList.contains('zb-c')); const v=getC(k); c.classList.toggle('zb-c',v); hd.querySelector('.hbl').textContent=lb+(v?' ▸':' ▾'); return [hd,c]; };
    const seq=[...always,...group('soz','👥','Sozial',social),...group('mehr','🧰','Mehr',more)];
    seq.forEach(e=>hl.insertBefore(e,menu)); built=true; return true;
  };
  const bi=setInterval(()=>{ try{ if(build()) clearInterval(bi); }catch(e){ clearInterval(bi); } },700);

  // ── ❓ Hilfe-Fenster ──
  const H=window.ZHelpPanel={
    el:null,
    close(){ if(H.el){ H.el.remove(); H.el=null; } },
    open(){
      H.close(); try{ ['gond','index','shop','reb','enc','menu','adm','sound','report','rank'].forEach(p=>ZP.close(p)); }catch(e){}
      const o=document.createElement('div'); o.id='zhelp-panel'; o.style.cssText='position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:16px'; o.onclick=e=>{ if(e.target===o) H.close(); }; H.el=o;
      const T=(window.ZHelp&&ZHelp.TIPS)||{}; const reb=(ZS.zoo&&ZS.zoo.reb)||0; let rr='';
      for(let n=1;n<=Math.min(reb,12);n++){ try{ if(typeof REB_TUT!=='undefined'&&REB_TUT[n]) rr+='<button class="zhp-b" data-r="'+n+'">🔄 Neu durch Rebirth '+n+'</button>'; }catch(e){} }
      o.innerHTML='<div style="background:linear-gradient(135deg,#1c2040,#11142a);border:1px solid rgba(140,160,255,.45);border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:88vh;overflow-y:auto;color:#fff;font-family:Arial,sans-serif"><div style="display:flex;align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0;font-size:1.1rem;color:#9fb3ff">❓ Hilfe &amp; Tipps</h2><button onclick="ZHelpPanel.close()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer">✕</button></div>'
        +'<style>.zhp-b{display:block;width:100%;text-align:left;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:10px 12px;margin-bottom:6px;font:700 .82rem Arial;cursor:pointer}.zhp-b:active{background:rgba(255,255,255,.2)}</style>'
        +'<div style="font-size:.72rem;color:rgba(255,255,255,.6);margin-bottom:8px">Tippe auf etwas, um es dir nochmal zeigen zu lassen.</div>'
        +'<button class="zhp-b" data-t="1" style="background:rgba(124,252,0,.18)">🎓 Ganzes Tutorial nochmal von vorne</button>'
        +rr
        +'<div style="font-weight:900;font-size:.8rem;margin:10px 0 6px;color:#ffd54f">💡 Kurz erklärt</div>'
        +Object.keys(T).map(k=>'<button class="zhp-b" data-k="'+k+'">'+((T[k].s||[])[0]||'💡')+' '+T[k].t+'</button>').join('')
        +'<div style="font-size:.66rem;color:rgba(255,255,255,.45);margin-top:8px">Tipp: Im Chat geht auch /tipps.</div></div>';
      document.body.appendChild(o);
      o.querySelectorAll('.zhp-b').forEach(b=>b.onclick=()=>{ const k=b.dataset.k, r=b.dataset.r; H.close(); setTimeout(()=>{ try{ if(k) ZHelp.tip(k,true); else if(r) Tutorial.startReb(+r); else Tutorial.start(); }catch(e){ toast('❌ Das ging gerade nicht'); } },200); });
    }
  };
})();

;
/* ZCoaster2 (v773) — 🎢 Mega-Achterbahn (Admin-Event): ~700 m, 58 m hoch, Kurven. Mit ◀ ▶ in die Kurve lehnen – falsch lehnen = Absturz (alle Herzen weg), Ziel erreicht = 5 % Guthaben. RTDB zoo_coaster2 {id,until}. */
/* ZDrone (v773) — 🚁 zweite Kameraansicht (Drohne hinter dir), Knopf unter dem Heim-Pfeil oben rechts. */
(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.scene&&ZG.pl&&ZG.cam&&typeof ZS!=='undefined'&&ZS.zoo&&ZS.player&&typeof THREE!=='undefined'); }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive); }catch(e){ return false; } };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const G=9.81, OX=140, OZ=-35, SP=.8;
  // Strecke: S = gerade (m) · L/R = Winkel, Radius (L = Rechtskurve des Fahrgasts in Fahrtrichtung, siehe cv)
  const PROG=[['S',12],['S',74],['S',16],['S',38],['L',180,22],['R',180,19],['L',180,17],['S',28],['S',30],['L',180,16],['R',90,21],['R',180,20],['L',180,20],['S',33],['L',90,19],['S',38],['R',180,15],['L',6,15],['S',103],['R',186,15],['S',26]];
  const KEY=[[0,.9],[12,.9],[86,58],[102,60],[140,3],[160,3],[205,26],[245,5],[290,30],[330,6],[375,24],[410,4],[450,27],[490,5],[530,22],[570,4],[610,18],[650,3],[690,.9]];
  let KEYX=KEY; const hgt=s=>{ const K=KEYX; if(s<=K[0][0]) return K[0][1]; for(let i=1;i<K.length;i++){ if(s<=K[i][0]){ const a=K[i-1], b=K[i], t=(s-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*(0.5-0.5*Math.cos(Math.PI*t)); } } return K[K.length-1][1]; };
  const spr=(draw,w,h,sx,sy)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const tex=new THREE.CanvasTexture(c); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false})); s.scale.set(sx,sy,1); return s; };
  const sweep=(P,F,off,up,w,h)=>{ const N=P.length, pos=[], idx=[]; const cs=[[-w,-h],[w,-h],[w,h],[-w,h]];
    for(let i=0;i<N;i++){ const c=P[i].clone().addScaledVector(F.R[i],off).addScaledVector(F.U[i],up); cs.forEach(([a,b])=>{ const v=c.clone().addScaledVector(F.R[i],a).addScaledVector(F.U[i],b); pos.push(v.x,v.y,v.z); }); }
    for(let i=0;i<N-1;i++) for(let k=0;k<4;k++){ const a=i*4+k, b=i*4+(k+1)%4, c=(i+1)*4+k, d=(i+1)*4+(k+1)%4; idx.push(a,c,b,b,c,d); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; };

  function gen(){
    // horizontale Bahn in 0,5-m-Schritten + Höhenprofil
    let x=0,z=0,psi=0,sh=0; const h=.5, raw=[{x:0,z:0,sh:0,cv:0}];
    for(const g of PROG){
      if(g[0]==='S'){ const n=Math.max(1,Math.round(g[1]/h)), l=g[1]/n; for(let i=0;i<n;i++){ x+=Math.sin(psi)*l; z+=Math.cos(psi)*l; sh+=l; raw.push({x,z,sh,cv:0}); } }
      else { const sg=g[0]==='R'?1:-1, r=g[2], A=g[1]*Math.PI/180, n=Math.max(1,Math.round(A*r/h)), dp=sg*A/n, ch=2*r*Math.sin(Math.abs(dp)/2); for(let i=0;i<n;i++){ const pm=psi+dp/2; x+=Math.sin(pm)*ch; z+=Math.cos(pm)*ch; psi+=dp; sh+=ch; raw.push({x,z,sh,cv:-sg}); } }
    }
    // Schleife schliessen: Endfehler über die letzten 40 m ausgleichen → Ende = Startbahnhof
    { const ex=x, ez=z, n=raw.length; for(let i=0;i<n;i++){ const f=Math.max(0,(raw[i].sh-(sh-40))/40); raw[i].x-=ex*f*f*(3-2*f); raw[i].z-=ez*f*f*(3-2*f); } }
    { const K=KEY.slice(); let a=690,i=0; while(a+45<sh-40){ a+=45; K.push([a,(i++%2)?4:14]); } K.push([sh-30,2]); K.push([sh,.9]); KEYX=K; }
    const P3=raw.map(p=>V3(OX+p.x,hgt(p.sh),OZ+p.z));
    // gleichmässig neu abtasten
    const P=[P3[0].clone()], SH=[0], CV=[0]; let acc=0;
    for(let i=1;i<P3.length;i++){ let a=P3[i-1], b=P3[i], d=a.distanceTo(b); while(acc+d>=SP){ const t=(SP-acc)/d; const q=a.clone().lerp(b,t); P.push(q); SH.push(raw[i-1].sh+(raw[i].sh-raw[i-1].sh)*t); CV.push(raw[i].cv); a=q; d=a.distanceTo(b); acc=0; } acc+=d; }
    const N=P.length, T=[]; for(let i=0;i<N;i++){ const a=P[Math.max(0,i-1)], b=P[Math.min(N-1,i+1)]; T.push(b.clone().sub(a).normalize()); }
    // geglättete Kurvenrichtung → Schräglage
    const sm=[]; for(let i=0;i<N;i++){ let s=0,c=0; for(let k=-14;k<=14;k++){ const j=i+k; if(j>=0&&j<N){ s+=CV[j]; c++; } } sm.push(s/c); }
    const U=[], R=[]; let u=V3(0,1,0); u.sub(T[0].clone().multiplyScalar(u.dot(T[0]))).normalize(); U.push(u);
    for(let i=1;i<N;i++){ const q=new THREE.Quaternion().setFromUnitVectors(T[i-1],T[i]); u=U[i-1].clone().applyQuaternion(q); u.sub(T[i].clone().multiplyScalar(u.dot(T[i]))).normalize(); U.push(u); }
    for(let i=0;i<N;i++){ const r0=T[i].clone().cross(U[i]).normalize(); const fl=Math.abs(T[i].y)>.93?0:1; const phi=.55*sm[i]*fl; U[i]=U[i].clone().multiplyScalar(Math.cos(phi)).addScaledVector(r0,Math.sin(phi)).normalize(); R.push(T[i].clone().cross(U[i]).normalize()); }
    const S=new Float32Array(N); for(let i=1;i<N;i++) S[i]=S[i-1]+P[i].distanceTo(P[i-1]);
    return {P,T,U,R,S,SH,CV,N,L:S[N-1]};
  }

  const C=window.ZCoaster2={
    adm:null, local:0, grp:null, K:null, cars:[], ride:null, id:null, ann:null, _inited:false, view:'ego', _ac:null, inp:{l:0,r:0}, lean:0,
    init(){ if(C._inited) return; const r=RT(); if(!r) return; C._inited=true; try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){} try{ r.ref('zoo_coaster2').on('value',s=>{ C.adm=s.val()||null; }); }catch(e){} },
    state(){ const n=tn(), a=C.adm; if(a&&a.until>n) return {id:String(a.id),until:a.until}; if(C.local>Date.now()) return {id:'local',until:C.local}; return null; },
    adminStart(mins){ const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } mins=Math.max(1,Math.min(180,+mins||15)); r.ref('zoo_coaster2').set({id:String(Date.now()),until:tn()+mins*60000,by:ZS.player}).then(()=>toast('🎢 Mega-Achterbahn für alle gestartet ('+mins+' Min)')).catch(e=>toast('❌ '+e.message)); },
    adminStop(){ const r=RT(); if(r) r.ref('zoo_coaster2').set({id:String(Date.now()),until:0,by:ZS.player}).then(()=>toast('⏹️ Mega-Achterbahn beendet')); C.local=0; },
    adminLocal(){ C.local=Date.now()+30*60000; toast('🎢 Test: Mega-Achterbahn nur bei dir (30 Min)'); },
    _build(){
      if(C.grp) return; const K=gen(); C.K=K; const {P,R,U,T,N}=K; const g=new THREE.Group();
      const mR=new THREE.MeshLambertMaterial({color:0xffb703}), mS=new THREE.MeshLambertMaterial({color:0x7b2cbf}), mT=new THREE.MeshLambertMaterial({color:0x4a3a2a}), mP=new THREE.MeshLambertMaterial({color:0xb8b8c4});
      [-0.62,0.62].forEach(o=>g.add(new THREE.Mesh(sweep(P,K,o,0,.07,.07),mR))); g.add(new THREE.Mesh(sweep(P,K,0,-.5,.17,.17),mS));
      const step=4, nt=Math.floor(N/step); const tie=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,.07,.16),mT,nt); const m4=new THREE.Matrix4();
      for(let k=0;k<nt;k++){ const i=k*step; m4.makeBasis(R[i],U[i],T[i]); m4.setPosition(P[i].x,P[i].y-.07,P[i].z); tie.setMatrixAt(k,m4); } g.add(tie);
      const sup=[]; for(let i=0;i<N;i+=Math.round(10/SP)){ if(P[i].y>2) sup.push(i); }
      const col=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.28,1,8),mP,sup.length); sup.forEach((i,k)=>{ const hh=P[i].y-.7; m4.makeScale(1,hh,1); m4.setPosition(P[i].x,hh/2,P[i].z); col.setMatrixAt(k,m4); }); g.add(col);
      const plat=new THREE.Mesh(new THREE.BoxGeometry(3.4,.6,14),new THREE.MeshLambertMaterial({color:0xcfc2a8})); plat.position.set(OX+3.2,.3,OZ+5); g.add(plat);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(6.2,.25,14.4),new THREE.MeshLambertMaterial({color:0x7b2cbf})); roof.position.set(OX+1.2,4.3,OZ+5); g.add(roof);
      [[0,-1.7],[0,4.6],[10,-1.7],[10,4.6]].forEach(([dz,dx])=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,4.2,8),mP); p.position.set(OX+dx,2.1,OZ+dz); g.add(p); });
      const sign=spr((c,w,h)=>{ c.fillStyle='rgba(0,0,0,.78)'; c.fillRect(0,0,w,h); c.strokeStyle='#ffb703'; c.lineWidth=6; c.strokeRect(6,6,w-12,h-12); c.fillStyle='#ffb703'; c.font='bold 44px Arial'; c.textAlign='center'; c.fillText('🎢 MEGA-ACHTERBAHN',w/2,70); },640,110,8,1.4); sign.position.set(OX+1.2,6.3,OZ+5); g.add(sign);
      g.userData.board={x:OX+3.2,z:OZ+5};
      // Kurven-Schilder an Kurveneinfahrten (gross, gut sichtbar)
      let prev=0; for(let i=0;i<N;i++){ if(K.CV[i]!==0&&prev===0){ const sgn=K.CV[i], q=P[i].clone().addScaledVector(U[i],4.2); const s=spr((c,w,h)=>{ c.fillStyle=sgn>0?'rgba(30,130,230,.9)':'rgba(230,80,40,.9)'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.font='bold 70px Arial'; c.textAlign='center'; c.fillText(sgn>0?'RECHTS ▶':'◀ LINKS',w/2,86); },420,120,3.4,1); s.position.copy(q); g.add(s); } prev=K.CV[i]; }
      ZG.scene.add(g); C.grp=g;
      const train=new THREE.Group(); C.cars=[];
      for(let k=0;k<3;k++){ const car=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,2.1),new THREE.MeshLambertMaterial({color:k?0x7b2cbf:0xffb703})); body.position.y=.05; car.add(body); const back=new THREE.Mesh(new THREE.BoxGeometry(1.4,.8,.25),new THREE.MeshLambertMaterial({color:0x222222})); back.position.set(0,.6,.8); car.add(back); train.add(car); C.cars.push(car); }
      g.add(train); C.train=train; C._poseTrain(0);
    },
    _pose(s){
      const K=C.K, N=K.N; s=Math.max(0,Math.min(K.L,s)); let lo=0, hi=N-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(K.S[m]<=s) lo=m; else hi=m; }
      const t=(s-K.S[lo])/Math.max(1e-6,K.S[hi]-K.S[lo]), i=lo, j=hi;
      const p=K.P[i].clone().lerp(K.P[j],t), T=K.T[i].clone().lerp(K.T[j],t).normalize(), U=K.U[i].clone().lerp(K.U[j],t).normalize(); U.sub(T.clone().multiplyScalar(U.dot(T))).normalize(); const R=T.clone().cross(U).normalize();
      return {p,T,U,R,i,sh:K.SH[i],cv:K.CV[i]};
    },
    _poseTrain(s){ C.cars.forEach((car,k)=>{ const q=C._pose(s-k*2.7); const m=new THREE.Matrix4(); m.makeBasis(q.R,q.U,q.T.clone().negate()); car.position.copy(q.p).addScaledVector(q.U,.45); car.quaternion.setFromRotationMatrix(m); }); },
    _destroy(){ try{ if(C.grp){ ZG.scene.remove(C.grp); C.grp.traverse(o=>{ if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } if(o.geometry) o.geometry.dispose(); }); } }catch(e){} C.grp=null; C.K=null; C.cars=[]; ['zc2-chip','zc2-btn'].forEach(id=>{ const e=document.getElementById(id); if(e) e.remove(); }); },
    // ── Fahrt ──
    board(){
      if(C.ride||!C.grp||busy()||ZG._coasterRide) return; try{ if(ZG.carrying){ toast('🐾 Setz zuerst dein Tier im Gehege ab!',2500); return; } }catch(e){}
      C.ride={s:0,v:0,t:0,phase:'lift',yaw0:ZG.yaw||0,zone:0,zt:0,bad:0,done:false,fall:null}; C.lean=0; C.view='ego'; ZG._coasterRide=true;
      C._ui(); C._audio(true); big('🎢 LOS GEHT’S!','#ffb703',2200); toast('⬆️ Lift: Gleich kommen Kurven! In Rechtskurven nach RECHTS lehnen, in Linkskurven nach LINKS – sonst fällst du runter!',6000);
    },
    _cleanup(){ C.ride=null; ZG._coasterRide=false; C._audio(false); ['zc2-ui','zc2-av'].forEach(id=>{ const u=document.getElementById(id); if(u) u.remove(); }); try{ document.removeEventListener('keydown',C._kd); document.removeEventListener('keyup',C._ku); }catch(e){} C.inp={l:0,r:0}; if(C.avatar){ try{ ZG.scene.remove(C.avatar); }catch(e){} C.avatar=null; } try{ ZG.cam.up.set(0,1,0); }catch(e){} if(C.cars&&C.cars.length&&C.K) C._poseTrain(0); },
    _toStation(){ ZG.pl.x=OX+3.2; ZG.pl.z=OZ+5; ZG.pl.y=1.7; ZG.pitch=0; ZG.yaw=-Math.PI/2; },
    _finish(){ const r=C.ride; if(!r||r.done) return; r.done=true; const z=ZS.zoo, rw=Math.max(200,Math.floor(bal()*.05)); z.mt=(z.mt||0)+rw; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} C._cleanup(); C._toStation(); big('🏆 GESCHAFFT!','#ffd54f',3000); toast('🎢 Perfekte Fahrt! +'+fmt(rw)+' MT (5 % deines Guthabens)',6000); },
    _crash(){ const r=C.ride; if(!r||r.done) return; r.done=true; C._cleanup(); C._toStation(); big('💥 RUNTERGEFALLEN!','#ff5252',3000); toast('💥 Du bist aus der Achterbahn gefallen – alle Herzen verloren!',5000); setTimeout(()=>{ try{ ZHearts.hit(ZHearts.max+5,'coaster'); }catch(e){} },150); },
    exit(){ if(!C.ride||C.ride.fall) return; C._cleanup(); C._toStation(); toast('🚪 Du bist ausgestiegen.',2500); },
    _ui(){
      let u=document.getElementById('zc2-ui'); if(u) u.remove(); u=document.createElement('div'); u.id='zc2-ui';
      const b='position:fixed;bottom:200px;z-index:645;width:min(40vw,170px);height:90px;border:3px solid rgba(255,255,255,.7);border-radius:22px;color:#fff;font:900 1.15rem Arial;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;';
      u.innerHTML='<div id="zc2-info" style="position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:640;background:rgba(0,0,0,.55);color:#fff;font:800 .8rem Arial;padding:5px 12px;border-radius:14px;pointer-events:none;white-space:nowrap"></div>'
       +'<div id="zc2-warn" style="position:fixed;left:50%;top:138px;transform:translateX(-50%);z-index:641;font:900 1.25rem Arial;padding:8px 18px;border-radius:16px;pointer-events:none;display:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.5)"></div>'
       +'<div id="zc2-bar" style="position:fixed;left:50%;bottom:300px;transform:translateX(-50%);z-index:641;width:160px;height:12px;border-radius:7px;background:rgba(0,0,0,.55);pointer-events:none"><div style="position:absolute;left:50%;top:-2px;width:2px;height:16px;background:#fff"></div><div id="zc2-mk" style="position:absolute;top:-4px;width:16px;height:20px;border-radius:8px;background:#ffd54f;left:72px"></div></div>'
       +'<div id="zc2-l" style="'+b+'left:8px;background:rgba(230,80,40,.78)">◀ LINKS</div><div id="zc2-r" style="'+b+'right:8px;background:rgba(30,130,230,.78)">RECHTS ▶</div>'
       +'<button id="zc2-view" style="position:fixed;right:10px;top:150px;z-index:640;background:rgba(0,0,0,.6);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:16px;padding:8px 12px;font:800 .75rem Arial;cursor:pointer">👁️ Ansicht</button>'
       +'<button id="zc2-exit" style="position:fixed;right:10px;top:192px;z-index:640;background:rgba(150,20,20,.85);color:#fff;border:none;border-radius:16px;padding:8px 12px;font:800 .75rem Arial;cursor:pointer;display:none">🚪 Aussteigen</button>';
      document.body.appendChild(u);
      const hold=(id,k)=>{ const e=u.querySelector(id); const on=ev=>{ ev.preventDefault(); ev.stopPropagation(); C.inp[k]=1; }, off=ev=>{ ev.preventDefault(); ev.stopPropagation(); C.inp[k]=0; };
        e.addEventListener('touchstart',on,{passive:false}); e.addEventListener('touchend',off,{passive:false}); e.addEventListener('touchcancel',off,{passive:false}); e.addEventListener('mousedown',on); e.addEventListener('mouseup',off); e.addEventListener('mouseleave',off); };
      hold('#zc2-l','l'); hold('#zc2-r','r');
      C._kd=e=>{ if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A') C.inp.l=1; if(e.key==='ArrowRight'||e.key==='d'||e.key==='D') C.inp.r=1; }; C._ku=e=>{ if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A') C.inp.l=0; if(e.key==='ArrowRight'||e.key==='d'||e.key==='D') C.inp.r=0; };
      document.addEventListener('keydown',C._kd); document.addEventListener('keyup',C._ku);
      u.querySelector('#zc2-view').onclick=()=>{ C.view=C.view==='ego'?'chase':'ego'; };
      u.querySelector('#zc2-exit').onclick=()=>{ if(confirm('Fahrt abbrechen und aussteigen?')) C.exit(); };
    },
    _audio(on){ try{ if(on){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const c=C._ac||(C._ac=new AC()); if(c.state==='suspended') c.resume(); const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const src=c.createBufferSource(); src.buffer=nb; src.loop=true; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=500; bp.Q.value=.6; const g=c.createGain(); g.gain.value=0; src.connect(bp); bp.connect(g); g.connect(c.destination); src.start(); C._wind={src,bp,g}; } else if(C._wind){ const w=C._wind; C._wind=null; try{ w.g.gain.setTargetAtTime(0,C._ac.currentTime,.2); setTimeout(()=>{ try{ w.src.stop(); }catch(e){} },700); }catch(e){} } }catch(e){} },
    _step(dt){
      const r=C.ride; if(!r||r.done) return; dt=Math.min(.08,dt); r.t+=dt; const K=C.K;
      if(r.fall){ // freier Fall
        const f=r.fall; f.vel.y-=G*dt; f.pos.addScaledVector(f.vel,dt); f.rot+=dt*5; if(C.avatar){ C.avatar.position.copy(f.pos); }
        ZG.pl.x=f.pos.x; ZG.pl.z=f.pos.z; ZG.pl.y=Math.max(1.7,f.pos.y);
        if(f.pos.y<=.5){ C._crash(); } return; }
      const q=C._pose(r.s), crestI=C._crestI||(C._crestI=(()=>{ let b=0; for(let i=0;i<K.N;i++) if(K.P[i].y>K.P[b].y) b=i; return b; })()), crestS=K.S[crestI], crestY=K.P[crestI].y;
      const rem=K.L-r.s; let v;
      if(r.s<crestS-8){ v=5.2; r.phase='lift'; } else { r.phase=r.s<crestS+10?'crest':'run'; v=Math.sqrt(Math.max(16,2*G*.8*(crestY-q.p.y))); if(r.s<crestS+4) v=Math.min(v,3.5); }
      if(q.cv!==0) v=Math.min(v,17); if(rem<22) v=Math.min(v,Math.max(2,rem*.6)); v=Math.min(v,28);
      r.v+=(v-r.v)*Math.min(1,dt*3); r.s+=r.v*dt;
      // Lehnen
      const tgt=(C.inp.r?1:0)-(C.inp.l?1:0); C.lean+=(tgt-C.lean)*Math.min(1,dt*7);
      // Kurven-Prüfung (erst nach der ersten Abfahrt)
      const armed=q.sh>150; const zv=q.cv;
      if(zv!==r.zone){ r.zone=zv; r.zt=0; } else r.zt+=dt;
      if(armed&&r.zt>.9){
        if(zv!==0){ const ok=C.lean*zv; if(ok<-.5&&r.zt>1.1) r.bad=9; else if(ok<.4) r.bad+=dt; else r.bad=Math.max(0,r.bad-dt*2); }
        else { if(Math.abs(C.lean)>.55) r.bad+=dt; else r.bad=Math.max(0,r.bad-dt*2); }
        if(r.bad>(zv!==0?.85:.7)){ // Absturz!
          const p=q.p.clone().addScaledVector(q.U,.9); r.fall={pos:p,vel:q.T.clone().multiplyScalar(r.v*.8).add(q.R.clone().multiplyScalar(C.lean*4)).add(V3(0,2,0)),rot:0};
          const av=C._avatar(); av.position.copy(p); big('😱 AAAH!','#ff5252',1400); try{ if(C._ac){ const c=C._ac,o=c.createOscillator(),g=c.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(700,c.currentTime); o.frequency.exponentialRampToValueAtTime(120,c.currentTime+1.1); g.gain.setValueAtTime(.12,c.currentTime); g.gain.exponentialRampToValueAtTime(.001,c.currentTime+1.2); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime+1.3); } }catch(e){} return; }
      } else if(r.zt>.9) r.bad=Math.max(0,r.bad-dt*2);
      if(r.s>=K.L-.2){ C._finish(); return; }
      C._poseTrain(r.s);
      const sp=q.p.clone().addScaledVector(q.U,.62); ZG.pl.x=sp.x; ZG.pl.z=sp.z; ZG.pl.y=sp.y+1.2;
      // Hinweis (vorausschauend 32 m)
      let warn=0, dist=0; if(armed){ if(zv!==0){ warn=zv; } else { for(let k=1;k<42;k++){ const j=Math.min(K.N-1,q.i+k*2); if(K.CV[j]!==0){ warn=K.CV[j]; dist=k*2*SP; break; } } } }
      const w=document.getElementById('zc2-warn'); if(w){ if(warn){ w.style.display='block'; const inCurve=zv!==0; w.style.background=warn>0?'rgba(30,130,230,.92)':'rgba(230,80,40,.92)'; w.style.color='#fff'; w.textContent=(warn>0?'RECHTSKURVE ▶ nach RECHTS lehnen!':'◀ LINKSKURVE – nach LINKS lehnen!')+(inCurve?'':' · in '+Math.round(dist)+' m'); } else w.style.display='none'; }
      const inf=document.getElementById('zc2-info'); if(inf) inf.textContent='🎢 '+Math.round(r.v*3.6)+' km/h · Höhe '+Math.max(0,Math.round(q.p.y-.9))+' m · '+Math.round(r.s/K.L*100)+'%'+(r.phase==='lift'?' · ⬆ Lift':'');
      const mk=document.getElementById('zc2-mk'); if(mk){ mk.style.left=(72+C.lean*72)+'px'; mk.style.background=r.bad>.3?'#ff5252':'#ffd54f'; }
      const ex=document.getElementById('zc2-exit'); if(ex) ex.style.display=r.t>4?'block':'none';
      if(C._wind){ const k=Math.min(1,r.v/24); C._wind.g.gain.setTargetAtTime(.02+.2*k*k,C._ac.currentTime,.1); C._wind.bp.frequency.setTargetAtTime(300+1500*k,C._ac.currentTime,.1); }
    },
    _avatar(){ if(C.avatar) return C.avatar; const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),new THREE.MeshBasicMaterial({color:0xffcc66})); g.add(b); let e='🧭'; try{ e=(ZS.char&&(ZS.char.e||ZS.char.emoji))||'🧭'; }catch(x){} const h=ZG._makeEmojiSprite(e); h.position.y=.9; h.scale.set(1.5,1.5,1); g.add(h); ZG.scene.add(g); C.avatar=g; return g; },
    _cam(){
      const r=C.ride; if(!r||!C.K) return; const cam=ZG.cam;
      if(r.fall){ const f=r.fall; cam.position.set(f.pos.x-f.vel.x*.25,f.pos.y+3.2,f.pos.z-f.vel.z*.25); cam.lookAt(f.pos); return; }
      const q=C._pose(r.s);
      if(C.view==='ego'){
        cam.position.copy(q.p).addScaledVector(q.U,1.25).addScaledVector(q.T,.15);
        const m=new THREE.Matrix4(); m.makeBasis(q.R,q.U,q.T.clone().negate()); const qf=new THREE.Quaternion().setFromRotationMatrix(m);
        let dy=(ZG.yaw||0)-r.yaw0; while(dy>Math.PI) dy-=2*Math.PI; while(dy<-Math.PI) dy+=2*Math.PI; dy=Math.max(-2.2,Math.min(2.2,dy));
        const qy=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),dy), qx=new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),Math.max(-1.2,Math.min(1.2,ZG.pitch||0))), qz=new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),-C.lean*.3);
        cam.quaternion.copy(qf).multiply(qy).multiply(qx).multiply(qz);
      } else { const back=C._pose(r.s-8).p; const tgt=q.p.clone().addScaledVector(q.U,.8); cam.position.copy(back).add(V3(0,3.6,0)).addScaledVector(q.U,1.2); cam.lookAt(tgt); }
    },
    tick(){
      try{
        if(!ready()) return; C.init(); const st=C.state();
        if(!st){ if(C.ride) return; if(C.grp){ C._destroy(); C.id=null; } return; }
        if(C.id!==st.id){ C.id=st.id; if(C.ann!==st.id&&st.until-tn()>30000){ C.ann=st.id; big('🎢 Die MEGA-Achterbahn ist da!','#ffb703',3500); toast('🎢 Admin-Event: Mega-Achterbahn im Osten! Hoch hinaus, aber in den Kurven richtig lehnen – sonst Absturz! Gelingt die ganze Fahrt: +5 % Guthaben.',8000); } }
        C._build(); const b=C.grp.userData.board, d=Math.hypot(b.x-ZG.pl.x,b.z-ZG.pl.z);
        let chip=document.getElementById('zc2-chip'); if(!chip){ chip=document.createElement('div'); chip.id='zc2-chip'; chip.style.cssText='position:fixed;left:8px;top:214px;z-index:600;background:rgba(0,0,0,.62);color:#fff;font:800 .72rem Arial;padding:5px 10px;border-radius:14px;cursor:pointer;border-left:4px solid #7b2cbf'; chip.onclick=()=>{ if(C.ride) return; const dd=Math.hypot(b.x-ZG.pl.x,b.z-ZG.pl.z); if(dd>12&&!busy()){ C._toStation(); toast('📍 Du stehst am Bahnsteig der Mega-Achterbahn.',2500); } else toast('Geh zum Zug am Gleis und tippe auf „Einsteigen“.',2500); }; document.body.appendChild(chip); }
        const left=Math.max(0,st.until-tn()); chip.style.display=C.ride?'none':'block'; chip.textContent='🎢 Mega-Bahn · '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0')+' · '+(d>12?'tippen = hinbeamen':'am Bahnsteig');
        let btn=document.getElementById('zc2-btn'); if(!btn){ btn=document.createElement('button'); btn.id='zc2-btn'; btn.style.cssText='position:fixed;left:50%;bottom:210px;transform:translateX(-50%);z-index:630;background:#7b2cbf;color:#fff;border:2px solid #ffb703;border-radius:24px;padding:12px 22px;font:900 1rem Arial;box-shadow:0 4px 16px rgba(0,0,0,.5);cursor:pointer;display:none'; btn.textContent='🎢 Einsteigen'; btn.onclick=()=>C.board(); document.body.appendChild(btn); }
        btn.style.display=(!C.ride&&d<6&&st.until>tn()&&!busy())?'block':'none';
      }catch(e){}
    }
  };
  setInterval(C.tick,1000);
  let _last=performance.now();
  const loop=()=>{ const n=performance.now(), dt=(n-_last)/1000; _last=n; try{ if(C.ride) C._step(dt); }catch(e){} requestAnimationFrame(loop); }; requestAnimationFrame(loop);

  // ═════════════ 🚁 Drohnen-Kamera ═════════════
  const D=window.ZDrone={
    on:false, pos:null, av:null, _ch:null, _t:performance.now(),
    set(v){ D.on=!!v; if(!D.on) D.front=false; try{ localStorage.setItem('zdrone',D.on?'1':'0'); }catch(e){} D.pos=null; if(!D.on) D._rm(); const b=document.getElementById('zdrone-btn'); if(b) b.style.background=D.on?'rgba(46,160,255,.92)':'rgba(0,0,0,.7)'; toast(D.on?'🚁 Drohnen-Kamera an – wische zum Drehen':'👁️ Ego-Ansicht',2200); },
    front:false,
    toggle(){ if(!D.on){ D.front=false; D.set(true); } else if(!D.front){ D.front=true; D.pos=null; toast('🚁 Drohne von vorne',1800); } else { D.front=false; D.set(false); } },
    _rm(){ if(D.av){ try{ ZG.scene.remove(D.av); }catch(e){} D.av=null; D._ch=null; } },
    _avatar(){ let e='🧭', col=0xffcc66; try{ const pe=ZS._myPersonality?ZS._myPersonality():null; e=(pe&&pe.char)||(ZS.char&&(ZS.char.e||ZS.char.emoji))||'🧭'; if(pe&&pe.color&&/^#?[0-9a-fA-F]{6}$/.test(pe.color)) col=parseInt(pe.color.replace('#',''),16); }catch(x){} const key=e+'|'+col; if(D.av&&D._ch===key) return D.av; D._rm(); const g=new THREE.Group(); const bm=new THREE.MeshBasicMaterial({color:col}); const body=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),bm); body.scale.set(1,1.05,1); body.position.y=.58; g.add(body); const neck=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),bm); neck.position.y=1.02; g.add(neck); [-1,1].forEach(sd=>{ const a=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),bm); a.scale.set(1,1.5,1); a.position.set(sd*.55,.62,0); a.rotation.z=sd*.35; g.add(a); }); const feet=new THREE.MeshBasicMaterial({color:0x5a4a3a}); [-1,1].forEach(sd=>{ const f=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),feet); f.scale.set(1,.6,1.2); f.position.set(sd*.2,.06,.05); g.add(f); }); const h=ZG._makeEmojiSprite(e); h.position.y=1.38; h.scale.set(1.55,1.55,1); g.add(h); ZG.scene.add(g); D.av=g; D._ch=key; return g; },
    cam(){
      if(!D.on||ZG._coasterRide||busy()){ if(D.av) D._rm(); return; }
      const now=performance.now(), dt=Math.min(.1,(now-D._t)/1000); D._t=now; const cam=ZG.cam, p=ZG.pl;
      const feet=p.y-(ZG._sizeMul?p.y*(1-1/ZG._sizeMul):0)-1.7+0; const av=D._avatar(); av.position.set(p.x,Math.max(0,p.y-1.7),p.z); av.rotation.y=(ZG.yaw||0)+Math.PI;
      const yaw=ZG.yaw||0, pitch=Math.max(-1.2,Math.min(1.2,ZG.pitch||0)), fx=-Math.sin(yaw), fz=-Math.cos(yaw);
      const dist=6.2, hh=Math.max(1.4,3.4-pitch*5);
      const sg=D.front?-1:1; const want=V3(p.x-sg*fx*dist,p.y-1.7+hh,p.z-sg*fz*dist); if(!D.pos) D.pos=want.clone(); D.pos.lerp(want,Math.min(1,dt*7)); if(D.pos.y<.7) D.pos.y=.7;
      cam.position.copy(D.pos); try{ if(window.ZLife&&ZLife.cfg.fx){ cam.position.x+=Math.sin(now/900)*.07; cam.position.y+=Math.sin(now/650)*.06; } }catch(e){} if(D.front) cam.lookAt(p.x,p.y-1.7+1.1,p.z); else cam.lookAt(p.x+fx*2,p.y-1.7+1.2,p.z+fz*2);
    }
  };
  try{ D.on=localStorage.getItem('zdrone')==='1'; }catch(e){}
  const mkBtn=()=>{ if(document.getElementById('zdrone-btn')) return true; const w=document.getElementById('home-arrow-wrap'); if(!w||!document.getElementById('hud')) return false; const b=document.createElement('button'); b.id='zdrone-btn'; b.innerHTML='🚁<div style="font:800 .55rem Arial;margin-top:-2px">Kamera</div>'; const r=w.getBoundingClientRect(); b.style.cssText='position:fixed;right:34px;top:'+(Math.round(r.bottom)+6)+'px;z-index:140;width:52px;height:46px;border-radius:14px;border:2px solid rgba(255,255,255,.55);color:#fff;font-size:1.25rem;line-height:1;cursor:pointer;background:'+(D.on?'rgba(46,160,255,.92)':'rgba(0,0,0,.7)')+';padding:2px'; b.onclick=D.toggle; document.body.appendChild(b); return true; };
  setInterval(()=>{ try{ if(!ready()) return; mkBtn(); const b=document.getElementById('zdrone-btn'); if(b){ const hud=document.getElementById('hud'); const vis=!ZG._coasterRide&&!busy()&&(!hud||!hud.classList.contains('off')); b.style.display=vis?'block':'none'; const w=document.getElementById('home-arrow-wrap'); if(w){ const rr=w.getBoundingClientRect(); if(rr.bottom>0) b.style.top=(Math.round(rr.bottom)+6)+'px'; } } }catch(e){} },1000);
  // Kamera-Hooks (nach dem normalen Kamera-Update)
  const hook=()=>{ try{ if(typeof ZG==='undefined'||!ZG._camUpdate||ZG._camUpdate._zc2) return false; const o=ZG._camUpdate; const w=function(){ o.apply(this,arguments); try{ if(C.ride) C._cam(); else if(window.ZMeadow&&ZMeadow.cut) ZMeadow.cam(); else D.cam(); }catch(e){} }; w._zc2=1; ZG._camUpdate=w; return true; }catch(e){ return false; } };
  setInterval(()=>{ try{ hook(); }catch(e){} },700);
  try{ if(window.ZHelp) ZHelp.TIPS.coaster2={t:'Mega-Achterbahn',s:['🎢','➜','◀▶','➜','🏆'],d:'Lehne dich mit den zwei Knöpfen in jede Kurve: Rechtskurve = RECHTS, Linkskurve = LINKS. Falsch lehnen oder auf der Geraden wackeln = Absturz. Geschafft = 5 % Guthaben!'}; }catch(e){}
})();

;
/* v773 — Meldungen (#zt) liegen immer ÜBER den Herzen: Toast direkt an <body> hängen, damit er nicht in einem tieferen Stapel (#hud) steckt. */
(function(){ const fix=()=>{ try{ const t=document.getElementById('zt'); if(t&&t.parentElement!==document.body){ document.body.appendChild(t); } if(t){ t.style.zIndex='2147483000'; } }catch(e){} }; fix(); setInterval(fix,1500); })();


;
/* ZGuest (v773) — 📖 Besucher-Gästebuch: Gruß in fremdem Zoo hinterlassen (1× pro Tag je Spieler). RTDB zoo_guest/<spieler>/<von>_<tag>.
   ZQuiz (v773) — 🧠 Tier-Quiz nach dem Absetzen im Gehege (richtig = +1 % Guthaben). */
(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const ready=()=>{ try{ return !!(typeof ZS!=='undefined'&&ZS.zoo&&ZS.player&&typeof ZG!=='undefined'&&ZG.pl&&typeof ZP!=='undefined'); }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._coasterRide); }catch(e){ return false; } };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const key=n=>String(n||'').trim().toLowerCase().replace(/[.#$\[\]\/]/g,'_').slice(0,40);
  const day=()=>{ const d=new Date(); return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'); };
  const PRE=[['❤️','Schöner Zoo!'],['🐘','Tolle Tiere!'],['🌟','Super gemacht!'],['😄','Hallo, ich war hier!'],['🎢','Bis zur Achterbahn!'],['🍀','Viel Glück!'],['🥟','Guten Appetit!'],['🏆','Du bist Spitze!']];
  const css=document.createElement('style'); css.textContent='.zgb-b{display:block;width:100%;text-align:left;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:9px 11px;margin-bottom:6px;font:700 .8rem Arial;cursor:pointer}.zgb-b:active{background:rgba(255,255,255,.22)}.zgb-c{display:inline-block;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:14px;padding:5px 10px;margin:0 5px 5px 0;font:700 .74rem Arial;cursor:pointer}.zgb-c.on{background:#b07a3c;border-color:#ffd54f}';
  document.head.appendChild(css);
  const Gu=window.ZGuest={
    el:null, entries:[], tab:'book', to:null, _inited:false, _maxT:0, _first:true, _tw:0,
    init(){ if(Gu._inited) return; const r=RT(); if(!r||!ready()) return; Gu._inited=true;
      try{ r.ref('zoo_guest/'+key(ZS.player)).on('value',s=>{ const v=s.val()||{}; const a=Object.keys(v).map(k=>Object.assign({k},v[k])).filter(x=>x&&x.from).sort((x,y)=>(y.t||0)-(x.t||0)).slice(0,40); const mx=a.length?Math.max(...a.map(x=>x.t||0)):0;
        if(!Gu._first){ a.filter(x=>(x.t||0)>Gu._maxT).forEach(x=>{ toast('📖 '+x.e+' '+x.from+' war in deinem Zoo: „'+x.msg+'“',5000); }); }
        Gu._first=false; Gu._maxT=Math.max(Gu._maxT,mx); Gu.entries=a; Gu._badge(); if(Gu.el) Gu.draw(); }); }catch(e){} },
    _seen(){ try{ return +ZS.zoo.gbSeen||0; }catch(e){ return 0; } },
    _unseen(){ const sn=Gu._seen(); return Gu.entries.filter(x=>(x.t||0)>sn).length; },
    _badge(){ const b=document.getElementById('zguest-badge'); if(!b) return; const n=Gu._unseen(); b.textContent=n; b.style.display=n?'block':'none'; },
    close(){ if(Gu.el){ Gu.el.remove(); Gu.el=null; } },
    open(){ Gu.init(); try{ ['gond','index','shop','reb','enc','menu','adm','sound','report','rank'].forEach(p=>ZP.close(p)); }catch(e){} Gu.close(); const o=document.createElement('div'); o.id='zguest'; o.style.cssText='position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:16px'; o.onclick=e=>{ if(e.target===o) Gu.close(); }; document.body.appendChild(o); Gu.el=o; Gu.tab='book'; Gu.draw(); try{ if(typeof ZHelp!=='undefined') ZHelp.tip('guest'); }catch(e){} },
    _names(){ const set=[]; try{ Object.keys(ZG.otherPl||{}).forEach(n=>{ if(n&&n.toLowerCase()!==String(ZS.player).toLowerCase()&&!set.includes(n)) set.push(n); }); }catch(e){} return set; },
    send(msgIdx){
      const to=(Gu.to||'').trim(); if(!to){ toast('❌ Wähle zuerst einen Spieler.'); return; } if(key(to)===key(ZS.player)){ toast('😄 In deinen eigenen Zoo kannst du dir keinen Gruß schreiben!'); return; }
      const r=RT(); if(!r){ toast('❌ Keine Verbindung'); return; } const p=PRE[msgIdx]; if(!p) return; const path='zoo_guest/'+key(to)+'/'+key(ZS.player)+'_'+day();
      r.ref(path).once('value').then(sn=>{ if(sn.val()){ toast('📖 Du hast '+to+' heute schon gegrüsst. Morgen wieder!',3500); return; }
        const t=Date.now(); return r.ref(path).set({from:ZS.player,e:p[0],msg:p[1],t}).then(()=>{ big('📖 GRUSS GESENDET!','#ffd54f',1800); toast('📖 '+p[0]+' Gruss an '+to+' hinterlassen!',3500); try{ if(typeof ZGoals!=='undefined') ZGoals.add('guest',1); }catch(e){} Gu.tab='book'; Gu.draw(); }); }).catch(e=>toast('❌ '+(e&&e.message||'Fehler')));
    },
    draw(){
      const o=Gu.el; if(!o) return; const me=Gu.tab==='book';
      if(me){ try{ ZS.zoo.gbSeen=Math.max(Gu._seen(),Gu._maxT); ZS.save&&ZS.save(); }catch(e){} Gu._badge(); }
      let body='';
      if(me){ body=Gu.entries.length?Gu.entries.map(x=>'<div style="background:rgba(255,255,255,.08);border-radius:10px;padding:9px 11px;margin-bottom:6px;display:flex;gap:10px;align-items:center"><div style="font-size:1.6rem">'+esc(x.e||'💬')+'</div><div style="flex:1"><div style="font-weight:900;font-size:.82rem">'+esc(x.from)+'</div><div style="font-size:.76rem;color:rgba(255,255,255,.75)">'+esc(x.msg)+'</div></div><div style="font-size:.6rem;color:rgba(255,255,255,.4)">'+new Date(x.t||0).toLocaleDateString('de-CH')+'</div></div>').join(''):'<div style="text-align:center;color:rgba(255,255,255,.55);font-size:.8rem;padding:16px 0">Noch niemand war in deinem Zoo.<br>Besuche andere und hinterlasse einen Gruss! 😊</div>'; }
      else { const nm=Gu._names(); body='<div style="font-size:.74rem;color:rgba(255,255,255,.65);margin-bottom:6px">Wem möchtest du einen Gruss hinterlassen? (1× pro Tag je Spieler)</div>'+(nm.length?nm.map(n=>'<span class="zgb-c'+(Gu.to===n?' on':'')+'" data-n="'+esc(n)+'">'+esc(n)+'</span>').join(''):'<div style="font-size:.7rem;color:rgba(255,255,255,.45);margin-bottom:4px">Gerade ist niemand sonst im Zoo – schreib einen Namen:</div>')
        +'<input id="zgb-in" placeholder="Name eines Spielers" value="'+esc(Gu.to||'')+'" style="width:100%;box-sizing:border-box;margin:6px 0 8px;padding:9px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.4);color:#fff;font:700 .85rem Arial">'
        +PRE.map((p,i)=>'<button class="zgb-b" data-m="'+i+'">'+p[0]+' '+p[1]+'</button>').join(''); }
      o.innerHTML='<div style="background:linear-gradient(135deg,#3b2a14,#1c140a);border:1px solid rgba(255,200,100,.45);border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:88vh;overflow-y:auto;color:#fff;font-family:Arial,sans-serif"><div style="display:flex;align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0;font-size:1.1rem;color:#ffd08a">📖 Besucher-Gästebuch</h2><button onclick="ZGuest.close()" style="background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer">✕</button></div>'
        +'<div style="display:flex;gap:6px;margin-bottom:10px"><button class="zgb-c'+(me?' on':'')+'" data-t="book">📖 Mein Buch'+(Gu.entries.length?' ('+Gu.entries.length+')':'')+'</button><button class="zgb-c'+(me?'':' on')+'" data-t="send">✍️ Gruss hinterlassen</button></div>'+body+'</div>';
      o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ Gu.tab=b.dataset.t; Gu.draw(); });
      o.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ Gu.to=b.dataset.n; Gu.draw(); });
      const inp=o.querySelector('#zgb-in'); if(inp) inp.oninput=()=>{ Gu.to=inp.value; };
      o.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>Gu.send(+b.dataset.m));
    }
  };
  setInterval(()=>{ try{ if(ready()){ Gu.init(); Gu._badge(); } }catch(e){} },2000);

  // ═════════ 🧠 Tier-Quiz ═════════
  const F={ 'Pinguin':['Wo leben Pinguine?','Auf der Südhalbkugel (z. B. Antarktis)',['Am Nordpol','In der Sahara']],'Känguru':['Auf welchem Kontinent leben Kängurus?','Australien',['Afrika','Südamerika']],'Koala':['Was frisst der Koala?','Eukalyptus-Blätter',['Fisch','Gras']],'Panda':['Was frisst der Panda am liebsten?','Bambus',['Honig','Fleisch']],'Giraffe':['Was ist an der Giraffe besonders?','Ihr sehr langer Hals',['Ihr Rüssel','Ihre Streifen']],'Elefant':['Wie heisst die lange Nase des Elefanten?','Rüssel',['Schnabel','Fühler']],'Zebra':['Welches Muster hat ein Zebra?','Streifen',['Punkte','Karos']],'Schildkröte':['Was trägt die Schildkröte auf dem Rücken?','Einen Panzer',['Ein Fell','Flügel']],'Schmetterling':['Woraus wird ein Schmetterling?','Aus einer Raupe',['Aus einer Kaulquappe','Aus einem Welpen']],'Frosch':['Wie heissen Frosch-Babys?','Kaulquappen',['Küken','Welpen']],'Kuh':['Was gibt uns die Kuh?','Milch',['Eier','Wolle']],'Schaf':['Was bekommt man vom Schaf?','Wolle',['Federn','Honig']],'Huhn':['Was legt das Huhn?','Eier',['Milch','Nüsse']],'Flamingo':['Warum sind Flamingos rosa?','Wegen ihres Futters',['Sie werden angemalt','Vom Sonnenbrand']],'Delphin':['Ist ein Delphin ein Fisch?','Nein, ein Säugetier',['Ja, ein Fisch','Nein, ein Vogel']],'Wal':['Was ist der Blauwal?','Das grösste Tier der Erde',['Das schnellste Tier','Das kleinste Tier']],'Oktopus':['Wie viele Arme hat ein Oktopus?','8',['6','10']],'Nashorn':['Was hat das Nashorn auf der Nase?','Ein Horn',['Einen Rüssel','Eine Krone']],'Nilpferd':['Wo verbringt das Nilpferd den Tag?','Im Wasser',['Auf Bäumen','In der Wüste']],'Kamel':['Was speichert der Höcker des Kamels?','Fett',['Wasser','Luft']],'Wolf':['Wie nennt man eine Wolfs-Gruppe?','Rudel',['Schwarm','Herde']],'Bär':['Was machen Braunbären im Winter?','Winterruhe',['Sie fliegen weg','Sie tauchen']],'Fuchs':['Wo wohnt der Fuchs?','In einem Bau',['In einem Nest','Im Stall']],'Papagei':['Was können manche Papageien?','Sprechen',['Bellen','Tauchen']],'Pfau':['Was zeigt der Pfau beim Rad?','Seine Federn',['Seine Zähne','Seine Flossen']],'Löwe':['Wer jagt im Löwenrudel meistens?','Die Löwinnen',['Die Männchen','Die Babys']],'Seepferd':['Wer trägt beim Seepferdchen die Babys?','Das Männchen',['Das Weibchen','Die Möwe']],'Mammut':['Wann lebte das Mammut?','In der Eiszeit',['Im Mittelalter','Vor 5 Jahren']],'Hamster':['Wo versteckt der Hamster Futter?','In den Backentaschen',['In den Ohren','Im Schwanz']],'Ente':['Was ist besonders an Entenfedern?','Sie halten Wasser ab',['Sie leuchten','Sie sind sehr schwer']],'Hund':['Was wedelt ein froher Hund?','Den Schwanz',['Die Ohren','Die Nase']],'Katze':['Was macht eine zufriedene Katze?','Schnurren',['Bellen','Muhen']],'Tiger':['Welches Muster hat ein Tiger?','Streifen',['Punkte','Karos']] };
  const Q={ el:null, last:0,
    off(){ try{ return localStorage.getItem('zquiz_off')==='1'; }catch(e){ return false; } },
    maybe(name,emoji){
      try{ if(!ready()||Q.off()||Q.el||busy()) return; if(Date.now()-Q.last<150000) return; if(Math.random()>.6) return; Q.last=Date.now(); setTimeout(()=>Q.show(name,emoji),1800); }catch(e){}
    },
    _build(name,emoji){
      const f=F[name]; if(f){ return {q:emoji+' '+f[0],ok:f[1],opts:[f[1]].concat(f[2])}; }
      let names=[]; try{ ANIMALS.forEach(a=>{ if(a&&a.n&&a.n!==name&&!/SLAP/i.test(a.n)&&!names.includes(a.n)) names.push(a.n); }); }catch(e){}
      for(let i=names.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [names[i],names[j]]=[names[j],names[i]]; }
      return {q:'Welches Tier ist das?  '+emoji,ok:name,opts:[name,names[0]||'Hund',names[1]||'Katze']};
    },
    show(name,emoji){
      if(Q.el||busy()) return; const b=Q._build(name,emoji); const opts=b.opts.map(t=>({t,ok:t===b.ok})); for(let i=opts.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [opts[i],opts[j]]=[opts[j],opts[i]]; }
      const o=document.createElement('div'); o.id='zquiz'; o.style.cssText='position:fixed;inset:0;z-index:10002;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px'; Q.el=o;
      o.innerHTML='<div style="background:linear-gradient(135deg,#1b2f4a,#101a2c);border:2px solid #7fd1ff;border-radius:18px;padding:16px;max-width:360px;width:100%;color:#fff;font-family:Arial,sans-serif;text-align:center"><div style="font-weight:900;color:#7fd1ff;font-size:.95rem">🧠 Tier-Quiz zu deinem neuen Tier!</div><div style="font-size:1.05rem;font-weight:800;margin:12px 0">'+esc(b.q)+'</div>'+opts.map((x,i)=>'<button class="zgb-b" data-i="'+i+'" style="text-align:center">'+esc(x.t)+'</button>').join('')+'<div id="zq-res" style="min-height:22px;font-weight:900;margin:6px 0"></div><div style="display:flex;gap:8px;justify-content:center"><button id="zq-x" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:10px;padding:6px 12px;font:700 .72rem Arial;cursor:pointer">Überspringen</button><button id="zq-off" style="background:none;border:1px solid rgba(255,255,255,.2);color:rgba(255,255,255,.6);border-radius:10px;padding:6px 12px;font:700 .72rem Arial;cursor:pointer">Nicht mehr fragen</button></div></div>';
      document.body.appendChild(o); let done=false;
      const end=()=>{ if(Q.el){ Q.el.remove(); Q.el=null; } };
      o.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=()=>{ if(done) return; done=true; const x=opts[+btn.dataset.i]; const res=o.querySelector('#zq-res');
        o.querySelectorAll('[data-i]').forEach(bb=>{ const oo=opts[+bb.dataset.i]; if(oo.ok) bb.style.background='rgba(46,204,113,.55)'; else if(bb===btn) bb.style.background='rgba(231,76,60,.55)'; });
        if(x.ok){ try{ ZSfx.play('quiz'); }catch(e){} const rw=Math.max(50,Math.floor(bal()*.01)); try{ ZS.zoo.mt=(ZS.zoo.mt||0)+rw; ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} res.style.color='#7dffb0'; res.textContent='✅ Richtig! +'+fmt(rw)+' MT'; big('🧠 RICHTIG!','#7dffb0',1500); }
        else { res.style.color='#ffb199'; res.textContent='❌ Fast! Richtig war: '+b.ok; }
        setTimeout(end,x.ok?1700:2600); });
      o.querySelector('#zq-x').onclick=()=>{ if(!done) end(); }; o.querySelector('#zq-off').onclick=()=>{ try{ localStorage.setItem('zquiz_off','1'); }catch(e){} toast('🧠 Quiz ausgeschaltet.',2500); end(); };
    }
  };
  window.ZQuiz=Q;
  let hk=false; setInterval(()=>{ try{ if(hk||typeof ZNews==='undefined'||!ZNews.push) return; if(ZNews.push._zq){ hk=true; return; } const o=ZNews.push; const w=function(t,d){ const r=o.apply(this,arguments); try{  }catch(e){} return r; }; w._zq=1; ZNews.push=w; hk=true; }catch(e){} },1000);
  try{ if(window.ZHelp){ ZHelp.TIPS.guest={t:'Gästebuch',s:['🧑','➜','📖','➜','❤️'],d:'Hinterlasse anderen Spielern einen Gruss (1× pro Tag je Spieler). Wer bei dir war, steht in deinem Buch.'}; } }catch(e){}
})();


;
/* ZMeadow (v773) — 🌿 Tutorial-Station „Laufen lernen“ auf einer fernen Wiese + 🌀 Portal-Zwischensequenz (Drohne steigt auf, Schrauben-Kamera, Verwischen) in den Zoo. */
(function(){
  'use strict';
  const MX=1200, MZ=1200, PX=MX+15, PZ=MZ-15, PY=2.7, HALF=20.5, NEED=15;
  const SPX=0, SPZ=62; // Ankunft im Zoo
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.scene&&ZG.pl&&ZG.cam&&ZG.renderer&&typeof THREE!=='undefined'&&typeof ZS!=='undefined'&&ZS.zoo); }catch(e){ return false; } };
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const sm=t=>{ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  function drawPortal(ctx,w,h,rot){
    ctx.clearRect(0,0,w,h); const cx=w/2, cy=h/2, R=w*.36; let _sd=12345; const Math2=Object.create(Math); Math2.random=()=>{ _sd=(_sd*1664525+1013904223)%4294967296; return _sd/4294967296; };
    let g=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.5); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.25,'rgba(200,235,255,.95)'); g.addColorStop(.5,'rgba(60,140,255,.6)'); g.addColorStop(.8,'rgba(20,70,200,.25)'); g.addColorStop(1,'rgba(0,30,120,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    ctx.lineCap='round'; ctx.lineJoin='round'; ctx.shadowColor='#5cf'; ctx.shadowBlur=16;
    for(let k=0;k<34;k++){ const a0=Math2.random()*Math.PI*2, len=.25+Math2.random()*.9, rr=R*(.86+Math2.random()*.3); ctx.strokeStyle=k%3?'rgba(255,255,255,.95)':'rgba(130,200,255,.9)'; ctx.lineWidth=1+Math2.random()*2.6; ctx.beginPath();
      const n=7+Math.floor(Math2.random()*6); for(let i=0;i<=n;i++){ const a=a0+len*i/n, r2=rr+(Math2.random()-.5)*w*.07; const x=cx+Math.cos(a+rot)*r2, y=cy+Math.sin(a+rot)*r2; if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); } ctx.stroke(); }
    for(let k=0;k<14;k++){ const a=Math2.random()*Math.PI*2, r1=R*.9, r2=R*(1.2+Math2.random()*.25); ctx.strokeStyle='rgba(190,225,255,.8)'; ctx.lineWidth=1+Math2.random()*1.6; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); let px=cx+Math.cos(a)*r1, py=cy+Math.sin(a)*r1; for(let i=1;i<=4;i++){ const t=i/4, rr=r1+(r2-r1)*t; px=cx+Math.cos(a+(Math2.random()-.5)*.2)*rr; py=cy+Math.sin(a+(Math2.random()-.5)*.2)*rr; ctx.lineTo(px,py); } ctx.stroke(); }
    ctx.shadowBlur=0;
  }
  function mkPortal(size){
    const c=document.createElement('canvas'); c.width=c.height=256; const ctx=c.getContext('2d'); drawPortal(ctx,256,256,0); const tex=new THREE.CanvasTexture(c);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); sp.scale.set(size,size,1); sp.frustumCulled=false; sp.renderOrder=999; sp.material.depthTest=false; sp.userData={ctx,tex,rot:0,at:0,size}; return sp;
  }
  function animPortal(sp,now){ if(!sp) return; const u=sp.userData; if(u.t0==null) u.t0=now; const t=(now-u.t0)/1000; sp.material.rotation=t*.9; const k=1+Math.sin(t*3.1)*.035+Math.sin(t*7.3)*.015; sp.scale.set(u.size*k,u.size*k,1); }
  const M=window.ZMeadow={
    on:false, cut:null, grp:null, portal:null, portal2:null, stage:'walk', prog:{l:0,r:0,f:0,b:0}, _last:null, saved:null, _raf:0, _ov:null, _ac:null,
    _build(){
      if(M.grp) return; const g=new THREE.Group();
      const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshBasicMaterial({color:0x5DBB63})); ground.rotation.x=-Math.PI/2; ground.position.set(MX,-.03,MZ); g.add(ground);
      const plat=new THREE.Mesh(new THREE.BoxGeometry(44,.3,44),new THREE.MeshBasicMaterial({color:0x8be58f})); plat.position.set(MX,.15,MZ); g.add(plat);
      const bm=new THREE.MeshBasicMaterial({color:0x2f9e4a}); [[0,-22,46,1],[0,22,46,1],[-22,0,1,46],[22,0,1,46]].forEach(([x,z,w,d])=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,.5,d),bm); b.position.set(MX+x,.25,MZ+z); g.add(b); });
      // Blumen
      [[0xff5c8a],[0xffd54f],[0xffffff],[0x9b6bff]].forEach(([col])=>{ const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,6,5),new THREE.MeshBasicMaterial({color:col}),70); const m4=new THREE.Matrix4(); for(let i=0;i<70;i++){ m4.makeTranslation(MX+(Math.random()-.5)*40,.42,MZ+(Math.random()-.5)*40); im.setMatrixAt(i,m4); } g.add(im); });
      // Bäume am Rand
      for(let i=0;i<22;i++){ const a=i/22*Math.PI*2, r=36+Math.random()*10, x=MX+Math.cos(a)*r, z=MZ+Math.sin(a)*r; const tr=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,2.2,6),new THREE.MeshBasicMaterial({color:0x6b4a2b})); tr.position.set(x,1.1,z); g.add(tr); const cr=new THREE.Mesh(new THREE.ConeGeometry(2.1,5.5,8),new THREE.MeshBasicMaterial({color:i%2?0x2e8b3d:0x3aa64d})); cr.position.set(x,4.6,z); g.add(cr); }
      // Startpunkt-Markierung
      const sp=new THREE.Mesh(new THREE.RingGeometry(1.6,2.1,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide})); sp.rotation.x=-Math.PI/2; sp.position.set(MX,.33,MZ+12); g.add(sp);
      // Portal-Sockel in der Ecke (anfangs unsichtbar)
      const pad=new THREE.Mesh(new THREE.CircleGeometry(2.6,32),new THREE.MeshBasicMaterial({color:0x58b6ff,transparent:true,opacity:.55,side:THREE.DoubleSide})); pad.rotation.x=-Math.PI/2; pad.position.set(PX,.34,PZ); pad.visible=false; g.add(pad); g.userData.pad=pad;
      ZG.scene.add(g); M.grp=g;
    },
    _showPortal(){ if(M.portal) return; const p=mkPortal(7.2); p.position.set(PX,PY,PZ); p.material.opacity=0; ZG.scene.add(p); M.portal=p; M.grp.userData.pad.visible=true; M._pt=performance.now(); },
    _sfx(kind){ try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; const c=M._ac||(M._ac=new A()); if(c.state==='suspended') c.resume(); const now=c.currentTime;
        if(kind==='chime'){ [660,880,1320].forEach((f,i)=>{ const o=c.createOscillator(),g=c.createGain(); o.type='sine'; o.frequency.value=f; g.gain.setValueAtTime(0,now+i*.12); g.gain.linearRampToValueAtTime(.12,now+i*.12+.03); g.gain.exponentialRampToValueAtTime(.001,now+i*.12+.7); o.connect(g); g.connect(c.destination); o.start(now+i*.12); o.stop(now+i*.12+.8); }); }
        else if(kind==='whoosh'){ const nb=c.createBuffer(1,c.sampleRate*6,c.sampleRate), d=nb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const src=c.createBufferSource(); src.buffer=nb; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=2; bp.frequency.setValueAtTime(200,now); bp.frequency.exponentialRampToValueAtTime(3000,now+4.5); bp.frequency.exponentialRampToValueAtTime(400,now+6); const g=c.createGain(); g.gain.setValueAtTime(0,now); g.gain.linearRampToValueAtTime(.35,now+2); g.gain.linearRampToValueAtTime(.05,now+5.4); g.gain.linearRampToValueAtTime(.3,now+5.6); g.gain.linearRampToValueAtTime(0,now+9); src.connect(bp); bp.connect(g); g.connect(c.destination); src.start(now); src.stop(now+9); } }catch(e){} },
    begin(){
      if(M.on||!ready()){ if(!ready()&&typeof Tutorial!=='undefined') setTimeout(()=>Tutorial.advance(),200); return; }
      try{ einstiegLog('Wiese: ZMeadow.begin()'); }catch(e){} try{ ZOrient.enter(); }catch(e){} M.on=true; M.stage='joy'; M._compact=false; M.prog={l:0,r:0,f:0,b:0}; M._build(); M.saved={x:ZG.pl.x,z:ZG.pl.z,yaw:ZG.yaw};
      ZG._meadowActive=true; ZG.pl.x=MX; ZG.pl.z=MZ+2; ZG.pl.y=1.7; ZG.yaw=0; ZG.pitch=0; M._last={x:ZG.pl.x,z:ZG.pl.z};
      M._flash(); M._startLoop(); M._renderList();
      setTimeout(()=>{ try{ M._joyStage(); }catch(e){ M.stage='info'; } },60);
    },
    _flash(){ const f=document.createElement('div'); f.style.cssText='position:fixed;inset:0;z-index:9690;background:#fff;opacity:1;transition:opacity 1.1s;pointer-events:none'; document.body.appendChild(f); requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.opacity='0'; })); setTimeout(()=>f.remove(),1400); },
    _ov(){ return document.getElementById('tut-overlay'); },
    _box(){ const o=M._ov(); if(!o) return null; return Array.from(o.children).find(e=>e.style&&(e.style.zIndex==='9701'||e.style.zIndex==='2147483600')&&e.tagName==='DIV'&&!e.id)||null; },
    _killFx(){ ['zm-dim','zm-ring'].forEach(id=>{ const e=document.getElementById(id); if(e) e.remove(); }); try{ const jz=document.getElementById('jzone'); if(jz) jz.style.zIndex=''; document.body.classList.remove('zmjoy'); }catch(e){} },
    _joyVisible(){ let touch=false; try{ touch=matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches; }catch(e){} if(!touch) return null; const j=document.getElementById('jzone'); if(!j) return null; const r=j.getBoundingClientRect(); return (r.width>20&&r.height>20&&getComputedStyle(j).display!=='none')?j:null; },
    // Stufe 1: alles schwarz ausser dem Joystick (nur wenn es einen Joystick gibt)
    _joyStage(){
      const j=M._joyVisible(), o=M._ov(), box=M._box(); if(!o) return;
      const td=o.firstElementChild; if(td&&td!==box) td.style.display='none';
      if(!j){ M._infoStage(); return; }
      try{ j.style.zIndex='9700'; j.style.opacity='1'; j.style.visibility='visible'; document.body.classList.add('zmjoy'); }catch(e){} const r=j.getBoundingClientRect(), pad=14, L=Math.max(0,r.left-pad), T=Math.max(0,r.top-pad), R=r.right+pad, B=r.bottom+pad;
      const d=document.createElement('div'); d.id='zm-dim'; d.style.cssText='position:fixed;inset:0;z-index:9699;pointer-events:none;background:rgba(0,0,0,.95);clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+L+'px '+T+'px,'+R+'px '+T+'px,'+R+'px '+B+'px,'+L+'px '+B+'px,'+L+'px '+T+'px)'; document.body.appendChild(d);
      const ring=document.createElement('div'); ring.id='zm-ring'; ring.style.cssText='position:fixed;z-index:9699;pointer-events:none;left:'+L+'px;top:'+T+'px;width:'+(R-L)+'px;height:'+(B-T)+'px;border:3px solid #FFD700;border-radius:50%;box-shadow:0 0 24px rgba(255,215,0,.9);animation:tutPulse 1.1s infinite'; document.body.appendChild(ring);
      if(box){ box.style.top='14%'; box.style.bottom='auto'; box.innerHTML='<div style="font-weight:900;color:#FFD700;font-size:1.05rem;margin-bottom:6px">🕹️ Das ist dein Joystick</div><div style="font-size:.85rem;color:rgba(255,255,255,.85);line-height:1.4">Er ist unten links. <b>Berühre ihn</b> und schiebe ihn in eine Richtung — dann läufst du los. Mit dem Finger auf dem restlichen Bildschirm schaust du dich um.</div><div style="margin-top:10px;font-size:.72rem;color:rgba(255,215,0,.8);font-weight:700">👉 Tippe auf den Joystick</div>'; }
      M._yaw0=ZG.yaw;
    },
    // Stufe 2: Erklärung mit „Verstanden“
    _infoStage(){
      M.stage='info'; M._killFx(); const o=M._ov(), box=M._box(); if(!o||!box){ M.stage='walk'; return; }
      const d=document.createElement('div'); d.id='zm-dim'; d.style.cssText='position:fixed;inset:0;z-index:9699;pointer-events:none;background:rgba(0,0,0,.5)'; document.body.appendChild(d);
      box.style.top='auto'; box.style.bottom='190px'; box.style.pointerEvents='auto';
      box.innerHTML='<div style="font-weight:900;color:#FFD700;font-size:1.05rem;margin-bottom:6px">🌿 Laufen lernen</div><div style="font-size:.85rem;color:rgba(255,255,255,.85);line-height:1.4">Lauf mit dem Joystick (am Computer: W A S D) je <b>'+NEED+' Meter</b> nach <b>links</b>, <b>rechts</b>, <b>vorne</b> und <b>hinten</b>. Wenn du auf „Verstanden“ tippst, rückt dieser Kasten nach oben, damit du alles siehst.</div><div id="tm-list" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px"></div><button id="tm-ok" style="margin-top:12px;background:linear-gradient(135deg,#FFD700,#E0A800);border:none;color:#000;font-weight:900;padding:9px 24px;border-radius:50px;cursor:pointer;font-size:.9rem">Verstanden ✓</button>';
      M._compact=false; M._renderList();
      const ok=box.querySelector('#tm-ok'); ok.onclick=()=>M._walkStage();
    },
    // Stufe 3: Kasten klein nach oben, freie Sicht
    _portalBox(){ // v878: kleiner Hinweis oben, damit das Portal nicht vom Kasten verdeckt wird
      const box=M._box(); if(!box||M.stage!=='portal') return; box.style.pointerEvents='none'; box.style.top='58px'; box.style.bottom='auto'; box.style.padding='9px 12px'; box.style.maxWidth='min(92vw,340px)';
      box.innerHTML='<div style="font-weight:900;color:#FFD700;font-size:.95rem">🌀 Lauf ins Portal!</div><div style="font-size:.78rem;color:rgba(255,255,255,.8);margin-top:3px">Folge dem Pfeil – es bringt dich in deinen Zoo.</div>'; },
    _walkStage(){
      M._killFx(); const box=M._box(); M.stage='walk'; M._last={x:ZG.pl.x,z:ZG.pl.z}; if(!box) return;
      box.style.pointerEvents='none'; box.style.top='58px'; box.style.bottom='auto'; box.style.padding='9px 12px'; box.style.maxWidth='min(92vw,360px)';
      box.innerHTML='<div style="font-weight:900;color:#FFD700;font-size:.9rem;margin-bottom:6px">🌿 Wohin noch? <span style="font-weight:600;font-size:.72rem;color:rgba(255,255,255,.7)">(je '+NEED+' m)</span></div><div id="tm-list" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:5px"></div>';
      M._compact=true; M._renderList();
    },
    _renderList(){ const l=document.getElementById('tm-list'); if(!l) return; const it=[['l','⬅️','Links'],['r','➡️','Rechts'],['f','⬆️','Vorne'],['b','⬇️','Zurück']]; l.innerHTML=it.map(([k,ic,n])=>{ const v=Math.min(1,M.prog[k]/NEED), ok=v>=1; return '<div style="background:'+(ok?'rgba(46,204,113,.28)':'rgba(255,255,255,.1)')+';border-radius:10px;padding:'+(M._compact?'4px 5px':'6px 8px')+';text-align:left"><div style="font-weight:900;font-size:'+(M._compact?'.66rem':'.8rem')+'">'+ic+' '+(M._compact?'':n)+(ok?' ✅':(M._compact?' '+Math.max(0,Math.ceil(NEED-M.prog[k]))+' m':''))+'</div><div style="height:6px;border-radius:4px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden"><div style="height:100%;width:'+Math.round(v*100)+'%;background:'+(ok?'#2ecc71':'#ffd54f')+'"></div></div></div>'; }).join(''); },
    _startLoop(){ cancelAnimationFrame(M._raf); let t0=performance.now(); const lp=n=>{ if(!M.on) return; const dt=Math.min(.1,(n-t0)/1000); t0=n; try{ M._tick(dt,n); }catch(e){} M._raf=requestAnimationFrame(lp); }; M._raf=requestAnimationFrame(lp); },
    _tick(dt,now){
      if(M.portal){ animPortal(M.portal,now); const a=Math.max(0,Math.min(1,(now-M._pt)/1200)); if(!(a>=0)) M.portal.material.opacity=1; if(!M.cut||M.cut.phase==='A') M.portal.material.opacity=a; M.portal.position.y=PY+Math.sin(now/600)*.12; }
      if(M.portal2){ animPortal(M.portal2,now); }
      if(M.cut) return;
      const p=ZG.pl; // Plattform-Rand
      p.x=Math.max(MX-HALF,Math.min(MX+HALF,p.x)); p.z=Math.max(MZ-HALF,Math.min(MZ+HALF,p.z));
      if(M.stage==='joy'){
        let moved=false; try{ moved=!!ZG.joy.on; }catch(e){} try{ const K=ZG.keys||{}; if(K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight) moved=true; }catch(e){} if(M._yaw0!=null&&Math.abs((ZG.yaw||0)-M._yaw0)>.08) moved=true;
        if(moved) M._infoStage(); M._last={x:p.x,z:p.z};
      } else if(M.stage==='walk'){
        const dx=p.x-M._last.x, dz=p.z-M._last.z; M._last={x:p.x,z:p.z}; const d=Math.hypot(dx,dz);
        if(d>0&&d<3){ const y=ZG.yaw||0, fw=dx*(-Math.sin(y))+dz*(-Math.cos(y)), rt=dx*Math.cos(y)-dz*Math.sin(y); const P=M.prog; const th=.02; if(fw>th) P.f+=fw; else if(fw<-th) P.b-=fw; if(rt>th) P.r+=rt; else if(rt<-th) P.l-=rt; M._renderList(); }
        if(['l','r','f','b'].every(k=>M.prog[k]>=NEED)){ M.stage='portal'; M._showPortal(); M._sfx('chime'); toast('🌀 Ein Portal ist aufgegangen!',3000); setTimeout(()=>{ try{ Tutorial.advance(); }catch(e){} setTimeout(()=>{ try{ M._portalBox(); }catch(e){} },350); },900); }
      } else if(M.stage==='portal'){
        if(Math.hypot(p.x-PX,p.z-PZ)<2.5) M._startCut();
      }
    },
    abort(){ // Tutorial abgebrochen/übersprungen → sofort in den Zoo
      if(!M.on) return; M._end(true); },
    // ── Zwischensequenz ──
    _startCut(){
      if(M.cut) return; M.stage='cut'; ZG._meadowCut=true; try{ ZG.joy.on=false; }catch(e){}
      const ov=document.getElementById('tut-overlay'); if(ov) ov.style.display='none';
      const av=(window.ZDrone&&ZDrone._avatar)?ZDrone._avatar():null; const p=ZG.pl;
      const d=V3(PX-p.x,0,PZ-p.z).normalize(); const c1=V3(p.x-d.x*7,8,p.z-d.z*7);
      M.cut={phase:'A',t0:performance.now(),av,s0:V3(p.x,0,p.z),eye:V3(p.x,p.y,p.z),d,c1,R0:Math.hypot(c1.x-PX,c1.z-PZ),th0:Math.atan2(c1.x-PX,c1.z-PZ),fovIn:true,tele:false,_ov:M._mkOverlay()};
      ZG.pitch=0; M._sfx('whoosh');
    },
    _mkOverlay(){ const o=document.createElement('div'); o.id='zmeadow-fx'; o.style.cssText='position:fixed;inset:0;z-index:9691;pointer-events:none;opacity:0'; o.innerHTML='<div id="zmf-sw" style="position:absolute;left:50%;top:50%;width:230vmax;height:230vmax;margin:-115vmax 0 0 -115vmax;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(10,40,140,.0) 0deg 9deg,rgba(90,170,255,.55) 9deg 18deg,rgba(220,245,255,.4) 18deg 20deg);-webkit-mask:radial-gradient(circle,transparent 4%,#000 38%,#000 60%,transparent 70%);mask:radial-gradient(circle,transparent 4%,#000 38%,#000 60%,transparent 70%);mix-blend-mode:screen"></div><div id="zmf-wh" style="position:absolute;inset:0;background:radial-gradient(circle,#fff,#bfe3ff);opacity:0"></div>'; document.body.appendChild(o); return o; },
    cam(){
      const C=M.cut; if(!C||!M.on) return; const now=performance.now(), t=(now-C.t0)/1000, cam=ZG.cam, av=C.av, ov=C._ov, sw=ov&&ov.querySelector('#zmf-sw'), wh=ov&&ov.querySelector('#zmf-wh'), cv=ZG.renderer.domElement;
      const T_RISE=1.3, T_END=5.4, T_B=4.4;
      if(C.phase==='A'){
        const ctr=V3(PX,PY,PZ);
        // Figur: läuft zum Portal, schrumpft und wird hineingesogen
        if(av){ const w=sm(t/1.6); av.position.set(C.s0.x+(PX-C.s0.x)*w*.82,.3,C.s0.z+(PZ-C.s0.z)*w*.82); av.rotation.y=Math.atan2(C.d.x,C.d.z); const k=sm((t-1.5)/1.9); const sc=1-k; av.scale.setScalar(Math.max(.001,sc)); if(k>0){ av.position.x+= (PX-av.position.x)*k; av.position.z+=(PZ-av.position.z)*k; av.position.y=.3+(PY-.3)*k; av.rotation.y+=k*14; } }
        let lookAt, pos, roll=0;
        if(t<T_RISE){ const e=sm(t/T_RISE); pos=C.eye.clone().lerp(C.c1,e); const a=av?av.position.clone().add(V3(0,1,0)):C.s0; const fwd=C.eye.clone().add(C.d.clone().multiplyScalar(5)); lookAt=fwd.lerp(a.clone().lerp(ctr,.35),e); }
        else { const u=Math.min(1,(t-T_RISE)/(T_END-T_RISE)), e=sm(u), R=C.R0*(1-e)+2.4*e, H=C.c1.y*(1-e)+PY*e, th=C.th0+Math.PI*5*e; pos=V3(PX+Math.sin(th)*R,H,PZ+Math.cos(th)*R); lookAt=ctr; roll=Math.PI*5*e; }
        cam.position.copy(pos); cam.lookAt(lookAt); cam.rotateZ(roll);
        const b=sm((t-2)/3.2); cv.style.filter=b>0?'blur('+(b*16).toFixed(1)+'px) saturate('+(1+b*.8).toFixed(2)+')':''; if(ov){ ov.style.opacity=String(Math.min(.9,b*1.1)); if(sw) sw.style.transform='rotate('+(t*220)+'deg) scale('+(1+b*.3)+')'; if(wh) wh.style.opacity=String(sm((t-4.7)/.7)); }
        if(t>=T_END&&!C.tele){ C.tele=true; M._teleport(); }
      } else if(C.phase==='B'){
        const tt=(now-C.tB)/1000, u=Math.min(1,tt/T_B), ctr=V3(SPX,PY,SPZ-6);
        if(av){ const k=sm((tt-.3)/1.8); av.scale.setScalar(Math.max(.001,k)); const w=sm((tt-.6)/2.2); av.position.set(SPX,.3+(PY-.3)*(1-k),SPZ-6+6*w); av.rotation.y=(1-k)*14+Math.PI; }
        let pos,roll=0; const e1=sm(tt/2.6), e2=sm((tt-2.4)/(T_B-2.4));
        const R=2.4+(8.5-2.4)*e1, H=PY+(7.5-PY)*e1, th=Math.PI*4*(1-e1); pos=V3(SPX+Math.sin(th)*R,H,(SPZ-6)+Math.cos(th)*R); roll=Math.PI*4*(1-e1);
        cam.position.copy(pos); cam.lookAt(ctr.clone().lerp(V3(SPX,1.2,SPZ-3),e1)); cam.rotateZ(roll);
        if(e2>0){ const q0=cam.quaternion.clone(), qe=new THREE.Quaternion(); cam.position.lerp(V3(SPX,1.7,SPZ),e2); cam.quaternion.copy(q0.slerp(qe,e2)); }
        const b=1-sm(tt/2.8); cv.style.filter=b>.01?'blur('+(b*16).toFixed(1)+'px)':''; if(ov){ ov.style.opacity=String(Math.max(0,b*.9)); if(sw) sw.style.transform='rotate('+(-tt*180)+'deg)'; if(wh) wh.style.opacity=String(Math.max(0,1-tt/.8)); }
        if(M.portal2) M.portal2.material.opacity=Math.max(0,1-sm((tt-2.4)/1.2));
        if(u>=1) M._end(false);
      }
    },
    _teleport(){
      const C=M.cut; ZG.pl.x=SPX; ZG.pl.z=SPZ; ZG.pl.y=1.7; ZG.yaw=0; ZG.pitch=0;
      if(M.portal){ ZG.scene.remove(M.portal); M.portal=null; } if(M.grp) M.grp.visible=false;
      const p2=mkPortal(7.2); p2.position.set(SPX,PY,SPZ-6); ZG.scene.add(p2); M.portal2=p2; M._pt2=performance.now();
      C.phase='B'; C.tB=performance.now(); M._sfx('chime');
    },
    _end(abortNow){
      const was=M.cut; M.on=false; cancelAnimationFrame(M._raf); M.cut=null; ZG._meadowCut=false; ZG._meadowActive=false; M.stage='walk';
      try{ ZG.renderer.domElement.style.filter=''; }catch(e){}
      if(was&&was._ov) was._ov.remove(); document.querySelectorAll('#zmeadow-fx').forEach(e=>e.remove());
      M._killFx(); if(M.portal){ ZG.scene.remove(M.portal); M.portal=null; } if(M.portal2){ ZG.scene.remove(M.portal2); M.portal2=null; }
      try{ if(window.ZDrone&&!ZDrone.on) ZDrone._rm(); else if(window.ZDrone&&ZDrone.on) ZDrone.pos=null; }catch(e){}
      if(M.grp){ ZG.scene.remove(M.grp); M.grp.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); M.grp=null; }
      ZG.pl.x=SPX; ZG.pl.z=SPZ; ZG.pl.y=1.7; ZG.yaw=0; ZG.pitch=0;
      const ov=document.getElementById('tut-overlay'); if(ov) ov.style.display='';
      if(!abortNow){ toast('✨ Willkommen in deinem Zoo!',3000); setTimeout(()=>{ try{ if(typeof Tutorial!=='undefined'&&Tutorial._active) Tutorial.advance(); }catch(e){} },300); }
    }
  };
})();

/* ZMap (v773) — 🗺️ Grosse 3D-Karte: Klick auf die Mini-Karte → Blick von oben, Klick irgendwohin → hinbeamen */
(function(){
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.renderer&&ZG.scene&&ZG.pl&&typeof THREE!=='undefined'); }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive||ZG._coasterRide||(window.ZCoaster2&&ZCoaster2.ride)||(window.ZCoaster&&ZCoaster.ride)); }catch(e){ return false; } };
  const R=215, BASE=[['⛩️ Gondel',0,0],['🚪 Eingang',0,62],['🎪 Zirkus',40,48],['🎢 Mega-Achterbahn',140,-35]];
  const pois=()=>{ const a=[BASE[0],BASE[1]];
    try{ if(window.ZCircus&&ZCircus.state&&ZCircus.state()) a.push(BASE[2]); }catch(e){}
    try{ if(window.ZCoaster2&&ZCoaster2.state&&ZCoaster2.state()) a.push(BASE[3]); }catch(e){}
    const gate={'Zucht-Maschine':'zucht','Sammlungs-Terminal':'terminal'};
    try{ ZG._mapPois().forEach(p=>{ if(gate[p.n]&&typeof rebHas==='function'&&!rebHas(gate[p.n])) return; if(p.n==='Würfel-Maschine'&&!(ZS.zoo&&ZS.zoo.upg&&ZS.zoo.upg.dice_license)) return; if(p.n==='Kehrmaschine'&&!(window.ZSweeper&&ZSweeper.on)&&false) return; a.push([p.ic+' '+p.n,p.x,p.z]); }); }catch(e){}
    return a; };
  const K=window.ZMap={ el:null, cam:null,
    open(){
      if(K.el||!ready()) return; if(busy()){ try{ ZP.toast('🗺️ Die Karte geht gerade nicht.',2000); }catch(e){} return; }
      const rd=ZG.renderer, cv=rd.domElement, W=cv.width, H=cv.height, asp=W/H;
      const hw=asp>=1?R*asp:R, hh=asp>=1?R:R/asp; const cam=new THREE.OrthographicCamera(-hw,hw,hh,-hh,1,2000); cam.position.set(0,700,0); cam.up.set(0,0,-1); cam.lookAt(0,0,0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); K.cam=cam;
      const sc=ZG.scene, fog=sc.fog, wtint=document.getElementById('zw-tint'); sc.fog=null;
      const hid=[], restore=[]; try{ sc.traverse(o=>{ if(!o.visible) return; let hide=false;
        if(o.isSprite) hide=true; /* v883: Schilder/Wolken-Sprites weg – die Karte beschriftet selbst */
        else if(o.isMesh&&o.material&&o.material.color){ const c=o.material.color, gt=o.geometry&&o.geometry.type, wp=new THREE.Vector3(); try{ o.getWorldPosition(wp); }catch(e){}
          if(gt==='SphereGeometry'&&wp.y>18&&c.r>.85&&c.g>.85&&c.b>.85) hide=true; /* Wolken (weisse Flächen) */
          else if((gt==='CircleGeometry'||gt==='RingGeometry')&&wp.y<1.2&&c.b>c.r+.1&&c.b>.55) hide=true; /* Seen/Teiche */
          else if(gt==='CircleGeometry'&&wp.y<1.2){ try{ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius*o.scale.x<=16) hide=true; }catch(e){} } /* Teiche mit Textur */ }
        if(hide){ hid.push(o); o.visible=false; }
        else if(o.isMesh&&o.geometry&&o.material&&o.material.map&&o.geometry.type==='CircleGeometry'){ /* Boden: Seen sind in die Textur gemalt → Karte ohne Textur, einfarbig */
          try{ if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius*o.scale.x>300){ const m=o.material, mp=m.map, cl=m.color.getHex(); m.map=null; m.color.setHex(0x3f8f3a); m.needsUpdate=true; restore.push(()=>{ m.map=mp; m.color.setHex(cl); m.needsUpdate=true; }); } }catch(e){} }
        if(o.isMesh&&o.geometry&&o.geometry.type==='LatheGeometry'&&o.material&&o.material.color&&o.material.color.r>.9&&o.material.color.g>.9&&o.material.color.b>.9){ hid.push(o); o.visible=false; } }); }catch(e){}
      const old=rd.getRenderTarget(); let ok=true;
      const o=document.createElement('div'); o.id='zmap'; o.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:10003;background:#0a1a0a;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:none';
      const sc0=Math.min(1,1280/Math.max(W,H)); const c=document.createElement('canvas'); c.width=Math.round(W*sc0); c.height=Math.round(H*sc0); c.style.cssText='width:100%;height:100%;object-fit:contain;cursor:crosshair'; o.appendChild(c);
      try{ rd.render(sc,cam); c.getContext('2d').drawImage(cv,0,0,c.width,c.height); }catch(e){ ok=false; }
      sc.fog=fog; hid.forEach(h=>h.visible=true); restore.forEach(f=>{ try{ f(); }catch(e){} }); try{ rd.setRenderTarget(old); }catch(e){}
      if(!ok){ try{ ZP.toast('🗺️ Karte konnte nicht geladen werden.',2500); }catch(e){} return; }
      const top=document.createElement('div'); top.style.cssText='position:absolute;top:12px;left:10px;right:130px;text-align:left;line-height:1.25;color:#fff;font:900 1rem Arial;text-shadow:0 2px 6px #000;pointer-events:none'; top.innerHTML='🗺️ Zoo-Karte <span style="font-weight:600;font-size:.78rem;opacity:.85">– tippe einen Ort in der Liste unten (oder irgendwohin), um dich hinzubeamen</span>'; o.appendChild(top);
      const x=document.createElement('button'); x.textContent='✕ Schliessen'; x.style.cssText='position:absolute;top:10px;right:12px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.4);color:#fff;border-radius:20px;padding:7px 14px;font-size:.8rem;cursor:pointer'; x.onclick=e=>{ e.stopPropagation(); K.close(); }; o.appendChild(x);
      const mk=document.createElement('div'); mk.style.cssText='position:absolute;inset:0;pointer-events:none'; o.appendChild(mk); K.mk=mk;
      document.body.appendChild(o); K.el=o; K.c=c; K._marks();
      c.addEventListener('click',ev=>K._click(ev)); document.addEventListener('keydown',K._key);
      window.addEventListener('resize',K._marks);
    },
    _key(e){ if(e.key==='Escape'||e.code==='KeyM') K.close(); },
    // Bildschirm-Position (innerhalb von c, object-fit:contain) ⇄ Welt
    _rect(){ const c=K.c, r=c.getBoundingClientRect(), a=c.width/c.height, ra=r.width/r.height; let w=r.width,h=r.height,l=r.left,t=r.top; if(ra>a){ w=h*a; l+=(r.width-w)/2; } else { h=w/a; t+=(r.height-h)/2; } return {l,t,w,h}; },
    _w2s(x,z){ const q=K._rect(), v=new THREE.Vector3(x,0,z).project(K.cam); return {x:q.l+(v.x+1)/2*q.w, y:q.t+(1-v.y)/2*q.h}; },
    _s2w(px,py){ const q=K._rect(), nx=(px-q.l)/q.w*2-1, ny=1-(py-q.t)/q.h*2; if(Math.abs(nx)>1||Math.abs(ny)>1) return null; const v=new THREE.Vector3(nx,ny,0).unproject(K.cam); return {x:v.x,z:v.z}; },
    _marks(){
      if(!K.el) return; const mk=K.mk; mk.innerHTML='';
      const add=(x,z,html,css)=>{ const p=K._w2s(x,z); const d=document.createElement('div'); d.style.cssText='position:absolute;left:'+p.x+'px;top:'+p.y+'px;transform:translate(-50%,-50%);white-space:nowrap;font:800 '+(innerWidth<700?'.72':'.85')+'rem Arial;color:#fff;text-shadow:0 1px 4px #000,0 0 6px #000;'+(css||''); d.innerHTML=html; mk.appendChild(d); };
      /* v884: Orte als Symbol (antippbar) + Legende unten – keine überlappenden Texte */
      const small=innerWidth<900||innerHeight<520; const ps=pois();
      ps.forEach(p=>{ const ic=String(p[0]).split(' ')[0]; add(p[1],p[2],'<span style="font-size:'+(small?'1.35':'1.5')+'rem;filter:drop-shadow(0 1px 3px #000)">'+ic+'</span>'); });
      try{ let lg=document.getElementById('zmap-legend'); if(lg) lg.remove(); lg=document.createElement('div'); lg.id='zmap-legend'; lg.style.cssText='position:absolute;left:8px;right:8px;bottom:6px;background:rgba(0,0,0,.6);border-radius:10px;padding:5px 9px;color:#fff;font:700 '+(small?'.62':'.72')+'rem Arial;line-height:1.5;text-align:center;pointer-events:auto'; ps.forEach((p,i)=>{ const sp=document.createElement('span'); sp.textContent=p[0]; sp.style.cssText='cursor:pointer;display:inline-block;padding:3px 7px;margin:1px 2px;border-radius:8px;background:rgba(255,255,255,.1)'; sp.onclick=ev=>{ ev.stopPropagation(); K._tp(p[1],p[2],true); }; lg.appendChild(sp); }); lg.addEventListener('click',ev=>ev.stopPropagation()); K.el.appendChild(lg); }catch(e){}
      /* v883: Zoos – meiner + die der Mitspieler (mit Namen), keine Einzel-Gehege/Punkte */
      try{ const me=ZG._slotEncPos(typeof ZS.mySlot==='number'?ZS.mySlot:0).center; add(me.x,me.z,'🏠 Mein Zoo','color:#9dff9d;font-size:.78rem'); }catch(e){}
      try{ const seen={}; const all=Object.assign({},ZG.otherPl||{},(window.ZBots&&ZBots.encMap&&ZBots.encMap())||{});
        Object.keys(all).forEach(k=>{ const op=all[k]; if(!op||typeof op.slotIdx!=='number'||op.slotIdx===ZS.mySlot||seen[op.slotIdx]) return; seen[op.slotIdx]=1; const ce=ZG._slotEncPos(op.slotIdx).center; add(ce.x,ce.z,'🏠 '+(op.name||k),'color:'+((op.color&&/^#?[0-9a-fA-F]{6}$/.test(op.color))?(op.color[0]==='#'?op.color:'#'+op.color):'#ffd54f')+';font-size:.78rem'); }); }catch(e){}
      /* Beschriftungen nicht übereinanderlegen */
      try{ const rs=[]; [...mk.children].forEach(d=>{ let r=d.getBoundingClientRect(), dy=0, n=0; const hit=()=>rs.some(q=>!(r.right<q.left||r.left>q.right||r.bottom+dy<q.top||r.top+dy>q.bottom)); while(n<8&&hit()){ dy+=(n%2?-1:1)*Math.ceil((n+1)/2)*(r.height+1); n++; } if(dy) d.style.top=(parseFloat(d.style.top)+dy)+'px'; rs.push({left:r.left,right:r.right,top:r.top+dy,bottom:r.bottom+dy}); }); }catch(e){}
      add(ZG.pl.x,ZG.pl.z,'<div style="transform:rotate('+(-ZG.yaw*180/Math.PI+180)+'deg);font-size:1.5rem;color:#FFD700;filter:drop-shadow(0 0 4px #000)">⬆️</div><div style="color:#FFD700;text-align:center">Du</div>','z-index:2');
    },
    _tp(tx,tz,near){
      if(ZG.carrying){ try{ ZP.toast('🐾 Du trägst noch ein Tier!',2500); }catch(e){} return; }
      const rr=Math.hypot(tx,tz), lim=(ZG.WR||210)-4; if(rr>lim){ tx*=lim/rr; tz*=lim/rr; }
      ZG.pl.x=tx; ZG.pl.z=tz+(near?3:0); try{ ZG.pl.y=1.7; ZG.vy=0; }catch(e){} try{ ZG._recentlyBeamedAt=Date.now(); }catch(e){}
      K.close(); try{ ZP.toast('✨ Hingebeamt!',1500); }catch(e){}
    },
    _click(ev){
      if(ZG.carrying){ try{ ZP.toast('🐾 Du trägst noch ein Tier!',2500); }catch(e){} return; }
      const w=K._s2w(ev.clientX,ev.clientY); if(!w) return; let tx=w.x,tz=w.z, bestPx=(innerWidth<900?44:34), hit=false;
      const cand=[]; pois().forEach(p=>cand.push([p[1],p[2]]));
      try{ cand.push([0,0]); const c0=ZG._slotEncPos(typeof ZS.mySlot==='number'?ZS.mySlot:0).center; cand.push([c0.x,c0.z]); Object.values(Object.assign({},ZG.otherPl||{},(window.ZBots&&ZBots.encMap&&ZBots.encMap())||{})).forEach(o=>{ if(o&&typeof o.slotIdx==='number'){ const e=ZG._slotEncPos(o.slotIdx).center; cand.push([e.x,e.z]); } }); }catch(e){}
      cand.forEach(c=>{ const q=K._w2s(c[0],c[1]), d=Math.hypot(q.x-ev.clientX,q.y-ev.clientY); if(d<bestPx){ bestPx=d; tx=c[0]; tz=c[1]; hit=true; } });
      K._tp(tx,tz,hit);
    },
    close(){ if(!K.el) return; K.el.remove(); K.el=null; document.removeEventListener('keydown',K._key); window.removeEventListener('resize',K._marks); }
  };
  const hook=()=>{ const m=document.getElementById('mmap'); if(!m||m._zm) return; m._zm=1; m.style.pointerEvents='auto'; m.style.cursor='pointer'; m.title='Grosse Karte'; m.addEventListener('click',e=>{ e.stopPropagation(); K.open(); }); };
  setInterval(()=>{ try{ hook(); }catch(e){} },1500);
})();

/* ZSweeper (v773) — 🧹 Kehrmaschine: 10 % Guthaben, 10 Min, 15 m/s, Gas/Bremse, Einsaugen, Rächen (5 %) */
(function(){
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  const K=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const vib=p=>{ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const me=()=>{ try{ return K(ZS.player); }catch(e){ return ''; } };
  const isTouch=()=>{ try{ return matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches; }catch(e){ return false; } };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive||ZG._coasterRide||(window.ZCoaster2&&ZCoaster2.ride)||(window.ZCoaster&&ZCoaster.ride)); }catch(e){ return false; } };
  const PC=.10, DUR=600000, SPEED=15, SUCK=15000, REV_PC=.05;
  const S=window.ZSweeper={ on:false, until:0, v:0, gas:false, brk:false, all:{}, seen:{}, hitCd:{}, rev:null, _inited:false,
    init(){
      if(S._inited) return; const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return; S._inited=true;
      try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){}
      r.ref('zoo_sweeper').on('value',s=>{ const v=s.val()||{}; const first=!S._got; S._got=true; const now=tn();
        Object.keys(v).forEach(k=>{ const e=v[k]; if(!e||e.until<=now) return; const id=k+'_'+e.at; if(S.seen[id]) return; S.seen[id]=1; if(!first&&k!==me()&&now-e.at<20000) S._banner('🧹 '+e.name+' ist Kehrmaschine geworden!'); });
        S.all=v; });
      r.ref('zoo_sweeper_hit/'+me()).on('value',s=>{ const v=s.val(); if(v&&tn()-v.at<8000&&!S.seen['h'+v.at]){ S.seen['h'+v.at]=1; S._sucked(v.from); } });
      r.ref('zoo_sweeper_kill/'+me()).on('value',s=>{ const v=s.val(); if(v&&tn()-v.at<20000&&!S.seen['k'+v.at]){ S.seen['k'+v.at]=1; if(S.on) S._licenseGone(v.by); } });
      setInterval(S._slow,500); S._loop();
    },
    // ── Kauf ──
    buy(){
      const z=ZS.zoo; if(!z) return;
      if(S.on){ toast('🧹 Du bist schon Kehrmaschine!',2000); return; }
      if(ZG.carrying){ toast('🐾 Du trägst noch ein Tier!',2500); return; }
      if(busy()){ toast('🧹 Jetzt gerade nicht möglich.',2000); return; }
      const cost=Math.floor(bal()*PC); if(bal()<10||z.mt<cost){ toast('❌ Zu wenig MT!'); return; }
      z.mt-=cost; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){}
      try{ ZP._updShopBal&&ZP._updShopBal(); }catch(e){}
      try{ ZP.close('shop'); }catch(e){}
      S.start(tn()+DUR,true);
    },
    start(until,announce){
      S.on=true; S.until=until; S.v=0; S._hud(true);
      const r=RT(); if(r&&announce){ try{ r.ref('zoo_sweeper/'+me()).set({name:ZS.player,until,at:tn()}); r.ref('zoo_sweeper/'+me()).onDisconnect().remove(); }catch(e){} }
      big('🧹 KEHRMASCHINE!','#ffd54f',2200); toast(isTouch()?'🧹 Unten rechts: Gas & Bremse · Joystick lenkt':'🧹 W = Gas · S = Bremse · A/D lenken',5000);
      try{ ZG.pl.y=1.7; }catch(e){}
    },
    stop(msg){
      if(!S.on) return; S.on=false; S.v=0; S.gas=S.brk=false; S._hud(false); const r=RT(); try{ r&&r.ref('zoo_sweeper/'+me()).remove(); }catch(e){}
      if(msg) toast(msg,3500);
    },
    // ── Fahren (wird aus ZG._move aufgerufen) ──
    move(dt){
      dt=Math.min(.1,dt); const k=ZG.keys||{}; const gas=S.gas||k.KeyW||k.ArrowUp, brk=S.brk||k.KeyS||k.ArrowDown;
      let st=0; if(k.KeyD||k.ArrowRight) st+=1; if(k.KeyA||k.ArrowLeft) st-=1; try{ if(ZG.joy&&ZG.joy.on) st+=ZG.joy.dx||0; }catch(e){} st=Math.max(-1,Math.min(1,st));
      if(brk) S.v=Math.max(0,S.v-45*dt); else if(gas) S.v=Math.min(SPEED,S.v+11*dt); else S.v=Math.max(0,S.v-5*dt);
      ZG.yaw-=st*2.1*dt*(.35+.65*Math.min(1,S.v/6));
      const p=ZG.pl; p.x+=-Math.sin(ZG.yaw)*S.v*dt; p.z+=-Math.cos(ZG.yaw)*S.v*dt;
      const lim=(ZG.WR||210)-3, rr=Math.hypot(p.x,p.z); if(rr>lim){ p.x*=lim/rr; p.z*=lim/rr; S.v*=.5; }
    },
    _slow(){
      try{
        if(S.on){ const left=S.until-tn(); if(left<=0){ S.stop('🧹 Deine Kehrmaschinen-Zeit ist um.'); return; }
          const h=document.getElementById('zsw-hud'); if(h){ const m=Math.floor(left/60000), s=Math.floor(left/1000)%60; h.innerHTML='🧹 Kehrmaschine · '+m+':'+String(s).padStart(2,'0')+' · '+Math.round(S.v*3.6)+' km/h'; }
          // einsaugen
          const now=tn(), r=RT(); if(S.v>1.5&&r){ Object.values(ZG.otherPl||{}).forEach(op=>{ const k=K(op.name); if(!op.name||k===me()) return; if(Math.hypot(op.x-ZG.pl.x,op.z-ZG.pl.z)<3.2&&(!S.hitCd[k]||now-S.hitCd[k]>25000)){ S.hitCd[k]=now; try{ r.ref('zoo_sweeper_hit/'+k).set({from:ZS.player,at:now}); }catch(e){} toast('🧹 '+op.name+' eingesaugt!',2000); vib([80,40,80]); big('🌀 EINGESAUGT','#7fd1ff',1200); S._tone(300,90,.45); } }); }
        }
      }catch(e){}
    },
    _loop(){ const f=()=>{ try{ S._dress(); }catch(e){} requestAnimationFrame(f); }; requestAnimationFrame(f); },
    // ── Optik bei anderen Spielern ──
    _model(){
      const g=new THREE.Group(); g.userData.zsw=1; const M=(c)=>new THREE.MeshBasicMaterial({color:c});
      const body=new THREE.Mesh(new THREE.BoxGeometry(1.5,.8,2.6),M(0xffc107)); body.position.y=.75; g.add(body);
      const cab=new THREE.Mesh(new THREE.BoxGeometry(1.2,.7,1.1),M(0x37474f)); cab.position.set(0,1.45,-.35); g.add(cab);
      const win=new THREE.Mesh(new THREE.BoxGeometry(1.0,.45,.05),M(0x81d4fa)); win.position.set(0,1.5,.22); g.add(win);
      [[-.8,-.9],[.8,-.9],[-.8,.9],[.8,.9]].forEach(p=>{ const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.28,12),M(0x212121)); w.rotation.z=Math.PI/2; w.position.set(p[0],.38,p[1]); g.add(w); });
      const br=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,1.5,10),M(0xe53935)); br.rotation.z=Math.PI/2; br.position.set(0,.34,1.55); g.add(br); g.userData.brush=br;
      const bc=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),M(0xff6d00)); bc.position.set(0,1.95,-.4); g.add(bc); g.userData.beacon=bc; try{ if(window.ZLife){ bc.add(ZLife.halo(0xff9800,2.4,.85)); } }catch(e){}
      g.scale.setScalar(1.25); return g;
    },
    _dress(){
      const now=tn(), t=performance.now()/1000;
      Object.keys(ZG.otherM||{}).forEach(n=>{
        const m=ZG.otherM[n]; if(!m) return; const e=S.all[K(n)]; const act=!!(e&&e.until>now); let sw=m.userData._zsw;
        if(act&&!sw){ sw=S._model(); m.add(sw); m.userData._zsw=sw; m.children.forEach(c=>{ if(c!==sw&&!(c.isSprite&&c.position.y>2)){ c.userData._zwas=c.visible; c.visible=false; } }); }
        if(act&&sw){ const op=(ZG.otherPl||{})[n]; if(op&&op._heading!=null) sw.rotation.y=op._heading-m.rotation.y; if(sw.userData.brush) sw.userData.brush.rotation.x=t*14; if(sw.userData.beacon) sw.userData.beacon.visible=Math.sin(t*10)>0; m.children.forEach(c=>{ if(c!==sw&&!c.userData._keep&&!(c.isSprite&&c.position.y>2)&&c.visible) c.visible=false; }); }
        if(!act&&sw){ m.remove(sw); m.userData._zsw=null; m.children.forEach(c=>{ c.visible=true; }); }
      });
    },
    // ── Eingesaugt / Rächen ──
    _sucked(from){
      if(S.on) return; /* v928: Einsaugen gilt für alle, auch ohne Rebirth */ try{ if(ZG.carrying) ZG._dropCarried(from); }catch(e){}
      const end=Date.now()+SUCK; try{ ZG._slapStunEnd=end; ZG._stunType='suck'; }catch(e){}
      S._tone(120,500,.5); vib([250,70,250]); big('🌀 EINGESAUGT!','#7fd1ff',1800);
      S.rev={from,till:end+45000,done:false}; S._revUI(from,end);
    },
    _revUI(from,end){
      const old=document.getElementById('zsw-rev'); if(old) old.remove();
      const o=document.createElement('div'); o.id='zsw-rev'; o.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:10004;background:rgba(10,20,40,.94);border:2px solid #7fd1ff;border-radius:16px;padding:14px 18px;color:#fff;font-family:Arial,sans-serif;text-align:center;max-width:90vw;box-shadow:0 0 30px rgba(80,180,255,.5)';
      document.body.appendChild(o);
      const tick=()=>{ if(!document.body.contains(o)) return; const w=Math.ceil((end-Date.now())/1000), cost=Math.floor(bal()*REV_PC);
        const stillOn=(S.all[K(from)]&&S.all[K(from)].until>tn());
        if(w>0){ o.innerHTML='<div style="font-weight:900;color:#7fd1ff;font-size:1rem">🌀 Du wurdest eingesaugt von '+from+'!</div><div style="margin-top:6px;font-size:.85rem">Du musst noch <b>'+w+' s</b> warten …</div>'; }
        else if(!stillOn||S.rev.done||Date.now()>S.rev.till){ o.remove(); return; }
        else { o.innerHTML='<div style="font-weight:900;color:#ffd54f;font-size:1rem">Frei! 😈 Willst du dich rächen?</div><div style="font-size:.74rem;opacity:.8;margin:6px 0">Du zahlst 5 % deines Guthabens ('+fmt(cost)+' MT) — dafür wird <b>'+from+'</b> die Kehrmaschinen-Lizenz abgezogen.</div><button id="zsw-rb" style="background:linear-gradient(135deg,#e74c3c,#a93226);border:none;color:#fff;font-weight:900;padding:9px 22px;border-radius:50px;cursor:pointer;margin-right:6px">😈 Rächen</button><button id="zsw-no" style="background:rgba(255,255,255,.15);border:none;color:#fff;padding:9px 14px;border-radius:50px;cursor:pointer">Nein</button>';
          o.querySelector('#zsw-rb').onclick=()=>S.revenge(from,o); o.querySelector('#zsw-no').onclick=()=>{ S.rev.done=true; o.remove(); }; }
        setTimeout(tick,w>0?500:3000); };
      tick();
    },
    revenge(from,o){
      const z=ZS.zoo, cost=Math.floor(bal()*REV_PC), r=RT(); if(!z||!r) return;
      if(z.mt<cost){ toast('❌ Zu wenig MT!'); return; }
      z.mt-=cost; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){}
      S.rev.done=true; if(o) o.remove();
      try{ r.ref('zoo_sweeper_kill/'+K(from)).set({by:ZS.player,at:tn()}); r.ref('zoo_sweeper/'+K(from)).remove(); }catch(e){}
      toast('😈 Rache! '+from+' wurde die Lizenz abgezogen. (−'+fmt(cost)+' MT)',4000); S._tone(500,80,.6);
    },
    _licenseGone(by){
      S.stop(); const o=document.createElement('div'); o.style.cssText='position:fixed;inset:0;z-index:10005;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif;overflow:hidden';
      o.innerHTML='<style>@keyframes zswStamp{0%{transform:scale(4) rotate(-25deg);opacity:0}60%{transform:scale(.9) rotate(-14deg);opacity:1}75%{transform:scale(1.1) rotate(-14deg)}100%{transform:scale(1) rotate(-14deg);opacity:1}}@keyframes zswCard{0%{transform:translateY(-120vh) rotate(8deg)}60%{transform:translateY(6px) rotate(-2deg)}100%{transform:none}}@keyframes zswShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}@keyframes zswFly{to{transform:translate(var(--x),var(--y)) rotate(720deg);opacity:0}}</style>'
        +'<div style="position:relative;animation:zswCard .7s ease-out both"><div style="background:linear-gradient(135deg,#fff8e1,#ffe082);border:4px solid #8d6e63;border-radius:16px;padding:18px 26px;text-align:center;color:#4e342e;min-width:250px"><div style="font-size:.8rem;font-weight:900;letter-spacing:2px">KEHRMASCHINEN-LIZENZ</div><div style="font-size:3rem">🧹🪪</div><div style="font-weight:900">'+(ZS.player||'')+'</div></div>'
        +'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center"><div style="font-weight:900;font-size:2rem;color:#d50000;border:6px solid #d50000;border-radius:10px;padding:4px 14px;background:rgba(255,255,255,.2);animation:zswStamp .5s .8s ease-out both;opacity:0">ENTZOGEN!</div></div></div>'
        +'<div style="position:absolute;bottom:18%;left:0;right:0;text-align:center;color:#fff;font-weight:900;font-size:1.05rem;text-shadow:0 2px 8px #000;animation:zswShake .4s 1.1s 3">'+by+' hat dir die Lizenz abgezogen!</div>';
      for(let i=0;i<18;i++){ const p=document.createElement('div'); p.textContent=['🧹','💥','🪪','✨'][i%4]; const a=Math.random()*6.28, d=200+Math.random()*260; p.style.cssText='position:absolute;left:50%;top:44%;font-size:1.6rem;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;animation:zswFly 1.3s '+(1.0+Math.random()*.3)+'s ease-out both;opacity:1'; o.appendChild(p); }
      document.body.appendChild(o); S._tone(700,60,.7); setTimeout(()=>o.remove(),3600);
    },
    _tone(f0,f1,d){ try{ const A=window.AudioContext||window.webkitAudioContext; const c=S._ac||(S._ac=new A()); const o=c.createOscillator(), g=c.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(f0,c.currentTime); o.frequency.exponentialRampToValueAtTime(f1,c.currentTime+d); g.gain.setValueAtTime(.12,c.currentTime); g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime+d); }catch(e){} },
    _banner(t){
      const b=document.createElement('div'); b.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:10001;background:linear-gradient(135deg,#ffc107,#ff8f00);color:#000;font:900 .9rem Arial;padding:9px 18px;border-radius:30px;box-shadow:0 4px 18px rgba(0,0,0,.5);max-width:92vw;text-align:center;pointer-events:none'; b.textContent=t; document.body.appendChild(b); setTimeout(()=>b.remove(),6000);
    },
    // ── HUD + Pedale ──
    _hud(on){
      ['zsw-hud','zsw-gas','zsw-brk'].forEach(id=>{ const e=document.getElementById(id); if(e) e.remove(); }); S.gas=S.brk=false; if(!on) return;
      const h=document.createElement('div'); h.id='zsw-hud'; h.style.cssText='position:fixed;top:118px;left:50%;transform:translateX(-50%);z-index:9000;background:rgba(0,0,0,.65);border:2px solid #ffc107;color:#ffd54f;font:900 .85rem Arial;padding:5px 14px;border-radius:20px;pointer-events:none'; document.body.appendChild(h);
      if(!isTouch()) return;
      const mk=(id,txt,col,right,key)=>{ const b=document.createElement('div'); b.id=id; b.style.cssText='position:fixed;bottom:22px;right:'+right+'px;width:92px;height:112px;z-index:9001;border-radius:18px;background:rgba(0,0,0,.55);border:4px solid '+col+';color:#fff;font:900 .95rem Arial;display:flex;align-items:center;justify-content:center;text-align:center;user-select:none;-webkit-user-select:none;touch-action:none;box-shadow:0 0 14px '+col; b.textContent=txt;
        const set=v=>{ S[key]=v; b.style.background=v?col.replace('#','#')+'88':'rgba(0,0,0,.55)'; };
        b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); try{ b.setPointerCapture(e.pointerId); }catch(x){} set(true); }); ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>set(false)));
        document.body.appendChild(b); };
      mk('zsw-gas','GAS','#2ecc71',128,'gas'); mk('zsw-brk','BREMSEN','#e74c3c',22,'brk');
    }
  };
  setInterval(()=>{ try{ S.init(); }catch(e){} },2000);
})();

/* ZSfx (v773) — 🎙️ Admin nimmt eigene Sounds auf (Mikro) und ordnet sie Ereignissen zu; alle Spieler hören sie */
(function(){
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const EVENTS=[['walk','👣 Laufen'],['click','👆 Auf etwas klicken'],['jump','🦘 Springen'],['buy','🛒 Etwas kaufen'],['pickup','🎒 Tier aufnehmen'],['placed','🏠 Tier abgesetzt'],['eat','🥟 Essen'],['heart','❤️ Herz verlieren'],['death','💀 Alle Herzen weg'],['slapped','💫 Getroffen (Slap)'],['rebirth','🔄 Rebirth'],['money','💰 Geld bekommen'],['wish','🌟 Wunsch erfüllt'],['coaster','🎢 Achterbahn startet'],['fall','😱 Runterfallen'],['circus','🎪 Zirkus betreten'],['map','🗺️ Per Karte hinbeamen'],['sweeper','🧹 Kehrmaschine startet'],['sucked','🌀 Eingesaugt werden'],['revenge','😈 Rache'],['quiz','🧠 Quiz richtig'],['goal','🎯 Tagesziel geschafft'],['alien','👽 Alien-Event startet'],['abduct','🛸 Vom UFO eingesaugt']];

  // ── 30 fertige, weiche Sounds (selbst erzeugt, nichts schrill) ──
  const BI=(function(){
    const mf=n=>440*Math.pow(2,(n-69)/12);
    const L=[];
    // h = Helfer {t(freq,at,dur,type,vol,lp), n(at,dur,vol,lp,hp), g(freq0,freq1,at,dur,vol,type)}
    const add=(name,len,fn)=>L.push({n:name,len,f:fn});
    // ── kurz ──
    add('💧 Tropfen','kurz',h=>{ h.g(900,380,0,.18,.22,'sine'); });
    add('🫧 Blubb','kurz',h=>{ h.g(260,520,0,.16,.25,'sine'); h.g(300,600,.1,.14,.15,'sine'); });
    add('✨ Sanftes Pling','kurz',h=>{ h.t(mf(84),0,.5,'sine',.2,3000); h.t(mf(96),0,.3,'sine',.05,3000); });
    add('🪵 Holzklopfen','kurz',h=>{ h.g(420,230,0,.1,.3,'triangle'); });
    add('👆 Weiches Klick','kurz',h=>{ h.n(0,.04,.12,1800); h.t(700,0,.06,'sine',.12,2000); });
    add('🎈 Sanfter Pop','kurz',h=>{ h.g(500,160,0,.09,.3,'sine'); });
    add('🔔 Mini-Glocke','kurz',h=>{ h.t(mf(88),0,.9,'sine',.16,3200); h.t(mf(88)*2.76,0,.4,'sine',.035,3200); });
    add('🎹 Marimba-Ton','kurz',h=>{ h.t(mf(72),0,.35,'triangle',.3,1800); h.t(mf(84),0,.12,'sine',.07,2500); });
    add('🪕 Harfen-Zupfer','kurz',h=>{ h.t(mf(76),0,.8,'triangle',.22,2200); });
    add('🪈 Flötenhauch','kurz',h=>{ h.t(mf(79),0,.5,'sine',.2,2200,.12); h.n(0,.5,.015,2400); });
    add('🎼 Daumenklavier','kurz',h=>{ h.t(mf(74),0,.5,'sine',.22,2400); h.t(mf(74)*2,0,.2,'sine',.05,2400); });
    add('☁️ Wattebausch','kurz',h=>{ h.g(160,70,0,.16,.35,'sine'); });
    add('🛎️ Kleiner Gong','kurz',h=>{ h.t(mf(60),0,1.4,'sine',.22,1500); h.t(mf(60)*1.5,0,.8,'sine',.06,1500); });
    add('🐦 Sanfter Zwitscher','kurz',h=>{ h.g(1800,2300,0,.1,.09,'sine'); h.g(2200,1900,.12,.12,.08,'sine'); });
    add('🎐 Windspiel','kurz',h=>{ [88,91,95].forEach((m,i)=>h.t(mf(m),i*.09,.7,'sine',.08,3200)); });
    // ── länger ──
    add('😊 Aufsteigend (Freude)','lang',h=>{ [72,76,79,84].forEach((m,i)=>h.t(mf(m),i*.13,.6,'triangle',.18,2400)); });
    add('😌 Absteigend (sanft)','lang',h=>{ [79,76,72,67].forEach((m,i)=>h.t(mf(m),i*.16,.7,'sine',.2,2000)); });
    add('🏆 Erfolgs-Akkord','lang',h=>{ [60,64,67,72].forEach(m=>h.t(mf(m),0,1.6,'sine',.12,2200)); [72,76].forEach((m,i)=>h.t(mf(m),.3+i*.1,1.2,'triangle',.07,2200)); });
    add('🔔 Glöckchenkette','lang',h=>{ [84,88,86,91,88,93].forEach((m,i)=>h.t(mf(m),i*.15,.8,'sine',.1,3200)); });
    add('🎶 Spieluhr-Melodie','lang',h=>{ [72,76,79,76,74,77,81,77].forEach((m,i)=>h.t(mf(m),i*.28,.7,'triangle',.14,2600)); });
    add('🪽 Harfen-Glissando','lang',h=>{ [60,64,67,72,76,79,84,88].forEach((m,i)=>h.t(mf(m),i*.07,1.1,'triangle',.11,2400)); });
    add('🌊 Wellenrauschen','lang',h=>{ h.sw(0,3.2,.1,500); });
    add('🍃 Sanfter Wind','lang',h=>{ h.sw(0,3.5,.07,300,2); });
    add('🌧️ Regentropfen','lang',h=>{ for(let i=0;i<9;i++) h.g(1000+((i*397)%700),500,i*.22+(i%2)*.06,.16,.1,'sine'); });
    add('🌌 Traumakkord','lang',h=>{ [57,64,69,76].forEach(m=>h.t(mf(m),0,3.4,'sine',.09,1800,.8)); });
    add('🌙 Schlaflied','lang',h=>{ [67,64,67,72,71,67].forEach((m,i)=>h.t(mf(m),i*.4,.9,'sine',.17,1900)); });
    add('🎺 Weiche Fanfare','lang',h=>{ [[67,0],[72,.2],[76,.4],[79,.6]].forEach(a=>h.t(mf(a[0]),a[1],a[1]?.7:.6,'triangle',.14,1500)); h.t(mf(84),.6,1.2,'triangle',.1,1500); });
    add('💎 Kristall-Funkeln','lang',h=>{ for(let i=0;i<8;i++) h.t(mf(90+[0,4,7,12][i%4]),i*.11,.5,'sine',.06,3500); });
    add('🕰️ Tiefer Gong','lang',h=>{ h.t(mf(48),0,3.5,'sine',.3,900); h.t(mf(55),0,2.5,'sine',.1,900); h.t(mf(60),0,1.5,'sine',.05,900); });
    add('🏠 Ding-Dong','lang',h=>{ h.t(mf(79),0,1.1,'sine',.2,2600); h.t(mf(72),.5,1.6,'sine',.2,2600); });
    return L;
  })();
  const NSLOT=30, MAXMS=30000;
  const X=window.ZSfx={ adm(){ try{ const n=String(ZS.player||'').toLowerCase(); return !!(ZS.isAdmin||(typeof ZAdmin!=='undefined'&&ZAdmin._hasAccess)||localStorage.getItem('zoo_secret_admin')===ZS.player||n==='bu:)'||n==='bu:3'); }catch(e){ return false; } }, data:{slots:{},map:{}}, cache:{}, aud:{}, _ld:{}, _lp:{}, _inited:false, _last:{},
    init(){
      const r=RT(); if(r&&!X._listen&&typeof ZS!=='undefined'&&ZS.player){ X._listen=true; r.ref('zoo_sounds/meta').on('value',s=>{ X.data.slots=s.val()||{}; X._pre(); if(X.el) X._draw(); }); r.ref('zoo_sounds/map').on('value',s=>{ X.data.map=s.val()||{}; X._pre(); if(X.el) X._draw(); }); }
      if(X._inited) return; if(typeof ZS==='undefined'||!ZS.player||typeof ZG==='undefined'||!ZG.pl) return; X._inited=true;
      document.addEventListener('pointerdown',e=>{ if(e.target&&e.target.closest&&e.target.closest('button,.ab,.hb,[onclick]')&&!e.target.closest('#zsfx-panel')) X.play('click'); },true);
      let lx=0,lz=0; setInterval(()=>{ try{ const p=ZG.pl; const d=Math.hypot(p.x-lx,p.z-lz); lx=p.x; lz=p.z; if(d>.3&&d<8&&!(ZG._meadowCut)) X.play('walk',420); }catch(e){} },200);
      try{ const o=ZG._applyReceivedSlap; if(o&&!o._zs){ ZG._applyReceivedSlap=function(){ X.play('slapped'); return o.apply(this,arguments); }; ZG._applyReceivedSlap._zs=1; } }catch(e){}
      try{ const o=ZG._placeCarried; if(o&&!o._zs){ ZG._placeCarried=function(){ const had=!!this.carrying; const r=o.apply(this,arguments); if(had) X.play('placed'); return r; }; ZG._placeCarried._zs=1; } }catch(e){}
      const wrap=(obj,name,ev,cond)=>{ try{ const o=obj&&obj[name]; if(typeof o!=='function'||o._zs) return; obj[name]=function(){ let pre; try{ pre=cond&&cond.pre?cond.pre():null; }catch(e){} const r=o.apply(this,arguments); try{ if(!cond||!cond.post||cond.post(pre)) X.play(ev); }catch(e){} return r; }; obj[name]._zs=1; }catch(e){} };
      const mt=()=>{ try{ return ZS.zoo.mt||0; }catch(e){ return 0; } }; const spent={pre:mt,post:p=>mt()<p};
      try{ ['_buyG','_bLuck','_buyPT','_bZ','_buyEgg','_buyEggLuck','_bSlapPack','_bT','_buyGondolaIdx'].forEach(n=>{ wrap(ZP,n,'buy',spent); wrap(ZG,n,'buy',spent); }); }catch(e){}
      wrap(ZP,'_buyFood','eat',spent); wrap(ZG,'_startCarry','pickup');
      try{ if(typeof ZHearts!=='undefined'){ wrap(ZHearts,'hit','heart',{pre:()=>ZHearts.hp,post:p=>ZHearts.hp<p}); wrap(ZHearts,'burn','heart'); wrap(ZHearts,'die','death'); } }catch(e){}
      try{ if(window.ZSweeper){ wrap(ZSweeper,'_sucked','sucked'); wrap(ZSweeper,'revenge','revenge',{post:()=>ZSweeper.rev&&ZSweeper.rev.done}); } }catch(e){}
      try{ if(window.ZMap) wrap(ZMap,'_click','map',{pre:()=>ZG.pl.x+','+ZG.pl.z,post:p=>p!==ZG.pl.x+','+ZG.pl.z}); }catch(e){}
      try{ if(window.ZGoals) wrap(ZGoals,'_finish','goal'); }catch(e){}
      // Zustands-Beobachtung
      let pj=false, prb=null, pmt=null, pfall=false, pcz=false;
      setInterval(()=>{ try{
        const j=!!ZG._jumping; if(j&&!pj) X.play('jump'); pj=j;
        const z=ZS.zoo; if(z){ if(prb!=null&&(z.reb||0)>prb) X.play('rebirth'); prb=z.reb||0; const m=z.mt||0; if(pmt!=null&&m-pmt>Math.max(50,pmt*.02)) X.play('money',2000); pmt=m; }
        const c2=window.ZCoaster2&&ZCoaster2.ride, f=!!(c2&&c2.fall); if(f&&!pfall) X.play('fall'); pfall=f;
        const cz=!!((window.ZCoaster&&ZCoaster.ride)||c2); if(cz&&!pcz) X.play('coaster'); pcz=cz;
      }catch(e){} },100);
      try{ new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.id==='zwish-got') X.play('wish'); })); }).observe(document.body,{childList:true}); }catch(e){}
      document.addEventListener('pointerdown',e=>{ try{ if(e.target&&e.target.id==='zcirc-open') X.play('circus'); }catch(x){} },true);
      try{ const o=window.ZSweeper&&ZSweeper.start; if(o&&!o._zs){ ZSweeper.start=function(){ X.play('sweeper'); return o.apply(this,arguments); }; ZSweeper.start._zs=1; } }catch(e){}
    },

    _actx(){ if(!X._ac2){ try{ X._ac2=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(X._ac2.state==='suspended') X._ac2.resume().catch(()=>{}); return X._ac2; },
    _synth(id){ const i=parseInt(String(id).slice(1),10)-1; const d=BI[i]; if(!d) return; const c=X._actx(); if(!c) return; const out=c.createGain(); out.gain.value=.8; out.connect(c.destination); const t0=c.currentTime+.02;
      const lpf=(f,type)=>{ const b=c.createBiquadFilter(); b.type=type||'lowpass'; b.frequency.value=f; return b; };
      const H={ t(fr,at,dur,type,vol,lp,att){ const o=c.createOscillator(), g=c.createGain(); o.type=type||'sine'; o.frequency.value=fr; const a=att||.012; g.gain.setValueAtTime(0,t0+at); g.gain.linearRampToValueAtTime(vol,t0+at+a); g.gain.exponentialRampToValueAtTime(.0001,t0+at+dur); const f=lpf(lp||2500); o.connect(f); f.connect(g); g.connect(out); o.start(t0+at); o.stop(t0+at+dur+.05); },
        g(f0,f1,at,dur,vol,type){ const o=c.createOscillator(), g=c.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f0,t0+at); o.frequency.exponentialRampToValueAtTime(f1,t0+at+dur); g.gain.setValueAtTime(0,t0+at); g.gain.linearRampToValueAtTime(vol,t0+at+.012); g.gain.exponentialRampToValueAtTime(.0001,t0+at+dur); const f=lpf(2500); o.connect(f); f.connect(g); g.connect(out); o.start(t0+at); o.stop(t0+at+dur+.05); },
        n(at,dur,vol,lp,hp){ const b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*dur)),c.sampleRate), da=b.getChannelData(0); for(let k=0;k<da.length;k++) da[k]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; const g=c.createGain(); g.gain.setValueAtTime(vol,t0+at); g.gain.exponentialRampToValueAtTime(.0001,t0+at+dur); const f=lpf(lp||800); s.connect(f); f.connect(g); g.connect(out); s.start(t0+at); },
        sw(at,dur,vol,lp,slow){ const b=c.createBuffer(1,Math.floor(c.sampleRate*dur),c.sampleRate), da=b.getChannelData(0); for(let k=0;k<da.length;k++) da[k]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; const g=c.createGain(); const f=lpf(lp||500); const m=slow||1; const N=Math.max(2,Math.round(dur*.5*m)); g.gain.setValueAtTime(0,t0+at); for(let k=0;k<N;k++){ const tt=at+(k+.5)*dur/N; g.gain.linearRampToValueAtTime(vol*(k%2?.55:1),t0+tt); } g.gain.linearRampToValueAtTime(0,t0+at+dur); s.connect(f); f.connect(g); g.connect(out); s.start(t0+at); } };
      try{ d.f(H); }catch(e){} },
    // Audio wird einzeln und nur bei Bedarf geladen (Meta = Zeitstempel der Aufnahme)
    _get(n){ const ts=X.data.slots[n]; if(!ts) return Promise.resolve(null); const c=X.aud[n]; if(c&&c.ts===ts) return Promise.resolve(c.u); if(X._ld[n]===ts) return X._lp[n]; const r=RT(); if(!r) return Promise.resolve(null); X._ld[n]=ts; X._lp[n]=r.ref('zoo_sounds/audio/'+n).once('value').then(s=>{ const u=s.val(); if(u){ X.aud[n]={ts,u}; delete X.cache[n]; } return u; }).catch(()=>null); return X._lp[n]; },
    _pre(){ try{ Object.values(X.data.map||{}).forEach(n=>{ if(typeof n!=='string'||n[0]!=='b') X._get(n); }); }catch(e){} },
    play(ev,minGap){
      const n=X.data.map&&X.data.map[ev]; if(!n) return; if(typeof n==='string'&&n[0]==='b'){ const nw=Date.now(); if(minGap&&nw-(X._last[ev]||0)<minGap) return; if(nw-(X._last[ev]||0)<80) return; X._last[ev]=nw; X._synth(n); return; } const c=X.aud[n]; const u=c&&c.ts===X.data.slots[n]?c.u:null; if(!u){ X._get(n); return; }
      const now=Date.now(); if(minGap&&now-(X._last[ev]||0)<minGap) return; if(now-(X._last[ev]||0)<80) return; X._last[ev]=now;
      try{ X._cur=X._cur||{}; const q=X._cur[ev]; if(q&&!q.ended&&!q.paused) return; const a=X.cache[n]||(X.cache[n]=new Audio(u)); const b=a.cloneNode(); b.volume=1; X._cur[ev]=b; try{ const c=X._actx(); if(c){ const src=c.createMediaElementSource(b), g=c.createGain(); g.gain.value=2.0; const cp=c.createDynamicsCompressor(); cp.threshold.value=-8; cp.ratio.value=8; src.connect(g); g.connect(cp); cp.connect(c.destination); } }catch(e){ b.volume=1; } b.play().catch(()=>{}); }catch(e){}
    },
    // ── Admin-Panel ──
    open(){
      if(!X.adm()||X.el) return;
      const o=document.createElement('div'); o.id='zsfx-panel'; o.style.cssText='position:fixed;inset:0;z-index:10006;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:14px'; X.el=o; document.body.appendChild(o);
      X._draw(true);
    },
    close(){ if(X.el){ X.el.remove(); X.el=null; } try{ X._stream&&X._stream.getTracks().forEach(t=>t.stop()); X._dsrc&&X._dsrc.getTracks().forEach(t=>t.stop()); }catch(e){} X._stream=null; },
    _draw(first){
      const o=X.el; if(!o) return; const D=X.data;
      let rows=''; for(let i=1;i<=NSLOT;i++){ const has=!!D.slots[i]; rows+='<div style="display:flex;align-items:center;gap:6px;margin:5px 0;background:rgba(255,255,255,.07);border-radius:10px;padding:6px 8px"><b style="width:62px;font-size:.8rem">Sound '+i+'</b>'
        +'<button data-rec="'+i+'" style="background:'+(X._recN===i?'#e74c3c':'#c0392b')+';border:none;color:#fff;border-radius:8px;padding:6px 10px;font-weight:900;cursor:pointer">'+(X._recN===i?'⏹ Stopp':'🔴 Aufnehmen')+'</button>'
        +'<button data-pl="'+i+'" '+(has?'':'disabled')+' style="background:#2d7;border:none;color:#000;border-radius:8px;padding:6px 10px;font-weight:900;cursor:pointer;opacity:'+(has?1:.35)+'">▶</button>'
        +'<button data-del="'+i+'" '+(has?'':'disabled')+' style="background:rgba(255,255,255,.15);border:none;color:#fff;border-radius:8px;padding:6px 8px;cursor:pointer;opacity:'+(has?1:.35)+'">🗑</button></div>'; }
      let mp=''; EVENTS.forEach(([k,l])=>{ let op='<option value="">— kein Sound —</option>'; for(let i=1;i<=NSLOT;i++) if(D.slots[i]) op+='<option value="'+i+'"'+(String(D.map[k])===String(i)?' selected':'')+'>Sound '+i+' (eigene Aufnahme)</option>'; op+='<optgroup label="Fertige Sounds (weich)">'+BI.map((d,j)=>'<option value="b'+(j+1)+'"'+(String(D.map[k])==='b'+(j+1)?' selected':'')+'>'+d.n+' ('+d.len+')</option>').join('')+'</optgroup>'; mp+='<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:5px 0;font-size:.8rem"><span>'+l+'</span><select data-map="'+k+'" style="background:#1d2540;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:8px;padding:5px">'+op+'</select></div>'; });
      o.innerHTML='<div style="background:linear-gradient(135deg,#1c2040,#11142a);border:1px solid rgba(140,160,255,.45);border-radius:16px;padding:16px;max-width:420px;width:100%;max-height:90vh;overflow-y:auto;color:#fff;font-family:Arial,sans-serif"><div style="display:flex;align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0;font-size:1.05rem">🎙️ Sound-Studio (Admin)</h2><button id="zsfx-x" style="background:none;border:none;color:#fff;font-size:1.3rem;cursor:pointer">✕</button></div>'
        +'<div style="font-size:.72rem;opacity:.75;margin-bottom:8px">Nimm bis zu 30 Sekunden auf. Danach wählst du unten, wann welcher Sound für <b>alle Spieler</b> abgespielt wird.</div><div style="display:flex;gap:6px;margin-bottom:8px"><button data-src="mic" style="flex:1;padding:7px;border-radius:8px;border:2px solid '+(X._src==='dev'?'rgba(255,255,255,.25)':'#7fd1ff')+';background:rgba(255,255,255,.08);color:#fff;font-weight:700;cursor:pointer;font-size:.75rem">🎙️ Mikrofon</button><button data-src="dev" style="flex:1;padding:7px;border-radius:8px;border:2px solid '+(X._src==='dev'?'#7fd1ff':'rgba(255,255,255,.25)')+';background:rgba(255,255,255,.08);color:#fff;font-weight:700;cursor:pointer;font-size:.75rem">🔊 Geräte-Sound</button></div><div id="zsfx-st" style="font-size:.75rem;color:#ffd54f;min-height:1em">'+(X._msg||'')+'</div>'+rows
        +'<div style="font-weight:900;margin:12px 0 4px;font-size:.85rem">🎵 30 fertige Sounds zum Anhören (weich &amp; angenehm)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">'+BI.map((d,j)=>'<button data-bi="'+(j+1)+'" style="text-align:left;background:rgba(255,255,255,.09);border:none;color:#fff;border-radius:8px;padding:6px 8px;font-size:.7rem;cursor:pointer">▶ '+(j+1)+'. '+d.n+'</button>').join('')+'</div>'+'<div style="font-weight:900;margin:12px 0 4px;font-size:.85rem">Wann abspielen?</div>'+mp+'</div>';
      o.querySelector('#zsfx-x').onclick=()=>X.close(); o.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{ X._src=b.dataset.src; X._draw(); });
      o.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>X._rec(+b.dataset.rec)); o.querySelectorAll('[data-bi]').forEach(b=>b.onclick=()=>X._synth('b'+b.dataset.bi));
      o.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{ X._get(+b.dataset.pl).then(u=>{ try{ u&&new Audio(u).play(); }catch(e){} }); });
      o.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ const r=RT(); r&&r.ref('zoo_sounds/meta/'+b.dataset.del).remove(); r&&r.ref('zoo_sounds/audio/'+b.dataset.del).remove(); Object.keys(D.map).forEach(k=>{ if(String(D.map[k])===b.dataset.del) r.ref('zoo_sounds/map/'+k).remove(); }); });
      o.querySelectorAll('[data-map]').forEach(s=>s.onchange=()=>{ const r=RT(); if(!r) return; if(s.value) r.ref('zoo_sounds/map/'+s.dataset.map).set(s.value[0]==='b'?s.value:+s.value); else r.ref('zoo_sounds/map/'+s.dataset.map).remove(); X.play(s.dataset.map); });
    },
    _say(t){ X._msg=t; const e=document.getElementById('zsfx-st'); if(e) e.textContent=t; },
    async _rec(n){
      if(X._recN===n){ try{ X._mr&&X._mr.stop(); }catch(e){} return; } if(X._recN) return;
      try{
        if(!navigator.mediaDevices||!window.MediaRecorder){ X._say('❌ Dieses Gerät kann keine Aufnahme.'); return; }
        let st;
        if(X._src==='dev'){
          if(!navigator.mediaDevices.getDisplayMedia){ X._say('❌ Geräte-Sound geht nur am Computer (Chrome/Edge). Auf Handy/Tablet bitte Mikro nehmen.'); X._draw(); return; }
          X._say('🔊 Wähle gleich den Tab oder Bildschirm und hake „Ton teilen" an …');
          const ds=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true}); ds.getVideoTracks().forEach(t=>t.stop());
          if(!ds.getAudioTracks().length){ ds.getTracks().forEach(t=>t.stop()); X._say('❌ Kein Ton geteilt. Beim Teilen unten „Tab-Audio / Systemton teilen" anhaken.'); X._draw(); return; }
          st=new MediaStream(ds.getAudioTracks()); X._dsrc=ds;
        } else { X._say('🎙️ Mikro wird angefragt … bitte erlauben.'); st=await navigator.mediaDevices.getUserMedia({audio:true}); }
        X._stream=st;
        const chunks=[]; let mr; try{ mr=new MediaRecorder(st,{audioBitsPerSecond:40000}); }catch(e){ mr=new MediaRecorder(st); } X._mr=mr; X._recN=n; X._draw();
        mr.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
        mr.onstop=()=>{ clearTimeout(X._rt); X._recN=0; try{ st.getTracks().forEach(t=>t.stop()); X._dsrc&&X._dsrc.getTracks().forEach(t=>t.stop()); }catch(e){} X._stream=null;
          const bl=new Blob(chunks,{type:mr.mimeType||'audio/webm'}); const fr=new FileReader(); fr.onload=()=>{ const r=RT(); const u=String(fr.result); if(u.length>900000){ X._say('❌ Zu gross, bitte kürzer.'); X._draw(); return; } r&&r.ref('zoo_sounds/audio/'+n).set(u).then(()=>r.ref('zoo_sounds/meta/'+n).set(Date.now())).then(()=>{ X._say('✅ Sound '+n+' gespeichert.'); }).catch(()=>X._say('❌ Speichern fehlgeschlagen.')); X._draw(); }; fr.readAsDataURL(bl); };
        mr.start(); X._say((X._src==='dev'?'🔴 Nimmt Geräte-Sound auf – spiel ihn jetzt ab … ':'🔴 Aufnahme läuft … ')+'(max. 30 s, nochmal tippen = Stopp)'); X._rt=setTimeout(()=>{ try{ mr.stop(); }catch(e){} },MAXMS);
      }catch(e){ X._recN=0; X._say('❌ Mikro nicht erlaubt: '+(e&&e.name||'Fehler')); X._draw(); }
    }
  };
  const hook=()=>{ try{ if(!X.adm()||document.getElementById('hb-sfx')) return; const hl=document.getElementById('hleft'); if(!hl) return; const d=document.createElement('div'); d.className='hb'; d.id='hb-sfx'; d.style.position='relative'; d.innerHTML='<div class="hbb" style="background:rgba(200,60,60,.9)">🎙️</div><div class="hbl">Sounds</div>'; d.onclick=()=>X.open(); const menu=document.getElementById('hb-menu'); hl.insertBefore(d,menu||null); }catch(e){} };
  setInterval(()=>{ try{ X.init(); hook(); }catch(e){} },2000);
})();


/* ZLoginLog (v773) — 📋 Login-Protokoll: jeder Login wird gespeichert, Admin sieht die Liste */
(function(){
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  const K=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
  const dev=()=>{ const u=navigator.userAgent||''; return /iPad/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?(/Mobile/.test(u)?'Android-Handy':'Android-Tablet'):/Mac/.test(u)&&navigator.maxTouchPoints>1?'iPad':/Windows/.test(u)?'Windows-PC':/Mac/.test(u)?'Mac':/Linux/.test(u)?'Linux':'?'; };
  const L=window.ZLoginLog={ el:null, done:false,
    init(){
      if(L.done) return; const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return; L.done=true;
      try{ if(sessionStorage.getItem('zlog_'+ZS.player)) return; sessionStorage.setItem('zlog_'+ZS.player,'1'); }catch(e){}
      try{ const at=Date.now(); r.ref('zoo_loginlog/'+at+'_'+K(ZS.player)).set({name:ZS.player,at,dev:dev(),v:'v795'}); }catch(e){}
    },
    open(){
      if(L.el||!(window.ZSfx&&ZSfx.adm())) return; const r=RT(); if(!r) return;
      const o=document.createElement('div'); L.el=o; o.style.cssText='position:fixed;inset:0;z-index:10006;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:14px';
      o.innerHTML='<div style="background:#141a30;border:1px solid rgba(140,160,255,.45);border-radius:16px;padding:14px;max-width:460px;width:100%;max-height:90vh;overflow-y:auto;color:#fff;font-family:Arial,sans-serif"><div style="display:flex;align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0;font-size:1.05rem">📋 Login-Protokoll</h2><button id="zll-x" style="background:none;border:none;color:#fff;font-size:1.3rem;cursor:pointer">✕</button></div><div id="zll-b" style="font-size:.78rem">Lade …</div></div>';
      document.body.appendChild(o); o.querySelector('#zll-x').onclick=()=>L.close(); o.onclick=e=>{ if(e.target===o) L.close(); };
      r.ref('zoo_loginlog').limitToLast(400).once('value').then(s=>{ const v=s.val()||{}; const arr=Object.values(v).sort((a,b)=>b.at-a.at); const cnt={}, last={}; arr.forEach(e=>{ const k=e.name; cnt[k]=(cnt[k]||0)+1; if(!last[k]) last[k]=e; });
        const fmt=t=>new Date(t).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
        const users=Object.keys(last).sort((a,b)=>last[b].at-last[a].at).map(n=>'<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.08)"><b>'+n+'</b><span style="opacity:.8">'+cnt[n]+'× · zuletzt '+fmt(last[n].at)+' · '+last[n].dev+'</span></div>').join('');
        const list=arr.slice(0,150).map(e=>'<div style="padding:2px 0;opacity:.9">'+fmt(e.at)+' · <b>'+e.name+'</b> · '+(e.dev||'?')+'</div>').join('');
        const b=o.querySelector('#zll-b'); if(b) b.innerHTML='<div style="font-weight:900;margin:2px 0 4px">👥 Alle Spieler ('+users.split('<div').length+')</div>'+users+'<div style="font-weight:900;margin:12px 0 4px">🕒 Letzte Logins</div>'+list+'<button id="zll-del" style="margin-top:12px;background:rgba(231,76,60,.7);border:none;color:#fff;border-radius:8px;padding:7px 12px;cursor:pointer;font-size:.72rem">🗑 Protokoll leeren</button>';
        const d=o.querySelector('#zll-del'); if(d) d.onclick=()=>{ if(confirm('Wirklich alles löschen?')){ r.ref('zoo_loginlog').remove(); L.close(); } };
      }).catch(()=>{ const b=o.querySelector('#zll-b'); if(b) b.textContent='❌ Konnte nicht laden.'; });
    },
    close(){ if(L.el){ L.el.remove(); L.el=null; } }
  };
  const hook=()=>{ try{ if(!(window.ZSfx&&ZSfx.adm())||document.getElementById('hb-llog')) return; const hl=document.getElementById('hleft'); if(!hl) return; const d=document.createElement('div'); d.className='hb'; d.id='hb-llog'; d.style.position='relative'; d.innerHTML='<div class="hbb" style="background:rgba(60,110,200,.9)">📋</div><div class="hbl">Logins</div>'; d.onclick=()=>L.open(); hl.insertBefore(d,document.getElementById('hb-menu')||null); }catch(e){} };
  setInterval(()=>{ try{ L.init(); hook(); }catch(e){} },2000);
})();

/* ZLife (v773) — 🌿 Lebendige Grafik: Bäume/Gras/Blumen im Wind, Wolken+Schatten, Teiche, Vögel, Schmetterlinge,
   Blätter beim Laufen, lebendigere Figuren (Schatten, Laufen, Blinzeln, Gefühle, Kleidung), Glühen, Feuerwerk, Öffnen-Animation */
(function(){
  const ready=()=>{ try{ return !!(typeof ZG!=='undefined'&&ZG.scene&&ZG.renderer&&ZG.cam&&ZG.pl&&ZG._skyDome&&typeof THREE!=='undefined'); }catch(e){ return false; } };
  const cfg={fx:true,leaves:true,deco:true};
  try{ const v=JSON.parse(localStorage.getItem('zlife')||'{}'); Object.keys(cfg).forEach(k=>{ if(typeof v[k]==='boolean') cfg[k]=v[k]; }); }catch(e){}
  try{ if(localStorage.getItem('zlife_mig')!=='2'){ localStorage.setItem('zlife_mig','2'); cfg.fx=true; localStorage.setItem('zlife',JSON.stringify(cfg)); } }catch(e){}
  const save=()=>{ try{ localStorage.setItem('zlife',JSON.stringify(cfg)); }catch(e){} };
  const L=window.ZLife={ cfg, uT:{value:0}, built:false, grp:null, t0:performance.now() };
  const rng=(seed=>()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; })(20261030);
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const small=()=>{ try{ return matchMedia('(pointer:coarse)').matches; }catch(e){ return false; } };

  // ── Hilfen ──
  const merge=list=>{ const pos=[],col=[]; list.forEach(([g,c,o])=>{ const n=g.index?g.toNonIndexed():g; const p=n.attributes.position.array, cc=new THREE.Color(c); for(let i=0;i<p.length;i+=3){ pos.push(p[i]+o[0],p[i+1]+o[1],p[i+2]+o[2]); col.push(cc.r,cc.g,cc.b); } }); const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return G; };
  const windMat=(K,E)=>{ const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}); m.onBeforeCompile=sh=>{ sh.uniforms.uT=L.uT; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n float hh=max(position.y,0.0); float ph=instanceMatrix[3].x*0.21+instanceMatrix[3].z*0.17; float ww=sin(uT*1.7+ph)+0.5*sin(uT*3.1+ph*1.7); transformed.x+=ww*'+K+'*pow(hh,'+E+'); transformed.z+=cos(uT*1.3+ph)*'+K+'*0.6*pow(hh,'+E+');'); }; return m; };
  const inst=(geo,mat,pts,sc0,sc1)=>{ const im=new THREE.InstancedMesh(geo,mat,pts.length); const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), up=V3(0,1,0); pts.forEach((p,i)=>{ q.setFromAxisAngle(up,rng()*6.28); const s=sc0+rng()*(sc1-sc0); m4.compose(V3(p[0],0,p[1]),q,V3(s,s*(.9+rng()*.3),s)); im.setMatrixAt(i,m4); }); im.instanceMatrix.needsUpdate=true; im.frustumCulled=false; (L._insts||(L._insts=[])).push({im,pts}); return im; };
  const canvasTex=(w,h,fn)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); return t; };
  const emo=(e,sz)=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); x.font='44px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(e,32,36); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})); sp.scale.set(sz,sz,1); return sp; };
  const glowTex=()=>L._gt||(L._gt=canvasTex(64,64,(x,w,h)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); }));
  const halo=(col,sz,op)=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,opacity:op==null?.55:op,depthWrite:false,blending:THREE.AdditiveBlending})); s.scale.set(sz,sz,1); s.userData.halo=1; return s; };
  L.halo=halo;

  // ── Belegungsraster: wo steht schon etwas? ──
  const CELL=3, N=200, OFF=300;
  const cellOf=v=>Math.floor((v+OFF)/CELL);
  function occupancy(){
    const occ=new Uint8Array(N*N), box=new THREE.Box3(), sz=new THREE.Vector3();
    const mark=(x0,x1,z0,z1,pad)=>{ for(let i=Math.max(0,cellOf(x0-pad));i<=Math.min(N-1,cellOf(x1+pad));i++) for(let j=Math.max(0,cellOf(z0-pad));j<=Math.min(N-1,cellOf(z1+pad));j++) occ[i*N+j]=1; };
    const walk=(o,d)=>{ if(o===L.grp||o.isSprite||o.isLight||!o.visible) return; try{ box.setFromObject(o); }catch(e){ return; } if(box.isEmpty()) return; box.getSize(sz); if(sz.x>130||sz.z>130){ if(o.children.length&&d<4) o.children.forEach(c=>walk(c,d+1)); return; } mark(box.min.x,box.max.x,box.min.z,box.max.z,3.5); };
    ZG.scene.children.slice().forEach(c=>walk(c,0));
    for(let k=0;k<20;k++){ try{ const c=ZG._slotEncPos(k).center; mark(c.x-24,c.x+24,c.z-24,c.z+24,0); }catch(e){} }
    mark(100,200,-110,40,0); // Achterbahn-Gelände
    for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const x=i*CELL-OFF+1.5, z=j*CELL-OFF+1.5, r=Math.hypot(x,z); if(r<22||r>(ZG.WR||210)-7) occ[i*N+j]=1; }
    return occ;
  }
  const free=(occ,x,z)=>{ const i=cellOf(x), j=cellOf(z); return i>=0&&j>=0&&i<N&&j<N&&!occ[i*N+j]; };
  const rnd=(occ,n,minR,maxR,spacing)=>{ const out=[], hash={}; let tries=0; while(out.length<n&&tries<n*30){ tries++; const a=rng()*6.283, r=minR+Math.sqrt(rng())*(maxR-minR), x=Math.cos(a)*r, z=Math.sin(a)*r; if(!free(occ,x,z)) continue; if(spacing){ const k=Math.round(x/spacing)+'_'+Math.round(z/spacing); if(hash[k]) continue; hash[k]=1; } out.push([x,z]); } return out; };

  // ── Natur bauen ──
  function build(){
    if(L.built) return; L.built=true; const sc=ZG.scene; const g=new THREE.Group(); g.userData.zlife=1; L.grp=g;
    const occ=occupancy(); const lite=small(); const mult=lite?.55:1; /* v926: Gras & Blumen −50 % (weniger Ruckeln), Bäume unverändert */
    // Bäume
    const pine=merge([[new THREE.CylinderGeometry(.35,.45,2.2,6),0x6b4423,[0,1.1,0]],[new THREE.ConeGeometry(2.6,4.2,8),0x1f7a33,[0,4,0]],[new THREE.ConeGeometry(2,3.6,8),0x2a9a42,[0,6.2,0]],[new THREE.ConeGeometry(1.3,3,8),0x35b04e,[0,8.2,0]]]);
    const round=merge([[new THREE.CylinderGeometry(.4,.55,3,6),0x7a5230,[0,1.5,0]],[new THREE.IcosahedronGeometry(2.3,1),0x3d9b3d,[0,4.8,0]],[new THREE.IcosahedronGeometry(1.5,1),0x4cb050,[1.3,5.9,.6]],[new THREE.IcosahedronGeometry(1.5,1),0x2f8a38,[-1.2,5.6,-.7]]]);
    const tp=rnd(occ,Math.round(150*mult),26,(ZG.WR||210)-9,9);
    const half=Math.floor(tp.length/2); g.add(inst(pine,windMat('0.0055','2.0'),tp.slice(0,half),.75,1.25)); g.add(inst(round,windMat('0.006','2.0'),tp.slice(half),.7,1.15)); L.trees=tp;
    tp.forEach(p=>{ const cx=cellOf(p[0]), cz=cellOf(p[1]); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const i=cx+a, j=cz+b; if(i>=0&&j>=0&&i<N&&j<N) occ[i*N+j]=1; } });
    // Gras
    const tuft=(()=>{ const pos=[],col=[]; const b=(x,z,h,w,ang,c1,c2)=>{ const ca=Math.cos(ang), sa=Math.sin(ang), a=new THREE.Color(c1), t=new THREE.Color(c2); [[-w/2,0,a],[w/2,0,a],[w*.1,h,t]].forEach(v=>{ pos.push(x+v[0]*ca,v[1],z+v[0]*sa); col.push(v[2].r,v[2].g,v[2].b); }); }; for(let i=0;i<7;i++){ const a=i/7*6.28; b(Math.cos(a)*.12,Math.sin(a)*.12,.38+((i*37)%5)*.07,.09,a*1.7,0x2d7f38,i%2?0x7fd35c:0x58bf55); } const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); return G; })();
    const gpts=rnd(occ,Math.round(6500*mult*.5),20,(ZG.WR||210)-7,0); g.add(inst(tuft,windMat('0.22','1.0'),gpts,.8,1.5));
    // Blumen (4 Farben)
    [0xff5c8a,0xffd23f,0xffffff,0xb388ff].forEach((c,k)=>{ const fl=merge([[new THREE.CylinderGeometry(.02,.02,.5,4),0x3aa04a,[0,.25,0]],[new THREE.SphereGeometry(.11,6,5),c,[0,.55,0]],[new THREE.SphereGeometry(.05,5,4),0xffe066,[0,.62,0]]]); g.add(inst(fl,windMat('0.18','1.0'),rnd(occ,Math.round(170*mult*.5),20,(ZG.WR||210)-7,0),.9,1.6)); });
    // Teiche
    L.ponds=[]; const wtex=canvasTex(128,128,(x,w,h)=>{ x.fillStyle='#2f96e0'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=2; for(let i=0;i<9;i++){ x.beginPath(); const y=i*h/9+6; x.moveTo(0,y); for(let k=0;k<=w;k+=8) x.lineTo(k,y+Math.sin(k/10+i)*3); x.stroke(); } });
    wtex.wrapS=wtex.wrapT=THREE.RepeatWrapping; wtex.repeat.set(3,3);
    const glt=canvasTex(128,128,(x,w,h)=>{ x.clearRect(0,0,w,h); for(let i=0;i<22;i++){ x.fillStyle='rgba(255,255,255,'+(.4+Math.random()*.6)+')'; x.beginPath(); x.arc(Math.random()*w,Math.random()*h,1+Math.random()*2.2,0,6.3); x.fill(); } }); glt.wrapS=glt.wrapT=THREE.RepeatWrapping; glt.repeat.set(4,4);
    let np=0; for(let tries=0;tries<400&&np<3;tries++){ const a=rng()*6.283, r=70+rng()*(Math.min(260,(ZG.WR||210)-20)-70), x=Math.cos(a)*r, z=Math.sin(a)*r; let ok=true; for(let dx=-12;dx<=12&&ok;dx+=3) for(let dz=-12;dz<=12&&ok;dz+=3) if(dx*dx+dz*dz<=144&&!free(occ,x+dx,z+dz)) ok=false; if(!ok||L.ponds.some(q=>Math.hypot(q.x-x,q.z-z)<45)) continue; np++;
      const sand=new THREE.Mesh(new THREE.CircleGeometry(11.4,32),new THREE.MeshBasicMaterial({color:0xd9c58f})); sand.rotation.x=-Math.PI/2; sand.position.set(x,.05,z); g.add(sand); const pms=[sand];
      const w=new THREE.Mesh(new THREE.CircleGeometry(10,32),new THREE.MeshBasicMaterial({map:wtex,transparent:true,opacity:.92})); w.rotation.x=-Math.PI/2; w.position.set(x,.09,z); g.add(w);
      const gl=new THREE.Mesh(new THREE.CircleGeometry(10,32),new THREE.MeshBasicMaterial({map:glt,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})); gl.rotation.x=-Math.PI/2; gl.position.set(x,.11,z); g.add(gl); pms.push(w,gl);
      for(let k=0;k<5;k++){ const ang=rng()*6.28; const lily=new THREE.Mesh(new THREE.CircleGeometry(.6,10),new THREE.MeshBasicMaterial({color:0x2e9e4a})); lily.rotation.x=-Math.PI/2; lily.position.set(x+Math.cos(ang)*(2+rng()*6),.12,z+Math.sin(ang)*(2+rng()*6)); g.add(lily); pms.push(lily); }
      L.ponds.push({x,z,w,gl,wt:wtex,gt:glt,ms:pms}); }
    // Wolken + Schatten
    L.clouds=[]; const ctex=canvasTex(128,64,(x,w,h)=>{ for(let i=0;i<7;i++){ const cx=22+i*14+Math.random()*6, cy=34+Math.random()*8, r=14+Math.random()*10; const gr=x.createRadialGradient(cx,cy,0,cx,cy,r); gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.beginPath(); x.arc(cx,cy,r,0,6.3); x.fill(); } });
    const shTex=canvasTex(64,64,(x)=>{ const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64); });
    for(let i=0;i<(lite?7:11);i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex,transparent:true,opacity:.92,depthWrite:false,fog:false})); const s=50+rng()*50; sp.scale.set(s,s/2,1); const x=-200+rng()*400, z=-200+rng()*400, y=62+rng()*28; sp.position.set(x,y,z); g.add(sp);
      const sh=new THREE.Mesh(new THREE.PlaneGeometry(s*.55,s*.4),new THREE.MeshBasicMaterial({map:shTex,transparent:true,opacity:.22,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.set(x,.07,z); g.add(sh); L.clouds.push({sp,sh,v:1.5+rng()*2.5,s}); }
    // Schmetterlinge
    L.bf=[]; const wingM=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
    for(let i=0;i<0;/*v941: Schmetterlinge entfernt (lenken ab)*/i++){ const c=[0xff9800,0xff5c8a,0xffe14d,0x6ec6ff,0xc792ea][i%5]; const b=new THREE.Group(); const w1=new THREE.Mesh(new THREE.PlaneGeometry(.38,.3),wingM(c)), w2=new THREE.Mesh(new THREE.PlaneGeometry(.38,.3),wingM(c)); w1.geometry.translate(-.19,0,0); w2.geometry.translate(.19,0,0); b.add(w1,w2); const hx=(rng()-.5)*340, hz=(rng()-.5)*340; L.bf.push({g:b,w1,w2,hx,hz,ph:rng()*20,sp:.4+rng()*.5}); g.add(b); }
    // Vögel
    L.birds=[]; for(let i=0;i<0;/*v941: Vögel entfernt*/i++){ const b=new THREE.Group(); const m=new THREE.MeshBasicMaterial({color:[0x2b2b2b,0xf5f5f5,0x3b6fb5,0x8a5a2b][i%4],side:THREE.DoubleSide}); const body=new THREE.Mesh(new THREE.SphereGeometry(.28,6,5),m); body.scale.set(1,.8,1.6); b.add(body); const mk=sd=>{ const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.35),m); w.geometry.translate(sd*.45,0,0); b.add(w); return w; }; L.birds.push({g:b,wl:mk(-1),wr:mk(1),cx:(rng()-.5)*260,cz:(rng()-.5)*260,R:14+rng()*24,y:14+rng()*16,sp:(rng()<.5?-1:1)*(.16+rng()*.14),ph:rng()*6.3}); g.add(b); }
    // Glühen (Bloom-Ersatz): Sonne, Weihnachtsbäume
    try{ if(ZG._sunMesh){ const h=halo(0xfff0a0,70,.5); ZG._sunMesh.add(h); } }catch(e){}
    try{ (ZG._worldTreePositions||[]).forEach(p=>{ const h=halo(0xffe680,9,.7); h.position.set(p.x+5.2,25.6,p.z); g.add(h); L._pulse=L._pulse||[]; L._pulse.push(h); }); }catch(e){}
    L.fixSlots=fixSlots; try{ fixSlots(g); }catch(e){ console.warn('fixSlots',e); }
    sc.add(g); L.apply();
  }
  /* v928: Zoo-Plätze freiräumen (Bäume/Gras/Blumen darin weg) und bei Teichen eine Insel mit Brücke bauen */
  function fixSlots(g){
    const cs=[]; const n=(ZG.RING_SLOTS||20); for(let k=0;k<n;k++){ try{ const e=ZG._slotEncPos(k); cs.push({x:e.center.x,z:e.center.z}); }catch(e){} }
    if(!cs.length) return; const R=26, m4=new THREE.Matrix4(); let removed=0;
    (L._insts||[]).forEach(o=>{ let ch=false; o.pts.forEach((p,i)=>{ if(cs.some(c=>Math.hypot(p[0]-c.x,p[1]-c.z)<R)){ m4.makeScale(0,0,0); o.im.setMatrixAt(i,m4); ch=true; removed++; } }); if(ch) o.im.instanceMatrix.needsUpdate=true; });
    const zone=(ZG.ZONES&&ZG.ZONES[0])||{x:0,z:55}; const wood=new THREE.MeshBasicMaterial({color:0x8d5a2b}), rail=new THREE.MeshBasicMaterial({color:0x6b3f1c}), grass=new THREE.MeshBasicMaterial({color:0x5DBB63}), sand=new THREE.MeshBasicMaterial({color:0xd9c58f}); let br=0;
    (L.ponds||[]).forEach(p=>{ if(p.ms&&cs.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<11.4+6+16)){ p.ms.forEach(m=>{ m.visible=false; }); p.gone=1; br++; return; } /* v930: Wasser um Zoo-Plätze ganz entfernen */ cs.forEach(c=>{ const d=Math.hypot(p.x-c.x,p.z-c.z); if(d>=11.4+6+16) return;
      // kleine Grün-Insel unter dem Gehege (Wasser liegt auf Höhe .09)
      const si=new THREE.Mesh(new THREE.CircleGeometry(22,40),sand); si.rotation.x=-Math.PI/2; si.position.set(c.x,.14,c.z); g.add(si);
      const gi=new THREE.Mesh(new THREE.CircleGeometry(20,40),grass); gi.rotation.x=-Math.PI/2; gi.position.set(c.x,.16,c.z); g.add(gi);
      // Brücke vom trockenen Ufer zur Insel
      let ux=c.x-p.x, uz=c.z-p.z; let l=Math.hypot(ux,uz); if(l<1){ ux=zone.x-p.x; uz=zone.z-p.z; l=Math.hypot(ux,uz)||1; } ux/=l; uz/=l;
      const sx=p.x+ux*(11.4+4), sz=p.z+uz*(11.4+4), ex=c.x+ux*20, ez=c.z+uz*20; // Start: festes Ufer · Ende: Inselrand
      let bx=ex-sx, bz=ez-sz; const bl=Math.hypot(bx,bz); if(bl<1) return; const ang=-Math.atan2(bz,bx);
      const deck=new THREE.Mesh(new THREE.BoxGeometry(bl,.3,3.6),wood); deck.position.set((sx+ex)/2,.4,(sz+ez)/2); deck.rotation.y=ang; g.add(deck);
      [-1.7,1.7].forEach(o=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(bl,.9,.18),rail); r.position.set((sx+ex)/2-uz*o*-1,1.0,(sz+ez)/2+ux*o*-1); r.rotation.y=ang; g.add(r); }); br++; }); });
    if(removed||br) console.log('[Zoo-Plätze] frei geräumt: '+removed+' Natur-Objekte, '+br+' Teich(e) entfernt/Brücke(n)');
  }
  L.apply=()=>{ try{ if(L.grp) L.grp.visible=!!cfg.fx; if(window.ZWorld&&ZWorld.grp) ZWorld.grp.visible=!!cfg.deco; }catch(e){} };

  // ── Blätter hinter dem Läufer ──
  L.leaves=[]; L._ls=0;
  function leaf(dt){
    if(!L.lp){ L.lp=[]; const cols=[0x6fbf4a,0x9ccc3c,0xd4a017,0xe07b39,0x4caf50]; for(let i=0;i<40;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.14),new THREE.MeshBasicMaterial({color:cols[i%5],transparent:true,side:THREE.DoubleSide,depthWrite:false})); m.visible=false; ZG.scene.add(m); L.lp.push({m,life:0,v:V3(0,0,0),sp:0}); } }
    const p=ZG.pl; const dx=p.x-(L._lx==null?p.x:L._lx), dz=p.z-(L._lz==null?p.z:L._lz); L._lx=p.x; L._lz=p.z; const spd=Math.hypot(dx,dz)/Math.max(dt,.001);
    L._ls-=dt; if(cfg.leaves&&cfg.fx&&spd>1.5&&spd<40&&L._ls<=0&&p.y-1.7<2&&!ZG._meadowCut){ L._ls=spd>10?.05:.11; const o=L.lp.find(q=>q.life<=0); if(o){ const bx=-dx/(Math.hypot(dx,dz)||1), bz=-dz/(Math.hypot(dx,dz)||1); o.life=o.max=1.0+Math.random()*.7; o.m.position.set(p.x+bx*.7+(Math.random()-.5)*.6,Math.max(0,p.y-1.7)+.1,p.z+bz*.7+(Math.random()-.5)*.6); o.v.set(bx*1.2+(Math.random()-.5)*1.2,1.4+Math.random()*1.4,bz*1.2+(Math.random()-.5)*1.2); o.sp=(Math.random()-.5)*9; o.m.visible=true; o.m.material.opacity=1; } }
    L.lp.forEach(o=>{ if(o.life<=0) return; o.life-=dt; if(o.life<=0){ o.m.visible=false; return; } o.v.y-=2.2*dt; o.v.x*=.985; o.v.z*=.985; o.m.position.addScaledVector(o.v,dt); if(o.m.position.y<.05){ o.m.position.y=.05; o.v.y=0; } o.m.rotation.x+=o.sp*dt; o.m.rotation.z+=o.sp*.7*dt; o.m.material.opacity=Math.min(1,o.life/(o.max*.4)); });
  }

  // ── Figuren lebendiger ──
  const TAILS={'🐱':[0xe6a05a,'thin'],'🐯':[0xf08a24,'thin'],'🦁':[0xd9a441,'thin'],'🐶':[0xc9a26b,'bush'],'🐺':[0x8d8d8d,'bush'],'🦊':[0xe8742a,'bush'],'🦝':[0x7a7a7a,'bush'],'🐰':[0xffffff,'ball'],'🐹':[0xe8c9a0,'ball'],'🐭':[0xcfcfcf,'thin'],'🐻':[0x8b5a2b,'ball'],'🐼':[0x222222,'ball'],'🐨':[0x9e9e9e,'ball'],'🐷':[0xffa6c1,'ball'],'🐮':[0x444444,'thin'],'🐵':[0x8b5a2b,'thin'],'🦄':[0xff7ad9,'bush'],'🐲':[0x3cb04a,'thin'],'🦓':[0x222222,'thin']};
  const OUT={'🎩':'bow','👑':'cape','🧢':'pack','🎓':'scarf','⛑️':'vest','🪖':'vest','🎀':'tutu','👒':'pack','🧕':'scarf','🎄':'cape','👼':'wings','🪅':'tutu','🎃':'belt','🌸':'necklace','🌺':'necklace','🌟':'badge','⭐':'badge','✨':'badge','💎':'badge','🔥':'badge'};
  const mat=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
  const mkOutfit=(kind,body)=>{ const g=new THREE.Group(); const B=body;
    if(kind==='bow'){ const a=new THREE.Mesh(new THREE.BoxGeometry(.14,.1,.06),mat(0xc62828)); a.position.set(-.1,.95,.38); const b=a.clone(); b.position.x=.1; const c=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),mat(0xb71c1c)); c.position.set(0,.95,.4); g.add(a,b,c); const sh=new THREE.Mesh(new THREE.PlaneGeometry(.36,.45),mat(0xffffff)); sh.position.set(0,.68,.415); g.add(sh); }
    else if(kind==='cape'){ const c=new THREE.Mesh(new THREE.PlaneGeometry(.8,.95,1,3),mat(0xc62828)); c.position.set(0,.6,-.4); c.rotation.x=.18; g.add(c); g.userData.cape=c; }
    else if(kind==='pack'){ const c=new THREE.Mesh(new THREE.BoxGeometry(.38,.45,.22),mat(0x1565c0)); c.position.set(0,.68,-.42); g.add(c); }
    else if(kind==='scarf'){ const c=new THREE.Mesh(new THREE.TorusGeometry(.26,.07,6,12),mat(0xe53935)); c.rotation.x=Math.PI/2; c.position.set(0,.98,0); g.add(c); const t=new THREE.Mesh(new THREE.BoxGeometry(.1,.4,.04),mat(0xe53935)); t.position.set(.18,.75,.3); g.add(t); }
    else if(kind==='vest'){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.43,.4,.38,10,1,true),mat(0xff9800)); c.position.set(0,.65,0); g.add(c); }
    else if(kind==='tutu'){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.7,.2,12,1,true),mat(0xff8fd1)); c.position.set(0,.3,0); g.add(c); }
    else if(kind==='wings'){ [-1,1].forEach(sd=>{ const w=new THREE.Mesh(new THREE.PlaneGeometry(.55,.7),mat(0xffffff)); w.position.set(sd*.38,.78,-.4); w.rotation.y=sd*.7; g.add(w); }); }
    else if(kind==='belt'){ const c=new THREE.Mesh(new THREE.TorusGeometry(.4,.06,6,14),mat(0xe65100)); c.rotation.x=Math.PI/2; c.position.set(0,.42,0); g.add(c); }
    else if(kind==='necklace'){ const c=new THREE.Mesh(new THREE.TorusGeometry(.28,.05,6,12),mat(0xff6fa8)); c.rotation.x=Math.PI/2; c.position.set(0,.9,.05); g.add(c); }
    else if(kind==='badge'){ const c=new THREE.Mesh(new THREE.OctahedronGeometry(.1,0),mat(0xffd54f)); c.position.set(.2,.75,.4); g.add(c); const h=halo(0xffe066,.7,.7); h.position.copy(c.position); g.add(h); }
    return g; };
  const mkTail=(col,kind)=>{ const g=new THREE.Group(); const m=mat(col); if(kind==='thin'){ const a=new THREE.Mesh(new THREE.CylinderGeometry(.04,.06,.6,6),m); a.position.set(0,.25,0); a.rotation.x=-.5; g.add(a); } else if(kind==='bush'){ const a=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),m); a.scale.set(.8,.8,1.7); a.position.set(0,.12,-.1); g.add(a); const t=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),mat(0xffffff)); t.position.set(0,.14,-.36); g.add(t); } else { const a=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),m); g.add(a); } g.position.set(0,.4,-.42); return g; };
  function shadowTex(){ return L._st||(L._st=canvasTex(64,64,(x)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(.6,'rgba(0,0,0,.25)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); })); }
  const KD=(function(){
  // ═══ 3D-Köpfe + Zubehör für die Start-Figuren ═══
  const KIND={'🐺':'wolf','🐼':'panda','🦁':'lion','🧽':'sponge','⭐':'star','🍄':'mushroom','💚':'heart','👧':'girl','👦':'boy','🧑‍🚀':'astronaut','🥷':'ninja','🕵':'detective','👸':'princess','⚔':'knight','🧪':'scientist','🧭':'explorer','🎨':'stick','👩':'woman','👨':'man'};
  const kindOf=chr=>{ const s=String(chr||'').replace(/️/g,''); return KIND[s]||null; };
  const LM=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
  const SK=0xf0b88a;
  const sph=(r,c,x,y,z,sx,sy,sz)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),LM(c)); m.position.set(x||0,y||0,z||0); if(sx!=null) m.scale.set(sx,sy,sz); return m; };
  const cyl=(rt,rb,h,c,x,y,z,seg,open)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||14,1,!!open),LM(c)); m.position.set(x||0,y||0,z||0); return m; };
  const bx=(w,h,d,c,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),LM(c)); m.position.set(x||0,y||0,z||0); return m; };
  const tor=(R,r,c,x,y,z,seg,arc)=>{ const m=new THREE.Mesh(new THREE.TorusGeometry(R,r,8,seg||18,arc||6.283),LM(c)); m.position.set(x||0,y||0,z||0); return m; };
  const cone=(r,h,c,x,y,z,seg)=>{ const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||10),LM(c)); m.position.set(x||0,y||0,z||0); return m; };
  function face(g,skin,o){ o=o||{}; const head=sph(.5,skin,0,0,0,1,.97,1); g.add(head); g.userData.skull=head; g.userData.eyes=[]; 
    [-1,1].forEach(sd=>{ const e=new THREE.Group(); e.position.set(sd*.18,.06,.44); e.add(sph(.075,0x1a1a1a,0,0,0,1,1.25,.6)); e.add(sph(.026,0xffffff,.025,.03,.045)); g.add(e); g.userData.eyes.push(e); if(o.noEars!==true) g.add(sph(.1,skin,sd*.5,-.02,0,.7,1,1)); if(o.blush!==false){ const b=sph(.07,0xff9a9a,sd*.3,-.1,.4,1,.6,.4); g.add(b); } });
    if(o.mouth!==false){ const m=tor(.11,.022,0x7a2a1a,0,-.1,.465,12,Math.PI); m.rotation.z=Math.PI; g.add(m); g.userData.mouth=m; }
    return g; }
  function buildKind(kind,col){
    const H=new THREE.Group(); H.position.y=1.45; const B=[]; const out={head:H,body:B,hand:{},anim:[]};
    const skin=SK;
    if(kind==='stick'){ face(H,0xffffff); H.userData.skull.material.color.setHex(0xf6f6f6); const pen=cyl(.025,.025,.5,0xffd600,.52,.12,-.05,6); pen.rotation.z=-.6; pen.add(cyl(.03,.03,.06,0xff8a80,0,-.28,0,6)); const tip=cone(.025,.07,0x3b3b3b,0,.285,0,6); pen.add(tip); H.add(pen); }
    else if(kind==='woman'){ face(H,skin); H.add(sph(.54,0x7b4a26,0,.07,-.06,1,.95,.95)); const pt=new THREE.Group(); pt.position.set(0,.12,-.5); pt.add(sph(.13,0x7b4a26,0,0,0)); pt.add(sph(.11,0x7b4a26,0,-.2,-.05)); pt.add(sph(.09,0x7b4a26,0,-.38,-.04)); H.add(pt); out.anim.push((t,u)=>{ pt.rotation.x=Math.sin(t*4+u.ph)*.18*(.3+u.walk); });
      H.add(cyl(.95,.95,.045,0xf1d28a,0,.38,0,24)); H.add(cyl(.42,.5,.3,0xf1d28a,0,.5,0,20)); H.add(cyl(.5,.5,.06,0xc0392b,0,.4,0,20));
      const pk=new THREE.Group(); pk.add(bx(.55,.62,.3,0x2e7d32,0,.7,-.45)); const roll=cyl(.14,.14,.6,0xcfd8dc,0,1.08,-.45,10); roll.rotation.z=Math.PI/2; pk.add(roll); pk.add(bx(.4,.25,.12,0x1b5e20,0,.62,-.64)); B.push(pk); }
    else if(kind==='man'){ face(H,skin); const beard=sph(.5,0x5d3a1a,0,-.12,.06,1,.7,.95); H.add(beard); H.add(sph(.15,0x5d3a1a,0,-.2,.5,1.2,.6,.5)); // Bart + Mund darüber
      if(H.userData.mouth) H.userData.mouth.position.y=-.06; H.add(cyl(.55,.55,.045,0x6d4c41,0,.36,0,24)); H.add(cyl(.38,.46,.32,0x795548,0,.5,0,20)); H.add(cyl(.46,.46,.07,0x2e7d32,0,.4,0,20));
      const st=new THREE.Group(); st.add(cyl(.035,.035,1.9,0x8d6e63,0,0,0,6)); st.add(sph(.06,0x5d4037,0,.96,0)); out.hand.R=st; st.position.set(0,-.35,.1); out.stick=st;
      const bt=new THREE.Group(); bt.add(cyl(.09,.09,.3,0x1e88e5,0,0,0,10)); bt.add(cyl(.05,.05,.07,0x37474f,0,.18,0,8)); bt.position.set(-.5,.42,.2); B.push(bt); B.push(bx(.8,.07,.5,0x5d4037,0,.4,0)); }
    else if(kind==='ninja'){ face(H,0x212121,{mouth:false,blush:false,noEars:true}); H.userData.eyes.forEach(e=>{ H.remove(e); }); const slit=bx(.72,.2,.06,skin,0,.07,.47); H.add(slit); H.userData.eyes.forEach((e,i)=>{ e.position.set((i?1:-1)*.2,.07,.5); e.scale.setScalar(1.05); H.add(e); });
      const band=tor(.5,.045,0xe53935,0,.22,0,24); band.rotation.x=Math.PI/2; H.add(band); const kn=sph(.1,0xe53935,0,.22,-.52); H.add(kn); const rb=[-1,1].map(sd=>{ const r=bx(.06,.04,.5,0xe53935,sd*.07,.2,-.78); r.geometry.translate(0,0,0); H.add(r); return r; }); out.anim.push((t,u)=>{ rb.forEach((r,i)=>{ r.rotation.y=(i?1:-1)*(.25+Math.sin(t*9+i)*.18*(.4+u.walk)); r.rotation.x=Math.sin(t*7+i*2)*.15*(.4+u.walk); }); });
      B.push(tor(.46,.05,0xe53935,0,.38,0)); B[0].rotation.x=Math.PI/2; const sh=new THREE.Group(); [0,1].forEach(i=>{ const b=bx(.3,.03,.07,0xb0bec5); b.rotation.z=i*Math.PI/2+Math.PI/4; sh.add(b); }); sh.position.set(.5,.38,.18); sh.rotation.y=.6; B.push(sh); out.anim.push((t)=>{ sh.rotation.z=t*2; });
      const tr=new THREE.Group(); [0,1,2].forEach(i=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(.9-.15*i,.12),new THREE.MeshBasicMaterial({color:0x9ad0ff,transparent:true,opacity:.35-.08*i,depthWrite:false,side:THREE.DoubleSide})); p.position.set(0,.55+i*.12-.1,-.8-i*.55); p.rotation.x=Math.PI/2; tr.add(p); }); tr.visible=false; B.push(tr); out.trail=tr; }
    else if(kind==='astronaut'){ face(H,skin); const gl=sph(.7,0xbfe9ff,0,.0,0,1,1,1); gl.material=new THREE.MeshLambertMaterial({color:0x9fdcff,transparent:true,opacity:.32,side:THREE.DoubleSide}); H.add(gl); const sine=sph(.1,0xffffff,.28,.34,.5,.8,1.4,.4); sine.material=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}); H.add(sine);
      H.add(tor(.5,.09,0xeceff1,0,-.62,0,20)); H.children[H.children.length-1].rotation.x=Math.PI/2; const an=cyl(.02,.02,.4,0xeceff1,.45,.75,-.1,6); H.add(an); const ab=sph(.06,0xff1744,.45,.97,-.1); H.add(ab); out.anim.push(t=>{ ab.visible=Math.sin(t*5)>0; });
      const pk=new THREE.Group(); pk.add(bx(.6,.7,.28,0xeceff1,0,.7,-.45)); [-1,1].forEach(sd=>pk.add(cyl(.09,.09,.55,0x4dd0e1,sd*.17,.72,-.66,10))); B.push(pk); }
    else if(kind==='detective'){ face(H,skin); const mu=sph(.09,0x3e2723,-.07,-.04,.5,1.3,.5,.5); H.add(mu); H.add(sph(.09,0x3e2723,.07,-.04,.5,1.3,.5,.5)); H.add(cyl(.74,.74,.05,0x455a64,0,.36,0,24)); H.add(cyl(.42,.5,.42,0x546e7a,0,.55,0,20)); H.add(cyl(.5,.5,.09,0x263238,0,.42,0,20));
      const co=new THREE.Group(); [-1,1].forEach(sd=>{ const c=bx(.05,.5,.35,0xa1887f,sd*.36,1.02,.02); c.rotation.z=sd*-.35; co.add(c); }); co.add(cyl(.47,.52,.6,0xa1887f,0,.55,0,14,true)); B.push(co);
      const mg=new THREE.Group(); mg.add(tor(.17,.03,0x424242,0,.45,0,16)); const gl=new THREE.Mesh(new THREE.CircleGeometry(.15,16),new THREE.MeshBasicMaterial({color:0xbfefff,transparent:true,opacity:.5,side:THREE.DoubleSide})); gl.position.y=.45; mg.add(gl); mg.add(cyl(.025,.025,.35,0x5d4037,0,.15,0,6)); out.hand.R=mg; mg.position.set(0,-.2,.12); out.mag=mg; }
    else if(kind==='princess'){ face(H,skin); H.add(sph(.55,0xf4c542,0,.06,-.07,1,.95,.95)); const hair=cyl(.42,.5,.9,0xf4c542,0,-.55,-.4,12); H.add(hair); const cr=new THREE.Group(); cr.add(cyl(.34,.38,.14,0xffd54f,0,0,0,16)); for(let i=0;i<5;i++){ const a=i/5*6.283; cr.add(cone(.06,.18,0xffd54f,Math.cos(a)*.34,.15,Math.sin(a)*.34,6)); } cr.position.y=.55; H.add(cr);
      const dr=cyl(.45,.9,.7,0xff8fd1,0,.4,0,18,true); B.push(dr); const sp=[0,1,2,3,4,5].map(i=>{ const s=emo('✨',.28); B.push(s); return s; }); out.anim.push(t=>{ sp.forEach((s,i)=>{ const a=t*.9+i/6*6.283; s.position.set(Math.cos(a)*.9,.25+((Math.sin(t*2+i*2)+1)/2)*.6,Math.sin(a)*.9); s.material.opacity=.5+Math.sin(t*4+i)*.4; }); });
      const zp=new THREE.Group(); zp.add(cyl(.025,.025,.9,0xffd54f,0,0,0,6)); const st=sph(.1,0xffeb3b,0,.52,0); zp.add(st); try{ zp.add(halo(0xffee58,.9,.8)); zp.children[zp.children.length-1].position.y=.52; }catch(e){} out.hand.R=zp; zp.position.set(0,-.25,.1); }
    else if(kind==='knight'){ face(H,0x90a4ae,{mouth:false,blush:false,noEars:true}); H.userData.eyes.forEach(e=>{ H.remove(e); }); H.userData.skull.scale.set(1.08,1.04,1.08); const vz=bx(.78,.2,.1,0x263238,0,.06,.5); H.add(vz); H.userData.eyes.forEach((e,i)=>{ e.position.set((i?1:-1)*.2,.06,.55); e.children[0].material=new THREE.MeshBasicMaterial({color:0xffffff}); e.children[1].visible=false; H.add(e); });
      const vp=bx(.78,.5,.06,0x78909c,0,-.2,.5); H.add(vp); const fe=cone(.09,.7,0xe53935,0,.7,-.1,8); fe.rotation.x=-.6; H.add(fe); out.anim.push((t,u)=>{ fe.rotation.x=-.6+Math.sin(t*5+u.ph)*.12*(.3+u.walk); }); const crest=bx(.07,.12,.6,0x607d8b,0,.52,0); H.add(crest);
      B.push(cyl(.47,.47,.42,0x90a4ae,0,.65,0,16,true)); [-1,1].forEach(sd=>B.push(sph(.17,0x78909c,sd*.46,.92,0))); }
    else if(kind==='scientist'){ face(H,skin); for(let i=0;i<9;i++){ const a=i/9*6.283; const h=sph(.2,0xffffff,Math.cos(a)*.42,.28+(i%3)*.05,Math.sin(a)*.42-.04); h.scale.set(1,1.4,1); h.rotation.z=Math.cos(a)*.6; H.add(h); } H.add(sph(.3,0xffffff,0,.5,0,1,.8,1));
      [-1,1].forEach(sd=>{ const g=tor(.11,.02,0xffd54f,sd*.18,.07,.5,14); H.add(g); }); H.add(bx(.12,.02,.02,0xffd54f,0,.08,.5)); const gb=tor(.5,.04,0x4e342e,0,.3,0,22); gb.rotation.x=Math.PI/2; gb.position.y=.34; H.add(gb); [-1,1].forEach(sd=>{ const gg=cyl(.1,.1,.1,0x76ff03,sd*.17,.37,.46,10); gg.rotation.x=Math.PI/2; H.add(gg); });
      const kit=cyl(.5,.56,.78,0xfafafa,0,.55,0,16,true); B.push(kit); B.push(bx(.12,.08,.05,0xfafafa,-.12,.97,.34)); B.push(bx(.12,.08,.05,0xfafafa,.12,.97,.34)); B.push(bx(.14,.14,.04,0xeeeeee,.25,.45,.5)); B.push(bx(.02,.14,.02,0x1e88e5,.27,.55,.52));
      const tb=new THREE.Group(); const gl=cyl(.07,.07,.5,0xcfe9ff,0,0,0,10); gl.material=new THREE.MeshLambertMaterial({color:0xcfe9ff,transparent:true,opacity:.55}); tb.add(gl); tb.add(cyl(.062,.062,.28,0x76ff03,0,-.1,0,10)); out.hand.R=tb; tb.position.set(0,-.25,.1); const bb=[0,1,2].map(i=>{ const s=sph(.045,0xb9ffa0,0,0,0); tb.add(s); return s; }); out.anim.push(t=>{ bb.forEach((s,i)=>{ const p=((t*.6+i/3)%1); s.position.set(Math.sin(t*3+i*2)*.05,.25+p*.7,0); s.scale.setScalar(Math.max(.01,1-p)); }); }); }
    else if(kind==='explorer'){ face(H,skin); H.add(cyl(.7,.7,.05,0xd7b97a,0,.36,0,24)); const dm=sph(.45,0xe6cd94,0,.42,0,1,.72,1); H.add(dm); H.add(cyl(.5,.5,.08,0x6d4c41,0,.4,0,20));
      const bn=new THREE.Group(); [-1,1].forEach(sd=>bn.add(cyl(.09,.09,.28,0x263238,sd*.13,0,0,10))); bn.add(bx(.14,.08,.08,0x263238,0,0,0)); bn.position.set(0,.82,.4); B.push(bn); const strap=tor(.3,.015,0x5d4037,0,.95,.1,14); strap.rotation.x=Math.PI/2; B.push(strap);
      const mp=cyl(.07,.07,.6,0xf3e0b0,0,0,0,10); mp.rotation.z=Math.PI/2; mp.rotation.y=.4; out.handL=mp; mp.position.set(0,-.3,.2);
      const cp=new THREE.Group(); cp.add(cyl(.17,.17,.05,0x8d6e63,0,0,0,16)); const cf=cyl(.14,.14,.02,0xffffff,0,.03,0,16); cp.add(cf); const nd=bx(.02,.012,.2,0xe53935,0,.05,0); cp.add(nd); out.hand.R=cp; cp.position.set(0,-.25,.12); out.anim.push(t=>{ nd.rotation.y=t*3+Math.sin(t*7)*.3; }); }
    return out;
  }

    // ═══ Zusatz-Skins (Admin-Shop) + Mädchen/Junge ═══
    const XK=['wolf','panda','lion','sponge','star','mushroom','heart','girl','boy','vampire','robot','pirate','wizard','cowboy','clown','chef','pharaoh','viking','santa','alien','zombie','skeleton','bunny','cat','bear','dino','superhero','fairy','pumpkin','human'];
    const MB=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:o!=null,opacity:o==null?1:o,side:THREE.DoubleSide,depthWrite:o==null});
    const mkEye=(H,x,y,z,r,c,sy)=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),MB(c)); e.position.set(x,y,z); e.scale.set(1,sy||1.2,.6); H.add(e); H.userData.eyes.push(e); return e; };
    const bare=(H,col,sx,sy,sz)=>{ const sk=sph(.5,col,0,0,0,sx||1,sy||.97,sz||1); H.add(sk); H.userData.skull=sk; H.userData.eyes=[]; return sk; };
    const ears2=(H,col,fn)=>{ [-1,1].forEach(sd=>{ const e=fn(sd); H.add(e); }); };
    function buildX(kind){
      const H=new THREE.Group(); H.position.y=1.45; const B=[]; const out={head:H,body:B,hand:{},anim:[]}; const skin=SK;
      if(kind==='human'){ out.hideBody=true; try{ const hm=window.ZMensch.build(); hm.position.y-=1.45; hm.rotation.y=window.ZMensch.rot||0; H.add(hm); out.model=hm; out.anim.push((t,u)=>{ hm.rotation.z=Math.sin(u.ph)*.05*u.walk; hm.position.y=-1.45-(window.ZMensch.H/2.5222)*1.2421486+Math.abs(Math.sin(u.ph))*.04*u.walk; }); }catch(e){ console.warn('[Mensch]',e); } return out; }
      if(kind==='wolf'){ face(H,0x8e929c,{noEars:true,blush:false}); [-1,1].forEach(sd=>{ const e=cone(.17,.4,0x6e727c,sd*.32,.52,0,4); e.rotation.z=-sd*.2; H.add(e); const i2=cone(.09,.25,0xd7a5a5,sd*.32,.48,.07,4); i2.rotation.z=-sd*.2; H.add(i2); H.add(sph(.2,0xb9bdc6,sd*.28,-.1,.36,1,.9,1)); }); H.add(sph(.2,0xcfd3da,0,-.12,.45,1,.8,1.1)); H.add(sph(.07,0x111111,0,-.04,.64,1.2,.9,.8)); H.userData.eyes.forEach(e=>{ e.children[0].material=new THREE.MeshBasicMaterial({color:0xffe082}); e.children[0].scale.set(1,1,.6); }); if(H.userData.mouth) H.userData.mouth.visible=false; H.add(bx(.2,.025,.03,0x333333,0,-.24,.6)); B.push(sph(.3,0xb9bdc6,0,.9,.28,1,.8,.5)); }
      else if(kind==='panda'){ face(H,0xffffff,{noEars:true,blush:false}); [-1,1].forEach(sd=>{ H.add(sph(.17,0x1a1a1a,sd*.38,.4,0)); const p=sph(.13,0x1a1a1a,sd*.2,.07,.4,1,1.4,.4); p.rotation.z=sd*.4; H.add(p); }); H.userData.eyes.forEach(e=>{ e.position.z=.5; }); H.add(sph(.1,0xf2f2f2,0,-.1,.45,1.2,.8,.8)); H.add(sph(.06,0x111111,0,-.06,.54,1.3,.8,.6)); B.push(cyl(.44,.44,.2,0x1a1a1a,0,.95,0,14,true)); B.push(sph(.17,0x1a1a1a,.5,.55,.1)); B.push(sph(.17,0x1a1a1a,-.5,.55,.1)); }
      else if(kind==='lion'){ face(H,0xe5b25d,{noEars:true}); for(let i=0;i<14;i++){ const a=i/14*6.283; const m=sph(.2,i%2?0xa8641a:0xc27a24,Math.cos(a)*.5,Math.sin(a)*.5,-.12,1,1,1); H.add(m); } H.add(sph(.5,0xb06d1e,0,0,-.2,1.05,1.05,.6)); [-1,1].forEach(sd=>{ H.add(sph(.13,0xe5b25d,sd*.34,.46,.1)); }); H.add(sph(.2,0xf3d9a0,0,-.12,.42,1.1,.8,.8)); H.add(sph(.07,0x8d3b3b,0,-.04,.58,1.3,.8,.6)); const tl=new THREE.Group(); tl.add(cyl(.03,.03,.7,0xe5b25d,0,.3,0,6)); tl.add(sph(.1,0x8d5a1b,0,.7,0)); tl.position.set(0,.3,-.45); tl.rotation.x=-.5; B.push(tl); out.anim.push((t,u)=>{ tl.rotation.z=Math.sin(t*3)*(.2+u.walk*.3); }); }
      else if(kind==='sponge'){ H.userData.eyes=[]; const sk=new THREE.Mesh(new THREE.BoxGeometry(.95,1.05,.7),LM(0xf2c230)); sk.userData.x=1; H.add(sk); H.userData.skull=sk; for(let i=0;i<9;i++){ const hl=sph(.075+(i%3)*.02,0xc98a14,(i%3-1)*.3+(i>5?.08:0),(Math.floor(i/3)-1)*.34+.05,.355,1,1,.3); H.add(hl); if(i%2===0){ const h2=sph(.07,0xc98a14,(i%3-1)*.3,(Math.floor(i/3)-1)*.34,-.355,1,1,.3); H.add(h2); } } [-1,1].forEach(sd=>{ const w=sph(.15,0xffffff,sd*.2,.14,.36,1,1.1,.4); H.add(w); const ey=sph(.065,0x1a3a6a,sd*.2,.14,.42,1,1.2,.5); H.add(ey); H.userData.eyes.push(ey); }); const mt=tor(.16,.025,0x7a2a1a,0,-.1,.37,12,Math.PI); mt.rotation.z=Math.PI; H.add(mt); H.userData.mouth=mt; B.push(bx(.8,.3,.5,0x8d5a2b,0,.7,0)); B.push(bx(.82,.1,.52,0xffffff,0,.88,0)); }
      else if(kind==='star'){ H.userData.eyes=[]; const sh=new THREE.Shape(); for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?.34:.75; const x=Math.cos(a)*r, y=Math.sin(a)*r; if(i) sh.lineTo(x,y); else sh.moveTo(x,y); } sh.closePath(); const ge=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}); ge.translate(0,0,-.17); const sk=new THREE.Mesh(ge,LM(0xffd21f)); H.add(sk); H.userData.skull=sk; [-1,1].forEach(sd=>{ const w=sph(.1,0xffffff,sd*.16,.06,.27,1,1.1,.4); H.add(w); const ey=sph(.045,0x222222,sd*.16,.06,.32,1,1.2,.5); H.add(ey); H.userData.eyes.push(ey); H.add(sph(.07,0xff8a80,sd*.3,-.08,.25,1,.6,.3)); }); const mt=tor(.1,.02,0x7a2a1a,0,-.06,.28,12,Math.PI); mt.rotation.z=Math.PI; H.add(mt); H.userData.mouth=mt; B.push(cyl(.4,.45,.35,0xff8fb0,0,.8,0,16,true)); }
      else if(kind==='mushroom'){ H.userData.eyes=[]; const sk=sph(.42,0xfff1d6,0,-.1,0,1,.95,1); H.add(sk); H.userData.skull=sk; const cap=new THREE.Mesh(new THREE.SphereGeometry(.7,18,10,0,6.283,0,1.45),LM(0xe53935)); cap.position.y=.02; cap.scale.set(1,.85,1); H.add(cap); [[0,.55,.0,.15],[.38,.4,.3,.12],[-.38,.4,.3,.12],[.4,.35,-.3,.11],[-.4,.35,-.3,.11],[0,.38,.52,.12]].forEach(d=>H.add(sph(d[3],0xffffff,d[0],d[1],d[2],1,.4,1))); [-1,1].forEach(sd=>{ const w=sph(.09,0xffffff,sd*.15,-.12,.36,1,1.2,.4); H.add(w); const ey=sph(.045,0x222222,sd*.15,-.12,.41,1,1.2,.5); H.add(ey); H.userData.eyes.push(ey); }); const mt=tor(.09,.02,0x7a2a1a,0,-.26,.4,12,Math.PI); mt.rotation.z=Math.PI; H.add(mt); H.userData.mouth=mt; B.push(cyl(.45,.5,.5,0x2e7d32,0,.6,0,14,true)); }
      else if(kind==='heart'){ H.userData.eyes=[]; const sh=new THREE.Shape(); sh.moveTo(0,-.62); sh.bezierCurveTo(-.2,-.4,-.7,-.15,-.7,.2); sh.bezierCurveTo(-.7,.55,-.25,.7,0,.42); sh.bezierCurveTo(.25,.7,.7,.55,.7,.2); sh.bezierCurveTo(.7,-.15,.2,-.4,0,-.62); const ge=new THREE.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3}); ge.translate(0,0,-.2); const sk=new THREE.Mesh(ge,LM(0x2ecc71)); H.add(sk); H.userData.skull=sk; [-1,1].forEach(sd=>{ const w=sph(.1,0xffffff,sd*.2,.12,.3,1,1.1,.4); H.add(w); const ey=sph(.045,0x222222,sd*.2,.12,.35,1,1.2,.5); H.add(ey); H.userData.eyes.push(ey); H.add(sph(.07,0xa5d6a7,sd*.34,-.05,.3,1,.6,.3)); }); const mt=tor(.1,.02,0x1b5e20,0,-.08,.33,12,Math.PI); mt.rotation.z=Math.PI; H.add(mt); H.userData.mouth=mt; B.push(cyl(.43,.43,.4,0x1b5e20,0,.7,0,14,true)); }
      else if(kind==='girl'){ face(H,skin); H.add(sph(.54,0x6d3b1a,0,.1,-.07,1,.9,.95)); [-1,1].forEach(sd=>{ H.add(sph(.15,0x6d3b1a,sd*.5,-.28,-.1)); const r=sph(.07,0xff4d9d,sd*.45,-.08,-.05); H.add(r); }); const bw=new THREE.Group(); bw.add(sph(.13,0xff4d9d,-.14,0,0,1,.8,.6),sph(.13,0xff4d9d,.14,0,0,1,.8,.6),sph(.07,0xd81b60,0,0,0)); bw.position.set(0,.5,.05); H.add(bw); B.push(cyl(.4,.72,.45,0xff8fd1,0,.25,0,18,true)); B.push(tor(.42,.04,0xd81b60,0,.45,0)); B[1].rotation.x=Math.PI/2; }
      else if(kind==='boy'){ face(H,skin); H.add(sph(.53,0x5d3a1a,0,.14,-.05,1,.78,1)); H.add(sph(.53,0x1e88e5,0,.2,-.02,1,.62,1)); H.add(bx(.55,.05,.4,0x1565c0,0,.12,.55)); B.push(cyl(.43,.43,.14,0xffeb3b,0,.55,0,16,true)); B.push(cyl(.43,.43,.14,0x1e88e5,0,.75,0,16,true)); }
      else if(kind==='vampire'){ face(H,0xe9e2f2,{blush:false}); H.add(sph(.53,0x15101a,0,.1,-.08,1,.85,.95)); H.add(cone(.2,.25,0x15101a,0,.42,.3,6)); [-1,1].forEach(sd=>{ const f=cone(.032,.12,0xffffff,sd*.07,-.17,.47,6); f.rotation.x=Math.PI; H.add(f); }); const cp=bx(.95,1.0,.05,0x7b0d1e,0,.6,-.45); cp.rotation.x=.12; B.push(cp); [-1,1].forEach(sd=>{ const c=bx(.05,.5,.35,0x15101a,sd*.36,1.04,.0); c.rotation.z=sd*-.4; B.push(c); }); out.anim.push((t,u)=>{ cp.rotation.x=.12+u.walk*.3+Math.sin(t*6)*.05*u.walk; }); }
      else if(kind==='robot'){ H.userData.eyes=[]; H.userData.skull=bx(.92,.8,.8,0xb0bec5); H.add(H.userData.skull); mkEye(H,-.22,.08,.41,.1,0x00e5ff,1); mkEye(H,.22,.08,.41,.1,0x00e5ff,1); H.add(bx(.4,.08,.03,0x37474f,0,-.2,.41)); for(let i=-1;i<=1;i++) H.add(bx(.03,.08,.04,0xeceff1,i*.1,-.2,.42)); [-1,1].forEach(sd=>{ const e=cyl(.1,.1,.12,0x607d8b,sd*.5,0,0,10); e.rotation.z=Math.PI/2; H.add(e); }); H.add(cyl(.025,.025,.35,0x607d8b,0,.55,0,6)); const ab=sph(.07,0xff1744,0,.76,0); H.add(ab); out.anim.push(t=>{ ab.visible=Math.sin(t*6)>0; }); B.push(bx(.55,.36,.06,0x37474f,0,.72,.42)); [0,1,2].forEach(i=>B.push(sph(.04,[0xff1744,0xffea00,0x00e676][i],-.14+i*.14,.72,.46))); }
      else if(kind==='pirate'){ face(H,skin); H.add(sph(.53,0xb71c1c,0,.15,-.02,1,.68,1)); H.add(bx(.2,.2,.03,0x111111,.18,.08,.47)); const bd=tor(.5,.012,0x111111,0,.1,0); bd.rotation.x=Math.PI/2; bd.rotation.y=.35; H.add(bd); H.add(sph(.12,0x3e2723,0,-.2,.46,1.5,.5,.4)); H.add(cyl(.62,.62,.05,0x1a1a1a,0,.42,0,20)); H.add(cone(.4,.3,0x1a1a1a,0,.6,0,16)); H.add(sph(.07,0xffffff,0,.5,.42)); B.push(sph(.1,0xe53935,.4,1.0,0)); const hk=tor(.1,.025,0xb0bec5,0,-.1,0,10,4.5); out.handL=hk; hk.position.set(0,-.3,0); }
      else if(kind==='wizard'){ face(H,skin); const bd=cone(.38,1.0,0xf5f5f5,0,-.55,.28,12); bd.rotation.x=Math.PI; bd.scale.z=.5; H.add(bd); H.add(cyl(.72,.72,.05,0x4a148c,0,.4,0,22)); const hc=cone(.46,1.1,0x4a148c,0,.98,0,16); hc.rotation.z=.12; H.add(hc); H.add(cyl(.5,.5,.1,0xffd54f,0,.5,0,20)); const st=emo('⭐',.25); st.position.set(0,.8,.42); H.add(st); B.push(cyl(.46,.78,.95,0x4a148c,0,.42,0,18,true));
        const sf=new THREE.Group(); sf.add(cyl(.03,.03,1.6,0x6d4c41,0,0,0,6)); sf.add(sph(.1,0x40c4ff,0,.85,0)); try{ const h=halo(0x80d8ff,.9,.8); h.position.y=.85; sf.add(h); }catch(e){} out.hand.R=sf; sf.position.set(0,-.3,.1); }
      else if(kind==='cowboy'){ face(H,skin); H.add(cyl(.82,.82,.05,0x8d5a2b,0,.4,0,24)); H.add(cyl(.4,.46,.38,0x9c6b3a,0,.6,0,18)); H.add(cyl(.47,.47,.07,0x4e342e,0,.46,0,18)); H.add(sph(.09,0x4e342e,-.07,-.05,.5,1.4,.5,.4)); H.add(sph(.09,0x4e342e,.07,-.05,.5,1.4,.5,.4)); const bn=tor(.3,.06,0xd32f2f,0,.99,0); bn.rotation.x=Math.PI/2; B.push(bn); const sh=sph(.1,0xffd54f,.2,.78,.42,1,1,.3); B.push(sh); B.push(tor(.44,.05,0x5d4037,0,.4,0)); B[B.length-1].rotation.x=Math.PI/2; B.push(sph(.07,0xffd54f,0,.4,.44)); }
      else if(kind==='clown'){ face(H,0xffffff,{blush:false}); H.add(sph(.13,0xe53935,0,-.02,.5)); [-1,1].forEach(sd=>{ H.add(sph(.2,sd>0?0x2196f3:0xff5722,sd*.5,.18,0)); H.add(sph(.1,0xe53935,sd*.18,.06,.43,1.4,.7,.3)); }); H.add(sph(.22,0xffeb3b,0,.52,0,1,.6,1)); const mt=H.userData.mouth; if(mt){ mt.material.color.setHex(0xe53935); mt.scale.set(1.6,1.6,1); } const rf=tor(.4,.12,0xffeb3b,0,.98,0); rf.rotation.x=Math.PI/2; B.push(rf); B.push(sph(.1,0xe53935,-.1,.9,.44)); B.push(sph(.1,0xe53935,.1,.9,.44)); B.push(sph(.06,0x2196f3,0,.9,.46)); [0,1,2].forEach(i=>B.push(sph(.07,[0xff5722,0x4caf50,0x2196f3][i],0,.7-i*.17,.43))); }
      else if(kind==='chef'){ face(H,skin); H.add(cyl(.42,.4,.45,0xffffff,0,.65,0,18)); H.add(sph(.5,0xffffff,0,.95,0,1,.7,1)); H.add(sph(.09,0x333333,-.07,-.05,.5,1.4,.5,.4)); H.add(sph(.09,0x333333,.07,-.05,.5,1.4,.5,.4)); B.push(bx(.6,.7,.05,0xffffff,0,.55,.43)); const nk=tor(.28,.04,0xe53935,0,.98,.03); nk.rotation.x=Math.PI/2; B.push(nk); const sp=new THREE.Group(); sp.add(cyl(.025,.025,.5,0x8d6e63,0,0,0,6)); sp.add(bx(.2,.2,.03,0xb0bec5,0,.35,0)); out.hand.R=sp; sp.position.set(0,-.3,.1); }
      else if(kind==='pharaoh'){ face(H,0xd9a066); H.add(sph(.55,0xffd54f,0,.12,-.04,1,.85,1)); [-1,1].forEach(sd=>{ for(let i=0;i<5;i++) H.add(bx(.2,.16,.38,i%2?0x1e88e5:0xffd54f,sd*.5,-.05-i*.17,-.06)); });
      const cb=cone(.07,.28,0x43a047,0,.55,.4,8); H.add(cb); H.add(cyl(.05,.04,.35,0x1e88e5,0,-.55,.45,8)); const cl=tor(.4,.1,0xffd54f,0,.95,0); cl.rotation.x=Math.PI/2; B.push(cl); const cl2=tor(.46,.05,0x1e88e5,0,.9,0); cl2.rotation.x=Math.PI/2; B.push(cl2); }
      else if(kind==='viking'){ face(H,skin); const hl=sph(.55,0x90a4ae,0,.14,0,1,.8,1); H.add(hl); H.add(cyl(.55,.55,.07,0x546e7a,0,.28,0,18)); [-1,1].forEach(sd=>{ const h=cone(.1,.5,0xf5f5dc,sd*.58,.5,0,8); h.rotation.z=-sd*.7; H.add(h); }); H.add(sph(.42,0xe08a2e,0,-.26,.2,1,.8,.8)); [-1,1].forEach(sd=>{ const b=cyl(.07,.04,.5,0xe08a2e,sd*.12,-.6,.35,6); H.add(b); }); B.push(tor(.44,.1,0x6d4c41,0,.95,0)); B[0].rotation.x=Math.PI/2; B.push(tor(.44,.05,0x3e2723,0,.4,0)); B[1].rotation.x=Math.PI/2; const ax=new THREE.Group(); ax.add(cyl(.03,.03,1,0x6d4c41,0,0,0,6)); ax.add(bx(.35,.3,.04,0xb0bec5,.17,.42,0)); out.hand.R=ax; ax.position.set(0,-.3,.1); }
      else if(kind==='santa'){ face(H,skin); const ht=cone(.46,.95,0xe53935,0,.8,-.05,16); ht.rotation.x=-.3; H.add(ht); H.add(sph(.1,0xffffff,0,1.2,-.4)); const br=tor(.46,.09,0xffffff,0,.4,0); br.rotation.x=Math.PI/2; H.add(br); H.add(sph(.4,0xffffff,0,-.3,.22,1,.85,.7)); H.add(sph(.1,0xffffff,0,-.02,.5,1.6,.5,.4)); B.push(cyl(.46,.5,.7,0xe53935,0,.55,0,16,true)); B.push(bx(.8,.1,.5,0x1a1a1a,0,.45,0)); B.push(bx(.16,.14,.04,0xffd54f,0,.45,.5)); B.push(sph(.3,0x8d6e63,0,.72,-.5)); }
      else if(kind==='alien'){ bare(H,0x7ee06b,1.1,1.05,1.05); [-1,1].forEach(sd=>{ const e=mkEye(H,sd*.2,.04,.44,.14,0x0a0a0a,1.6); e.rotation.z=sd*.4; H.add(sph(.03,0xffffff,sd*.2+.03,.1,.52)); const an=cyl(.015,.015,.4,0x7ee06b,sd*.2,.68,0,5); an.rotation.z=-sd*.25; H.add(an); H.add(sph(.07,0xffee58,sd*.28,.88,0)); }); H.add(bx(.12,.02,.02,0x2e7d32,0,-.22,.5)); B.push(tor(.44,.06,0xcfd8dc,0,.98,0)); B[0].rotation.x=Math.PI/2; out.anim.push(t=>{ H.rotation.z=Math.sin(t*2)*.06; }); }
      else if(kind==='zombie'){ face(H,0x9bb88a,{blush:false}); const ey=H.userData.eyes; ey[0].scale.setScalar(1.5); ey[1].scale.setScalar(.8); H.userData.skull.scale.y=.94; [0,1,2].forEach(i=>H.add(cone(.05,.2,0x2f3b2a,-.2+i*.2,.5,0,5))); H.add(bx(.25,.025,.03,0x3a2a2a,.1,.3,.45)); [0,1,2].forEach(i=>H.add(bx(.015,.07,.03,0x3a2a2a,.0+i*.07,.3,.46))); if(H.userData.mouth){ H.userData.mouth.scale.set(1,1,1); H.userData.mouth.material.color.setHex(0x2a1010); } B.push(cyl(.46,.5,.5,0x607d8b,0,.62,0,10,true)); [-1,1].forEach(sd=>B.push(bx(.1,.3,.03,0x607d8b,sd*.25,.3,.46))); }
      else if(kind==='skeleton'){ bare(H,0xf4f4f4,1,1,1); [-1,1].forEach(sd=>mkEye(H,sd*.19,.06,.43,.12,0x111111,1.1)); const ns=cone(.04,.1,0x222222,0,-.06,.49,3); ns.rotation.x=Math.PI; H.add(ns); H.add(bx(.3,.08,.03,0x222222,0,-.22,.47)); for(let i=-2;i<=2;i++) H.add(bx(.015,.08,.04,0xf4f4f4,i*.06,-.22,.49)); [0,1,2].forEach(i=>B.push(bx(.5-i*.06,.05,.05,0xf4f4f4,0,.45+i*.14,.43))); B.push(bx(.05,.5,.05,0xf4f4f4,0,.62,.43)); }
      else if(kind==='bunny'){ face(H,0xfafafa,{noEars:true}); [-1,1].forEach(sd=>{ const e=sph(.12,0xfafafa,sd*.2,.95,-.02,1,3.2,.6); e.rotation.z=-sd*.12; H.add(e); const i2=sph(.06,0xffb6c1,sd*.2,.95,.03,1,3,.4); i2.rotation.z=-sd*.12; H.add(i2); }); H.add(sph(.06,0xff8fa3,0,-.02,.5,1.2,.9,.8)); [-1,1].forEach(sd=>H.add(bx(.05,.1,.03,0xffffff,sd*.03,-.2,.48))); B.push(sph(.17,0xffffff,0,.35,-.45)); B.push(sph(.3,0xffffff,0,.62,.3,1,1.1,.4)); out.anim.push((t,u)=>{ H.children.forEach(c=>{}); }); }
      else if(kind==='cat'){ face(H,0xf0a04b,{noEars:true}); [-1,1].forEach(sd=>{ const e=cone(.17,.32,0xf0a04b,sd*.33,.5,0,3); e.rotation.z=-sd*.25; H.add(e); const i2=cone(.09,.2,0xffb6c1,sd*.33,.48,.06,3); i2.rotation.z=-sd*.25; H.add(i2); for(let i=0;i<3;i++){ const w=bx(.4,.012,.012,0x333333,sd*.42,-.1+(i-1)*.05,.48); w.rotation.z=sd*(i-1)*.15; H.add(w); } }); H.add(cone(.05,.06,0xff8fa3,0,-.04,.5,3)).children; const tl=new THREE.Group(); tl.add(cyl(.05,.07,.8,0xf0a04b,0,.4,0,8)); tl.position.set(0,.35,-.45); tl.rotation.x=-.6; B.push(tl); out.anim.push((t,u)=>{ tl.rotation.z=Math.sin(t*4)*(.3+u.walk*.3); }); }
      else if(kind==='bear'){ face(H,0x8d5a2b,{noEars:true}); [-1,1].forEach(sd=>{ H.add(sph(.18,0x8d5a2b,sd*.38,.38,0)); H.add(sph(.1,0xd7b48a,sd*.38,.38,.1)); }); H.add(sph(.22,0xd7b48a,0,-.12,.4,1,.8,.8)); H.add(sph(.07,0x222222,0,-.05,.58,1.2,.8,.7)); B.push(sph(.17,0x8d5a2b,0,.35,-.45)); B.push(sph(.3,0xd7b48a,0,.6,.3,1,1.1,.4)); }
      else if(kind==='dino'){ bare(H,0x4caf50,1,.95,1.05); H.add(sph(.34,0x4caf50,0,-.1,.4,1,.75,1.1)); [-1,1].forEach(sd=>{ mkEye(H,sd*.24,.14,.38,.09,0xffee58,1).rotation.y=0; H.add(sph(.03,0x111111,sd*.24,.14,.45)); H.add(sph(.03,0x2e7d32,sd*.1,-.05,.74)); }); for(let i=0;i<4;i++) H.add(cone(.07,.16,0xff9800,0,.5-i*.0,-.1-i*.12,5)); H.children.slice(-4).forEach((c,i)=>{ c.position.set(0,.5-i*.12,-.18-i*.12); c.rotation.x=-.5-i*.2; }); H.add(bx(.3,.05,.04,0xffffff,0,-.22,.7)); for(let i=0;i<4;i++) B.push(cone(.09,.2,0xff9800,0,1.0-i*.2,-.4+Math.sin(i)*.0,5)); const tl=cone(.2,.8,0x4caf50,0,.3,-.7,8); tl.rotation.x=-1.9; B.push(tl); out.anim.push((t,u)=>{ tl.rotation.z=Math.sin(t*4)*(.1+u.walk*.3); }); }
      else if(kind==='superhero'){ face(H,skin); H.add(sph(.53,0x222222,0,.14,-.04,1,.78,1)); H.add(bx(.82,.22,.05,0x1565c0,0,.08,.46)); H.userData.eyes.forEach(e=>{ e.position.z=.52; e.children[0].material=new THREE.MeshBasicMaterial({color:0xffffff}); e.children[1].visible=false; }); const cp=bx(.85,1.0,.05,0xe53935,0,.62,-.44); cp.rotation.x=.1; B.push(cp); out.anim.push((t,u)=>{ cp.rotation.x=.1+u.walk*.4+Math.sin(t*7)*.06*u.walk; }); const em=cone(.17,.24,0xffeb3b,0,.8,.45,3); em.rotation.x=Math.PI/2; B.push(em); B.push(tor(.43,.05,0xffeb3b,0,.4,0)); B[B.length-1].rotation.x=Math.PI/2; }
      else if(kind==='fairy'){ face(H,skin); H.add(sph(.54,0xff8fd1,0,.1,-.07,1,.9,.95)); H.add(sph(.17,0xff8fd1,0,.55,-.1)); const fc=tor(.42,.05,0x66bb6a,0,.42,0,18); fc.rotation.x=Math.PI/2; H.add(fc); [0,1,2,3,4,5].forEach(i=>{ const a=i/6*6.283; H.add(sph(.07,[0xffeb3b,0xffffff][i%2],Math.cos(a)*.42,.45,Math.sin(a)*.42)); }); const wg=[-1,1].map(sd=>{ const w=new THREE.Mesh(new THREE.CircleGeometry(.5,14),MB(0xb3e5fc,.55)); w.scale.set(.7,1.1,1); w.position.set(sd*.38,.9,-.4); w.rotation.y=sd*.5; B.push(w); return w; }); out.anim.push((t,u)=>{ wg.forEach((w,i)=>{ w.rotation.y=(i?1:-1)*(.5+Math.sin(t*12)*.3); }); }); B.push(cyl(.4,.58,.5,0xce93d8,0,.4,0,16,true)); const wd=new THREE.Group(); wd.add(cyl(.02,.02,.55,0xfff59d,0,0,0,6)); const s2=emo('⭐',.3); s2.position.y=.35; wd.add(s2); out.hand.R=wd; wd.position.set(0,-.3,.1); }
      else if(kind==='pumpkin'){ H.userData.eyes=[]; const sk=sph(.55,0xff7a00,0,0,0,1.15,.95,1.15); H.add(sk); H.userData.skull=sk; [-.35,0,.35].forEach(x=>{ const r=sph(.5,0xe66a00,x,0,0,.45,.92,1.05); H.add(r); }); H.add(cyl(.07,.1,.22,0x558b2f,0,.52,0,6)); const lf=sph(.12,0x7cb342,.14,.55,0,1.6,.3,.8); H.add(lf); [-1,1].forEach(sd=>{ const e=cone(.1,.17,0xffee58,sd*.22,.1,.55,3); e.material=MB(0xffee58); H.add(e); H.userData.eyes.push(e); }); for(let i=-2;i<=2;i++){ H.add(bx(.08,.07,.03,0xffee58,i*.1,-.16-(Math.abs(i)===1?.02:0)+(i%2?0:.03),.56)); } B.push(cyl(.44,.48,.5,0x4a148c,0,.6,0,12,true)); out.anim.push(t=>{ H.userData.eyes.forEach(e=>e.material.color.setHex(Math.sin(t*9)>-.7?0xffee58:0xffb300)); }); }
      return out;
    }
    const SKINS=[['girl','Mädchen','👧'],['boy','Junge','👦'],['vampire','Vampir','🧛'],['robot','Roboter','🤖'],['pirate','Pirat','🏴‍☠️'],['wizard','Zauberer','🧙'],['cowboy','Cowboy','🤠'],['clown','Clown','🤡'],['chef','Koch','👨‍🍳'],['pharaoh','Pharao','🏺'],['viking','Wikinger','🪓'],['santa','Weihnachtsmann','🎅'],['alien','Alien','👽'],['zombie','Zombie','🧟'],['skeleton','Skelett','💀'],['bunny','Hase','🐰'],['cat','Katze','🐱'],['bear','Bär','🐻'],['dino','Dino','🦖'],['superhero','Superheld','🦸'],['fairy','Fee','🧚'],['pumpkin','Kürbis','🎃'],['human','Mensch','🧍']];
    const _bk=buildKind; function buildAll(k,c){ return XK.includes(k)?buildX(k):_bk(k,c); }
    return {kindOf,buildKind:buildAll,SKINS,XK};
  })();
  L.KD=KD;
  function setKind(m,u,kind){
    if(u.kd){ const kb=u.kd; [kb.head].concat(kb.body).forEach(o=>{ m.remove(o); const i=u.extra.indexOf(o); if(i>=0) u.extra.splice(i,1); }); (u.kdW||[]).forEach(w=>{ if(w.parent) w.parent.remove(w); const i=u.extra.indexOf(w); if(i>=0) u.extra.splice(i,1); }); }
    u.kd=null; u.kdW=[]; u.kdKind=kind||null; u.kdArm=null; if(!kind||!u.head){ if(u.head) u.head.visible=true; return; }
    const kb=KD.buildKind(kind); if(!kb) return; u.kd=kb; m.add(kb.head); u.extra.push(kb.head); kb.body.forEach(o=>{ m.add(o); u.extra.push(o); });
    const armR=u.arms.find(a=>a.position.x>0), armL=u.arms.find(a=>a.position.x<0); u.armR=armR; const att=(arm,o)=>{ if(!arm||!o) return; const w=new THREE.Group(); w.scale.set(1,1/1.5,1); w.position.y=-.1; w.add(o); arm.add(w); u.extra.push(w); u.kdW.push(w); };
    att(armR,kb.hand.R); att(armL,kb.handL);
    if(!u.raised){ u.raised=1; m.children.forEach(c=>{ if(c.isSprite&&c.position.y>2&&!c.userData._keep) c.position.y+=.35; }); }
  }
  function dress(m,op,isSelf){
    let u=m.userData._zl;
    if(!u){ u=m.userData._zl={ ph:Math.random()*10, lx:m.position.x, lz:m.position.z, walk:0, idle:0, nextBlink:performance.now()+2000+Math.random()*3000, blink:0, extra:[] };
      const ch=m.children; u.arms=ch.filter(c=>c.isMesh&&Math.abs(c.position.x)>.5&&c.position.y>.4&&c.position.y<.9); u.armZ=u.arms.map(a=>a.position.z); u.feet=ch.filter(c=>c.isMesh&&c.position.y<.2&&Math.abs(c.position.x)>.1); u.head=ch.find(c=>c.isSprite&&Math.abs(c.position.y-1.38)<.05); u.hs=u.head?u.head.scale.clone():null; u.body=ch.find(c=>c.isMesh&&c.position.y>.5&&c.position.y<.7&&Math.abs(c.position.x)<.1);
      const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=.03; sh.userData._keep=1; m.add(sh); u.sh=sh; u.extra.push(sh);
      const chr=String((op&&op.char)||(isSelf&&ZS._myPersonality?ZS._myPersonality().char:'')||''); let face=null; for(const k in TAILS){ if(chr.includes(k)){ face=k; break; } }
      if(face){ const t=mkTail(TAILS[face][0],TAILS[face][1]); m.add(t); u.tail=t; u.extra.push(t); }
      for(const h in OUT){ if(chr.includes(h)){ const o=mkOutfit(OUT[h],u.body); m.add(o); u.extra.push(o); u.outfit=o; break; } }
      u.chr=chr; try{ setKind(m,u,KD.kindOf(chr)); }catch(e){ u.kd=null; }
      const mk=e=>{ const s=emo(e,.9); s.position.set(.75,2.0,0); s.visible=false; s.userData._keep=1; m.add(s); u.extra.push(s); return s; }; u.em={hit:mk('💫'),dead:mk('💀'),idle:mk('💤'),happy:mk('😊'),sweep:mk('😎')};
    }
    // 👽 Spieler fliegt gerade als UFO (Alien-Event): UFO statt Figur, in der Luft
    if(!isSelf&&op&&op.uy&&window.ZAlien&&ZAlien._mkUfo){ if(!u.ufo){ u.ufo=ZAlien._mkUfo(); u.ufo.scale.setScalar(.45); m.add(u.ufo); } u.ufo.visible=true; u.ufo.rotation.y+=.05; u.hid=u.hid||[]; m.children.forEach(c=>{ if(c!==u.ufo&&!c.userData._keep&&!(c.isSprite&&c.position.y>2)&&c.visible){ c.visible=false; if(!u.hid.includes(c)) u.hid.push(c); } }); m.position.y=op.uy-1.7; if(u.sh){ u.sh.visible=true; u.sh.position.y=.03-m.position.y; } u.flying=true; return; }
    if(u.flying){ u.flying=false; if(u.ufo) u.ufo.visible=false; (u.hid||[]).forEach(c=>{ c.visible=true; }); u.hid=[]; if(u.sh) u.sh.position.y=.03; m.position.y=0; }
    const now=performance.now(), dt=Math.min(.1,(now-(u.t||now))/1000); u.t=now; const dx=m.position.x-u.lx, dz=m.position.z-u.lz; u.lx=m.position.x; u.lz=m.position.z; const spd=dt>0?Math.hypot(dx,dz)/dt:0;
    if(isSelf){ try{ const cz=ZG.carrying&&ZG.carrying.animal?ZG.carrying.animal.e:null; if(u.cEm!==cz){ if(u.cSp){ m.remove(u.cSp); u.cSp=null; } if(cz){ const sp=emo(cz,1.8); sp.position.set(0,3.1,0); sp.userData._keep=1; m.add(sp); u.cSp=sp; } u.cEm=cz; } if(u.cSp) u.cSp.position.y=3.1+Math.sin(performance.now()/300)*.1; }catch(e){} }
    const st=op||{}; const sweep=!!(window.ZSweeper&&((isSelf&&ZSweeper.on)||(!isSelf&&ZSweeper.all&&st.name&&ZSweeper.all[String(st.name).toLowerCase().replace(/[.#$\[\]\/]/g,'_')])));
    const on=true; /* v906: Figuren/Skins (3D-Köpfe, Körper, Schweif) hängen NICHT mehr am Schalter „Lebendige Grafik“ */ u.extra.forEach(e=>{ if(e.isSprite) return; const v=e.userData._keep?on:(on&&!sweep); if(e.visible!==v) e.visible=v; });
    try{ L.kindOf=KD.kindOf; const _ov=(isSelf&&ZG._kindOv&&ZG._kindOv.until>Date.now())?ZG._kindOv.kind:null; if(isSelf&&!_ov) L._selfBase=(window.ZSkins&&ZSkins.cur&&ZSkins.cur())||KD.kindOf(u.chr)||null; const wantK=_ov||(isSelf?(window.ZSkins&&ZSkins.cur&&ZSkins.cur()):(op&&op.sk))||KD.kindOf(u.chr); if((wantK||null)!==u.kdKind){ setKind(m,u,wantK); } }catch(e){}
    if(u.head&&u.kd) u.head.visible=!on;
    { const hb=!!(u.kd&&u.kd.hideBody&&on&&!sweep); [u.body].concat(u.arms||[],u.feet||[]).forEach(o=>{ if(o&&o.visible===hb) o.visible=!hb; }); }
    if(u.kd&&on&&!sweep){ const kd=u.kd, tt=now/1000; kd.anim.forEach(f=>{ try{ f(tt,u); }catch(e){} });
      if(kd.trail) kd.trail.visible=spd>12&&spd<40; if(kd.mag&&u.armR){ if(u.idle>4){ u.armR.rotation.x=-2.2+Math.sin(tt*2)*.1; kd._up=1; } }
      if(kd.stick) kd.stick.rotation.x=-.2+Math.sin(u.ph)*.2*u.walk;
      let k=1; if(now>u.nextBlink){ u.blink=now; u.nextBlink=now+2500+Math.random()*3500; } const bt=now-u.blink; if(bt<140) k=1-.9*Math.sin(bt/140*Math.PI);
      (kd.head.userData.eyes||[]).forEach(e=>{ e.scale.y=(st.dead?.15:k); }); kd.head.position.y=1.45+Math.sin(u.ph*2)*.03*u.walk;
      if(kd.head.userData.mouth) kd.head.userData.mouth.scale.set(1,(!st.dead&&u.idle<=25&&u.walk>.3)?1.4:1,1); }
    if(!on){ Object.values(u.em).forEach(s=>s.visible=false); return; } if(spd>.4&&spd<40){ u.walk=Math.min(1,u.walk+dt*6); u.idle=0; } else { u.walk=Math.max(0,u.walk-dt*5); u.idle+=dt; }
    u.ph+=dt*(4+Math.min(spd,18)*.5); const sw=Math.sin(u.ph)*u.walk;
    u.arms.forEach((a,i)=>{ const sd=a.position.x>0?1:-1; a.position.z=(u.armZ[i]||0)+sw*.28*sd; a.rotation.x=sw*.7*sd; });
    u.feet.forEach(f=>{ const sd=f.position.x>0?1:-1; f.position.z=.05-sw*.2*sd; f.position.y=.06+Math.max(0,sw*sd)*.08; });
    if(u.tail){ u.tail.rotation.y=Math.sin(now/220+u.ph)*(.25+u.walk*.35); }
    if(u.outfit&&u.outfit.userData.cape){ u.outfit.userData.cape.rotation.x=.18+u.walk*.35+Math.sin(now/180)*.06*u.walk; }
    if(u.sh){ u.sh.visible=true; }
    if(u.kd){ let tgt=isSelf?(ZG.yaw||0)+Math.PI:(st._heading!=null?st._heading:m.rotation.y); let d=tgt-m.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); m.rotation.y+=d*Math.min(1,dt*10); }
    // Blinzeln / Quetschen des Kopfes
    if(u.head&&u.hs){ let k=1; if(now>u.nextBlink){ u.blink=now; u.nextBlink=now+2500+Math.random()*3500; } const bt=now-u.blink; if(bt<140) k=1-.16*Math.sin(bt/140*Math.PI); const bob=1+Math.sin(u.ph*2)*.03*u.walk; u.head.scale.set(u.hs.x*(2-k)*.5+u.hs.x*.5,u.hs.y*k*bob,1); }
    // Gefühle
    const hit=m.userData.slapT&&Date.now()-m.userData.slapT<2000, dead=!!st.dead;
    const near=!isSelf&&Math.hypot(m.position.x-ZG.pl.x,m.position.z-ZG.pl.z)<7;
    u.em.dead.visible=dead; u.em.hit.visible=!dead&&hit; u.em.sweep.visible=!dead&&!hit&&sweep; u.em.idle.visible=!dead&&!hit&&!sweep&&u.idle>25; u.em.happy.visible=!dead&&!hit&&!sweep&&u.idle<=25&&near&&Math.sin(now/1400+u.ph)>.6;
    Object.values(u.em).forEach(s=>{ if(s.visible) s.position.y=2.0+Math.sin(now/300)*.08; });
  }

  // ── Wolken, Wasser, Tiere, Hauptschleife ──
  function nature(dt,now){
    if(!L.grp) return; const t=(now-L.t0)/1000; L.uT.value=t; const p=ZG.pl;
    L.clouds.forEach(c=>{ c.sp.position.x+=c.v*dt; if(c.sp.position.x>230){ c.sp.position.x=-230; } c.sh.position.x=c.sp.position.x; c.sh.position.z=c.sp.position.z; });
    L.ponds.forEach(q=>{ q.wt.offset.x+=dt*.025; q.wt.offset.y+=dt*.018; q.gt.offset.x-=dt*.03; q.gt.offset.y+=dt*.022; });
    L.bf.forEach(b=>{ const near=Math.hypot(b.hx-p.x,b.hz-p.z)<150; b.g.visible=near; if(!near) return; const a=t*b.sp+b.ph; b.g.position.set(b.hx+Math.sin(a*1.3)*9+Math.sin(a*3.1)*2,1.3+Math.sin(a*1.9)*.8+.6,b.hz+Math.cos(a*1.1)*9); b.g.rotation.y=Math.atan2(Math.cos(a*1.3)*9*1.3,-Math.sin(a*1.1)*9*1.1); const f=Math.sin(t*22+b.ph)*.9; b.w1.rotation.z=f; b.w2.rotation.z=-f; });
    L.birds.forEach(b=>{ const a=t*b.sp+b.ph; b.g.position.set(b.cx+Math.cos(a)*b.R,b.y+Math.sin(a*2)*1.2,b.cz+Math.sin(a)*b.R); const dir=b.sp>0?1:-1; b.g.rotation.y=Math.atan2(-Math.sin(a)*dir,Math.cos(a)*dir)+Math.PI/2*0; const f=Math.sin(t*9+b.ph*3)*.7; b.wl.rotation.z=f; b.wr.rotation.z=-f; b.g.rotation.y=Math.atan2(-Math.sin(a)*b.sp,Math.cos(a)*b.sp)+Math.PI/2; });
    (L._pulse||[]).forEach((h,i)=>{ h.material.opacity=.55+Math.sin(t*2+i)*.15; });
  }
  function animals(){
    try{ const t=Date.now()/1000; (ZG.encGr||[]).forEach(g=>{ const sp=g.userData.animalSprite; if(!sp||!sp.userData.face) return; const f=sp.userData.face; if(!f.userData._bs) f.userData._bs={x:Math.abs(f.scale.x),y:f.scale.y}; const b=f.userData._bs, ph=(sp.userData.animPhase||0); if(!cfg.fx){ f.scale.set(Math.sign(f.scale.x||1)*b.x,b.y,1); return; } f.scale.set(Math.sign(f.scale.x||1)*b.x*(1-.035*Math.sin(t*2+ph)),b.y*(1+.055*Math.sin(t*2+ph)),1);
      const d=Math.hypot(ZG.pl.x-g.position.x,ZG.pl.z-g.position.z); if(d<9&&!g.userData._lh||(g.userData._lh&&t-g.userData._lh>6&&d<9)){ g.userData._lh=t; const h=emo('💛',.9); h.position.set(0,3.6,0); g.add(h); h.userData.born=t; (L.hearts=L.hearts||[]).push(h); } }); (L.hearts||[]).forEach(h=>{ const a=Date.now()/1000-h.userData.born; h.position.y=3.6+a*1.2; h.material.opacity=Math.max(0,1-a/1.6); if(a>1.6){ h.parent&&h.parent.remove(h); h._dead=1; } }); L.hearts=(L.hearts||[]).filter(h=>!h._dead); }catch(e){}
  }
  function loop(){
    const now=performance.now(); const dt=Math.min(.1,(now-(L._t||now))/1000); L._t=now;
    try{ if(ready()){
      if(!L.built&&now-L.t0>7000) build();
      if(L.built){ if(cfg.fx) nature(dt,now); animals(); }
      leaf(dt);
      if(L.trees&&cfg.fx){ const p=ZG.pl; for(let i=0;i<L.trees.length;i++){ const t=L.trees[i], dx=p.x-t[0], dz=p.z-t[1]; if(dx>1.6||dx<-1.6||dz>1.6||dz<-1.6) continue; const d=Math.hypot(dx,dz); if(d<1.1){ const k=d>.01?1.1/d:1; p.x=t[0]+(d>.01?dx*k:1.1); p.z=t[1]+(d>.01?dz*k:0); } } }
      try{ if(window.ZDrone&&!ZDrone.on&&ZDrone.av&&!ZG._meadowCut&&!ZG._meadowActive) ZDrone._rm(); }catch(e){}
      Object.keys(ZG.otherM||{}).forEach(n=>{ const m=ZG.otherM[n]; if(!m) return;
        // Kein „zweites Ich": Figur mit meinem eigenen Namen oder (in der Ego-Ansicht) direkt in der Kamera ausblenden
        let self=false; try{ self=String(n).toLowerCase()===String(ZS.player||'').toLowerCase(); if(!self&&!(window.ZDrone&&ZDrone.on)&&Math.hypot(m.position.x-ZG.pl.x,m.position.z-ZG.pl.z)<1.3) self=true; }catch(e){}
        if(self){ if(m.visible) m.visible=false; m.userData._zSelfHid=1; return; } if(m.userData._zSelfHid){ m.visible=true; m.userData._zSelfHid=0; }
        dress(m,(ZG.otherPl||{})[n],false); });
      try{ if(window.ZDrone&&ZDrone.on&&ZDrone.av) dress(ZDrone.av,{name:ZS.player,char:(ZS._myPersonality?ZS._myPersonality().char:'')},true); }catch(e){}
      L._ap=(L._ap||0)+dt; if(L._ap>1){ L._ap=0; L.apply(); L._ui(); L._sweeperSelf(); L._sfx(); }
    } }catch(e){}
    requestAnimationFrame(loop);
  }
  // Eigene Kehrmaschine in der Drohnenansicht
  L._sweeperSelf=()=>{ try{ const D=window.ZDrone, av=D&&D.av; if(!av||!window.ZSweeper) return; const on=!!ZSweeper.on&&cfg.fx!==undefined; let sw=av.userData._zsw; if(on&&!sw){ sw=ZSweeper._model(); sw.rotation.y=Math.PI; av.add(sw); av.userData._zsw=sw; } if(sw){ sw.visible=on; if(sw.userData.brush) sw.userData.brush.rotation.x=performance.now()/70; if(sw.userData.beacon) sw.userData.beacon.visible=Math.sin(performance.now()/100)>0; av.children.forEach(c=>{ if(c!==sw&&!(c.userData&&c.userData._zl)&&c.visible!==!on&&!c.isSprite){ /* Körper ausblenden */ } }); av.children.forEach(c=>{ if(c===sw) return; if(c.isMesh&&!(c.geometry&&c.geometry.type==='PlaneGeometry')) c.visible=!on; if(c.isSprite&&c.position.y>1.3&&c.position.y<1.5) c.visible=!on; }); } }catch(e){} };
  // Feuerwerk bei Rebirth/Tagesziel/Wunsch
  L._sfx=()=>{ try{ if(window.ZSfx&&!ZSfx.play._zlf){ const o=ZSfx.play; ZSfx.play=function(ev){ if(ev==='rebirth'||ev==='goal'||ev==='wish') L.fireworks(); return o.apply(this,arguments); }; ZSfx.play._zlf=1; } }catch(e){} };
  L.fireworks=()=>{ if(!cfg.fx||L._fw) return; const c=document.createElement('canvas'); c.width=innerWidth; c.height=innerHeight; c.style.cssText='position:fixed;inset:0;z-index:10001;pointer-events:none'; document.body.appendChild(c); L._fw=c; const x=c.getContext('2d'); const ps=[]; const t0=performance.now(); let nextB=0, nb=0;
    const burst=()=>{ const cx=innerWidth*(.2+Math.random()*.6), cy=innerHeight*(.15+Math.random()*.35), hue=Math.random()*360; for(let i=0;i<70;i++){ const a=Math.random()*6.283, s=80+Math.random()*190; ps.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1.4+Math.random()*.6,h:hue+Math.random()*50}); } };
    const f=n=>{ const t=(n-t0)/1000, dt=Math.min(.05,(n-(f.p||n))/1000); f.p=n; if(nb<6&&t>=nextB){ burst(); nb++; nextB+=.45; } x.clearRect(0,0,c.width,c.height); x.globalCompositeOperation='lighter'; ps.forEach(p=>{ if(p.l<=0) return; p.l-=dt; p.vy+=140*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=.985; const a=Math.max(0,p.l/1.4); x.fillStyle='hsla('+p.h+',100%,60%,'+a+')'; x.beginPath(); x.arc(p.x,p.y,2.4,0,6.3); x.fill(); }); if(t<4.2) requestAnimationFrame(f); else { c.remove(); L._fw=null; } }; requestAnimationFrame(f); };

  // ── Öffnen-Animation der Fenster (wächst aus dem angetippten Knopf) ──
  const css=document.createElement('style'); css.textContent='@keyframes zlOpen{from{transform:scale(.15);opacity:0}to{transform:scale(1);opacity:1}}body:not(.zl-noanim) .zp:not(.off)>.zpi{transform-origin:var(--zox,15%) var(--zoy,60%);animation:zlOpen .26s cubic-bezier(.2,.9,.3,1.15)}'; document.head.appendChild(css);
  document.addEventListener('pointerdown',e=>{ try{ const r=e.target.closest&&e.target.closest('.hb,button,[onclick]'); const b=(r||e.target).getBoundingClientRect?(r||e.target).getBoundingClientRect():null; const x=b&&b.width?b.left+b.width/2:e.clientX, y=b&&b.height?b.top+b.height/2:e.clientY; document.documentElement.style.setProperty('--zox',Math.round(x/innerWidth*100)+'%'); document.documentElement.style.setProperty('--zoy',Math.round(y/innerHeight*100)+'%'); }catch(x){} },true);

  // ── Einstellungen im Menü ──
  L._ui=()=>{ try{ const pm=document.getElementById('pmenu'), p=document.getElementById('p-menu'); if(!pm||!p||p.classList.contains('off')||document.getElementById('zlife-set')) return;
    const d=document.createElement('div'); d.id='zlife-set'; d.style.cssText='margin:10px 0;padding:10px;border-radius:12px;background:rgba(255,255,255,.07);text-align:left;font-size:.8rem'; 
    const row=(k,l,sub)=>'<label style="display:flex;align-items:center;gap:10px;margin:6px 0;cursor:pointer"><input type="checkbox" data-k="'+k+'" '+(cfg[k]?'checked':'')+' style="width:20px;height:20px"><span><b>'+l+'</b><br><span style="opacity:.65;font-size:.7rem">'+sub+'</span></span></label>';
    d.innerHTML='<div style="font-weight:900;margin-bottom:4px">🌿 Grafik &amp; Deko</div>'+row('fx','Lebendige Grafik','Bäume, Gras, Wolken, Teiche, Vögel, Figuren-Animationen, Feuerwerk')+row('leaves','Blätter beim Laufen','kleine Blätter wirbeln hinter dir auf')+row('deco','Deko anzeigen','Riesenrad, Karussell &amp; Co. vom Admin (ausschalten = verschwinden)');
    d.querySelectorAll('input').forEach(i=>i.onchange=()=>{ cfg[i.dataset.k]=i.checked; save(); L.apply(); });
    pm.parentNode.insertBefore(d,pm.nextSibling); }catch(e){} };
  requestAnimationFrame(loop);
})();

/* ZAlien (v773) — 👽 Alien-Event: alle 12 Std ab Rebirth 2 (oder Admin). UFOs saugen Spieler ein → 3 Min Flug → Geschenkschleuder-Klickkampf */
(function(){
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const big=(t,c,ms)=>{ try{ ZG._bigText(t,c||'#fff',ms||2500); }catch(e){} };
  const bal=()=>{ try{ return (ZS.dsMT||0)+(ZS.zoo.mt||0); }catch(e){ return 0; } };
  const fmt=v=>{ try{ if(typeof $mt==='function') return $mt(v); }catch(e){} return Math.round(v).toLocaleString('de-CH'); };
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const K=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
  const isTouch=()=>{ try{ return matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches; }catch(e){ return false; } };
  const vib=p=>{ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} };
  const busy=()=>{ try{ return !!(ZG._arcadeActive||ZG._jumpActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive||ZG._alienActive||ZG._coasterRide||(window.ZSweeper&&ZSweeper.on)||(typeof Tutorial!=='undefined'&&Tutorial._active)||(window.ZCoaster2&&ZCoaster2.ride)||(window.ZCoaster&&ZCoaster.ride)); }catch(e){ return false; } };
  const AUTO=12*3600000, AUTO_LEN=10*60000, T=22, NU=3, FLY=180000, CLICKS=30, CLICK_MS=10000;
  const ease=t=>{ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
  const A=window.ZAlien={ moving:false, ph:null, admin:null, local:0, _inited:false, ufo:[], immune:0, v:0, vy:0, gas:false, brk:false, up:false, dn:false, clicks:0,
    init(){
      if(A._inited) return; const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return; A._inited=true;
      try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){}
      r.ref('zoo_alien/admin').on('value',s=>{ A.admin=s.val(); });
      setInterval(A._slow,1000); A._loop();
      window.addEventListener('wheel',e=>{ if(A.ph==='fly'){ A.vyc=Math.max(-10,Math.min(10,(A.vyc||0)-e.deltaY*.04)); e.preventDefault(); } },{passive:false});
      document.addEventListener('pointerdown',e=>{ if(A.ph==='sling'&&A.slingState==='click'){ if(e.target&&e.target.closest&&e.target.closest('#zal-skip')) return; A.clicks++; vib(12); A._clickFx(e.clientX,e.clientY); A._clkUI(); } },true);
    },
    // ── Zeitplan ──
    until(){ if(window.evGateOk&&!evGateOk()) return 0; const n=tn(); let u=0; const slot=Math.floor(n/AUTO)*AUTO; if(n-slot<AUTO_LEN) u=slot+AUTO_LEN; if(A.admin&&A.admin.until>n) u=Math.max(u,A.admin.until); if(A.local>n) u=Math.max(u,A.local); return u>n?u:0; },
    nextAuto(){ const n=tn(); return Math.ceil((n+1)/AUTO)*AUTO; },
    adminStart(min){ const r=RT(); if(!r) return; const u=tn()+(min||10)*60000; r.ref('zoo_alien/admin').set({until:u,at:tn(),by:ZS.player}); toast('👽 Alien-Event gestartet ('+(min||10)+' Min)'); },
    adminStop(){ const r=RT(); if(r) r.ref('zoo_alien/admin').remove(); A.local=0; toast('👽 Alien-Event beendet'); },
    adminLocal(){ A.local=tn()+10*60000; toast('👽 Test: Aliens nur bei dir (10 Min)'); },
    _slow(){ try{ const u=A.until(), on=u>0; if(on&&!A._on){ A._banner('👽 ALIEN-EVENT! UFOs über dem Zoo – lauf weg vor dem grünen Strahl!'); try{ ZSfx&&ZSfx.play('alien'); }catch(e){} } if(!on&&A._on&&A.grp){ A._clear(); } A._on=on; }catch(e){} },
    _banner(t){ const b=document.createElement('div'); b.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:10001;background:linear-gradient(135deg,#39ff14,#0a8f3a);color:#000;font:900 .9rem Arial;padding:9px 18px;border-radius:30px;box-shadow:0 4px 22px rgba(60,255,100,.6);max-width:92vw;text-align:center;pointer-events:none'; b.textContent=t; document.body.appendChild(b); setTimeout(()=>b.remove(),7000); },
    // ── Modelle ──
    _mkUfo(){
      const g=new THREE.Group(); const M=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
      const disc=new THREE.Mesh(new THREE.SphereGeometry(4,20,12),M(0x9aa6b2)); disc.scale.set(1,.28,1); g.add(disc);
      const belly=new THREE.Mesh(new THREE.SphereGeometry(2.4,14,8),M(0x5c6773)); belly.scale.set(1,.4,1); belly.position.y=-.9; g.add(belly);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1.9,16,10,0,6.283,0,1.571),M(0x7dff9a,{transparent:true,opacity:.55})); dome.position.y=.5; g.add(dome);
      const al=ZG._makeEmojiSprite('👽'); al.scale.set(2.2,2.2,1); al.position.y=1.4; g.add(al);
      g.userData.lights=[]; for(let i=0;i<10;i++){ const a=i/10*6.283; const l=new THREE.Mesh(new THREE.SphereGeometry(.28,6,5),M(0xffee58)); l.position.set(Math.cos(a)*3.9,0,Math.sin(a)*3.9); g.add(l); g.userData.lights.push(l); }
      try{ if(window.ZLife){ const h=ZLife.halo(0x66ff88,9,.28); h.position.y=-1; g.add(h); } }catch(e){}
      g.scale.setScalar(1.4); return g; },
    _build(){
      if(A.grp) return; const g=new THREE.Group(); ZG.scene.add(g); A.grp=g;
      for(let i=0;i<NU;i++){ const u=A._mkUfo(); g.add(u); const bm=new THREE.Mesh(new THREE.CylinderGeometry(.8,4.8,1,24,1,true),new THREE.MeshBasicMaterial({color:0x6dff7a,transparent:true,opacity:.3,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false})); bm.visible=false; g.add(bm);
        const ring=new THREE.Mesh(new THREE.RingGeometry(3.7,4.9,32),new THREE.MeshBasicMaterial({color:0x6dff7a,transparent:true,opacity:.7,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.visible=false; g.add(ring);
        A.ufo.push({u,bm,ring,pos:V3((i-1)*30,48,-20),tg:null,inzone:0}); } },
    _clear(){ try{ ZG.scene.remove(A.grp); }catch(e){} A.grp=null; A.ufo=[]; },
    _names(){ const set={}; try{ set[K(ZS.player)]={x:ZG.pl.x,z:ZG.pl.z,me:1}; Object.values(ZG.otherPl||{}).forEach(op=>{ if(op&&op.name) set[K(op.name)]={x:op.x,z:op.z}; }); }catch(e){} return set; },
    _hash(a,b){ let h=(a*374761393+b*668265263)|0; h=(h^(h>>>13))*1274126177|0; return (h^(h>>>16))>>>0; },
    _tick(dt){
      const n=tn(), on=A.until()>0; if(!on&&!A.ph){ if(A.grp) A._clear(); return; }
      if(!A.grp) A._build(); const t=n/1000; const names=A._names(), keys=Object.keys(names).sort(); if(!keys.length) return;
      A.ufo.forEach((o,i)=>{
        const sh=t+i*7.3, k=Math.floor(sh/T), ph=(sh%T)/T; const pick=kk=>keys[A._hash(i+1,kk)%keys.length]; const tg=names[pick(k)], pv=names[pick(k-1)]||tg;
        const hov=V3(tg.x,48,tg.z), from=V3(pv.x,48,pv.z); const fly=ease(ph/.45); const want=ph<.45?from.clone().lerp(hov,fly):hov; want.y=48-ease((ph-.4)/.2)*10+Math.sin(t*1.3+i)*.8; if(ph>=.95) want.y=38+ease((1-ph)/.05)*10;
        o.pos.lerp(want,Math.min(1,dt*(ph<.45?3:1.4))); o.u.position.copy(o.pos); o.u.rotation.y+=dt*.6; o.u.userData.lights.forEach((l,j)=>{ l.material.color.setHex((Math.floor(t*6)+j)%2?0xffee58:0xff5252); });
        const warn=ph>=.5&&ph<.62, beam=ph>=.62&&ph<.95; o.beam=beam;
        const gy=0.1, H=o.pos.y-gy; o.bm.visible=beam; if(beam){ o.bm.scale.set(1,H,1); o.bm.position.set(o.pos.x,gy+H/2,o.pos.z); o.bm.material.opacity=.26+Math.sin(t*14)*.06; }
        o.ring.visible=warn||beam; if(o.ring.visible){ o.ring.position.set(o.pos.x,.14,o.pos.z); o.ring.material.color.setHex(warn?0xffd54f:0x6dff7a); o.ring.material.opacity=warn?(.4+Math.sin(t*12)*.3):.8; o.ring.scale.setScalar(1+Math.sin(t*5)*.05); }
        // Einsaugen?
        if(beam&&!A.ph&&A._eligible()){ const d=Math.hypot(ZG.pl.x-o.pos.x,ZG.pl.z-o.pos.z); if(d<4.3){ o.inzone+=dt; if(o.inzone>1.1) A._abduct(o); } else o.inzone=Math.max(0,o.inzone-dt); } else o.inzone=0;
      });
    },
    _eligible(){ try{ return !busy()&&!ZG.carrying&&n0()>A.immune&&!(ZHearts&&ZHearts.dead)&&!ZG._deathAt; }catch(e){ return false; } },
    // ── Entführung ──
    _abduct(o){
      A.ph='lift'; A.moving=true; ZG._alienActive=true; A.t0=performance.now(); A.y0=ZG.pl.y; A.x0=ZG.pl.x; A.z0=ZG.pl.z; A.v=0; A.vy=0; A.vyc=0; try{ ZG.joy.on=false; }catch(e){}
      vib([120,60,200]); big('👽 EINGESAUGT!','#6dff7a',2000); try{ ZSfx&&ZSfx.play('abduct'); }catch(e){} try{ ZSweeper&&ZSweeper._tone&&ZSweeper._tone(120,900,2.4); }catch(e){}
      A._ov(true); A.src=o;
    },
    _ov(on){ let e=document.getElementById('zal-ov'); if(!on){ if(e) e.remove(); return; } if(e) return; e=document.createElement('div'); e.id='zal-ov'; e.style.cssText='position:fixed;inset:0;z-index:9000;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(60,255,110,.0),rgba(20,160,70,.35) 70%,rgba(0,60,20,.6));animation:zalPulse 1.4s infinite'; document.body.appendChild(e); if(!document.getElementById('zal-st')){ const s=document.createElement('style'); s.id='zal-st'; s.textContent='@keyframes zalPulse{0%,100%{opacity:.7}50%{opacity:1}}@keyframes zalBurst{from{transform:translate(-50%,-50%) scale(.3);opacity:1}to{transform:translate(-50%,-50%) scale(1.6);opacity:0}}'; document.head.appendChild(s); } },
    move(dt){
      dt=Math.min(.1,dt); const p=ZG.pl, now=performance.now();
      if(A.ph==='lift'){ const k=ease((now-A.t0)/2800); p.y=A.y0+(40-A.y0)*k; p.x=A.x0+(A.src?(A.src.pos.x-A.x0)*k*.9:0); p.z=A.z0+(A.src?(A.src.pos.z-A.z0)*k*.9:0); ZG.yaw+=dt*1.2; if(k>=1){ A.ph='fly'; A.tf=now; A.immune=0; A._hud(true); toast(isTouch()?'👽 Steuern: Joystick lenkt · GAS/BREMSEN · ▲▼ Höhe':'👽 W/S Gas·Bremse · A/D lenken · Mausrad = hoch/runter',6000); } return; }
      if(A.ph==='fly'){
        const kk=ZG.keys||{}; const gas=A.gas||kk.KeyW||kk.ArrowUp, brk=A.brk||kk.KeyS||kk.ArrowDown; let st=0; if(kk.KeyD||kk.ArrowRight) st+=1; if(kk.KeyA||kk.ArrowLeft) st-=1; try{ if(ZG.joy&&ZG.joy.on) st+=ZG.joy.dx||0; }catch(e){} st=Math.max(-1,Math.min(1,st));
        if(brk) A.v=Math.max(0,A.v-40*dt); else if(gas) A.v=Math.min(24,A.v+12*dt); else A.v=Math.max(0,A.v-4*dt);
        ZG.yaw-=st*1.9*dt*(.4+.6*Math.min(1,A.v/6));
        let vt=0; if(A.up||kk.KeyE||kk.Space) vt=9; if(A.dn||kk.KeyQ||kk.ShiftLeft) vt=-9; A.vyc=(A.vyc||0)*Math.max(0,1-3*dt); vt+=A.vyc; A.vy+=(vt-A.vy)*Math.min(1,dt*5);
        p.x+=-Math.sin(ZG.yaw)*A.v*dt; p.z+=-Math.cos(ZG.yaw)*A.v*dt; p.y=Math.max(6,Math.min(130,p.y+A.vy*dt));
        const lim=(ZG.WR||210)-3, rr=Math.hypot(p.x,p.z); if(rr>lim){ p.x*=lim/rr; p.z*=lim/rr; A.v*=.6; }
        const left=FLY-(now-A.tf); const h=document.getElementById('zal-hud'); if(h){ const m=Math.floor(Math.max(0,left)/60000), s=Math.floor(Math.max(0,left)/1000)%60; h.innerHTML='👽 <b>'+Math.round(Math.hypot(A.v,A.vy)*3.6)+' km/h</b> · ↕ '+Math.round(p.y)+' m · '+m+':'+String(s).padStart(2,'0'); }
        if(left<=0) A._sling(); return; }
      if(A.ph==='sling'){ A._slingTick(dt,now); return; }
      if(A.ph==='down'){ const k=ease((now-A.t0)/(A.dur||2500)); p.y=A.y0+(1.7-A.y0)*k; if(k>=1){ A._finish(); } return; }
    },
    _hud(on){ ['zal-hud','zal-gas','zal-brk','zal-up','zal-dn'].forEach(id=>{ const e=document.getElementById(id); if(e) e.remove(); }); A.gas=A.brk=A.up=A.dn=false; if(!on) return;
      const h=document.createElement('div'); h.id='zal-hud'; h.style.cssText='position:fixed;top:14px;right:122px;z-index:9001;background:rgba(0,20,0,.7);border:2px solid #6dff7a;color:#b9ffc7;font:700 .8rem Arial;padding:6px 12px;border-radius:14px;pointer-events:none;box-shadow:0 0 14px rgba(80,255,120,.5)'; document.body.appendChild(h);
      if(!isTouch()) return;
      const mk=(id,txt,col,right,bottom,w,hh,key)=>{ const b=document.createElement('div'); b.id=id; b.style.cssText='position:fixed;bottom:'+bottom+'px;right:'+right+'px;width:'+w+'px;height:'+hh+'px;z-index:9001;border-radius:16px;background:rgba(0,0,0,.55);border:4px solid '+col+';color:#fff;font:900 '+(w>70?'.9rem':'1.4rem')+' Arial;display:flex;align-items:center;justify-content:center;text-align:center;user-select:none;-webkit-user-select:none;touch-action:none;box-shadow:0 0 12px '+col; b.textContent=txt; const set=v=>{ A[key]=v; b.style.background=v?col+'88':'rgba(0,0,0,.55)'; }; b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); try{ b.setPointerCapture(e.pointerId); }catch(x){} set(true); }); ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>set(false))); document.body.appendChild(b); };
      mk('zal-gas','GAS','#2ecc71',128,22,92,112,'gas'); mk('zal-brk','BREMSEN','#e74c3c',22,22,92,112,'brk'); mk('zal-up','▲','#7fd1ff',30,222,64,64,'up'); mk('zal-dn','▼','#ffb74d',30,146,64,64,'dn'); },
    // ── Geschenkschleuder ──
    _sling(){
      A.ph='sling'; A.slingState='intro'; A.t0=performance.now(); A._hud(false); A.clicks=0; A.v=0; vib([200,100,200]); big('👽 DIE ALIENS KOMMEN!','#ff5252',2500);
      try{ ZSweeper&&ZSweeper._tone&&ZSweeper._tone(500,100,1.6); }catch(e){}
      const g=new THREE.Group(); ZG.scene.add(g); A.sg=g; A.su=[]; for(let i=0;i<3;i++){ const u=A._mkUfo(); u.scale.setScalar(.8); g.add(u); A.su.push(u); }
      const rig=new THREE.Group(); const M=(c)=>new THREE.MeshBasicMaterial({color:c}); const wood=0x7a4a22;
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,2.2,8),M(wood)); stem.position.y=-1.1; rig.add(stem); [-1,1].forEach(sd=>{ const f=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,1.6,8),M(wood)); f.position.set(sd*.7,.5,0); f.rotation.z=-sd*.45; rig.add(f); });
      A.band=[-1,1].map(sd=>{ const b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,6),M(0xe53935)); b.userData.sd=sd; rig.add(b); return b; });
      const gift=new THREE.Group(); const box=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),M(0xe53935)); gift.add(box); const r1=new THREE.Mesh(new THREE.BoxGeometry(1.34,.28,1.34),M(0xffd54f)); gift.add(r1); const r2=new THREE.Mesh(new THREE.BoxGeometry(.28,1.34,1.34),M(0xffd54f)); gift.add(r2); const bow=new THREE.Mesh(new THREE.OctahedronGeometry(.4,0),M(0xffd54f)); bow.position.y=.85; gift.add(bow); rig.add(gift); A.gift=gift; A.rig=rig; ZG.scene.add(rig); A._ov(true); },
    _slingTick(dt,now){
      const t=(now-A.t0)/1000, cam=ZG.cam, p=ZG.pl; const fw=V3(-Math.sin(ZG.yaw),0,-Math.cos(ZG.yaw));
      A.su.forEach((u,i)=>{ const ang=(i-1)*.7, d=26-ease(t/2.2)*8, dd=V3(-Math.sin(ZG.yaw+ang)*d,5+i%2*3+Math.sin(t*2+i),-Math.cos(ZG.yaw+ang)*d); u.position.set(p.x+dd.x,p.y+dd.y+ (1-ease(t/2.2))*25,p.z+dd.z); u.rotation.y+=dt; u.userData.lights.forEach((l,j)=>{ l.material.color.setHex((Math.floor(t*8)+j)%2?0xffee58:0xff5252); }); });
      const ten=A.slingState==='click'?Math.min(1,(now-A.ct0)/CLICK_MS):Math.min(1,t/2.5)*.3; const pull=A.slingState==='fire'?-1:ten;
      const rig=A.rig; rig.position.set(p.x+fw.x*7,p.y-2.2+Math.sin(t*3)*.05,p.z+fw.z*7); rig.rotation.set(0,ZG.yaw,0);
      const gz=pull>=0?-pull*2.2:A.fireZ||0, gp=V3(0,.5,gz); A.gift.position.copy(gp); if(A.slingState==='click') A.gift.position.x=Math.sin(now/40)*.05*ten; A.gift.rotation.y+=dt*.8;
      A.band.forEach(b=>{ const a=V3(b.userData.sd*1.0,1.2,0), c=gp.clone(); const len=a.distanceTo(c); b.scale.y=len; b.position.copy(a).lerp(c,.5); b.lookAt(rig.localToWorld(c.clone())); b.rotateX(Math.PI/2); });
      if(A.slingState==='intro'&&t>2.6){ A.slingState='click'; A.ct0=now; A._clkUI(true); vib(80); }
      if(A.slingState==='click'){ const left=CLICK_MS-(now-A.ct0); const tt=document.getElementById('zal-ct'); if(tt) tt.textContent=Math.max(0,Math.ceil(left/1000))+' s'; if(A.clicks>=CLICKS){ A._win(); } else if(left<=0){ A._lose(); } }
      if(A.slingState==='win'){ const k=(now-A.wt)/1000; A.gift.position.y+=dt*3; A.gift.position.z-=dt*2; A.su.forEach((u,i)=>{ u.position.y+=dt*(14+i*5); u.position.x+=dt*(i-1)*10; }); if(k>2.4){ A._down(); } }
      if(A.slingState==='fire'){ const k=(now-A.ft)/700; A.fireZ=-2.2+Math.min(1,k)*9.5; A.gift.position.z=A.fireZ; A.gift.scale.setScalar(1+k*1.8); if(k>=1){ A.slingState='hit'; A.ht=now; const f=document.createElement('div'); f.id='zal-fl'; f.style.cssText='position:fixed;inset:0;z-index:10003;background:#fff;pointer-events:none;transition:opacity 1.2s'; document.body.appendChild(f); setTimeout(()=>{ f.style.opacity='0'; },60); setTimeout(()=>f.remove(),1400); vib([300,80,300,80,500]); big('💥 VOLLTREFFER!','#ff5252',2600); try{ ZSweeper&&ZSweeper._tone&&ZSweeper._tone(700,40,1.0); }catch(e){} } }
      if(A.slingState==='hit'&&now-A.ht>900){ A.hitFall=true; A._down(); }
    },
    _clkUI(show){ let e=document.getElementById('zal-ck'); if(show&&!e){ e=document.createElement('div'); e.id='zal-ck'; e.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:9002;text-align:center;color:#fff;font-family:Arial,sans-serif;text-shadow:0 2px 8px #000;pointer-events:none;width:min(92vw,420px)'; e.innerHTML='<div style="font:900 1.6rem Arial;color:#ff5252">KLICK! KLICK! KLICK!</div><div style="font-size:.85rem;opacity:.9">Tippe so oft du kannst – mindestens '+CLICKS+'× in 10 Sekunden!</div><div style="font:900 2.6rem Arial;margin-top:4px"><span id="zal-cn">0</span> / '+CLICKS+'</div><div style="height:14px;background:rgba(255,255,255,.2);border-radius:8px;overflow:hidden;margin:6px 0"><div id="zal-bar" style="height:100%;width:0;background:linear-gradient(90deg,#ff5252,#6dff7a)"></div></div><div id="zal-ct" style="font:900 1.4rem Arial;color:#ffd54f">10 s</div>'; document.body.appendChild(e); } if(e){ const c=document.getElementById('zal-cn'); if(c) c.textContent=A.clicks; const b=document.getElementById('zal-bar'); if(b) b.style.width=Math.min(100,A.clicks/CLICKS*100)+'%'; } },
    _clickFx(x,y){ const d=document.createElement('div'); d.textContent='💥'; d.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;font-size:2rem;z-index:10002;pointer-events:none;animation:zalBurst .45s forwards'; document.body.appendChild(d); setTimeout(()=>d.remove(),500); },
    _win(){ A.slingState='win'; A.wt=performance.now(); const c=document.getElementById('zal-ck'); if(c) c.remove(); vib([80,40,80,40,200]); big('🎉 FREIGELASSEN!','#6dff7a',2600); try{ window.ZLife&&ZLife.fireworks(); }catch(e){}
      const z=ZS.zoo; const rw=Math.max(100,Math.floor(bal()*.05)); try{ z.mt=(z.mt||0)+rw; ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} toast('🎁 Die Aliens lassen dich frei! +'+fmt(rw)+' MT (5 %)',5000); },
    _lose(){ A.slingState='fire'; A.ft=performance.now(); const c=document.getElementById('zal-ck'); if(c) c.remove(); A.fireZ=0; },
    _down(){ A.ph='down'; A.t0=performance.now(); A.y0=ZG.pl.y; A.dur=A.hitFall?1600:2800; A._cleanSling(); },
    _cleanSling(){ try{ ZG.scene.remove(A.sg); ZG.scene.remove(A.rig); }catch(e){} A.sg=A.rig=null; const c=document.getElementById('zal-ck'); if(c) c.remove(); },
    _finish(){ const hf=A.hitFall; A.hitFall=false; A.ph=null; A.moving=false; ZG._alienActive=false; A._ov(false); A._hud(false); A.immune=n0()+90000; ZG.pl.y=1.7; ZG.pitch=0;
      if(hf){ try{ ZHearts.hit(ZHearts.max+5,'alien'); }catch(e){} toast('👽 Volltreffer! Du hast alle Herzen verloren.',4000); } else toast('🌍 Zurück im Zoo!',2500); },
    _loop(){ let t0=performance.now(); const f=n=>{ const dt=Math.min(.1,(n-t0)/1000); t0=n; try{ if(typeof ZG!=='undefined'&&ZG.scene&&ZG.pl&&typeof THREE!=='undefined') A._tick(dt); }catch(e){} requestAnimationFrame(f); }; requestAnimationFrame(f); }
  };
  const n0=()=>tn();
  setInterval(()=>{ try{ A.init(); }catch(e){} },2000);
})();

// ═══ ZSkins – Skin-Shop (Admin stellt Skins mit Preis + Frist ein) ═══
;(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3000); }catch(e){} };
  const KD=()=>window.ZLife&&ZLife.KD;
  const list=()=>{ const k=KD(); return k?k.SKINS.slice(2):[]; };   // die 20 Admin-Skins (ohne Mädchen/Junge)
  const nm=id=>{ const k=KD(); const s=k&&k.SKINS.find(x=>x[0]===id); return s?s:[id,id,'🎭']; };
  const adm=()=>{ try{ return ['bu:)','bu:3'].includes(String(ZS.player||'').toLowerCase()); }catch(e){ return false; } };
  const S=window.ZSkins={ offers:{}, _inited:false, _pv:null, all:()=>list(),
    init(){ if(S._inited) return; const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return; S._inited=true;
      try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){}
      r.ref('zoo_skins/offers').on('value',s=>{ S.offers=s.val()||{}; }); },
    cur(){ try{ const id=ZS.zoo&&ZS.zoo.skin; const v=id&&(ZS.zoo.skins||{})[id]; if(v&&v!==1&&v<Date.now()){ delete ZS.zoo.skins[id]; ZS.zoo.skin=null; return null; } return v?id:null; }catch(e){ return null; } },
    active(){ const n=tn(); return Object.keys(S.offers).map(id=>({id,...(S.offers[id]||{})})).filter(o=>!o.until||o.until>n); },
    fmt(ms){ if(ms<=0) return 'abgelaufen'; const s=Math.floor(ms/1000), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60), x=s%60; return (d?d+' T ':'')+(d||h?h+' Std ':'')+m+' Min'+(!d?' '+x+' s':''); },
    // ── Admin ──
    isAdm:adm,
    openAdmin(){ if(!adm()) return; S.init(); const old=document.getElementById('zsk-admov'); if(old) old.remove(); const o=document.createElement('div'); o.id='zsk-admov'; o.style.cssText='position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:14px'; o.onclick=e=>{ if(e.target===o) o.remove(); };
      o.innerHTML='<div style="background:#1b1030;border:2px solid #8e24aa;border-radius:16px;padding:14px;max-width:420px;width:100%;max-height:88vh;overflow-y:auto;color:#fff;font-family:Arial"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:1rem">🎭 Skins verwalten</b><button onclick="this.closest(\'#zsk-admov\').remove()" style="background:none;border:none;color:#fff;font-size:1.2rem">✕</button></div>'+S.adminHtml()+'</div>'; document.body.appendChild(o); S.admDraw(); },
    adminHtml(){ const opts=list().map(s=>'<option value="'+s[0]+'">'+s[2]+' '+s[1]+'</option>').join('');
      return '<div class="padmin-section-title" style="margin-top:14px">🎭 Skin-Shop (nur Admin)</div><div style="font-size:.72rem;color:rgba(255,255,255,.6);margin-bottom:6px">Wähle einen der 20 Skins, setze Preis und Frist – er erscheint für alle im Shop unter „Skins“ mit großem Timer.</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px"><select id="zsk-id" style="grid-column:1/3;padding:8px;border-radius:8px">'+opts+'</select><input id="zsk-pr" type="number" min="0" value="50000" placeholder="Preis MT" style="padding:8px;border-radius:8px"><input id="zsk-d" type="number" min="0" value="7" placeholder="Tage (0 = unbegrenzt)" style="padding:8px;border-radius:8px"><input id="zsk-h" type="number" min="0" value="0" placeholder="Stunden" style="padding:8px;border-radius:8px"><button class="padmin-btn" style="background:#8e24aa" onclick="ZSkins.adminAdd()">➕ In den Shop</button></div><div id="zsk-adm"></div>'; },
    adminAdd(){ if(!adm()) return; const r=RT(); if(!r) return toast('❌ Offline'); const id=document.getElementById('zsk-id').value, pr=Math.max(0,Math.floor(+document.getElementById('zsk-pr').value||0)), d=+document.getElementById('zsk-d').value||0, h=+document.getElementById('zsk-h').value||0; const ms=d*86400000+h*3600000; r.ref('zoo_skins/offers/'+id).set({price:pr,until:ms?tn()+ms:0,at:tn(),by:ZS.player}); toast('🎭 '+nm(id)[1]+' im Shop ('+(ms?S.fmt(ms):'unbegrenzt')+')'); },
    adminDel(id){ if(!adm()) return; const r=RT(); if(r) r.ref('zoo_skins/offers/'+id).remove(); },
    admDraw(){ const e=document.getElementById('zsk-adm'); if(!e) return; const a=S.active(); e.innerHTML=a.length?a.map(o=>'<div style="display:flex;gap:8px;align-items:center;padding:5px 0;font-size:.74rem">'+nm(o.id)[2]+' <b style="flex:1">'+nm(o.id)[1]+'</b> '+(o.price||0).toLocaleString('de-CH')+' MT · '+(o.until?S.fmt(o.until-tn()):'∞')+' <button class="padmin-btn" style="background:#c62828;padding:4px 8px" onclick="ZSkins.adminDel(\''+o.id+'\')">✕</button></div>').join(''):'<div style="font-size:.7rem;opacity:.5">Keine Skins im Shop.</div>'; },
    // ── Shop ──
    shopHtml(){ S.init(); const z=ZS.zoo||{}, owned=z.skins||{}, a=S.active(), c=S.cur();
      let h='<div style="font-weight:900;font-size:.78rem;margin:2px 0 6px">🎭 Skins</div>';
      if(c) h+='<div class="ac" style="border-left:4px solid #8e24aa"><div style="font-size:1.5rem">'+nm(c)[2]+'</div><div style="flex:1"><div style="font-weight:900;font-size:.8rem">Du trägst: '+nm(c)[1]+'</div></div><button class="ab" onclick="ZSkins.wear(null)">Standard</button></div>';
      Object.keys(owned).filter(id=>id!==c&&!a.find(o=>o.id===id)).forEach(id=>{ h+='<div class="ac"><div style="font-size:1.5rem">'+nm(id)[2]+'</div><div style="flex:1;font-weight:900;font-size:.8rem">'+nm(id)[1]+' <span style="color:#27AE60;font-size:.66rem">✅ gehört dir</span></div><button class="ab" onclick="ZSkins.wear(\''+id+'\')">Anziehen</button></div>'; });
      if(!a.length&&!Object.keys(owned).length) h+='<div style="font-size:.7rem;color:rgba(255,255,255,.4);margin-bottom:8px">Gerade keine Skins im Angebot.</div>';
      a.forEach(o=>{ const own=!!owned[o.id]; h+='<div class="ac" style="border-left:4px solid #8e24aa;align-items:center"><div style="font-size:2rem">'+nm(o.id)[2]+'</div><div style="flex:1"><div style="font-weight:900;font-size:.85rem">'+nm(o.id)[1]+'</div>'+(own?'<div style="font-size:.66rem;color:#27AE60">✅ gehört dir</div>':'<div style="font-size:1.05rem;font-weight:900;color:#ffd54f">'+(o.price||0).toLocaleString('de-CH')+' MT</div>')+(o.until?'<div class="zsk-t" data-u="'+o.until+'" style="font-size:.95rem;font-weight:900;color:#ff8a65">⏳ '+S.fmt(o.until-tn())+'</div>':'<div style="font-size:.66rem;opacity:.5">unbegrenzt</div>')+'</div>'+(own?(c===o.id?'':'<button class="ab" onclick="ZSkins.wear(\''+o.id+'\')">Anziehen</button>'):'<button class="ab" onclick="ZSkins.preview(\''+o.id+'\')">Kaufen</button>')+'</div>'; });
      return h; },
    wear(id){ const z=ZS.zoo; if(!z) return; if(id&&!(z.skins||{})[id]) return; z.skin=id||null; ZS.save&&ZS.save(); toast(id?'🎭 '+nm(id)[1]+' angezogen':'Standard-Figur'); try{ ZP._rShop(); }catch(e){} },
    // ── Vorschau ──
    mkFigure(id,col){ const k=KD(); const kb=k.buildKind(id); const g=new THREE.Group(); const feetArr=[]; const M=c=>new THREE.MeshLambertMaterial({color:c}); const b=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),M(col)); b.scale.set(1,1.05,1); b.position.y=.58; g.add(b); const nk=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),M(col)); nk.position.y=1.02; g.add(nk); const arms=[-1,1].map(sd=>{ const a=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),M(col)); a.scale.set(1,1.5,1); a.position.set(sd*.55,.62,0); a.rotation.z=sd*.35; g.add(a); return a; }); [-1,1].forEach(sd=>{ const f=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),M(0x5a4a3a)); f.scale.set(1,.6,1.2); f.position.set(sd*.2,.06,.05); g.add(f); feetArr.push(f); });
      if(kb.hideBody){ g.children.slice().forEach(c=>{ c.visible=false; }); } g.add(kb.head); kb.body.forEach(o=>g.add(o)); const att=(arm,o)=>{ if(!arm||!o) return; const w=new THREE.Group(); w.scale.set(1,1/1.5,1); w.position.y=-.1; w.add(o); arm.add(w); }; att(arms[1],kb.hand.R); att(arms[0],kb.handL); return {g,kb,arms,feet:feetArr}; },
    preview(id){ const z=ZS.zoo; const o=S.offers[id]; if(!o||(o.until&&o.until<=tn())) return toast('⌛ Nicht mehr erhältlich'); S.closePv(); const ov=document.createElement('div'); ov.id='zsk-pv'; ov.style.cssText='position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:14px';
      ov.innerHTML='<div style="background:#1b1030;border:2px solid #8e24aa;border-radius:18px;padding:14px;text-align:center;color:#fff;max-width:340px;width:100%"><div style="font-weight:900;font-size:1.1rem">'+nm(id)[2]+' '+nm(id)[1]+'</div><canvas id="zsk-cv" width="300" height="320" style="width:100%;max-width:300px;border-radius:12px;background:radial-gradient(#4a2a7a,#150a25)"></canvas><div style="font-size:1.4rem;font-weight:900;color:#ffd54f;margin:6px 0 0">'+(o.price||0).toLocaleString('de-CH')+' MT</div>'+(o.until?'<div class="zsk-t" data-u="'+o.until+'" style="font-size:1.1rem;font-weight:900;color:#ff8a65">⏳ '+S.fmt(o.until-tn())+'</div>':'')+'<div style="display:flex;gap:8px;margin-top:10px"><button id="zsk-no" style="flex:1;padding:12px;border-radius:12px;border:none;background:#444;color:#fff;font-weight:800">Abbrechen</button><button id="zsk-yes" style="flex:1;padding:12px;border-radius:12px;border:none;background:#8e24aa;color:#fff;font-weight:900">🛒 Kaufen</button></div></div>';
      document.body.appendChild(ov); const cv=document.getElementById('zsk-cv'); let col=0x3498db; try{ const p=ZS._myPersonality&&ZS._myPersonality(); if(p&&p.color) col=parseInt(String(p.color).replace('#',''),16)||col; }catch(e){}
      let rd=null; try{ rd=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true}); rd.setSize(300,320,false); }catch(e){}
      const sc=new THREE.Scene(); sc.add(new THREE.AmbientLight(0xffffff,.75)); const dl=new THREE.DirectionalLight(0xffffff,.7); dl.position.set(2,4,5); sc.add(dl); const cam=new THREE.PerspectiveCamera(32,300/320,.1,50); cam.position.set(0,1.7,6.2); cam.lookAt(0,1.2,0); const f=S.mkFigure(id,col); sc.add(f.g); const u={ph:0,walk:.3,idle:0}; let on=true; const t0=performance.now();
      const loop=()=>{ if(!on||!rd) return; const t=(performance.now()-t0)/1000; f.g.rotation.y=Math.sin(t*.9)*.9; u.ph=t*5; f.kb.anim.forEach(a=>{ try{ a(t,u); }catch(e){} }); rd.render(sc,cam); requestAnimationFrame(loop); }; loop();
      S._pv={ov,rd,stop:()=>{ on=false; try{ rd&&rd.dispose(); }catch(e){} }};
      document.getElementById('zsk-no').onclick=S.closePv;
      document.getElementById('zsk-yes').onclick=()=>{ let img=''; try{ rd.render(sc,cam); img=cv.toDataURL('image/png'); }catch(e){} S.buy(id,img); }; },
    closePv(){ if(S._pv){ S._pv.stop(); S._pv.ov.remove(); S._pv=null; } },
    buy(id,img){ const z=ZS.zoo; const o=S.offers[id]; if(!z||!o) return; if(o.until&&o.until<=tn()){ S.closePv(); return toast('⌛ Nicht mehr erhältlich'); } z.skins=z.skins||{}; if(z.skins[id]){ S.closePv(); return S.wear(id); } const pr=o.price||0; if((z.mt||0)<pr) return toast('❌ Zu wenig MT!'); z.mt-=pr; z.skins[id]=1; S.closePv();
      S.cartAnim(id,img,()=>{ z.skin=id; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} try{ ZP._rShop(); ZP._updShopBal&&ZP._updShopBal(); }catch(e){} toast('🎉 Du bist jetzt '+nm(id)[1]+'!',3500); }); try{ ZS.save&&ZS.save(); }catch(e){} },
    cartAnim(id,img,done){ const ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.6);overflow:hidden;pointer-events:all'; const W=innerWidth,Hh=innerHeight;
      ov.innerHTML='<div id="zc-cart" style="position:absolute;left:0;top:'+(Hh*.62)+'px;font-size:6.5rem;transform:translateX(-30vw)">🛒</div><img id="zc-img" src="'+img+'" style="position:absolute;left:'+(W/2-70)+'px;top:-200px;width:140px;border-radius:14px"><div id="zc-fl" style="position:absolute;inset:0;background:#fff;opacity:0"></div><div id="zc-tx" style="position:absolute;left:0;right:0;top:18%;text-align:center;font:900 2rem Arial;color:#fff;text-shadow:0 2px 10px #8e24aa;opacity:0">'+nm(id)[2]+' '+nm(id)[1]+'!</div>'; document.body.appendChild(ov);
      const q=i=>ov.querySelector(i), cart=q('#zc-cart'), im=q('#zc-img'), fl=q('#zc-fl'), tx=q('#zc-tx'); const cx=W/2-55, ty=Hh*.62;
      const A=(e,k,o)=>{ try{ return e.animate(k,Object.assign({fill:'forwards',easing:'ease-in-out'},o)); }catch(x){ return null; } };
      A(cart,[{transform:'translateX(-30vw)'},{transform:'translateX('+cx+'px)'}],{duration:900});
      setTimeout(()=>{ A(im,[{top:'-200px',transform:'rotate(0deg)'},{top:(ty-30)+'px',transform:'rotate(540deg) scale(.5)'}],{duration:800,easing:'ease-in'}); },900);
      setTimeout(()=>{ A(cart,[{transform:'translateX('+cx+'px) scale(1)'},{transform:'translateX('+cx+'px) scale(1.15)'},{transform:'translateX('+cx+'px) scale(1)'}],{duration:350}); im.style.display='none'; },1700);
      setTimeout(()=>{ A(cart,[{transform:'translateX('+cx+'px)'},{transform:'translateX('+(W+200)+'px)'}],{duration:800,easing:'ease-in'}); },2100);
      setTimeout(()=>{ A(fl,[{opacity:0},{opacity:1},{opacity:0}],{duration:900}); },2700);
      setTimeout(()=>{ done&&done(); A(tx,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.1)'},{opacity:1,transform:'scale(1)'}],{duration:500}); },3050);
      setTimeout(()=>{ A(ov,[{opacity:1},{opacity:0}],{duration:500}); },4000); setTimeout(()=>ov.remove(),4600); }
  };
  setInterval(()=>{ try{ S.init(); S.admDraw(); document.querySelectorAll('.zsk-t').forEach(e=>{ const u=+e.dataset.u; e.textContent='⏳ '+S.fmt(u-tn()); }); }catch(e){} },1000);
})();

// ═══ ZSeason – Jahreszeiten-Events (Halloween / Weihnachten / Frühling / Sommer) ═══
// Admin legt pro Event einen Zeitpunkt fest. Bis dahin: Deko-Look. Danach 5 Std Höhepunkt (Musik, Gruselmodus bzw. Elfen). Danach normal.
;(function(){
  'use strict';
  const RT=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb)?_rtdb:null; }catch(e){ return null; } };
  let _off=0; const tn=()=>Date.now()+_off;
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3500); }catch(e){} };
  const ACT=5*3600000;
  const EV={
    halloween:{n:'Halloween',ic:'🎃',col:'#ff7a00'},
    christmas:{n:'Weihnachten',ic:'🎄',col:'#2e9d4b'},
    spring:{n:'Frühling',ic:'🌸',col:'#e91e8c'},
    summer:{n:'Sommer',ic:'☀️',col:'#f9a825'}
  };
  // Deko: [Emoji, Anzahl, Größe, Höhe, Bewegung]
  const DECO={
    halloween:{pre:[['🎃',80,1.5,.75],['🕸️',25,2,1.7],['🕯️',35,.9,.5],['⚰️',16,2.2,1.1],['💀',16,1,.5],['🦴',24,.8,.3],['🐈‍⬛',10,1,.5],['🦇',18,1,6,'fly'],['👻',14,1.6,2.5,'float'],['🌕',3,16,48],['FOG',50,14,1.2,'drift']],
               act:[['🎃',100,1.6,.8],['🪦',50,1.7,.85],['⚰️',40,2.4,1.1],['💀',45,1.1,.5],['🦴',50,.9,.3],['🧟',22,2.2,1.1],['🧛',8,2.2,1.1],['🐈‍⬛',18,1.1,.5],['🔮',10,1,.6],['🦉',12,1.3,3.2],['🕸️',35,2.2,1.7],['🕷️',30,.8,.4],['👻',60,1.8,2.4,'float'],['🦇',45,1.1,6,'fly'],['🕯️',40,1,.5],['🌕',4,18,50],['FOG',130,15,1.3,'drift']]},
    christmas:{pre:[['🎄',75,3,1.6],['⛄',32,2,1],['🎁',45,1,.5],['🛷',8,1.8,.7],['🍭',20,1.2,.7],['🧦',14,1,2.5,'float'],['⭐',16,1,3.5,'float']],
               act:[['🎄',90,3.2,1.7],['⛄',40,2.1,1.1],['🎁',60,1.1,.5],['🛷',14,2,.8],['🎅',10,2,1.1],['🍭',30,1.3,.7],['🍪',16,.9,.4],['🧦',20,1,2.5,'float'],['🔔',24,1,2.5,'float'],['🦌',16,2.1,1.1],['☃️',14,1.8,1],['🕯️',25,.9,.5],['🎀',14,1,.8],['⭐',30,1,3.5,'float']]},
    spring:{pre:[['🌸',95,1.4,.7],['🌷',75,1.2,.6],['🌼',65,1,.5],['🌱',40,.9,.4],['🍀',30,.8,.3],['🌿',30,1,.5],['🐝',22,.7,2,'fly'],['🦋',22,.8,2.5,'fly'],['🌈',3,26,34]],
            act:[['🌸',120,1.5,.75],['🌷',90,1.3,.6],['🌼',80,1.1,.5],['🌺',60,1.2,.6],['🪻',40,1.2,.6],['🌱',40,.9,.4],['🍀',30,.8,.3],['🐝',32,.7,2,'fly'],['🦋',34,.9,2.5,'fly'],['🐣',20,1,.5],['🐇',16,1.3,.6],['🐥',16,.9,.5],['🪺',12,1,.4],['🐛',14,.6,.3],['🌈',4,28,36]]},
    summer:{pre:[['🌻',95,2,1.1],['🌴',45,4,2.2],['⛱️',24,2.6,1.3],['🐚',24,.8,.3],['🍹',12,1,.6],['☀️',3,18,46]],
            act:[['🌻',105,2.1,1.1],['🌴',50,4.2,2.3],['⛱️',30,2.7,1.3],['🍦',22,1.2,.6],['🏐',20,.9,.4],['🍉',20,1,.5],['🍹',18,1,.6],['🐚',30,.8,.3],['🦀',14,.8,.3],['🏄',10,2,1.1],['🛟',12,1.2,.5],['🦜',16,1,5,'fly'],['🕶️',12,.9,.4],['☀️',4,20,48]]}
  };
  const rng=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; };
  const hash=s=>{ let h=7; for(const c of s) h=(h*31+c.charCodeAt(0))>>>0; return h; };
  const S=window.ZSeason={ data:{}, _inited:false, cur:null, grp:null, key:null, mov:[], elves:[], snow:null, plane:null, tint:null, music:null,
    init(){ if(S._inited) return; const r=RT(); if(!r||typeof ZS==='undefined'||!ZS.player) return; S._inited=true;
      try{ r.ref('.info/serverTimeOffset').on('value',s=>{ _off=+s.val()||0; }); }catch(e){}
      r.ref('zoo_season').on('value',s=>{ S.data=s.val()||{}; }); },
    phase(id){ const d=S.data[id]; if(!d||!d.at) return null; const n=tn(); if(n<d.at) return 'pre'; if(n<d.at+ACT) return 'act'; return null; },
    pick(){ let best=null; ['halloween','christmas','spring','summer'].forEach(id=>{ const p=S.phase(id); if(!p) return; if(!best||(p==='act'&&best.p!=='act')||(p===best.p&&S.data[id].at<S.data[best.id].at)) best={id,p}; }); return best; },
    fmt(ms){ ms=Math.max(0,ms); const s=Math.floor(ms/1000), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60); return (d?d+' T ':'')+h+' Std '+m+' Min'; },
    // ── Admin ──
    isAdm(){ try{ return ['bu:)','bu:3'].includes(String(ZS.player||'').toLowerCase()); }catch(e){ return false; } },
    adminHtml(){ const d=new Date(Date.now()+3600000); const v=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
      return '<div class="padmin-section-title" style="margin-top:14px">🗓️ Jahreszeiten-Events</div><div style="font-size:.72rem;color:rgba(255,255,255,.6);margin-bottom:6px">Wähle Datum + Uhrzeit des Events. Bis dahin: Deko-Look. Ab dann 5 Std Höhepunkt (Musik; Halloween gruselig, Weihnachten mit Elfen), danach wieder normal.</div>'
      +Object.keys(EV).map(id=>'<div style="border:1px solid rgba(255,255,255,.15);border-left:4px solid '+EV[id].col+';border-radius:10px;padding:8px;margin-bottom:6px"><div style="font-weight:900;font-size:.85rem">'+EV[id].ic+' '+EV[id].n+'</div><div id="zse-st-'+id+'" style="font-size:.74rem;color:#ffd54f;margin:3px 0"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><input type="datetime-local" id="zse-in-'+id+'" value="'+v+'" style="flex:1;min-width:150px;padding:6px;border-radius:8px"><button class="padmin-btn" style="background:'+EV[id].col+'" onclick="ZSeason.adminSet(\''+id+'\')">Setzen</button><button class="padmin-btn" style="background:#2e7d32" onclick="ZSeason.adminNow(\''+id+'\')">▶ Jetzt</button><button class="padmin-btn" style="background:#c62828" onclick="ZSeason.adminDel(\''+id+'\')">✕</button></div></div>').join(''); },
    openAdmin(sel){ if(!S.isAdm()) return; const old=document.getElementById('zse-admov'); if(old) old.remove(); const o=document.createElement('div'); o.id='zse-admov'; o.style.cssText='position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:14px'; o.onclick=e=>{ if(e.target===o) o.remove(); };
      const head='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:1rem">🗓️ Jahreszeiten-Event</b><button onclick="document.getElementById(\'zse-admov\').remove()" style="background:none;border:none;color:#fff;font-size:1.2rem">✕</button></div>'; let body='';
      if(!sel){ body='<div style="font-size:.8rem;margin-bottom:8px;opacity:.8">Welches Event möchtest du einstellen?</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+Object.keys(EV).map(id=>'<button onclick="ZSeason.openAdmin(\''+id+'\')" style="background:'+EV[id].col+';border:none;border-radius:14px;padding:16px 6px;color:#fff;font-weight:900;font-size:.95rem;cursor:pointer"><div style="font-size:2rem">'+EV[id].ic+'</div>'+EV[id].n+'<div id="zse-st-'+id+'" style="font-size:.62rem;font-weight:700;margin-top:4px;opacity:.95"></div></button>').join('')+'</div>'; }
      else { const d=new Date(Date.now()+3600000); const v=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); const E=EV[sel];
        body='<button onclick="ZSeason.openAdmin()" style="background:none;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:8px;padding:4px 10px;margin-bottom:8px">◀ Zurück</button><div style="font-size:1.1rem;font-weight:900;color:'+E.col+'">'+E.ic+' '+E.n+'</div><div id="zse-st-'+sel+'" style="font-size:.78rem;color:#ffd54f;margin:4px 0 8px"></div>'
        +'<div style="font-size:.78rem;margin-bottom:4px">Wann ist der Höhepunkt? (Bis dahin Deko-Look, danach 5 Std Höhepunkt)</div><input type="datetime-local" id="zse-in-'+sel+'" value="'+v+'" style="width:100%;padding:8px;border-radius:8px;box-sizing:border-box">'
        +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0">'+[['+1 Std',1],['+6 Std',6],['+1 Tag',24],['+7 Tage',168]].map(q=>'<button onclick="ZSeason.quick(\''+sel+'\','+q[1]+')" style="background:#37306b;border:none;color:#fff;border-radius:8px;padding:8px 2px;font-size:.72rem;font-weight:700">'+q[0]+'</button>').join('')+'</div>'
        +'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"><button class="padmin-btn" style="background:'+E.col+'" onclick="ZSeason.adminSet(\''+sel+'\')">✔ Setzen</button><button class="padmin-btn" style="background:#2e7d32" onclick="ZSeason.adminNow(\''+sel+'\')">▶ Jetzt</button><button class="padmin-btn" style="background:#c62828" onclick="ZSeason.adminDel(\''+sel+'\')">⏹ Stoppen</button></div>'; }
      o.innerHTML='<div style="background:#1b1030;border:2px solid #ff7a00;border-radius:16px;padding:14px;max-width:420px;width:100%;max-height:88vh;overflow-y:auto;color:#fff;font-family:Arial">'+head+body+'</div>'; document.body.appendChild(o); S.admDraw(); },
    quick(id,h){ const d=new Date(Date.now()+h*3600000); const v=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); const e=document.getElementById('zse-in-'+id); if(e) e.value=v; },
    adminSet(id){ if(!S.isAdm()) return; const r=RT(); if(!r) return toast('❌ Offline'); const e=document.getElementById('zse-in-'+id); const t=e&&e.value?new Date(e.value).getTime():0; if(!t) return toast('❌ Datum wählen'); r.ref('zoo_season/'+id).set({at:t,by:ZS.player}); toast(EV[id].ic+' '+EV[id].n+' gesetzt'); },
    adminNow(id){ if(!S.isAdm()) return; const r=RT(); if(r) r.ref('zoo_season/'+id).set({at:tn(),by:ZS.player}); toast(EV[id].ic+' '+EV[id].n+' startet jetzt (5 Std)'); },
    adminDel(id){ if(!S.isAdm()) return; const r=RT(); if(r) r.ref('zoo_season/'+id).remove(); },
    admDraw(){ Object.keys(EV).forEach(id=>{ const e=document.getElementById('zse-st-'+id); if(!e) return; const p=S.phase(id), d=S.data[id]; e.textContent=!d?'— nicht gesetzt —':p==='pre'?'⏳ Event in '+S.fmt(d.at-tn())+' ('+new Date(d.at).toLocaleString('de-CH')+')':p==='act'?'🔥 Läuft – noch '+S.fmt(d.at+ACT-tn()):'(abgelaufen)'; }); },
    // ── 3D ──
    _tex:{}, _spr(e){ const T=S._tex; if(e==='FOG'){ if(!T.FOG){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); const gr=x.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(215,205,230,.55)'); gr.addColorStop(1,'rgba(215,205,230,0)'); x.fillStyle=gr; x.fillRect(0,0,128,128); T.FOG=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.7}); } return new THREE.Sprite(T.FOG); } if(!T[e]){ const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d'); x.font='72px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(e,48,54); T[e]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}); } return new THREE.Sprite(T[e]); },
    allS:[],
    _clear(){ S.allS=[]; if(S.grp){ try{ ZG.scene.remove(S.grp); }catch(e){} S.grp=null; } S.mov=[]; S.elves=[]; S.snow=null; S.plane=null; },
    _build(id,p){ S._clear(); const g=new THREE.Group(); const R=rng(hash(id)+(p==='act'?99:1)); const WR=(ZG.WR||210)*.92;
      DECO[id][p].forEach(d=>{ for(let i=0;i<d[1];i++){ const s=S._spr(d[0]); const a=R()*6.283, r=Math.sqrt(R())*WR; const x=Math.cos(a)*r, z=Math.sin(a)*r; s.scale.set(d[2],d[2],1); s.position.set(x,d[3],z); g.add(s); S.allS.push(s); if(d[4]) S.mov.push({s,x,z,y:d[3],k:d[4],ph:R()*6.283,rad:3+R()*10,sp:.3+R()*.6}); } });
      if(id==='christmas'){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshLambertMaterial({color:0xf2f7ff})); pl.rotation.x=-Math.PI/2; pl.position.y=.09; g.add(pl); S.plane=pl; }
      if(id==='christmas'||id==='spring'){ const N=700, pos=new Float32Array(N*3); for(let i=0;i<N;i++){ pos[i*3]=(Math.random()-.5)*60; pos[i*3+1]=Math.random()*22; pos[i*3+2]=(Math.random()-.5)*60; } const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pt=new THREE.Points(ge,new THREE.PointsMaterial({color:id==='christmas'?0xffffff:0xffb7d5,size:id==='christmas'?.28:.34,transparent:true,opacity:.9,depthWrite:false})); pt.frustumCulled=false; g.add(pt); S.snow={pt,pos,N}; }
      if(id==='christmas'&&p==='act'){ for(let i=0;i<22;i++){ const e=S._elf(); const a=R()*6.283, r=Math.sqrt(R())*WR*.8; e.position.set(Math.cos(a)*r,0,Math.sin(a)*r); g.add(e); S.elves.push({e,tx:e.position.x,tz:e.position.z,ph:R()*10,sp:2.2+R()*1.5,wait:0}); } }
      ZG.scene.add(g); S.grp=g; },
    _elf(){ const g=new THREE.Group(); const M=c=>new THREE.MeshLambertMaterial({color:c}); const b=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),M(0x2e9d4b)); b.scale.set(1,1.1,1); b.position.y=.55; g.add(b); const bl=new THREE.Mesh(new THREE.TorusGeometry(.38,.05,6,12),M(0xc62828)); bl.rotation.x=Math.PI/2; bl.position.y=.5; g.add(bl); const h=new THREE.Mesh(new THREE.SphereGeometry(.34,12,9),M(0xffd6b0)); h.position.y=1.25; g.add(h); const hat=new THREE.Mesh(new THREE.ConeGeometry(.3,.7,10),M(0xc62828)); hat.position.y=1.8; hat.rotation.z=.25; g.add(hat); const pm=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),M(0xffffff)); pm.position.set(.22,2.12,0); g.add(pm); [-1,1].forEach(sd=>{ const ear=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,5),M(0xffd6b0)); ear.position.set(sd*.38,1.3,0); ear.rotation.z=-sd*1.3; g.add(ear); const e=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),M(0x111111)); e.position.set(sd*.13,1.28,.3); g.add(e); const f=new THREE.Mesh(new THREE.SphereGeometry(.14,6,5),M(0x5a3a1a)); f.scale.set(1,.6,1.3); f.position.set(sd*.18,.06,.05); f.name='f'; g.add(f); }); const al=g.children.filter(c=>c.name==='f'); g.userData.feet=al; return g; },
    _frame(dt,t,ph){ const g=S.grp; if(!g) return; const cam=ZG.cam.position;
      { let off=false; try{ off=localStorage.getItem('zoo_evfx')==='0'; }catch(e){} if(S.snow&&S.snow.pt) S.snow.pt.visible=!off; S.elves.forEach(o=>{ o.e.visible=!off; }); }
      S.mov.forEach(m=>{ if(m.k==='drift'){ m.s.position.x=m.x+Math.sin(t*.12*m.sp+m.ph)*8; m.s.position.z=m.z+Math.cos(t*.1*m.sp+m.ph)*8; } else if(m.k==='fly'){ const a=t*m.sp+m.ph; m.s.position.set(m.x+Math.cos(a)*m.rad,m.y+Math.sin(t*1.7+m.ph)*.8,m.z+Math.sin(a)*m.rad); } else { m.s.position.y=m.y+Math.sin(t*1.2+m.ph)*.4; if(ph==='act'){ const a=t*.1*m.sp+m.ph; m.s.position.x=m.x+Math.cos(a)*m.rad; m.s.position.z=m.z+Math.sin(a)*m.rad; } } });
      { const cx=cam.x, cy=cam.y, cz=cam.z; for(let i=0,n=S.allS.length;i<n;i++){ const q=S.allS[i], p=q.position; const dx=p.x-cx, dy=p.y-cy, dz=p.z-cz; const nr=q.scale.x*.6+1.3; q.visible=(dx*dx+dy*dy+dz*dz)>nr*nr; } }
      if(S.plane){ S.plane.position.x=cam.x; S.plane.position.z=cam.z; }
      if(S.snow){ const a=S.snow.pos, N=S.snow.N, xmas=S.key&&S.key.id==='christmas'; for(let i=0;i<N;i++){ let y=a[i*3+1]-(xmas?3:1.6)*dt; let x=a[i*3]+(xmas?Math.sin(t+i)*.3:Math.sin(t*.7+i)*1.2)*dt, z=a[i*3+2]; if(y<0){ y=22; x=cam.x+(Math.random()-.5)*60; z=cam.z+(Math.random()-.5)*60; } if(x-cam.x>30) x-=60; if(x-cam.x<-30) x+=60; if(z-cam.z>30) z-=60; if(z-cam.z<-30) z+=60; a[i*3]=x; a[i*3+1]=y; a[i*3+2]=z; } S.snow.pt.geometry.attributes.position.needsUpdate=true; }
      S.elves.forEach(o=>{ const e=o.e, dx=o.tx-e.position.x, dz=o.tz-e.position.z, d=Math.hypot(dx,dz); if(o.wait>0){ o.wait-=dt; e.position.y=Math.abs(Math.sin(t*6+o.ph))*.1; } else if(d<.5){ o.wait=1+Math.random()*3; const a=Math.random()*6.283, r=8+Math.random()*25; o.tx=Math.max(-190,Math.min(190,e.position.x+Math.cos(a)*r)); o.tz=Math.max(-190,Math.min(190,e.position.z+Math.sin(a)*r)); } else { e.position.x+=dx/d*o.sp*dt; e.position.z+=dz/d*o.sp*dt; e.rotation.y=Math.atan2(dx,dz); e.position.y=Math.abs(Math.sin(t*9+o.ph))*.18; e.userData.feet.forEach((f,i)=>{ f.position.z=.05+Math.sin(t*9+o.ph+i*3.14)*.2; }); } });
    },
    _overlay(id,p,t){ let o=S.tint; if(!o){ o=S.tint=document.createElement('div'); o.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;transition:opacity 2s,background 2s;opacity:0'; (document.getElementById('s-zoo')||document.body).appendChild(o); }
      if(!id){ o.style.opacity=0; return; } let bg='';
      if(id==='halloween') bg=p==='act'?'radial-gradient(ellipse at 50% 45%,rgba(20,0,30,.45),rgba(35,0,0,.9))':'radial-gradient(ellipse at 50% 45%,rgba(255,120,0,.06),rgba(80,20,110,.38))';
      else if(id==='christmas') bg=p==='act'?'radial-gradient(ellipse at 50% 50%,rgba(255,230,160,.07),rgba(20,50,110,.34))':'radial-gradient(ellipse at 50% 50%,rgba(200,225,255,.05),rgba(60,100,170,.24))';
      else if(id==='spring') bg='radial-gradient(ellipse at 50% 40%,rgba(255,200,230,.06),rgba(255,170,210,.2))';
      else bg='radial-gradient(circle at 92% 0%,rgba(255,225,110,.4),rgba(255,190,60,.12) 55%,rgba(255,160,40,.1))';
      if(o.dataset.k!==id+p){ o.dataset.k=id+p; o.style.background=bg; } let op=1;
      if(id==='halloween'&&p==='act'){ op=.85+Math.sin(t*.9)*.1; if(S._fl>0){ S._fl-=.05; op=0; o.style.background='rgba(230,235,255,.75)'; o.dataset.k='fl'; } else if(Math.random()<.002){ S._fl=1; } }
      o.style.opacity=op; },
    // ── Musik (selbst erzeugt) ──
    _ac:null, _m:null,
    _ctx(){ if(!S._ac){ try{ S._ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } return S._ac; },
    _stopMusic(){ const m=S._m; if(!m) return; try{ m.out.gain.setTargetAtTime(0,S._ac.currentTime,.5); setTimeout(()=>{ try{ m.nodes.forEach(n=>{ try{ n.stop&&n.stop(); }catch(e){} }); clearInterval(m.iv); m.out.disconnect(); }catch(e){} },1800); }catch(e){} S._m=null; },
    _startMusic(id){ const c=S._ctx(); if(!c) return; if(c.state==='suspended') c.resume().catch(()=>{}); S._stopMusic(); const out=c.createGain(); out.gain.value=0; out.gain.setTargetAtTime(.5,c.currentTime,1.5); out.connect(c.destination); const nodes=[]; const m={id,out,nodes,beat:0,next:c.currentTime+.3,iv:0};
      const f=n=>440*Math.pow(2,(n-69)/12);
      const tone=(fr,t,dur,type,vol,dec)=>{ const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.value=fr; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+(dec||dur)); o.connect(g); g.connect(out); o.start(t); o.stop(t+(dec||dur)+.05); };
      const noise=(t,dur,vol,hp)=>{ const b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; const fl=c.createBiquadFilter(); fl.type=hp?'highpass':'lowpass'; fl.frequency.value=hp||700; const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); };
      const pent=[60,62,64,67,69,72,74,76]; let pi=3;
      const JB=[[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2]]; let jb=0, jt=0;
      const MB=[69,72,76,72,68,71,76,71,69,72,76,81,80,76,71,68]; const CH=[[48,52,55,60],[45,48,52,57],[41,45,48,53],[43,47,50,55]];
      if(id==='halloween'){ [55,55.4,82.4].forEach((fr,i)=>{ const o=c.createOscillator(), g=c.createGain(), fl=c.createBiquadFilter(); o.type=i<2?'sawtooth':'sine'; o.frequency.value=fr; fl.type='lowpass'; fl.frequency.value=260; g.gain.value=i<2?.1:.06; const lf=c.createOscillator(), lg=c.createGain(); lf.frequency.value=.15+i*.05; lg.gain.value=.05; lf.connect(lg); lg.connect(g.gain); o.connect(fl); fl.connect(g); g.connect(out); o.start(); lf.start(); nodes.push(o,lf); }); }
      if(id==='summer'){ const sb=c.createBuffer(1,c.sampleRate*3,c.sampleRate), d=sb.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=sb; s.loop=true; const fl=c.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=500; const g=c.createGain(); g.gain.value=.05; const lf=c.createOscillator(), lg=c.createGain(); lf.frequency.value=.12; lg.gain.value=.04; lf.connect(lg); lg.connect(g.gain); s.connect(fl); fl.connect(g); g.connect(out); s.start(); lf.start(); nodes.push(s,lf); }
      m.iv=setInterval(()=>{ try{ if(c.state==='suspended') c.resume().catch(()=>{}); while(m.next<c.currentTime+.6){ const t=m.next;
        if(id==='halloween'){ const b=m.beat++; const sp=.46; m.next+=sp; if(Math.random()<.7) tone(f(MB[b%16]),t,.9,'triangle',.12,1.1); if(b%8===0){ tone(40,t,.4,'sine',.5,.5); tone(40,t+.25,.3,'sine',.35,.4); } if(b%24===5){ const o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(900,t); o.frequency.exponentialRampToValueAtTime(380,t+2.5); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.06,t+.5); g.gain.linearRampToValueAtTime(0,t+2.6); o.connect(g); g.connect(out); o.start(t); o.stop(t+2.7); } if(b%37===9) noise(t,1.4,.12,300); }
        else if(id==='christmas'){ const n=JB[jb%JB.length]; const bt=.38; if(jt<=0){ tone(f(n[0]),t,n[1]*bt,'sine',.16,Math.min(1.2,n[1]*bt+.5)); tone(f(n[0])*2.76,t,.3,'sine',.04,.4); tone(f(n[0]-12),t,n[1]*bt,'triangle',.05,.6); jt=n[1]; jb++; } m.next+=bt*.5; jt-=.5; if(Math.round(jt*2)%2===0) noise(t,.07,.05,6000); }
        else if(id==='spring'){ m.next+=.3; pi=Math.max(0,Math.min(pent.length-1,pi+Math.floor(Math.random()*3)-1)); tone(f(pent[pi]),t,.4,'triangle',.13,.5); if(m.beat++%2===0) tone(f(pent[pi]-12),t,.5,'sine',.06,.6); if(Math.random()<.18){ const o=c.createOscillator(), g=c.createGain(); o.type='sine'; const b0=2400+Math.random()*1200; o.frequency.setValueAtTime(b0,t); o.frequency.exponentialRampToValueAtTime(b0*1.4,t+.09); o.frequency.exponentialRampToValueAtTime(b0*.9,t+.2); g.gain.setValueAtTime(.05,t); g.gain.exponentialRampToValueAtTime(.0001,t+.22); o.connect(g); g.connect(out); o.start(t); o.stop(t+.25); } }
        else { const sp=.27; m.next+=sp; const b=m.beat++; const ch=CH[Math.floor(b/8)%4]; const pat=[0,1,2,3,2,1,2,3]; tone(f(ch[pat[b%8]]+12),t,.3,'triangle',.14,.32); if(b%8===0) tone(f(ch[0]-12),t,.5,'sine',.12,.6); if(b%8===4) noise(t,.05,.05,5000); }
      } }catch(e){} },120); S._m=m; },
    _atmo(id,p,hide){ try{ const r=ZG.renderer, sc=ZG.scene; const want=(!id||hide)?null:(id==='halloween'?(p==='act'?[0x140b1e,.017]:[0x3b2552,.0065]):id==='christmas'?[0xc9d8e8,.0045]:null);
        if(want) r.setClearColor(want[0],1); const key=want?want[0]+'|'+want[1]:''; if(S._ak===key) return; S._ak=key;
        if(want){ r.setClearColor(want[0],1); sc.fog=new THREE.FogExp2(want[0],want[1]); S._fogOn=true; } else if(S._fogOn){ r.setClearColor(0x87CEEB,1); sc.fog=null; S._fogOn=false; } }catch(e){} },
    // ── Hauptschleife ──
    _tick(){ const now=performance.now(), dt=Math.min(.1,(now-(S._t||now))/1000); S._t=now; if(typeof ZG==='undefined'||!ZG.scene||!ZG.cam||typeof THREE==='undefined') return; S.init(); const t=now/1000;
      const hide=ZG._jumpActive||ZG._arcadeActive||ZG._mazeActive||ZG._trashActive||ZG._iceRoomActive||ZG._meadowActive;
      const k=S.pick(); const key=k?k.id+k.p:''; const old=S.key?S.key.id+S.key.p:'';
      if(key!==old){ const prev=S.key; S.key=k; if(k){ S._build(k.id,k.p); if(k.p==='act'){ toast(EV[k.id].ic+' '+EV[k.id].n+'-Höhepunkt! '+(k.id==='halloween'?'Der Zoo ist gruselig geworden …':k.id==='christmas'?'Überall laufen Elfen herum!':'Genieße die Stimmung!'),5000); S._startMusic(k.id); } else { toast(EV[k.id].ic+' '+EV[k.id].n+'-Deko ist da! Das Event kommt bald …',4000); S._stopMusic(); } } else { S._clear(); S._stopMusic(); if(prev) toast('Alles wieder normal 🙂',3000); } }
      if(S.grp) S.grp.visible=!hide; if(k) S._overlay(hide?null:k.id,k.p,t); else if(S.tint) S._overlay(null);
      if(!S._ct||now-S._ct>500){ S._ct=now; S._chip(k,hide); } S._atmo(k&&k.id,k&&k.p,hide); if(k&&!hide) S._frame(dt,t,k.p); },
    _chip(k,hide){ let c=S.chipEl; if(!c){ c=S.chipEl=document.createElement('div'); c.style.cssText='position:fixed;left:50%;transform:translateX(-50%);z-index:250;display:none;align-items:center;gap:8px;padding:5px 12px;border-radius:16px;color:#fff;font:900 .8rem Arial,sans-serif;text-shadow:0 1px 3px #000;box-shadow:0 2px 10px rgba(0,0,0,.5);white-space:nowrap;border:2px solid rgba(255,255,255,.6)'; c.innerHTML='<span id="zse-chip-t"></span><button id="zse-chip-x" style="display:none;background:#c62828;color:#fff;border:none;border-radius:8px;padding:2px 8px;font-weight:900;cursor:pointer;pointer-events:auto">⏹</button>'; document.body.appendChild(c); c.querySelector('#zse-chip-x').onclick=()=>{ if(S.key&&confirm('Event "'+EV[S.key.id].n+'" stoppen?')) S.adminDel(S.key.id); }; }
      if(!k){ c.style.display='none'; return; } const d=S.data[k.id], E=EV[k.id]; const top=64; c.style.top=top+'px'; c.style.display='flex'; c.style.background=k.p==='act'?E.col:'rgba(20,20,40,.82)';
      const ms=k.p==='act'?d.at+ACT-tn():d.at-tn(); const s2=Math.max(0,Math.floor(ms/1000)); const h=Math.floor(s2/3600), m=Math.floor(s2%3600/60), x=s2%60; const tm=(h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(x).padStart(2,'0');
      c.querySelector('#zse-chip-t').textContent=k.p==='act'?E.ic+' '+E.n+'-Höhepunkt · noch '+tm:'⏳ '+E.n+' in '+(h>=24?Math.floor(h/24)+' T '+(h%24)+' Std':tm); c.querySelector('#zse-chip-x').style.display=S.isAdm()?'':'none'; },
    _loop(){ const f=()=>{ try{ S._tick(); }catch(e){} requestAnimationFrame(f); }; requestAnimationFrame(f); }
  };
  document.addEventListener('pointerdown',()=>{ try{ if(S._ac&&S._ac.state==='suspended') S._ac.resume(); }catch(e){} },true);
  S._loop();
  setInterval(()=>{ try{ S.admDraw(); }catch(e){} },1000);
})();

// ═══ ZDetector – Tier-Detektor (nur Handy & Tablet) ═══
// Zeigt per Pfeil auf das nächste freilaufende Tier (weggelassen/befreit). Piepst langsam wenn weit, schnell wenn nah.
;(function(){
  'use strict';
  const mm=q=>{ try{ return window.matchMedia(q).matches; }catch(e){ return false; } };
  const kind=()=>{ const touch=mm('(hover: none) and (pointer: coarse)')||(('ontouchstart' in window)&&navigator.maxTouchPoints>0&&!mm('(hover: hover) and (pointer: fine)')); if(!touch) return null; return Math.min(screen.width,screen.height)>=600?'tablet':'phone'; };
  const D=window.ZDetector={ on:false, ac:null, nextBeep:0, el:null, btn:null, jit:0,
    cfg(){ const k=kind(); return k==='phone'?{range:220,jit:0}:k==='tablet'?{range:120,jit:.22}:null; },
    sel:null,
    _key(a){ return String((a&&a.animal&&(a.animal.id||a.animal.n))||''); },
    toggle(){ D._pick(); },
    _off(){ D.on=false; D.sel=null; try{ localStorage.setItem('zdet','0'); }catch(e){} D._ui(); try{ ZP.toast('📡 Detektor aus',2000); }catch(e){} },
    _pick(){ const old=document.getElementById('zdet-pick'); if(old){ old.remove(); return; } const list=(ZG.droppedAnimals||[]).filter(a=>a&&typeof a.x==='number'&&!a.caught);
      const g={}; list.forEach(a=>{ const k=D._key(a); if(!k) return; (g[k]=g[k]||{e:a.animal.e||'🐾',n:a.animal.n||k,c:0,k}).c++; });
      const rows=Object.values(g); const o=document.createElement('div'); o.id='zdet-pick'; o.style.cssText='position:fixed;inset:0;z-index:10030;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:14px'; o.onclick=e=>{ if(e.target===o) o.remove(); };
      let h='<div style="background:#10253a;border:2px solid #2ec878;border-radius:16px;padding:14px;max-width:340px;width:100%;max-height:80vh;overflow-y:auto;color:#fff;font-family:Arial"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>📡 Welches Tier suchst du?</b><button id="zdet-x" style="background:none;border:none;color:#fff;font-size:1.2rem">✕</button></div>';
      if(!rows.length) h+='<div style="font-size:.8rem;opacity:.8;padding:8px 0">Gerade ist kein Tier frei. Sobald jemand eins fallen lässt oder ein Event Tiere befreit, erscheint es hier.</div>';
      else h+='<div style="font-size:.72rem;opacity:.7;margin-bottom:6px">Tippe das Tier an, dann zeigt dir der Pfeil den Weg.</div>'+rows.map(r=>'<button data-k="'+r.k.replace(/"/g,'')+'" style="display:flex;width:100%;align-items:center;gap:10px;margin:5px 0;padding:10px;border-radius:12px;border:none;background:rgba(255,255,255,.1);color:#fff;font-size:.9rem;font-weight:800;text-align:left;cursor:pointer"><span style="font-size:1.8rem">'+r.e+'</span><span style="flex:1">'+r.n+'</span><span style="opacity:.7;font-size:.75rem">'+r.c+'× frei</span></button>').join('');
      if(D.on) h+='<button id="zdet-off" style="width:100%;margin-top:8px;padding:10px;border-radius:12px;border:none;background:#c62828;color:#fff;font-weight:900">❌ Detektor aus</button>'; h+='</div>'; o.innerHTML=h; document.body.appendChild(o);
      o.querySelector('#zdet-x').onclick=()=>o.remove(); const off=o.querySelector('#zdet-off'); if(off) off.onclick=()=>{ o.remove(); D._off(); };
      o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ D.sel=b.dataset.k; D.on=true; try{ localStorage.setItem('zdet','1'); }catch(e){} o.remove(); D._ui(); D._ctx(); try{ ZP.toast('📡 Suche: '+(g[D.sel]?g[D.sel].e+' '+g[D.sel].n:D.sel),2500); }catch(e){} }); },
    _ctx(){ if(!D.ac){ try{ D.ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(D.ac&&D.ac.state==='suspended') D.ac.resume().catch(()=>{}); return D.ac; },
    _beep(){ const c=D._ctx(); if(!c) return; const o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.value=880; const t=c.currentTime; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.18,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.09); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+.1); },
    _ui(){ if(D.btn){ D.btn.style.background=D.on?'rgba(46,200,120,.95)':'rgba(0,0,0,.7)'; } if(!D.on&&D.el) D.el.style.display='none'; },
    _mk(){ if(D.btn) return true; const ref=document.getElementById('zdrone-btn'); if(!ref||!document.getElementById('hud')) return false; const r=ref.getBoundingClientRect(); const b=document.createElement('button'); b.id='zdet-btn'; b.innerHTML='📡<div style="font:800 .5rem Arial;margin-top:-2px">Detektor</div>'; b.style.cssText='position:fixed;right:34px;top:'+(Math.round(r.bottom)+6)+'px;z-index:140;width:52px;height:46px;border-radius:14px;border:2px solid rgba(255,255,255,.55);color:#fff;font-size:1.2rem;line-height:1;cursor:pointer;padding:2px;background:rgba(0,0,0,.7)'; b.onclick=D.toggle; document.body.appendChild(b); D.btn=b;
      const e=document.createElement('div'); e.id='zdet-ui'; e.style.cssText='position:fixed;left:50%;top:160px;transform:translateX(-50%);z-index:249;display:none;text-align:center;pointer-events:none;color:#fff;font:900 .8rem Arial,sans-serif;text-shadow:0 1px 4px #000'; e.innerHTML='<div id="zdet-ar" style="font-size:3rem;line-height:1;filter:drop-shadow(0 0 6px #000)">⬆️</div><div id="zdet-tx"></div>'; document.body.appendChild(e); D.el=e; D.on=false; D._ui(); return true; },
    _tick(){ const cf=D.cfg(); if(!cf) return; if(!D._mk()) return; const now=performance.now(); if(!D.on||typeof ZG==='undefined'||!ZG.pl) return;
      const list=(ZG.droppedAnimals||[]).filter(a=>a&&typeof a.x==='number'&&!a.caught&&(!D.sel||D._key(a)===D.sel)); let best=null, bd=1e9; list.forEach(a=>{ const d=Math.hypot(a.x-ZG.pl.x,a.z-ZG.pl.z); if(d<bd){ bd=d; best=a; } });
      const el=D.el; el.style.display=ZG._meadowActive?'none':'block'; const ar=el.querySelector('#zdet-ar'), tx=el.querySelector('#zdet-tx');
      if(!best||bd>cf.range){ ar.style.opacity=.35; ar.textContent='📡'; ar.style.transform='none'; tx.textContent=best?'Zu weit weg …':(D.sel?'Dieses Tier ist nicht mehr frei':'Kein Tier in der Nähe'); return; }
      const yaw=ZG.yaw||0, dx=best.x-ZG.pl.x, dz=best.z-ZG.pl.z, dot=dx*(-Math.sin(yaw))+dz*(-Math.cos(yaw)), rx=dx*Math.cos(yaw)-dz*Math.sin(yaw); let ang=Math.atan2(rx,dot);
      if(cf.jit){ D.jit=Math.sin(now/1700)*cf.jit+Math.sin(now/530)*cf.jit*.4; ang+=D.jit*(.3+Math.min(1,bd/cf.range)); }
      ar.style.opacity=1; ar.textContent='⬆️'; ar.style.transform='rotate('+(ang*180/Math.PI)+'deg)'; tx.textContent=(best.animal?best.animal.e+' ':'')+(cf.jit?'ca. '+Math.round(bd/5)*5:Math.round(bd))+' m';
      const f=Math.min(1,bd/cf.range); const gap=120+Math.pow(f,1.15)*1500; if(now-(D.last||0)>=gap){ D._beep(); D.last=now; } }
  };
  setInterval(()=>{ try{ D._tick(); }catch(e){} },60);
})();

/* ZTread (v773) — 🏃 Laufbänder & 🌱 Pflanzen: ab Rebirth 1 im Shop. Training sammelt Laufpunkte (nur die Tragegeschwindigkeit hängt davon ab). */
(function(){
  'use strict';
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||2500); }catch(e){} };
  const Z=()=>{ try{ return ZS.zoo; }catch(e){ return null; } };
  const nf=n=>Math.round(n).toLocaleString('de-CH');
  const TR=[
    {id:'basic', n:'Basic-Laufband',          e:'🏃', p:1000,       pt:1,      col:0x9aa3ad},
    {id:'super', n:'Super-Laufband',          e:'💨', p:25000,      pt:3,      col:0x3498db},
    {id:'mega',  n:'Mega-Laufband',           e:'⚡', p:100000,     pt:10,     col:0xe056fd},
    {id:'hacker',n:'Hacker-Laufband',         e:'💻', p:1000000,    pt:100,    col:0x00ff66},
    {id:'inf',   n:'Unendlichkeits-Laufband', e:'♾️', p:10000000,   pt:1000,   col:0x8a6bff},
    {id:'fire',  n:'Feuer-Laufband',          e:'🔥', p:1000000000, pt:100000, col:0xff4500},
    {id:'sky',   n:'Himmel-Laufband',         e:'☁️', p:100000000000, pt:750000, col:0x66ddff},
    {id:'beast',n:'BESTIE-Laufband',         e:'👹', p:1e15,        pt:10000000, col:0xc2001f}
  ];
  const ADM={id:'adm',n:'ADMIN-Laufband',e:'👑',p:0,pt:5,col:0xb400ff}; const ADMPOS={x:34,z:30,fx:-1,fz:0};
  const isAdm=()=>{ try{ const n=String(ZS.player||'').toLowerCase(); return n==='bu:)'||n==='bu:3'; }catch(e){ return false; } };
  const PL=[
    {id:'p1', n:'Gänseblümchen', e:'🌼', p:2000,    b:1.1},
    {id:'p2', n:'Sonnenblume',   e:'🌻', p:20000,   b:1.25},
    {id:'p3', n:'Kaktus',        e:'🌵', p:100000,  b:1.5},
    {id:'p4', n:'Glücks-Bambus', e:'🎋', p:400000,  b:2},
    {id:'p5', n:'Wunderbaum',    e:'🌳', p:1000000, b:3}
  ];
  const LV=[[0,.21/.273],[1e7,.885],[2e7,.95],[4e7,1],[7e7,1.1],[1e8,1.2],[1.5e8,1.3],[2.5e8,1.4],[4e8,1.5],[5e8,1.6],[7e8,1.7],[8.5e8,1.8],[1e9,2]]; // [ab Punkten, Tempo relativ zu Wanderschuhen (=1)] — Stufen
  const T=window.ZTread={TR,PL,on:false,cur:null};
  T.unlocked=()=>{ try{ return rebHas('treadmill'); }catch(e){ return false; } };
  T.owned=id=>{ const z=Z(); return !!(z&&z.trs&&z.trs[id]); };
  T.hasPl=id=>{ const z=Z(); return !!(z&&z.pls&&z.pls[id]); };
  T.anyOwned=()=>TR.some(t=>T.owned(t.id));
  T.pts=()=>(Z()&&Z().trPts)||0;
  T.mult=()=>{ let m=1; PL.forEach(p=>{ if(T.hasPl(p.id)) m=Math.max(m,p.b); }); return m; };
  T.rate=id=>{ const t=TR.find(x=>x.id===id); return t?t.pt*T.mult():0; };
  const RUN=[[100,1.1],[1000,1.2],[3000,1.3],[10000,1.4],[30000,1.5],[100000,1.6],[300000,1.7],[1e6,1.8],[3e6,1.9],[5e6,2]]; // Lauftempo ohne Tragen (nach der höchsten Tragestufe): ab Punkten → ×normales Laufen
  const NRM=.21; // Tragetempo ohne Schuhe = „normalerweise“
  const fx=n=>String(+n.toFixed(2)).replace('.',',');
  T.level=()=>{ const p=T.pts(); let l=0; for(let k=0;k<RUN.length;k++) if(p>=RUN[k][0]) l=1+k; for(let k=1;k<LV.length;k++) if(p>=LV[k][0]) l=RUN.length+k; return l; };
  T.rel=()=>LV[Math.max(0,T.level()-RUN.length)][1];
  T.runMul=()=>{ if(!T.anyOwned()) return 1; const l=Math.min(T.level(),RUN.length); return l>=1?RUN[l-1][1]:1; };
  T.lvInfo=l=>l<=RUN.length?{carry:false,x:l>=1?RUN[l-1][1]:1}:{carry:true,x:.273*LV[l-RUN.length][1]/NRM};
  T.carryMod=()=>{ if(!T.anyOwned()) return null; return .273*T.rel(); };
  T.speedTxt=()=>{ const c=T.carryMod(); return c?('×'+fx(c/NRM)):'–'; };
  T.runTxt=()=>'×'+fx(T.runMul());

  /* ── Shop-Tab ── */
  T.shopHTML=function(el){
    const z=Z(); if(!z) return;
    if(!T.unlocked()){ el.innerHTML='<div style="text-align:center;padding:24px 10px;color:rgba(255,255,255,.6)">🔒 Laufbänder gibt es ab <b>Rebirth 1</b>.</div>'; return; }
    const row=(kind,it)=>{ const own=kind==='tr'?T.owned(it.id):T.hasPl(it.id); const can=(z.mt||0)>=it.p;
      const info=kind==='tr'?('+'+nf(it.pt)+' Punkte pro Sekunde'):('Trainings-Boost ×'+it.b);
      return '<div class="ac" style="border:1px solid '+(own?'#27AE60':'rgba(255,255,255,.1)')+'"><div style="font-size:1.8rem">'+it.e+'</div><div style="flex:1"><div style="font-weight:900;font-size:.84rem">'+it.n+'</div><div style="font-size:.68rem;color:rgba(255,255,255,.55)">'+info+'</div></div><div style="text-align:right">'
        +(own?'<span style="color:#27AE60;font-weight:900;font-size:.78rem">✅ Gekauft</span>':'<button class="ab" '+(can?'':'style="opacity:.5"')+' onclick="ZTread.buy(\''+kind+'\',\''+it.id+'\')">'+nf(it.p)+' MT</button>')+'</div></div>'; };
    const cur=T.level();
    const R=RUN.length, sp='<div style="color:#9fe">Zuerst trainierst du dein <b>normales Laufen</b> (ohne Tragen):</div>'+RUN.map((r,k)=>'<div'+(k+1===cur?' style="color:#ffd54f;font-weight:900"':'')+'>'+nf(r[0])+' Punkte → Laufen ×'+fx(r[1])+' so schnell wie normalerweise</div>').join('')+'<div style="margin-top:4px;color:#9fe">Danach das <b>Tragetempo</b> (beim Tragen eines Tieres):</div>'+LV.slice(1).map((r,k)=>'<div'+(R+k+1===cur?' style="color:#ffd54f;font-weight:900"':'')+'>'+nf(r[0])+' Punkte → Tragen ×'+fx(.273*r[1]/NRM)+' so schnell wie normalerweise'+'</div>').join('');
    el.innerHTML='<div style="display:flex;gap:6px;margin-bottom:8px"><button class="ab" style="flex:1" onclick="ZTread.lbOpen()">🏆 Bestenliste</button><button class="ab" style="flex:1" onclick="ZTread.raceMenu()">🏁 Wettrennen</button></div><div style="background:rgba(255,215,0,.08);border:1px solid rgba(255,215,0,.25);border-radius:10px;padding:10px;margin-bottom:10px;font-size:.78rem;line-height:1.5">'
      +'🏃 <b>Laufpunkte:</b> '+nf(T.pts())+' · Tragetempo <b>'+T.speedTxt()+'</b> · Laufen <b>'+T.runTxt()+'</b> (normal = ×1)<br>🌱 Trainings-Boost: <b>×'+T.mult()+'</b>'+(T.badge()?'<br>🎖️ Rang: <b>'+T.badge()+'</b>':'')+'<div style="margin-top:6px;font-size:.68rem;color:rgba(255,255,255,.5)">Trainiere auf einem Laufband in deinem Zoo, um Punkte zu sammeln. Mehr Punkte = du wirst zuerst beim <b>normalen Laufen</b> schneller, danach auch <b>beim Tragen eines Tieres</b> (ersetzt die Wanderschuhe).<br>'+sp+'</div></div>'
      +'<div style="font-weight:900;color:rgba(255,255,255,.6);font-size:.76rem;margin:4px 0 6px">🏃 Laufbänder</div>'+TR.map(t=>row('tr',t)).join('')
      +'<div style="font-weight:900;color:rgba(255,255,255,.6);font-size:.76rem;margin:10px 0 6px">🌱 Pflanzen (nur die beste zählt)</div>'+PL.map(p=>row('pl',p)).join('');
  };
  T.buy=function(kind,id){
    const z=Z(); if(!z||!T.unlocked()) return;
    const it=(kind==='tr'?TR:PL).find(x=>x.id===id); if(!it) return;
    if(kind==='tr'?T.owned(id):T.hasPl(id)) return;
    if((z.mt||0)<it.p) return toast('❌ Zu wenig MT!');
    z.mt-=it.p; if(kind==='tr'){ z.trs=z.trs||{}; z.trs[id]=1; } else { z.pls=z.pls||{}; z.pls[id]=1; }
    try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){}
    try{ ZP._rShop(); ZP._updShopBal&&ZP._updShopBal(); }catch(e){}
    toast('✅ '+it.e+' '+it.n+' gekauft! Sie steht jetzt in deinem Zoo.',3500); T._sync(true);
  };

  /* ── Platz im eigenen Zoo: hinter den Gehegen (aussen), nah dran ── */
  const frame=()=>{ const lay=ZG._slotEncPos((typeof ZS.mySlot==='number')?ZS.mySlot:0); const a=lay.angle; return {c:lay.center,rx:Math.cos(a),rz:Math.sin(a),tx:-Math.sin(a),tz:Math.cos(a)}; };
  const trPos=i=>{ const f=frame(), row=i===7?3:Math.floor(i/3), col=i===7?1:i%3, rad=16+row*17, off=(col-1)*13; return {x:f.c.x+f.rx*rad+f.tx*off, z:f.c.z+f.rz*rad+f.tz*off, fx:-f.rx, fz:-f.rz}; };
  const plPos=i=>{ const f=frame(); return {x:f.c.x+f.rx*76+f.tx*(i-2)*7, z:f.c.z+f.rz*76+f.tz*(i-2)*7}; };
  T.trPos=trPos; const posOf=o=>o.pos||trPos(o.i);
  const M=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const box=(w,h,d,c,x,y,z,p)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c)); m.position.set(x,y,z); p.add(m); return m; };
  let beltTex=null;
  const mkBelt=()=>{ if(beltTex) return beltTex.clone(); const c=document.createElement('canvas'); c.width=32; c.height=128; const g=c.getContext('2d'); g.fillStyle='#2b2b30'; g.fillRect(0,0,32,128); g.fillStyle='#4a4a55'; for(let i=0;i<8;i++) g.fillRect(0,i*16,32,6); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,4); beltTex=t; return t.clone(); };
  const mk=(geo,c,x,y,z,p,o)=>{ const m=new THREE.Mesh(geo,M(c,o)); m.position.set(x,y,z); p.add(m); return m; };
  const cyl=(r1,r2,h,seg)=>new THREE.CylinderGeometry(r1,r2,h,seg||10);
  const lavaTex=()=>{ const c=document.createElement('canvas'); c.width=64; c.height=128; const g=c.getContext('2d'); g.fillStyle='#d62a00'; g.fillRect(0,0,64,128); for(let k=0;k<26;k++){ g.fillStyle=k%3?'#ff8a00':'#ffd23a'; g.beginPath(); g.arc(Math.random()*64,Math.random()*128,3+Math.random()*9,0,6.3); g.fill(); } for(let k=0;k<12;k++){ g.fillStyle='#4a1200'; g.fillRect(Math.random()*56,Math.random()*120,8+Math.random()*10,5+Math.random()*6); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,3); return t; };
  const flame=(g,x,y,z,s,upd)=>{ const cs=[]; for(let k=0;k<4;k++){ const f=mk(new THREE.ConeGeometry(.5*s*(1-k*.18),1.8*s,7),[0xff3d00,0xff8a00,0xffc800,0xfff3a0][k],x,y+k*.15*s,z,g,{transparent:true,opacity:.88}); cs.push(f); } upd.push((t)=>{ cs.forEach((f,k)=>{ const q=.75+.45*Math.abs(Math.sin(t*8+k*1.9+x)); f.scale.set(1,q,1); f.position.y=y+.9*s*q+k*.12*s; f.rotation.y=t*3+k; }); }); };
  const orbPillar=(g,x,z,h,colP,colO,upd,big)=>{ mk(cyl(.55,.7,.4,10),0x3a3a44,x,.2,z,g); mk(cyl(.32,.4,h,10),colP,x,.4+h/2,z,g); mk(cyl(.55,.4,.35,10),colO===0xffd700?0xc99a1a:0x333344,x,.4+h+.15,z,g); const o=mk(new THREE.SphereGeometry(big?.55:.4,12,10),colO,x,.4+h+.9,z,g,{transparent:true,opacity:.95}); const halo=mk(new THREE.SphereGeometry(big?.95:.7,12,10),colO,x,.4+h+.9,z,g,{transparent:true,opacity:.22}); upd.push((t)=>{ const q=1+.12*Math.sin(t*3+x*2); o.scale.setScalar(q); halo.scale.setScalar(1+.25*Math.sin(t*2.4+z)); o.position.y=halo.position.y=.4+h+.9+Math.sin(t*2+x)*.12; }); };
  const bg_vis=(gr,v)=>{ gr.children.forEach(c=>{ c.visible=v; }); };
  const skyTex=()=>{ const c=document.createElement('canvas'); c.width=64; c.height=128; const g=c.getContext('2d'); g.fillStyle='#6fcfff'; g.fillRect(0,0,64,128); for(let k=0;k<20;k++){ g.fillStyle='rgba(255,255,255,.85)'; g.beginPath(); g.arc(Math.random()*64,Math.random()*128,4+Math.random()*10,0,6.3); g.fill(); } for(let k=0;k<8;k++){ g.fillStyle='#ffe58a'; g.fillRect(Math.random()*60,Math.random()*124,4,4); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,3); return t; };
  const beastTex=()=>{ const c=document.createElement('canvas'); c.width=64; c.height=128; const g=c.getContext('2d'); g.fillStyle='#16060a'; g.fillRect(0,0,64,128); for(let k=0;k<9;k++){ const x=Math.random()*56, y=Math.random()*112; g.strokeStyle=k%2?'#c2001f':'#6b0012'; g.lineWidth=2+Math.random()*2; for(let j=0;j<3;j++){ g.beginPath(); g.moveTo(x+j*6,y); g.lineTo(x+j*6+6,y+16); g.stroke(); } } for(let k=0;k<14;k++){ g.fillStyle=k%3?'#3a0a10':'#ff3b1f'; g.fillRect(Math.random()*60,Math.random()*124,3,3); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,4); return t; };
  const admTex=()=>{ const c=document.createElement('canvas'); c.width=32; c.height=128; const g=c.getContext('2d'); g.fillStyle='#14091f'; g.fillRect(0,0,32,128); g.fillStyle='#a020f0'; for(let i=0;i<8;i++) g.fillRect(0,i*16,32,5); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,4); return t; };
  const mkTread=(t,i,pos)=>{
    const g=new THREE.Group(); const p=pos||trPos(i); g.position.set(p.x,0,p.z); g.rotation.y=Math.atan2(p.fx,p.fz);
    const upd=[]; const id=t.id, rank=id==='adm'?8:TR.findIndex(x=>x.id===id);
    const lava=id==='fire', skyB=id==='sky', admB=id==='adm', beastB=id==='beast';
    box(3,.45,6.8,lava?0x1a0d0a:0x1d1d22,0,.22,0,g);
    let bt; if(lava) bt=lavaTex(); else if(skyB) bt=skyTex(); else if(admB) bt=admTex(); else if(beastB) bt=beastTex(); else { bt=mkBelt(); bt.needsUpdate=true; }
    const belt=new THREE.Mesh(new THREE.BoxGeometry(2.2,.1,6.2),new THREE.MeshBasicMaterial({map:bt})); belt.position.set(0,.5,0); g.add(belt);
    if(skyB){ box(.25,.9,6.4,0xffd54f,-1.32,.7,0,g); box(.25,.9,6.4,0xffd54f,1.32,.7,0,g); } else if(!lava){ box(.25,.9,6.4,t.col,-1.32,.7,0,g); box(.25,.9,6.4,t.col,1.32,.7,0,g); }
    else { for(let s=-1;s<=1;s+=2){ box(.5,.8,6.4,0x2a1a1a,s*1.55,.6,0,g); for(let k=0;k<5;k++) box(.52,.12,.5,0xff5a00,s*1.55,1.05,-2.4+k*1.2,g); } }
    // Konsole vorne (einfache Bänder) bzw. grosse Aufbauten (bessere Bänder)
    if(rank<=1){ box(.18,2.3,.18,0x555560,-1.1,1.6,3,g); box(.18,2.3,.18,0x555560,1.1,1.6,3,g); box(2.6,.9,.3,0x101018,0,2.9,3,g); box(2.1,.55,.1,t.col,0,2.9,3.18,g); }
    let labY=5.2;
    if(id==='super'){ [-1,1].forEach(s=>orbPillar(g,s*2.3,-1.5,1.6,0x2c5f8f,0x66ccff,upd)); labY=5.4; }
    if(id==='mega'){ [-1,1].forEach(s=>[-1.5,1.8].forEach(z=>orbPillar(g,s*2.5,z,2.3,0x5b2d78,0xe056fd,upd))); [-1,1].forEach((s,k)=>{ const cr=mk(new THREE.OctahedronGeometry(.8),0xf3a6ff,s*1.6,4.2,2.8,g,{transparent:true,opacity:.9}); upd.push(t2=>{ cr.rotation.y=t2*1.6+k; cr.position.y=4.2+Math.sin(t2*2+k)*.3; }); });
      mk(cyl(2.8,2.8,.06,24),0xe056fd,0,.04,0,g,{transparent:true,opacity:.4}); labY=6.4; }
    if(id==='hacker'){
      [-1,1].forEach(s=>{ mk(new THREE.BoxGeometry(.9,7,.9),0x0b1a10,s*3.1,3.5,2.6,g); mk(new THREE.BoxGeometry(.2,7,.2),0x00ff66,s*3.1+s*.5,3.5,2.6,g); for(let k=0;k<6;k++) mk(new THREE.BoxGeometry(.95,.12,.95),0x00ff66,s*3.1,1+k*1.1,2.6,g); });
      mk(new THREE.BoxGeometry(7.2,.9,1),0x0b1a10,0,7.4,2.6,g); mk(new THREE.BoxGeometry(7.2,.14,1.04),0x00ff66,0,7.9,2.6,g); mk(new THREE.BoxGeometry(5.4,.1,.1),0x00ff66,0,6.9,2.6,g);
      const drops=[]; for(let k=0;k<26;k++){ const d=mk(new THREE.BoxGeometry(.14,.14+Math.random()*.5,.14),k%4?0x00ff66:0xbaffd0,(Math.random()-.5)*5.6,Math.random()*7,2.6+(Math.random()-.5)*.6,g,{transparent:true,opacity:.85}); drops.push([d,2+Math.random()*3,Math.random()*7]); }
      upd.push(t2=>{ drops.forEach(q=>{ q[0].position.y=7-((t2*q[1]+q[2])%7); }); });
      const hx=mk(new THREE.TorusGeometry(1.1,.08,6,6),0x00ff99,0,9.2,2.6,g); upd.push(t2=>{ hx.rotation.z=t2*1.5; hx.rotation.y=t2; }); labY=11; }
    if(id==='inf'){
      mk(cyl(4.2,4.4,.3,36),0x2a1a4a,0,.15,0,g); mk(cyl(3.9,3.9,.34,36),0xffd54f,0,.2,0,g,{transparent:true,opacity:.55});
      [-1,1].forEach(s=>[-2.3,0,2.3].forEach(z=>orbPillar(g,s*3.2,z,3.4,0xf0e6ff,0xffe066,upd,true)));
      for(let k=0;k<2;k++){ const rg=mk(new THREE.TorusGeometry(2.8+k*.9,.12,8,40),k?0x9d7bff:0xffd54f,0,3.4+k*1.3,0,g,{transparent:true,opacity:.85}); rg.rotation.x=Math.PI/2; upd.push(t2=>{ rg.rotation.z=t2*(k?-.8:1.1); rg.position.y=3.4+k*1.3+Math.sin(t2*1.5+k)*.25; }); }
      const beams=[]; [-1,1].forEach(s=>{ const b=mk(cyl(.35,.9,12,12),0xfff2a8,s*3.2,6,0,g,{transparent:true,opacity:.16}); beams.push(b); }); upd.push(t2=>{ beams.forEach((b,k)=>{ b.material.opacity=.12+.08*Math.sin(t2*2+k); }); });
      const inf=ZG._txt('♾️',1,'#ffd54f'); inf.position.set(0,8.4,0); inf.scale.set(3.6,.9,1); g.add(inf); upd.push(t2=>{ inf.position.y=8.4+Math.sin(t2*2)*.35; }); labY=10.6; }
    if(id==='fire'){
      // dunkles Tor mit Flammentürmen, Eisenstäben, Ketten und Lava-Band
      [-1,1].forEach(s=>{ const x=s*3.3; mk(new THREE.BoxGeometry(2.2,.9,2.2),0x241414,x,.45,2.4,g); mk(new THREE.BoxGeometry(1.7,7.4,1.7),0x1f1212,x,4.2,2.4,g); for(let k=0;k<7;k++) mk(new THREE.BoxGeometry(1.78,.14,1.78),0x4a2a22,x,1.2+k*1.05,2.4,g); for(let k=0;k<5;k++) mk(new THREE.BoxGeometry(.18,.9,.18),0xff6a00,x+s*.9,1.8+k*1.4,3.3,g,{transparent:true,opacity:.9}); mk(new THREE.BoxGeometry(2.3,.7,2.3),0x2e1a16,x,8.1,2.4,g); flame(g,x,8.5,2.4,1.7,upd); flame(g,x-s*.6,8.4,2.9,1,upd); flame(g,x+s*.5,8.4,1.9,1.1,upd); flame(g,s*3.3+s*1.5,.5,0,1.1,upd); });
      mk(new THREE.BoxGeometry(8.6,1.1,1.8),0x241414,0,8.0,2.4,g); mk(new THREE.BoxGeometry(8.6,.18,1.9),0xff5a00,0,7.38,2.4,g); for(let k=0;k<5;k++) mk(new THREE.BoxGeometry(.5,.8,.5),0x3a2018,-3.4+k*1.7,8.8,2.4,g);
      for(let k=-2;k<=2;k++) mk(new THREE.BoxGeometry(.16,6.4,.16),0x56565e,k*1.05,4.2,2.5,g);
      [-1.6,1.6].forEach(x=>{ for(let k=0;k<6;k++){ const l=mk(new THREE.TorusGeometry(.22,.07,5,8),0x777782,x,7.1-k*.36,2.45,g); l.rotation.y=k%2?Math.PI/2:0; } });
      [-1,1].forEach(s=>{ const pool=mk(cyl(2.2,2.2,.05,18),0xff5a00,s*5.4,.05,-1,g,{transparent:true,opacity:.75}); upd.push(t2=>{ pool.material.opacity=.55+.25*Math.sin(t2*3+s); }); });
      const em=[]; for(let k=0;k<22;k++){ const e=mk(new THREE.SphereGeometry(.09+Math.random()*.08,5,4),k%3?0xff7a1a:0xffe066,(Math.random()-.5)*8,Math.random()*9,2.4+(Math.random()-.5)*3,g,{transparent:true}); em.push([e,.8+Math.random()*1.4,Math.random()*9,(Math.random()-.5)*.6]); }
      upd.push(t2=>{ em.forEach(q=>{ const y=(t2*q[1]+q[2])%9; q[0].position.y=y; q[0].material.opacity=1-y/9; }); });
      const gl=mk(cyl(5.5,5.5,.04,28),0xff3d00,0,.03,1,g,{transparent:true,opacity:.28}); upd.push(t2=>{ gl.material.opacity=.2+.12*Math.sin(t2*2.6); });
      labY=11.6; }
    if(id==='sky'){
      const W=0xffffff, GLD=0xffd54f;
      // Wolkenplattform
      for(let k=0;k<16;k++){ const a=k/16*6.283, r=5.6+(k%3)*.7; const c=mk(new THREE.SphereGeometry(1.6+(k%4)*.3,10,8),W,Math.cos(a)*r,.3,Math.sin(a)*r,g,{transparent:true,opacity:.92}); c.scale.y=.55; upd.push(t2=>{ c.position.y=.3+Math.sin(t2*1.2+k)*.12; }); }
      mk(cyl(7.5,7.5,.05,36),0xbfefff,0,.04,0,g,{transparent:true,opacity:.45});
      const gl0=mk(cyl(9.5,9.5,.04,36),GLD,0,.03,0,g,{transparent:true,opacity:.25}); upd.push(t2=>{ gl0.material.opacity=.18+.12*Math.sin(t2*2.2); });
      // zwei riesige Marmorsäulen mit Goldringen, Lichtkugeln und Strahlen
      [-1,1].forEach((s,si)=>{ const x=s*5.4; mk(new THREE.BoxGeometry(2.8,1.2,2.8),0xe9f6ff,x,.6,2.4,g); mk(new THREE.BoxGeometry(2,17,2),0xf4fbff,x,9.7,2.4,g);
        for(let k=0;k<9;k++) mk(new THREE.BoxGeometry(2.25,.28,2.25),GLD,x,1.8+k*1.9,2.4,g);
        mk(new THREE.BoxGeometry(3,.9,3),GLD,x,18.6,2.4,g);
        const orb=mk(new THREE.SphereGeometry(1.1,14,10),0xfff7b0,x,20.2,2.4,g); const ha=mk(new THREE.SphereGeometry(2.1,14,10),0xfff2a8,x,20.2,2.4,g,{transparent:true,opacity:.25}); upd.push(t2=>{ const q=1+.12*Math.sin(t2*3+si); orb.scale.setScalar(q); ha.scale.setScalar(1+.2*Math.sin(t2*2.4+si)); });
        const beam=mk(cyl(.7,1.6,70,14),0xfff6c0,x,36,2.4,g,{transparent:true,opacity:.13}); upd.push(t2=>{ beam.material.opacity=.09+.07*Math.sin(t2*1.7+si*2); });
        // Engelsflügel
        const wing=new THREE.Group(); wing.position.set(x+s*1.4,13,2.4); g.add(wing);
        for(let k=0;k<7;k++){ const f=mk(new THREE.BoxGeometry(.5,3.6-k*.28,.18),W,0,0,0,wing,{transparent:true,opacity:.95}); f.geometry.translate(s*(.35+k*.55),0,0); f.rotation.z=s*(-.15-k*.11); f.position.y=-k*.25; }
        upd.push(t2=>{ wing.rotation.y=s*(.35+.28*Math.sin(t2*2.4+si)); });
      });
      // Regenbogen-Torbogen
      const rb=[0xff2a2a,0xff8a00,0xffe600,0x2ecc40,0x2e9bff,0x4b3bff,0xb040ff];
      rb.forEach((c,k)=>{ const a=mk(new THREE.TorusGeometry(8.6-k*.42,.26,8,44,Math.PI),c,0,1.2,2.5,g); });
      // Sonne mit Strahlen
      const sun=new THREE.Group(); sun.position.set(0,25,2.4); g.add(sun); mk(new THREE.SphereGeometry(2.6,16,12),0xffe36a,0,0,0,sun); mk(new THREE.SphereGeometry(3.6,14,10),0xfff0a0,0,0,0,sun,{transparent:true,opacity:.3});
      for(let k=0;k<16;k++){ const r=mk(new THREE.BoxGeometry(.35,3.4+(k%2)*1.6,.2),k%2?0xffd54f:0xfff6c0,0,0,0,sun); r.geometry.translate(0,5.8+(k%2)*.8,0); r.rotation.z=k/16*6.283; }
      upd.push(t2=>{ sun.rotation.z=t2*.5; sun.scale.setScalar(1+.06*Math.sin(t2*2)); });
      // Heiligenscheine
      for(let k=0;k<2;k++){ const rg=mk(new THREE.TorusGeometry(6+k*2,.22,8,48),k?0xffffff:GLD,0,17.5+k*2.2,2.4,g,{transparent:true,opacity:.9}); rg.rotation.x=Math.PI/2.2; upd.push(t2=>{ rg.rotation.z=t2*(k?-.7:.9); rg.position.y=17.5+k*2.2+Math.sin(t2*1.4+k)*.4; }); }
      // kreisende Wolken & Sterne
      const orb2=[]; for(let k=0;k<18;k++){ const m=k%3===0?mk(new THREE.OctahedronGeometry(.4),0xffeb70,0,0,0,g):mk(new THREE.SphereGeometry(.7+(k%3)*.25,8,6),0xffffff,0,0,0,g,{transparent:true,opacity:.9}); if(k%3) m.scale.y=.6; orb2.push([m,k/18*6.283,9+(k%4)*1.3,4+(k%6)*2.2,(k%2?1:-1)*(.35+(k%5)*.07)]); }
      upd.push(t2=>{ orb2.forEach(q=>{ const a=q[1]+t2*q[4]; q[0].position.set(Math.cos(a)*q[2],q[3]+Math.sin(t2*1.5+q[1])*.5,2.4+Math.sin(a)*q[2]*.8); q[0].rotation.y=t2*2; }); });
      // Engel
      [[-9,9],[9,12],[0,15]].forEach((q,k)=>{ const an=ZG._txt('👼',1,'#fff'); an.scale.set(3,3,1); an.position.set(q[0],q[1],4); g.add(an); upd.push(t2=>{ an.position.y=q[1]+Math.sin(t2*1.8+k*2)*.8; an.position.x=q[0]+Math.sin(t2*.9+k)*1.2; }); });
      // aufsteigende Funken
      const sp=[]; for(let k=0;k<46;k++){ const e=mk(new THREE.SphereGeometry(.12+Math.random()*.1,5,4),k%3?0xfff6c0:0xbfefff,(Math.random()-.5)*14,Math.random()*22,2.4+(Math.random()-.5)*6,g,{transparent:true}); sp.push([e,.9+Math.random()*1.6,Math.random()*22]); }
      upd.push(t2=>{ sp.forEach(q=>{ const y=(t2*q[1]+q[2])%22; q[0].position.y=y; q[0].material.opacity=1-y/22; }); });
      labY=30; }
    if(id==='beast'){
      const BLD=0xc2001f, BLK=0x0d0507, BONE=0xe8dcc0, EMB=0xff3b1f;
      // schwarze Kampf-Arena mit glühendem Ring
      mk(cyl(7.4,7.8,.4,8),0x0a0305,0,.2,0,g); const ar=mk(cyl(6.9,6.9,.05,8),BLD,0,.42,0,g,{transparent:true,opacity:.4}); upd.push(t2=>{ ar.material.opacity=.28+.22*Math.sin(t2*3.2); });
      // Stacheln an den Laufband-Rändern
      for(let k=0;k<6;k++) [-1,1].forEach(s=>{ const sp=mk(new THREE.ConeGeometry(.2,1.1,6),BONE,s*1.55,1.4,-2.7+k*1.1,g); sp.rotation.z=-s*.25; });
      // zwei Monster-Säulen mit Knochenringen
      [-1,1].forEach((s,si)=>{ const x=s*4.4; mk(new THREE.BoxGeometry(2.6,1,2.6),0x1a0a0e,x,.5,2.4,g); mk(new THREE.BoxGeometry(2,10,2),BLK,x,5.5,2.4,g);
        for(let k=0;k<7;k++) mk(new THREE.BoxGeometry(2.25,.3,2.25),k%2?BLD:0x3a0a12,x,1.8+k*1.35,2.4,g);
        for(let k=0;k<4;k++){ const sp=mk(new THREE.ConeGeometry(.3,1.5,6),BONE,x+s*1.15,2.6+k*2,2.4,g); sp.rotation.z=-s*Math.PI/2; }
        // Schädel oben
        const sk=mk(new THREE.SphereGeometry(1.4,12,10),BONE,x,11.8,2.4,g); sk.scale.set(1,1.05,1.15); mk(new THREE.BoxGeometry(1.5,.7,1.6),BONE,x,10.6,2.9,g);
        [-.5,.5].forEach(e=>{ const eye=mk(new THREE.SphereGeometry(.32,8,6),EMB,x+e,11.9,3.5,g); const eh=mk(new THREE.SphereGeometry(.55,8,6),EMB,x+e,11.9,3.5,g,{transparent:true,opacity:.3}); upd.push(t2=>{ const q=1+.25*Math.sin(t2*4+si+e); eye.scale.setScalar(q); eh.scale.setScalar(1+.35*Math.sin(t2*3+si)); }); });
        for(let k=0;k<4;k++) mk(new THREE.ConeGeometry(.12,.5,5),BONE,x-.55+k*.37,10.3,3.6,g).rotation.x=Math.PI;
        // gewaltige gebogene Hörner
        const hn=mk(new THREE.TorusGeometry(2.6,.42,8,18,Math.PI*.85),BONE,x+s*1.2,12.2,2.4,g); hn.rotation.z=s>0?-.1:Math.PI+.1-Math.PI*.85+Math.PI*.85; hn.rotation.z=s>0?Math.PI*.1:Math.PI*.9-Math.PI*.85;
        const hp=mk(new THREE.ConeGeometry(.42,1.4,8),0xfff3d6,x+s*3.6,13.2,2.4,g); hp.rotation.z=-s*.6;
        // Feuerschalen
        flame(g,x+s*1.9,1.2,-1.2,1.2,upd); flame(g,x+s*1.9,1.2,1.2,1.2,upd); });
      // Kiefer-Tor: oben Zähne nach unten, unten Zähne nach oben
      mk(new THREE.BoxGeometry(10.8,1.4,2.2),BLK,0,9.4,2.4,g); mk(new THREE.BoxGeometry(11,.22,2.3),BLD,0,10.2,2.4,g); mk(new THREE.BoxGeometry(11,.22,2.3),BLD,0,8.7,2.4,g);
      for(let k=0;k<9;k++){ const fx=-4.4+k*1.1, big=k%2; const f=mk(new THREE.ConeGeometry(.36,big?2.2:1.5,6),BONE,fx,8.3-(big?.5:.2),2.9,g); f.rotation.x=Math.PI; }
      for(let k=0;k<7;k++){ mk(new THREE.ConeGeometry(.3,1.2+(k%2)*.8,6),BONE,-3.3+k*1.1,.9+(k%2)*.4,3.4,g); }
      // schlagendes Herz + Monster-Gesicht
      const hr=mk(new THREE.SphereGeometry(1.3,14,10),0x8b0016,0,14.6,2.4,g); const hh=mk(new THREE.SphereGeometry(2.1,14,10),BLD,0,14.6,2.4,g,{transparent:true,opacity:.25});
      upd.push(t2=>{ const b=Math.pow(Math.max(0,Math.sin(t2*5)),4); hr.scale.setScalar(1+.28*b); hh.scale.setScalar(1+.5*b); hh.material.opacity=.15+.25*b; });
      const face=ZG._txt('👹',1,'#fff'); face.scale.set(7,7,1); face.position.set(0,18.6,2.4); g.add(face); upd.push(t2=>{ face.position.y=18.6+Math.sin(t2*1.7)*.5; face.material.rotation=Math.sin(t2*1.3)*.1; });
      // Klauen (Stachelkranz um das Gesicht)
      for(let k=0;k<12;k++){ const a=k/12*6.283; const cl=mk(new THREE.ConeGeometry(.35,2.2,6),k%2?BLD:BONE,Math.cos(a)*4.6,18.6+Math.sin(a)*4.6,2.2,g); cl.rotation.z=a-Math.PI/2; }
      // Ketten
      [-2.2,2.2].forEach(x=>{ for(let k=0;k<9;k++){ const l=mk(new THREE.TorusGeometry(.22,.07,5,8),0x888894,x,8.0-k*.5,2.5,g); l.rotation.y=k%2?Math.PI/2:0; } });
      // Rauchsäulen & Glut
      const sm=[]; for(let k=0;k<10;k++){ const m=mk(new THREE.SphereGeometry(.9+(k%3)*.3,7,6),0x2a2024,(Math.random()-.5)*12,0,(Math.random()-.5)*8+1,g,{transparent:true}); sm.push([m,.5+Math.random()*.8,Math.random()*14]); }
      upd.push(t2=>{ sm.forEach(q=>{ const y=(t2*q[1]+q[2])%14; q[0].position.y=y; q[0].material.opacity=.45*(1-y/14); q[0].scale.setScalar(1+y*.12); }); });
      const em=[]; for(let k=0;k<50;k++){ const e=mk(new THREE.SphereGeometry(.1+Math.random()*.08,5,4),k%3?EMB:0xffd23a,(Math.random()-.5)*12,Math.random()*16,2.4+(Math.random()-.5)*5,g,{transparent:true}); em.push([e,.9+Math.random()*1.8,Math.random()*16]); }
      upd.push(t2=>{ em.forEach(q=>{ const y=(t2*q[1]+q[2])%16; q[0].position.y=y; q[0].material.opacity=1-y/16; }); });
      const gl=mk(cyl(9,9,.04,32),BLD,0,.03,0,g,{transparent:true,opacity:.25}); upd.push(t2=>{ gl.material.opacity=.15+.15*Math.abs(Math.sin(t2*2.5)); });
      labY=24; }
    if(id==='adm'){
      const V=0xb400ff, V2=0xe8a0ff;
      mk(cyl(7,7.4,.4,6),0x120a1c,0,.2,0,g); const fg=mk(cyl(6.6,6.6,.05,6),V,0,.42,0,g,{transparent:true,opacity:.35}); upd.push(t2=>{ fg.material.opacity=.25+.2*Math.sin(t2*3); });
      [-1,1].forEach((s,si)=>{ const x=s*4.2; mk(new THREE.BoxGeometry(2.2,.8,2.2),0x1a0f28,x,.4,2.4,g); mk(new THREE.BoxGeometry(1.7,9,1.7),0x0d0714,x,5.2,2.4,g);
        for(let k=0;k<6;k++) mk(new THREE.BoxGeometry(1.82,.14,1.82),V,x,1.6+k*1.4,2.4,g);
        const st=mk(new THREE.BoxGeometry(.2,9,.2),V2,x+s*.9,5.2,3.3,g); upd.push(t2=>{ st.material.opacity=.7+.3*Math.sin(t2*5+si); st.material.transparent=true; }); });
      mk(new THREE.BoxGeometry(10.6,1.6,2),0x0d0714,0,10.3,2.4,g); mk(new THREE.BoxGeometry(10.8,.2,2.1),V,0,9.4,2.4,g); mk(new THREE.BoxGeometry(10.8,.2,2.1),V,0,11.2,2.4,g);
      const sg=ZG._txt('👑 ADMIN 👑',.9,'#e8a0ff'); sg.scale.set(8,1.9,1); sg.position.set(0,10.3,3.6); g.add(sg);
      const cr=ZG._txt('👑',1,'#fff'); cr.scale.set(4,4,1); cr.position.set(0,14.5,2.4); g.add(cr); upd.push(t2=>{ cr.position.y=14.5+Math.sin(t2*2)*.5; cr.material.rotation=Math.sin(t2*1.6)*.2; });
      // Blitze
      const bolts=[]; for(let b=0;b<8;b++){ const bg=new THREE.Group(); const x0=(b%2?1:-1)*(1.5+Math.floor(b/2)*1.8), segs=5; let cx=0; for(let k=0;k<segs;k++){ const dx=(Math.random()-.5)*1.6; const s=mk(new THREE.BoxGeometry(.18,2.1,.18),k%2?0xffffff:0xd070ff,cx+dx/2,k*1.9,0,bg,{transparent:true}); s.rotation.z=-dx*.4; cx+=dx; } bg.position.set(x0,1,2.4+(Math.random()-.5)*3); g.add(bg); bolts.push([bg,Math.random()*5,1.2+Math.random()*1.5]); }
      upd.push(t2=>{ bolts.forEach(q=>{ const ph=((t2+q[1])%q[2])/q[2]; bg_vis(q[0],ph<.18||(ph>.3&&ph<.36)); }); });
      const em=[]; for(let k=0;k<26;k++){ const e=mk(new THREE.SphereGeometry(.1,5,4),k%2?0xe8a0ff:0xffffff,(Math.random()-.5)*10,Math.random()*10,2.4+(Math.random()-.5)*4,g,{transparent:true}); em.push([e,1+Math.random()*1.5,Math.random()*10]); }
      upd.push(t2=>{ em.forEach(q=>{ const y=(t2*q[1]+q[2])%10; q[0].position.y=y; q[0].material.opacity=1-y/10; }); });
      labY=17; }
    // schwebende „+N“-Zahlen (wie im Vorbild) — schneller & häufiger, wenn man trainiert
    if(rank>=1){ const cols=['#66ccff','#f3a6ff','#7dffb0','#ffe066','#ff9a4a'], txt='+'+nf(t.pt), fl=[]; const tc=cols[Math.min(rank-1,4)];
      for(let k=0;k<4;k++){ const s=ZG._txt(txt,.6,tc); s.scale.set(2.4,.6,1); s.position.set((k-1.5)*.9,3,((k*37)%5)*.3-.2); g.add(s); fl.push([s,k/4]); }
      upd.push((t2,act)=>{ fl.forEach(q=>{ const ph=(t2*(act?.9:.35)+q[1])%1; q[0].position.y=2.2+ph*(2.5+rank*.5); q[0].material.opacity=Math.sin(Math.PI*ph); }); }); }
    const lbl=ZG._txt(t.e+' '+t.n,.55,'#fff'); lbl.position.set(0,labY,0); lbl.scale.set(4.4,1.1,1); g.add(lbl);
    const lb2=ZG._txt('+'+nf(t.pt)+' Pkt/s · Antippen',.45,'#ffd54f'); lb2.position.set(0,labY-.9,0); lb2.scale.set(3.6,.9,1); g.add(lb2);
    return {g,belt,bt,fx:[],t,i,upd};
  };
  const mkPlant=(p,i)=>{
    const g=new THREE.Group(); const pos=plPos(i); g.position.set(pos.x,0,pos.z);
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(1,.75,1,10),M(0xb5651d)); pot.position.y=.5; g.add(pot);
    const soil=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.1,10),M(0x4a2f1a)); soil.position.y=1.02; g.add(soil);
    const top=new THREE.Group(); top.position.y=1.05; g.add(top);
    const sph=(r,c,x,y,z)=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),M(c)); m.position.set(x,y,z); top.add(m); return m; };
    const cyl=(r,h,c,x,y,z)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),M(c)); m.position.set(x,y,z); top.add(m); return m; };
    if(p.id==='p1'){ cyl(.08,1.4,0x3fa34d,0,.7,0); for(let k=0;k<8;k++){ const a=k/8*6.28; sph(.22,0xffffff,Math.cos(a)*.42,1.5,Math.sin(a)*.42).scale.set(1,.5,1); } sph(.25,0xffd700,0,1.5,0); }
    else if(p.id==='p2'){ cyl(.1,2.6,0x3fa34d,0,1.3,0); for(let k=0;k<12;k++){ const a=k/12*6.28; sph(.3,0xffc107,Math.cos(a)*.8,2.8,Math.sin(a)*.8).scale.set(1,.5,1); } sph(.55,0x5d3a1a,0,2.8,0); }
    else if(p.id==='p3'){ cyl(.5,2.4,0x2e8b57,0,1.2,0); const a1=cyl(.25,1,0x2e8b57,.8,1.4,0); const a2=cyl(.25,1,0x2e8b57,-.8,1.8,0); sph(.5,0x2e8b57,0,2.4,0); sph(.14,0xff69b4,0,3,0); }
    else if(p.id==='p4'){ for(let k=0;k<4;k++){ const h=3+k*.6; for(let s=0;s<3;s++) cyl(.18,h/3,s%2?0x7cc47c:0x4caf50,(k-1.5)*.45,h/6+s*h/3,(k%2)*.3); } }
    else { cyl(.35,3,0x7a4a1c,0,1.5,0); const cs=[0x2ecc71,0xffd700,0x2ecc71,0x00e5ff]; [[0,3.6,0,1.6],[1,3.2,0,1.1],[-1,3.2,.4,1.1],[0,4.6,0,1.0]].forEach((q,k)=>sph(q[3],cs[k],q[0],q[1],q[2])); }
    const lbl=ZG._txt(p.e+' '+p.n,.5,'#a8e063'); lbl.position.set(0,p.id==='p5'?7:5,0); lbl.scale.set(4.4,1.1,1); g.add(lbl);
    const lb2=ZG._txt('Trainings-Boost ×'+p.b,.45,'#ffd54f'); lb2.position.set(0,p.id==='p5'?6.1:4.2,0); lb2.scale.set(3.6,.9,1); g.add(lb2);
    return {g,top,p,i};
  };
  const admShow=()=>{ try{ return (isAdm()&&!!Z().admTr)||!!(T._adm&&T._adm.on); }catch(e){ return false; } };
  const admEv=()=>!!(T._adm&&T._adm.on&&T._adm.ev);
  const admPt=()=>(isAdm()||admEv())?ADMPT():((T._adm&&T._adm.pt)||5);
  const ADMPT=()=>5*Math.max(1,...TR.filter(t=>T.owned(t.id)).map(t=>t.pt));
  T.admToggle=function(){ if(!isAdm()) return; const z=Z(); z.admTr=z.admTr?0:1; try{ ZS.save&&ZS.save(); }catch(e){} try{ const r=(typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; if(r){ if(z.admTr) r.ref('zoo_tread/adm').set({on:1,pt:ADMPT(),by:String(ZS.player||''),at:Date.now()}); else r.ref('zoo_tread/adm').remove(); } }catch(e){} T._sync(true); toast(z.admTr?'👑 Admin-Laufband steht jetzt beim Marktplatz (×5 dein bestes = '+nf(ADMPT())+' Pkt/s)':'👑 Admin-Laufband entfernt',3500); return z.admTr; };
  T._objs=[]; T._grp=null; T._sig='';
  T._sync=function(force){
    try{
      if(!ZG||!ZG.scene||!ZG._txt||typeof ZS==='undefined'||!Z()) return;
      const sig=(T.unlocked()?'1':'0')+'|'+TR.filter(t=>T.owned(t.id)).map(t=>t.id).join(',')+'|'+PL.filter(p=>T.hasPl(p.id)).map(p=>p.id).join(',')+'|'+ZS.mySlot+'|'+(admShow()?'A'+admPt()+(isAdm()?'a':'d')+(admEv()?'e':''):'')+'|'+(Z().enc||[]).map(e=>e&&e.trT?e.trT.tid+e.animal.id+T.fitLv(e):'').join(',');
      if(!force&&sig===T._sig) return; T._sig=sig;
      if(T._grp){ ZG.scene.remove(T._grp); T._grp=null; } T._objs=[];
      if(!T.unlocked()) return;
      const grp=new THREE.Group(); T._grp=grp;
      TR.forEach((t,i)=>{ if(T.owned(t.id)){ const o=mkTread(t,i); grp.add(o.g); T._objs.push(o); const te=(Z().enc||[]).find(e=>e&&e.trT&&e.trT.tid===t.id&&e.animal); if(te) aniAdd(o,te); } });
      PL.forEach((p,i)=>{ if(T.hasPl(p.id)){ const o=mkPlant(p,i); grp.add(o.g); T._objs.push(o); } });
      if(admShow()){ ADM.pt=admPt(); const o=mkTread(ADM,-1,ADMPOS); o.pos=ADMPOS; o.deco=!isAdm()&&!admEv(); grp.add(o.g); T._objs.push(o); }
      ZG.scene.add(grp);
    }catch(e){ console.warn('ZTread sync',e); }
  };

  /* ── Training ── */
  const CSS='body.zt-on #s-zoo>*:not(#zc):not(#hud):not(#carry-indicator):not(#zt){display:none!important}body.zt-on #hud>*:not(#hm):not(#zt):not(#carry-indicator){display:none!important}body.zt-on #hm .ms{display:none!important}body.zt-on>*:not(#s-zoo):not(#zt):not(#zt-ui):not(#zt-hud):not(#zt-lv):not(#zt-race):not(#zt-tap):not(#zt-tourui):not(#zt-padbtn):not(#zt-ipad):not(#carry-release):not(script):not(style){display:none!important}'
   +'#zt-ui{position:fixed;top:12px;right:12px;z-index:400;text-align:right;font-family:Arial,sans-serif;display:none}#zt-ui button{background:rgba(190,40,40,.95);color:#fff;border:2px solid #fff;border-radius:24px;padding:10px 18px;font:900 .9rem Arial;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)}'
   +'#zt-hud{position:fixed;z-index:200;font:700 .62rem Arial,sans-serif;color:#ffd54f;background:rgba(0,0,0,.45);border-radius:8px;padding:2px 7px;pointer-events:none;display:none;white-space:nowrap}';
  let ui=null, hud=null, runner=null;
  const mkUI=()=>{ if(ui) return; const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    ui=document.createElement('div'); ui.id='zt-ui'; ui.innerHTML='<button id="zt-stop">⏹ Training stoppen</button><div id="zt-st" style="margin-top:6px;font:700 .72rem Arial;color:#ffd54f;text-shadow:0 1px 3px #000"></div>'; document.body.appendChild(ui);
    ui.querySelector('#zt-stop').onclick=ev=>{ ev.stopPropagation(); T.stop(); };
    ['pointerdown','touchstart','touchend','click'].forEach(n=>ui.addEventListener(n,e=>e.stopPropagation(),{passive:true}));
    hud=document.createElement('div'); hud.id='zt-hud'; document.body.appendChild(hud); };
  const myKind=()=>{ try{ return (window.ZSkins&&ZSkins.cur&&ZSkins.cur())||(ZLife.KD.kindOf((ZS._myPersonality&&ZS._myPersonality().char)||''))||'boy'; }catch(e){ return 'boy'; } };
  const myCol=()=>{ try{ const c=ZS._myPersonality&&ZS._myPersonality().color; return parseInt(String(c).replace('#',''),16)||0x3498db; }catch(e){ return 0x3498db; } };
  T.interact=function(){
    if(T.on||T.tour) return;
    const id=ZG._nearTread; if(!id) return;
    if(typeof Tutorial!=='undefined'&&Tutorial._active) return toast('❌ Beende zuerst das Tutorial');
    if(ZG._arcadeActive||ZG._meadowActive) return;
    T.menu(id);
  };
  T.start=function(id){
    const o=T._objs.find(x=>x.t&&x.t.id===id); if(!o) return; mkUI();
    T.on=true; T.cur=o; T._save={yaw:ZG.yaw,pitch:ZG.pitch,x:ZG.pl.x,z:ZG.pl.z};
    try{ runner=ZSkins.mkFigure(myKind(),myCol()); runner.g.scale.setScalar(1.35); o.g.add(runner.g); runner.g.position.set(0,.55,-.4); }catch(e){ runner=null; }
    document.body.classList.add('zt-on'); ui.style.display='block'; T._lock(); T._hud();
    try{ ZG._dropCarried&&0; }catch(e){}
  };
  T.stop=function(){
    if(!T.on) return; T.on=false; document.body.classList.remove('zt-on'); if(ui) ui.style.display='none';
    try{ if(runner&&T.cur) T.cur.g.remove(runner.g); }catch(e){} runner=null;
    try{ ZG.yaw=T._save.yaw; ZG.pitch=T._save.pitch; ZG.pl.x=T._save.x; ZG.pl.z=T._save.z; ZG.pl.y=1.7; }catch(e){} T.cur=null;
    try{ ZS.save&&ZS.save(); }catch(e){} T.pubLb(); toast('🏁 Training beendet — Laufpunkte: '+nf(T.pts())+' · Tragetempo '+T.speedTxt(),4000);
  };
  T._lock=function(){ const o=T.cur; if(!o) return; const p=posOf(o); ZG.pl.x=p.x; ZG.pl.z=p.z; ZG.pl.y=1.7; ZG._jumping=false; ZG._jumpV=0; ZG.yaw=Math.atan2(-p.fx,-p.fz); ZG.pitch=0; };
  T._cam=function(){ const o=T.cur; if(!o) return; const p=posOf(o), c=ZG.cam; const ri=o.t.id==='adm'?8:TR.findIndex(x=>x.id===o.t.id), big=ri>=3, huge=ri>=6, d=huge?13:big?9:6.2, hh=huge?7.5:big?5:3.6; c.position.set(p.x-p.fx*d, hh, p.z-p.fz*d); c.lookAt(p.x,huge?4.5:big?2.4:1.4,p.z); };
  T._hud=function(){ if(!ui) return; const z=Z(); if(!z) return;
    const stt=ui.querySelector('#zt-st'); if(stt&&T.on&&T.cur) stt.innerHTML='🏃 +'+nf(T.cur.t.pt*T.mult())+' Pkt/s<br>Punkte: '+nf(T.pts())+'<br>Tragen '+T.speedTxt()+(T.runMul()>1?'<br>Laufen '+T.runTxt():'');
    const show=T.unlocked()&&T.anyOwned(); const hm=document.getElementById('hm');
    if(!show||!hm){ hud.style.display='none'; return; }
    const r=hm.getBoundingClientRect(); hud.style.display='block'; hud.style.left=Math.round(r.left)+'px'; hud.style.top=Math.max(2,Math.round(r.top-20))+'px';
    hud.textContent='🏃 '+nf(T.pts())+' Pkt · Tragen '+T.speedTxt()+(T.runMul()>1?' · Laufen '+T.runTxt():'');
  };
  T.lvFx=function(info){
    const rel=info.x, txt=info.carry?('🚀 Du bist jetzt '+fx(info.x)+'× so schnell wie normalerweise (beim Tragen)!'):('🏃 Du läufst jetzt '+fx(info.x)+'× so schnell wie normalerweise!');
    try{ const c=(window.ZSfx&&ZSfx._actx&&ZSfx._actx())||new (window.AudioContext||window.webkitAudioContext)(); const t0=c.currentTime+.02, base=330*Math.pow(1.06,Math.min(24,Math.round((rel-1)*5))); const out=c.createGain(); out.gain.value=.5; out.connect(c.destination);
      [0,.12,.24,.40].forEach((d,k)=>{ const o=c.createOscillator(), g=c.createGain(), f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=2200; o.type=k===3?'triangle':'sine'; o.frequency.value=base*[1,1.25,1.5,2][k]; g.gain.setValueAtTime(0,t0+d); g.gain.linearRampToValueAtTime(.45,t0+d+.02); g.gain.exponentialRampToValueAtTime(.0001,t0+d+(k===3?.7:.25)); o.connect(f); f.connect(g); g.connect(out); o.start(t0+d); o.stop(t0+d+.8); }); }catch(e){}
    let b=document.getElementById('zt-lv'); if(!b){ b=document.createElement('div'); b.id='zt-lv'; b.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:410;max-width:90vw;text-align:center;font:900 1.35rem Arial,sans-serif;color:#fff;background:linear-gradient(135deg,rgba(255,140,0,.95),rgba(255,60,90,.95));border:3px solid #fff;border-radius:18px;padding:12px 20px;box-shadow:0 4px 24px rgba(0,0,0,.5);pointer-events:none;transition:opacity .5s,transform .5s'; document.body.appendChild(b); }
    b.textContent=txt; b.style.opacity='1'; b.style.transform='translateX(-50%) scale(1)'; clearTimeout(T._lvT); T._lvT=setTimeout(()=>{ b.style.opacity='0'; b.style.transform='translateX(-50%) scale(.9)'; },3800);
  };
  let last=0;
  const anim=ts=>{ requestAnimationFrame(anim); const t=ts/1000;
    try{ T._objs.forEach(o=>{
      if(o.belt){ const act=T.on&&T.cur===o; if(act||o.animal) o.bt.offset.y-= (ts-last)/1000*1.6*(Math.min(1,.5+Math.log10(1+o.t.pt)/5))*(act&&T._pace?T._pace:1); o.upd&&o.upd.forEach(f=>f(t,act)); }
      else if(o.top){ o.top.rotation.z=Math.sin(t*1.3+o.i)*.04; o.top.rotation.x=Math.cos(t*1.1+o.i)*.03; }
    }); last=ts;
    if(T.on&&runner){ const ph=t*9*(T._pace||1), u={ph,walk:1,idle:0}; runner.g.position.y=.55+Math.abs(Math.sin(ph))*.12; runner.g.rotation.x=.12; try{ runner.kb.anim.forEach(a=>a(t,u)); }catch(e){}
      runner.arms.forEach((a,k)=>{ a.rotation.x=Math.sin(ph+(k?3.14:0))*.9; }); runner.feet.forEach((f,k)=>{ f.position.z=.05+Math.sin(ph+(k?3.14:0))*.35; f.position.y=.06+Math.max(0,Math.cos(ph+(k?3.14:0)))*.18; }); }
    }catch(e){}
  };
  requestAnimationFrame(anim);
  /* ═════════ v773: Abzeichen · Bestenliste · Wettrennen · Tier-Training ═════════ */
  const BADGES=[[1e9,'👑 Läufer-Legende'],[5e6,'🏎️ Rennfahrer'],[1e5,'💨 Sprinter'],[1000,'🏃 Läufer']];
  T.badge=()=>{ const p=T.pts(); for(const b of BADGES) if(p>=b[0]) return b[1]; return ''; };
  const RTD=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
  const me=()=>String(ZS.player||'');
  const key=n=>String(n||'').toLowerCase().replace(/[.#$\[\]\/]/g,'_');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let svOff=0; try{ const r=RTD(); r&&r.ref('.info/serverTimeOffset').once('value').then(s=>{ svOff=s.val()||0; }); }catch(e){}
  const now=()=>Date.now()+svOff;
  const ov=(id,html)=>{ let o=document.getElementById(id); if(o) o.remove(); o=document.createElement('div'); o.id=id; o.style.cssText='position:fixed;inset:0;z-index:420;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Arial,sans-serif;color:#fff'; o.innerHTML='<div style="background:linear-gradient(160deg,#0d1f3c,#16112e);border:2px solid #ffd54f;border-radius:18px;padding:14px;max-width:380px;width:100%;max-height:86vh;overflow-y:auto;position:relative"><button style="position:absolute;top:8px;right:10px;background:none;border:none;color:#fff;font-size:1.2rem;cursor:pointer" onclick="this.closest(\'[id]\').remove()">✕</button>'+html+'</div>'; document.body.appendChild(o); return o; };
  const btn='background:linear-gradient(135deg,#FFD700,#E0A800);border:none;color:#000;font-weight:900;padding:10px;border-radius:12px;cursor:pointer;font-size:.82rem;width:100%;margin-top:6px';

  /* ── Bestenliste ── */
  T.pubLb=function(){ try{ const r=RTD(); if(r&&String(me()||'').toLowerCase()==='bu:)'){ r.ref('zoo_tread/lb/'+key(me())).remove().catch(()=>{}); return; } if(!r||!T.unlocked()||!T.anyOwned()) return; const p=T.pts(); if(p===T._lbPub) return; T._lbPub=p; r.ref('zoo_tread/lb/'+key(me())).set({n:me(),p,b:T.badge(),at:now()}).catch(()=>{}); }catch(e){} };
  T.lbOpen=function(){
    const o=ov('zt-lb','<div style="font-weight:900;font-size:1.05rem;color:#ffd54f;margin-bottom:8px">🏆 Läufer-Bestenliste</div><div id="zt-lb-b" style="font-size:.8rem">Lade …</div>');
    T.pubLb(); const r=RTD(); if(!r){ o.querySelector('#zt-lb-b').textContent='Offline — keine Bestenliste.'; return; }
    r.ref('zoo_tread/lb').once('value').then(s=>{ const v=s.val()||{}; const a=Object.values(v).filter(x=>x&&x.p>0&&String(x.n||'').toLowerCase()!=='bu:)').sort((x,y)=>y.p-x.p); const el=document.getElementById('zt-lb-b'); if(!el) return;
      const mine=a.findIndex(x=>x.n===me());
      el.innerHTML=(a.slice(0,25).map((x,i)=>'<div style="display:flex;gap:6px;padding:5px 4px;border-radius:8px;'+(x.n===me()?'background:rgba(255,215,0,.18);':'')+'"><b style="width:26px">'+(i<3?['🥇','🥈','🥉'][i]:(i+1)+'.')+'</b><span style="flex:1">'+esc(x.n)+' <span style="opacity:.6;font-size:.7rem">'+esc(x.b||'')+'</span></span><b>'+nf(x.p)+'</b></div>').join('')||'Noch niemand.')+(mine>=25?'<div style="margin-top:6px;opacity:.7">Dein Platz: '+(mine+1)+'.</div>':''); }).catch(()=>{ const el=document.getElementById('zt-lb-b'); if(el) el.textContent='Konnte nicht laden.'; });
  };
  // Abzeichen über anderen Spielern (aus Live-Daten „tb“)
  T._badges=function(){ try{ const M=ZG.otherM||{}; Object.keys(M).forEach(n=>{ const g=M[n], op=(ZG.otherPl||{})[n]; if(!g) return; const b=(op&&op.tb)||''; if(g._tbTxt===b) return; g._tbTxt=b; if(g._tbSp){ g.remove(g._tbSp); g._tbSp=null; } if(b){ const s=ZG._txt(b,.45,'#7dffb0'); s.position.set(0,2.95,0); s.scale.set(4.6,1,1); g.add(s); g._tbSp=s; } }); }catch(e){} };

  /* ── Tier-Training ── */
  const FL=[200,2e3,2e4,2e5,2e6,2e7,2e8,2e9]; const CAPH=8*3600*1000;
  T.fitOf=e=>(e.fit||0)+(e.trT?Math.min(Date.now()-e.trT.start,CAPH)/1000*e.trT.rate:0);
  T.fitLv=e=>{ const f=T.fitOf(e); let l=0; FL.forEach(x=>{ if(f>=x) l++; }); return l; };
  T.fitMul=e=>{ if(!e||(!e.fit&&!e.trT)) return 1; return 1+.25*T.fitLv(e); };
  T.bank=e=>{ if(e&&e.trT){ e.fit=T.fitOf(e); delete e.trT; } };
  T.assign=function(tid,slot){ const z=Z(), e=z.enc[slot], t=TR.find(x=>x.id===tid); if(!e||!e.animal||!t||!T.owned(tid)) return;
    z.enc.forEach(x=>{ if(x&&x.trT&&x.trT.tid===tid) T.bank(x); }); T.bank(e); e.trT={tid,start:Date.now(),rate:t.pt*T.mult()};
    try{ ZS.save&&ZS.save(); }catch(e2){} T._sync(true); toast('🐾 '+e.animal.e+' '+e.animal.n+' trainiert jetzt auf dem '+t.n+'! (Fitness = mehr Geld)',3500); T.menu(tid); };
  T.release=function(tid){ const z=Z(); z.enc.forEach(x=>{ if(x&&x.trT&&x.trT.tid===tid){ T.bank(x); toast('✅ '+x.animal.e+' Fitness-Level '+T.fitLv(x)+' · Geld ×'+fx(T.fitMul(x)),3500); } }); try{ ZS.save&&ZS.save(); }catch(e){} T._sync(true); T.menu(tid); };
  T.menu=function(tid){
    const z=Z(), t=tid==='adm'?ADM:TR.find(x=>x.id===tid); if(!z||!t) return;
    if(tid==='adm'){ ov('zt-menu','<div style="font-weight:900;font-size:1.05rem;color:#e8a0ff">👑 ADMIN-Laufband</div><div style="font-size:.72rem;opacity:.7;margin-bottom:4px">+'+nf(t.pt)+' Pkt/s (5× dein bestes Laufband)</div><button style="'+btn+'" onclick="document.getElementById(\'zt-menu\').remove();ZTread.start(\'adm\')">🏃 Selbst trainieren</button>'+(isAdm()?'<button style="'+btn+';background:rgba(255,255,255,.1);color:#fff" onclick="document.getElementById(\'zt-menu\').remove();ZTread.admToggle()">🗑 Entfernen</button>':'')); return; }
    const tr=z.enc.findIndex(x=>x&&x.trT&&x.trT.tid===tid), te=tr>=0?z.enc[tr]:null;
    let h='<div style="font-weight:900;font-size:1.05rem;color:#ffd54f">'+t.e+' '+t.n+'</div><div style="font-size:.72rem;opacity:.7;margin-bottom:4px">+'+nf(t.pt)+' Pkt/s</div>';
    h+='<button style="'+btn+'" onclick="document.getElementById(\'zt-menu\').remove();ZTread.start(\''+tid+'\')">🏃 Selbst trainieren</button>';
    if(te) h+='<div style="margin-top:10px;font-size:.8rem">🐾 <b>'+te.animal.e+' '+te.animal.n+'</b> trainiert hier · Level '+T.fitLv(te)+' · Geld ×'+fx(T.fitMul(te))+'<br><span style="opacity:.6;font-size:.7rem">Fitness '+nf(T.fitOf(te))+(T.fitLv(te)<8?' / nächstes Level '+nf(FL[T.fitLv(te)]):' (MAX)')+'</span></div><button style="'+btn+'" onclick="ZTread.release(\''+tid+'\')">⏹ Tier abholen</button>';
    else { const rows=z.enc.map((e,i)=>e&&e.animal&&!e.trT?'<button style="'+btn.replace('width:100%','width:100%;text-align:left')+';background:rgba(255,255,255,.1);color:#fff;font-weight:700" onclick="ZTread.assign(\''+tid+'\','+i+')">'+e.animal.e+' '+e.animal.n+' <span style="opacity:.6;font-size:.7rem">· Lvl '+T.fitLv(e)+' ×'+fx(T.fitMul(e))+'</span></button>':'').join('');
      h+='<div style="margin-top:10px;font-size:.78rem;font-weight:900">🐾 Tier trainieren lassen:</div><div style="font-size:.68rem;opacity:.6">Es läuft auf dem Band (auch wenn du weg bist) und wird fitter: bis zu Level 8 = <b>×3 Geld</b> pro Besucher. Fitness bleibt, bis zum Rebirth.</div>'+(rows||'<div style="opacity:.6;margin-top:6px">Kein freies Tier in deinen Gehegen.</div>'); }
    h+='<button style="'+btn+';background:rgba(255,255,255,.1);color:#fff" onclick="document.getElementById(\'zt-menu\').remove();ZTread.raceMenu()">🏁 Wettrennen</button><button style="'+btn+';background:rgba(255,255,255,.1);color:#fff" onclick="ZTread.lbOpen()">🏆 Bestenliste</button><button style="'+btn+';background:linear-gradient(135deg,#ff9800,#e65100);color:#fff" onclick="document.getElementById(\'zt-menu\').remove();ZTread.tourMenu()">🏅 Turnier</button>';
    ov('zt-menu',h);
  };
  const aniAdd=(o,e)=>{ if(!o||!e||!e.animal||!ZG._makeEmojiSprite) return; const sp=ZG._makeEmojiSprite(e.animal.e); sp.scale.set(2.3,2.3,1); sp.position.set(0,1.8,-.3); o.g.add(sp); o.animal=e;
    const dust=[]; for(let k=0;k<4;k++){ const d=new THREE.Mesh(new THREE.SphereGeometry(.18,6,5),new THREE.MeshBasicMaterial({color:0xddddcc,transparent:true,opacity:.6})); d.position.set((k-1.5)*.4,.6,-3.2); o.g.add(d); dust.push(d); }
    const lv=ZG._txt('🐾 '+e.animal.n+' · Lvl '+T.fitLv(e),.45,'#a8e063'); lv.scale.set(3.6,.9,1); lv.position.set(0,3.9,-.3); o.g.add(lv);
    o.upd.push(t2=>{ const ph=t2*11; sp.position.y=1.8+Math.abs(Math.sin(ph))*.55; sp.material.rotation=Math.sin(ph)*.16; const q=1+.1*Math.cos(ph*2); sp.scale.set(2.3*q,2.3/q,1); dust.forEach((d,k)=>{ const p=((t2*1.6+k*.25)%1); d.position.z=-3.2-p*1.6; d.position.y=.5+p*.9; d.material.opacity=.55*(1-p); d.scale.setScalar(.6+p); }); }); };

  /* ── Wettrennen (Tipp-Rennen, 20 Sek.) ── */
  const RDUR=20000, RCD=8000; const STK=[0,10000,100000,1000000,10000000];
  T.race=null;
  T.raceMenu=function(){
    if(!RTD()) return toast('❌ Wettrennen brauchen Online-Modus');
    if(!T.anyOwned()) return toast('❌ Du brauchst zuerst ein Laufband');
    const names=Object.keys(ZG.otherPl||{}).filter(n=>n&&n.toLowerCase()!==me().toLowerCase());
    let h='<div style="font-weight:900;font-size:1.05rem;color:#ffd54f">🏁 Wettrennen</div><div style="font-size:.72rem;opacity:.7;margin:4px 0">20 Sekunden: wer öfter auf <b>TEMPO!</b> tippt, läuft schneller und gewinnt. Der Verlierer zahlt den Einsatz.</div>';
    h+='<div style="font-size:.78rem;font-weight:900;margin-top:6px">Einsatz:</div><select id="zt-stake" style="width:100%;padding:8px;border-radius:8px;margin-top:4px">'+STK.map(s=>'<option value="'+s+'">'+(s?nf(s)+' MT':'Nur Ehre (0 MT)')+'</option>').join('')+'</select>';
    h+='<div style="font-size:.78rem;font-weight:900;margin-top:10px">Wen herausfordern? (nur wer online ist)</div>'+(names.map(n=>'<button style="'+btn+';background:rgba(255,255,255,.1);color:#fff;font-weight:700" data-n="'+esc(n)+'" onclick="ZTread.challenge(this.dataset.n)">🏃 '+esc(n)+'</button>').join('')||'<div style="opacity:.6;margin-top:6px">Gerade ist niemand sonst online.</div>');
    ov('zt-rm',h); };
  T.challenge=function(to){ const r=RTD(); if(!r) return; const stake=parseInt((document.getElementById('zt-stake')||{}).value)||0; if((Z().mt||0)<stake) return toast('❌ Zu wenig MT für den Einsatz!');
    const id='r'+Date.now().toString(36)+Math.floor(Math.random()*999); r.ref('zoo_tread/in/'+key(to)).set({id,from:me(),fromKey:key(me()),stake,at:now()}).then(()=>{ toast('📨 Herausforderung an '+to+' gesendet (60 Sek.)',3500); }).catch(()=>toast('❌ Konnte nicht senden'));
    const o=document.getElementById('zt-rm'); if(o) o.remove(); };
  T._inbox=function(c){ if(!c||!c.id||now()-c.at>60000||T._seenCh===c.id||T.race||T.on) return; T._seenCh=c.id;
    const o=ov('zt-in','<div style="font-weight:900;font-size:1.05rem;color:#ffd54f">🏁 Herausforderung!</div><div style="margin:8px 0;font-size:.85rem"><b>'+esc(c.from)+'</b> fordert dich zu einem Wettrennen heraus.<br>Einsatz: <b>'+(c.stake?nf(c.stake)+' MT':'nur Ehre')+'</b></div><button style="'+btn+'" id="zt-acc">✅ Annehmen</button><button style="'+btn+';background:rgba(255,255,255,.12);color:#fff" id="zt-dec">❌ Ablehnen</button>');
    o.querySelector('#zt-acc').onclick=()=>{ o.remove(); T.accept(c); }; o.querySelector('#zt-dec').onclick=()=>{ o.remove(); T.decline(c); }; };
  T.decline=function(c){ const r=RTD(); if(!r) return; r.ref('zoo_tread/in/'+key(me())).remove().catch(()=>{}); r.ref('zoo_tread/rc/'+c.fromKey).set({id:c.id,declined:1,by:me(),at:now()}).catch(()=>{}); };
  T.accept=function(c){ const r=RTD(); if(!r) return; if(!T.anyOwned()) return toast('❌ Du brauchst ein Laufband, um mitzulaufen'); if((Z().mt||0)<c.stake) return toast('❌ Zu wenig MT für den Einsatz!');
    const start=now()+RCD, base={id:c.id,stake:c.stake,start,dur:RDUR};
    r.ref('zoo_tread/rc/'+c.fromKey).set(Object.assign({opp:me(),oppKey:key(me())},base)).catch(()=>{});
    r.ref('zoo_tread/rc/'+key(me())).set(Object.assign({opp:c.from,oppKey:c.fromKey},base)).catch(()=>{});
    r.ref('zoo_tread/in/'+key(me())).remove().catch(()=>{}); };
  T._rc=function(v){ if(!v) return;
    if(v.declined){ if(T._seenRc===v.id+'d') return; T._seenRc=v.id+'d'; toast('❌ '+(v.by||'Der Gegner')+' hat abgelehnt',3500); try{ RTD().ref('zoo_tread/rc/'+key(me())).remove(); }catch(e){} return; }
    if(!v.id||T.race||T._seenRc===v.id||now()>v.start+v.dur+5000) return; if(!T.anyOwned()) return; if((Z().mt||0)<v.stake){ toast('❌ Zu wenig MT für den Einsatz'); return; }
    T._seenRc=v.id; T.raceStart(v); };
  T.raceStart=function(v){
    mkUI(); T.race={v,taps:0,opp:0,ended:false,lastW:0,tapT:[]}; const best=[...TR].reverse().find(t=>T.owned(t.id));
    const o=T._objs.find(x=>x.t&&x.t.id===best.id); if(T.on) T.stop(); T.interact_=true; if(o){ T.start(best.id); }
    let r=document.getElementById('zt-race'); if(r) r.remove(); r=document.createElement('div'); r.id='zt-race'; r.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:405;width:min(92vw,420px);font:900 .8rem Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000;text-align:center'; document.body.appendChild(r);
    let tp=document.getElementById('zt-tap'); if(tp) tp.remove(); tp=document.createElement('button'); tp.id='zt-tap'; tp.textContent='💨 TEMPO!'; tp.style.cssText='position:fixed;left:50%;bottom:6%;transform:translateX(-50%);z-index:405;width:min(80vw,320px);padding:26px 10px;font:900 1.7rem Arial,sans-serif;color:#fff;background:linear-gradient(135deg,#ff6a00,#ee0979);border:4px solid #fff;border-radius:30px;box-shadow:0 6px 24px rgba(0,0,0,.6);display:none;touch-action:manipulation;user-select:none';
    const tap=e=>{ e.preventDefault(); e.stopPropagation(); const R=T.race; if(!R||R.ended||now()<R.v.start||now()>R.v.start+R.v.dur) return; const n=performance.now(); R.tapT=R.tapT.filter(x=>n-x<1000); if(R.tapT.length>=12) return; R.tapT.push(n); R.taps++; }; ['pointerdown'].forEach(n=>tp.addEventListener(n,tap)); ['touchstart','touchend','click'].forEach(n=>tp.addEventListener(n,e=>{ e.preventDefault(); e.stopPropagation(); }));
    document.body.appendChild(tp);
    const rs=RTD().ref('zoo_tread/rs/'+v.id); T._rsOff=()=>rs.off(); rs.on('value',s=>{ const d=s.val()||{}; T.race&&(T.race.opp=d[v.oppKey]||0); });
    T._raceIv=setInterval(T._raceTick,200); toast('🏁 Rennen gegen '+v.opp+'! Gleich geht’s los …',3000); };
  T._raceTick=function(){ const R=T.race; if(!R) return; const v=R.v, n=now(), el=document.getElementById('zt-race'), tp=document.getElementById('zt-tap'); const pre=v.start-n, left=v.start+v.dur-n;
    if(n-R.lastW>1200){ R.lastW=n; try{ RTD().ref('zoo_tread/rs/'+v.id+'/'+key(me())).set(R.taps); }catch(e){} }
    const tot=Math.max(1,R.taps,R.opp,30), bar=(c,x)=>'<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><span style="width:80px;text-align:right;overflow:hidden;white-space:nowrap">'+c+'</span><div style="flex:1;height:14px;background:rgba(0,0,0,.5);border-radius:8px;overflow:hidden"><div style="height:100%;width:'+Math.min(100,x/tot*100)+'%;background:linear-gradient(90deg,#ffd54f,#ff6a00)"></div></div><b style="width:34px">'+x+'</b></div>';
    if(el) el.innerHTML='<div style="background:rgba(0,0,0,.55);border-radius:14px;padding:8px">'+(pre>0?'⏳ Start in '+Math.ceil(pre/1000)+' …':left>0?'🏁 LOS! Noch '+Math.ceil(left/1000)+' s':'Ziel!')+bar('Du',R.taps)+bar(esc(v.opp),R.opp)+'</div>';
    if(tp) tp.style.display=(pre<=0&&left>0)?'block':'none';
    if(T.on&&runner) T._pace=Math.min(2.2,.7+R.taps/Math.max(1,(n-v.start)/1000)/5);
    if(left<=-3500&&!R.ended){ R.ended=true; T._raceEnd(); } };
  T._raceEnd=function(){ const R=T.race, v=R.v; clearInterval(T._raceIv); try{ RTD().ref('zoo_tread/rs/'+v.id+'/'+key(me())).set(R.taps); T._rsOff&&T._rsOff(); }catch(e){}
    ['zt-race','zt-tap'].forEach(i=>{ const e=document.getElementById(i); if(e) e.remove(); }); const mine=R.taps, theirs=R.opp; T.race=null; T._pace=null; if(T.on) T.stop();
    const z=Z(); let msg;
    if(mine>theirs){ msg='🏆 Du hast gewonnen! '+mine+' : '+theirs+(v.stake?' — '+nf(v.stake)+' MT kommen von '+v.opp+'.':''); }
    else if(mine<theirs){ const pay=Math.min(v.stake,Math.floor(z.mt||0)); if(pay>0){ z.mt-=pay; try{ RTD().ref('zoo_tread/pay/'+v.oppKey).push({amt:pay,from:me(),id:v.id}); }catch(e){} try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} } msg='😅 '+v.opp+' war schneller ('+mine+' : '+theirs+')'+(pay?' — du zahlst '+nf(pay)+' MT.':'.'); }
    else msg='🤝 Unentschieden ('+mine+' : '+theirs+')';
    ov('zt-res','<div style="text-align:center;font-weight:900;font-size:1.05rem;padding:10px 4px">'+msg+'</div><button style="'+btn+'" onclick="this.closest(\'[id]\').remove()">OK</button>');
    try{ RTD().ref('zoo_tread/rc/'+key(me())).remove(); }catch(e){} };
  T.admEvent=function(){ if(!isAdm()) return; const z=Z(); const r=RTD(); const on=!admEv(); if(!z.admTr){ z.admTr=1; } try{ ZS.save&&ZS.save(); }catch(e){}
    if(r){ r.ref('zoo_tread/adm').set({on:1,ev:on?1:0,pt:ADMPT(),by:String(ZS.player||''),at:Date.now()}); } else { T._adm={on:1,ev:on?1:0,pt:ADMPT()}; }
    T._sync(true); toast(on?'🎉 ADMIN-EVENT gestartet: Alle dürfen auf dem Admin-Laufband trainieren (5× ihr bestes Laufband)':'Admin-Event beendet',4000); };
  T._admListen=function(){ try{ const r=RTD(); if(!r) return; if(!T._admOn){ T._admOn=1; r.ref('zoo_tread/adm').on('value',sn=>{ T._adm=sn.val(); T._sync(); }); }
      if(isAdm()&&Z().admTr&&T._adm&&T._adm.pt!==ADMPT()) r.ref('zoo_tread/adm').update({pt:ADMPT()}); }catch(e){} };
  T._claim=function(){ try{ const r=RTD(); if(!r||T._claimOn) return; T._claimOn=1; r.ref('zoo_tread/pay/'+key(me())).on('child_added',s=>{ const v=s.val(); s.ref.remove().then(()=>{ if(v&&v.amt>0){ const z=Z(); z.mt=(z.mt||0)+v.amt; try{ ZS.save&&ZS.save(); ZG._updHUD&&ZG._updHUD(); }catch(e){} toast('💰 +'+nf(v.amt)+' MT vom Wettrennen gegen '+(v.from||'?')+'!',4000); } }).catch(()=>{}); });
      r.ref('zoo_tread/in/'+key(me())).on('value',s=>T._inbox(s.val())); r.ref('zoo_tread/rc/'+key(me())).on('value',s=>T._rc(s.val())); }catch(e){} };

  /* ── Turnier (v773) ── */
  const BOSS=[
    {n:'Trainings-Bot',e:'🤖',p:5e3},{n:'Hasen-Hektor',e:'🐇',p:5e4},{n:'Fuchs-Flitzer',e:'🦊',p:2.5e5},{n:'Gepard-Gustav',e:'🐆',p:1e6},{n:'Blitz-Bella',e:'🐎',p:5e6},
    {n:'Falken-Fridolin',e:'🦅',p:2.5e7},{n:'Wolfs-Wirbel',e:'🐺',p:1e8},{n:'Einhorn-Ella',e:'🦄',p:5e8},{n:'Drachen-Dario',e:'🐉',p:2.5e9},{n:'Turbo-Titan',e:'🦾',p:1e10},
    {n:'Sturm-Seraphin',e:'⚡',p:5e10},{n:'Phönix-Philipp',e:'🔥',p:2.5e11},{n:'Kosmos-Kassandra',e:'🌌',p:1e12},{n:'Komet-Konrad',e:'☄️',p:4e12},{n:'Chronos, Herr der Zeit',e:'♾️',p:1e13}];
  const TREW=[null,
    {k:'money',m:1.5,min:10},{k:'money',m:2,min:15},{k:'luck',m:2,min:15},{k:'money',m:3,min:20},{k:'animal',r:'epic'},
    {k:'money',m:5,min:30},{k:'animal',r:'legendary'},{k:'luck',m:5,min:30},{k:'animal',r:'ultralegendary'},{k:'money',m:10,min:45},
    {k:'luck',m:10,min:45},{k:'animal',r:'ultralegendary',m2:10,min:60},{k:'money',m:10,min:60,a:'ultralegendary'},{k:'money',m:10,min:60,a:'legendary'}];
  const TCD=24*3600000, TCD1=24*3600000;
  const RN={epic:'Episch',legendary:'Legendär',ultralegendary:'Ultra-Legendär'}; const rewTxt=r=>!r?'nichts':r.k==='money'?'💰 Geld ×'+r.m+' · '+r.min+' Min'+(r.a?' + '+RN[r.a]+'es Tier':''):r.k==='luck'?'🍀 Glück ×'+r.m+' · '+r.min+' Min':'🐾 '+RN[r.r]+'es Tier'+(r.m2?' + Geld ×'+r.m2+' · '+r.min+' Min':'');
  T.BOSS=BOSS; T.TREW=TREW;
  const tBoost=(type,m,min)=>{ const z=Z(); if(!z.mtPassBoosts) z.mtPassBoosts={}; const c=z.mtPassBoosts[type]; const base=(c&&c.until>Date.now())?c.until:Date.now(); z.mtPassBoosts[type]={mult:Math.max(m,(c&&c.until>Date.now()&&c.mult)||0),until:base+min*60000}; };
  const tAnimal=rar=>{ const z=Z(); let pool=[]; try{ pool=ANIMALS.filter(a=>a.r===rar); }catch(e){} if(!pool.length) return null; const a=pool[Math.floor(Math.random()*pool.length)]; const slot=z.enc.findIndex(e=>!e||!e.animal);
    if(slot>=0){ z.enc[slot]={animal:{...a},shiny:null,traits:[],xm:1,addedAt:Date.now(),sl:0}; try{ ZG._encs&&ZG._encs(); }catch(e){} return a.e+' '+a.n; }
    z.mt=(z.mt||0)+a.p; try{ ZG._updHUD&&ZG._updHUD(); }catch(e){} return a.e+' '+a.n+' (Gehege voll → '+nf(a.p)+' MT)'; };
  T.tBoost=tBoost; T.tAnimal=tAnimal;
  T.tourGrant=function(k,won){ const z=Z(); const out=[];
    if(won){ if(!z.tour.godWon){ z.tour.godWon=1; const g=tAnimal('god'); out.push('🌟 HAUPTPREIS: '+(g||'Göttliches Tier')); } else { tBoost('money',10,10); out.push('💰 Geld ×10 · 10 Min'); } }
    else { const r=TREW[k]; if(r){ if(r.k==='money'){ tBoost('money',r.m,r.min); out.push('💰 Geld ×'+r.m+' · '+r.min+' Min'); } else if(r.k==='luck'){ tBoost('luck',r.m,r.min); out.push('🍀 Glück ×'+r.m+' · '+r.min+' Min'); } else { const a=tAnimal(r.r); if(a) out.push('🐾 '+a); if(r.m2){ tBoost('money',r.m2,r.min); out.push('💰 Geld ×'+r.m2+' · '+r.min+' Min'); } } if(r.a){ const a=tAnimal(r.a); if(a) out.push('🐾 '+a); } } }
    try{ ZS.save&&ZS.save(); }catch(e){} return out; };
  T.tourMenu=function(){ const z=Z(); if(!z) return; const tn=z.tour||{}; const cd=(tn.cd||0)-Date.now(); const pts=T.pts();
    let h='<div style="font-weight:900;font-size:1.05rem;color:#ffd54f">🏆 Turnier</div><div style="font-size:.74rem;opacity:.75;margin:2px 0 6px">Dein Tempo: <b>'+nf(pts)+'</b> Laufpunkte. Wer mehr Punkte hat als der Gegner, gewinnt das Rennen und kommt eine Runde weiter. Verlierst du, bekommst du die Belohnung der Runde. Besiege alle 15 → <b>göttliches Tier</b> (nur beim 1. Mal, danach Geld ×10 · 10 Min). Nur 1× pro Tag!</div>';
    h+=BOSS.map((b,i)=>'<div style="display:flex;align-items:center;gap:6px;font-size:.72rem;padding:3px 4px;border-radius:8px;background:'+((tn.best||0)>i?'rgba(80,200,120,.2)':'rgba(255,255,255,.06)')+';margin:2px 0"><span style="width:18px;opacity:.6">'+(i+1)+'</span><span>'+b.e+'</span><span style="flex:1"><b>'+b.n+'</b><br><span style="opacity:.6">'+nf(b.p)+' Pkt</span></span><span style="text-align:right;opacity:.85;max-width:44%">'+(i===14?(tn.godWon?'💰 Geld ×10 · 10 Min':'🌟 Göttliches Tier (1×), danach Geld ×10 · 10 Min'):'Verlust: '+rewTxt(TREW[i]))+'</span></div>').join('');
    h+=cd>0?'<div style="margin-top:8px;text-align:center;font-weight:900">⏳ Nächstes Turnier in '+(cd>3600000?Math.ceil(cd/3600000)+' Std':Math.ceil(cd/60000)+' Min')+'</div>':'<button style="'+btn+'" onclick="document.getElementById(\'zt-menu\').remove();ZTread.tourStart()">▶ Turnier starten</button>';
    ov('zt-menu',h); };
  let TK=null;
  T.tourStart=function(){ const z=Z(); if(!z||T.on||T.tour) return; if(((z.tour&&z.tour.cd)||0)>Date.now()) return toast('⏳ Turnier noch gesperrt');
    if(!z.tour) z.tour={}; mkUI(); T.tour={stage:0,ph:'ready'}; T._tsave={yaw:ZG.yaw,pitch:ZG.pitch,x:ZG.pl.x,z:ZG.pl.z};
    document.body.classList.add('zt-on'); T._tbuild(); T._tnext(); if(!TK) TK=setInterval(T._ttick,33); };
  T._tbuild=function(){ if(T._tg) return; const g=new THREE.Group(), X=0, Z0=-430; g.position.set(X,0,Z0);
    const M=(c)=>new THREE.MeshBasicMaterial({color:c});
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(400,400),M(0x4caf50)); gr.rotation.x=-Math.PI/2; gr.position.y=-.05; g.add(gr);
    const tr=new THREE.Mesh(new THREE.PlaneGeometry(14,100),M(0xc0623a)); tr.rotation.x=-Math.PI/2; tr.position.set(0,0,-30); g.add(tr);
    for(let l=0;l<3;l++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(.25,100),M(0xffffff)); ln.rotation.x=-Math.PI/2; ln.position.set(-7+l*7,.02,-30); g.add(ln); }
    for(let i=0;i<=20;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(14,.2),M(i%5===0?0xffffff:0xe7b08a)); m.rotation.x=-Math.PI/2; m.position.set(0,.03,-i*3); g.add(m); }
    const gate=(z,col,txt)=>{ const a=new THREE.Mesh(new THREE.BoxGeometry(.5,7,.5),M(0x333333)); a.position.set(-8,3.5,z); g.add(a); const b=a.clone(); b.position.x=8; g.add(b); const top=new THREE.Mesh(new THREE.BoxGeometry(16.5,1.6,.5),M(col)); top.position.set(0,7,z); g.add(top); const t=ZG._txt(txt,.9,'#fff'); t.scale.set(9,2.2,1); t.position.set(0,7,z+.5); g.add(t); };
    gate(0,0x2e7d32,'START'); gate(-60,0xc62828,'ZIEL 🏁');
    for(let s=0;s<2;s++) for(let i=0;i<14;i++){ const p=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.2+((i*7)%3)*.5,1.6),M(((i+s)%2)?0x7e57c2:0xffb300)); p.position.set(s?12:-12,.7+((i*7)%3)*.25,-i*4.6+2); g.add(p);
      const e=ZG._makeEmojiSprite(['😃','🎉','👏','🙌','🥳'][(i+s)%5]); e.scale.set(2,2,1); e.position.set(s?12:-12,2.2+((i*7)%3)*.5,-i*4.6+2); g.add(e); }
    ZG.scene.add(g); T._tg=g; T._tor={x:X,z:Z0}; };
  T._tnext=function(){ const t=T.tour; if(!t) return; const g=T._tg, b=BOSS[t.stage]; ['_tm','_tb'].forEach(k=>{ if(T[k]&&T[k].parent) T[k].parent.remove(T[k]); });
    try{ T._tm=ZSkins.mkFigure(myKind(),myCol()); T._tm.g.scale.setScalar(1.6); T._tm.g.position.set(-3.5,.55,-2); g.add(T._tm.g); }catch(e){ T._tm=null; }
    const sp=ZG._makeEmojiSprite(b.e); sp.scale.set(3.4,3.4,1); sp.position.set(3.5,1.9,-2); g.add(sp); T._tb=sp; sp.userData.base=1.9;
    if(T._tl&&T._tl.parent) T._tl.parent.remove(T._tl);
    t.ph='count'; t.t0=performance.now(); t.me=0; t.bo=0; t.win=T.pts()>b.p; t.dur=7000; t.cnt=3500; T._tui(); };
  T._tui=function(txt){ let e=document.getElementById('zt-tourui'); if(!e){ e=document.createElement('div'); e.id='zt-tourui'; e.style.cssText='position:fixed;top:0;left:0;right:0;z-index:430;text-align:center;font-family:Arial,sans-serif;color:#fff;pointer-events:none;padding:10px'; document.body.appendChild(e); }
    const t=T.tour; if(!t){ e.remove(); return; } const b=BOSS[t.stage];
    e.innerHTML='<div style="display:inline-block;background:rgba(0,0,0,.6);border:2px solid #ffd54f;border-radius:14px;padding:6px 14px"><div style="font-weight:900;color:#ffd54f">Runde '+(t.stage+1)+' / 15</div><div style="font-size:.85rem">Du: <b>'+nf(T.pts())+'</b> &nbsp;vs&nbsp; '+b.e+' '+b.n+': <b>'+nf(b.p)+'</b></div></div>'+(txt?'<div style="font-size:3.2rem;font-weight:900;text-shadow:0 3px 8px #000;margin-top:14px">'+txt+'</div>':''); };
  T._ttick=function(){ const t=T.tour; if(!t){ clearInterval(TK); TK=null; return; } const n=performance.now(), el=n-t.t0, ph=n/1000;
    const run=(f,x,pace)=>{ if(!f||!f.g) return; const u={ph:ph*9,walk:1,idle:0}; f.g.position.y=.55+Math.abs(Math.sin(ph*9))*.12; f.g.rotation.x=.12; try{ f.kb.anim.forEach(a=>a(ph,u)); }catch(e){} };
    if(t.ph==='count'){ const left=Math.ceil((t.cnt-el)/1000); if(el>=t.cnt){ t.ph='run'; t.t0=n; t.last=''; T._tui('LOS!'); setTimeout(()=>{ if(T.tour&&T.tour.ph==='run') T._tui(); },900); try{ window.ZSfx&&ZSfx.play&&ZSfx.play('click'); }catch(e){} } else if(t.last!==left){ t.last=left; T._tui(left>0?String(left):''); } }
    else if(t.ph==='run'){ const b=BOSS[t.stage], mn=Math.min(T.pts(),b.p), mx=Math.max(T.pts(),b.p,1), r=Math.pow(Math.max(mn,1)/mx,.12), u=Math.min(1,el/t.dur), e=u<1?(1-Math.pow(1-u,1.6)):1, wp=60*(0.85*u+0.15*e);
      const mine=t.win?wp:wp*r, theirs=t.win?wp*r:wp; if(T._tm){ T._tm.g.position.z=-2-mine; run(T._tm); } if(T._tb){ T._tb.position.z=-2-theirs; T._tb.position.y=T._tb.userData.base+Math.abs(Math.sin(ph*10))*.5; T._tb.material.rotation=Math.sin(ph*10)*.15; } t.me=mine; t.bo=theirs;
      if(u>=1){ t.ph='done'; T._tui(t.win?'🏆 GEWONNEN!':'😅 Verloren!'); setTimeout(()=>T._tres(),1500); } }
    else if(t.ph==='done'){ if(T._tm) run(T._tm); } };
  T._tcam=function(){ const t=T.tour, o=T._tor; if(!t||!o) return; const c=ZG.cam; const lead=Math.max(t.me||0,t.bo||0), cz=o.z-2-lead*.85; ZG.pl.x=o.x; ZG.pl.z=o.z+5; ZG.pl.y=1.7;
    if(t.ph==='count'){ c.position.set(o.x-3.5,3.4,o.z+9); c.lookAt(o.x,1.6,o.z-10); } else { c.position.set(o.x+19,6,cz+8); c.lookAt(o.x,1.4,cz-4); } };
  T._tres=function(){ const t=T.tour; if(!t) return; const z=Z(), b=BOSS[t.stage];
    if(t.win){ z.tour.best=Math.max(z.tour.best||0,t.stage+1);
      if(t.stage===BOSS.length-1){ const r=T.tourGrant(t.stage,true); T._tend(true); return T._tfinal('🌟 CHRONOS BESIEGT! 🌟',r,true); }
      T._tui('Nächste Runde?'); const e=document.getElementById('zt-tourui'); e.style.pointerEvents='auto'; e.insertAdjacentHTML('beforeend','<div style="margin-top:12px"><button style="'+btn+';width:auto;padding:12px 22px" onclick="ZTread._tgo()">▶ Nächste Runde: '+BOSS[t.stage+1].e+' '+BOSS[t.stage+1].n+'</button><button style="'+btn+';width:auto;padding:12px 18px;background:rgba(255,255,255,.2);color:#fff;margin-left:6px" onclick="ZTread.tourQuit()">Aufhören</button></div>'); t.ph='wait'; }
    else { const k=t.stage; const r=T.tourGrant(k,false); T._tend(false,k); T._tfinal('😅 '+b.e+' '+b.n+' war schneller!',r,false,k); } };
  T._tgo=function(){ const t=T.tour; if(!t||t.ph!=='wait') return; t.stage++; T._tnext(); };
  T.tourQuit=function(){ const t=T.tour; if(!t) return; T._tend(false,t.stage); T._tfinal('Turnier beendet — du hast bis Runde '+t.stage+' gewonnen.',[],false,-1); };
  T._tend=function(won,k){ const z=Z(); z.tour=z.tour||{}; z.tour.cd=Date.now()+((k===0)?TCD1:TCD); z.tour.runs=(z.tour.runs||0)+1; if(won) z.tour.wins=(z.tour.wins||0)+1; try{ ZS.save&&ZS.save(); }catch(e){}
    T.tour=null; document.body.classList.remove('zt-on'); const u=document.getElementById('zt-tourui'); if(u) u.remove(); ['_tm','_tb'].forEach(q=>{ if(T[q]&&T[q].parent) T[q].parent.remove(T[q]); T[q]=null; });
    if(T._tg){ ZG.scene.remove(T._tg); T._tg=null; T._tor=null; }
    try{ const s=T._tsave; ZG.yaw=s.yaw; ZG.pitch=s.pitch; ZG.pl.x=s.x; ZG.pl.z=s.z; ZG.pl.y=1.7; }catch(e){} };
  T._tfinal=function(title,list,won,k){ try{ if(window.ZGfx&&(won||list.length)) ZGfx.confetti(won?170:80); }catch(e){} ov('zt-res','<div style="text-align:center"><div style="font-weight:900;font-size:1.1rem;padding:8px 4px;color:'+(won?'#ffd54f':'#fff')+'">'+title+'</div>'+(list.length?'<div style="font-size:.85rem;margin:6px 0">Belohnung:</div>'+list.map(x=>'<div style="font-weight:900;font-size:.95rem;margin:3px 0">'+x+'</div>').join(''):(k===0?'<div style="opacity:.8">Diesmal keine Belohnung — trainiere weiter!</div>':''))+'<div style="font-size:.7rem;opacity:.6;margin-top:8px">Nächstes Turnier in 24 Std</div></div><button style="'+btn+'" onclick="this.closest(\'[id]\').remove()">OK</button>'); };

  /* ── Takte ── */
  setInterval(()=>{ try{
    T._sync(); T._badges(); T._claim(); T._admListen(); if(!ZG||!ZG.pl||!Z()) return;
    if(!T.on){ let best=null,bd=5.5; T._objs.forEach(o=>{ if(!o.t||o.deco) return; const p=posOf(o); const d=Math.hypot(ZG.pl.x-p.x,ZG.pl.z-p.z); if(d<bd){ bd=d; best=o; } });
      ZG._nearTread=best?best.t.id:null; if(best&&!T._hint){ T._hint=1; toast('🏃 Tippe das Laufband an, um zu trainieren!',2500); } else if(!best) T._hint=0; }
    else { ZG._nearTread=T.cur?T.cur.t.id:null; T._lock(); }
    if(!window.__ztw&&ZG.renderer){ window.__ztw=1; const r=ZG.renderer, o=r.render.bind(r); r.render=function(s,c){ try{ if(T.on&&c===ZG.cam){ T._lock(); T._cam(); } else if(T.tour&&c===ZG.cam) T._tcam(); }catch(e){} return o(s,c); };
      const t0=ZP.toast; ZP.toast=function(m){ if((T.on||T.tour)&&!/^\s*(❌|⚠️|🚫)/.test(String(m))) return; return t0.apply(this,arguments); }; }
  }catch(e){} },100);
  setInterval(()=>{ try{ mkUI(); if((T._lbc=(T._lbc||0)+1)%30===0) T.pubLb(); (Z().enc||[]).forEach(e=>{ if(e&&e.trT){ const l=T.fitLv(e); if(e._lvSeen===undefined) e._lvSeen=l; else if(l>e._lvSeen){ e._lvSeen=l; toast('🐾 '+e.animal.e+' '+e.animal.n+' ist fitter: Level '+l+' · Geld ×'+fx(T.fitMul(e)),4000); } } }); if(T.on&&T.cur){ const z=Z(); const l0=T.level(); z.trPts=(z.trPts||0)+T.cur.t.pt*T.mult(); const l1=T.level(); if(z.trLvl===undefined) z.trLvl=l0; if(l1>z.trLvl){ z.trLvl=l1; T.lvFx(T.lvInfo(l1)); } else if(l1<z.trLvl) z.trLvl=l1; if((T._sv=(T._sv||0)+1)%10===0) ZS.save&&ZS.save(); } T._hud(); }catch(e){} },1000);
})();

/* ── Buchstaben-Suche + Lauf-iPad (v773) ── */
(function(){
  const Zf=()=>{ try{ return ZS.zoo; }catch(e){ return null; } };
  const RTD=()=>{ try{ return (typeof _rtdb!=='undefined'&&_rtdb&&State._useCloud())?_rtdb:null; }catch(e){ return null; } };
  const toast=(m,ms)=>{ try{ ZP.toast(m,ms||3500); }catch(e){} };
  const nf=n=>{ try{ return ZG.fmt?ZG.fmt(n):Math.round(n).toLocaleString('de-CH'); }catch(e){ return String(n); } };
  const isAdm=()=>{ try{ const n=String(ZS.player||'').toLowerCase(); return n==='bu:)'||n==='bu:3'; }catch(e){ return false; } };
  const REW=[
    {id:1,n:'💰 Geld ×2 · 15 Min'},{id:2,n:'💰 Geld ×3 · 10 Min'},{id:3,n:'🍀 Glück ×2 · 20 Min'},{id:4,n:'🍀 Glück ×3 · 10 Min'},{id:5,n:'✨ Geld ×2 + Glück ×2 · 10 Min'},
    {id:6,n:'🐾 Seltenes Tier'},{id:7,n:'🐾 Episches Tier'},{id:8,n:'🐾 Legendäres Tier'},{id:9,n:'🪙 Mischataler-Geschenk (10 % deines Guthabens, min. 1000)'},{id:10,n:'🏃 Laufpunkte +5 % (min. 500)'}];
  const L=window.ZLetters={REW,cur:null};
  const letters=w=>Array.from(String(w||'').toUpperCase()).filter(c=>c.trim()&&/[A-ZÄÖÜß0-9]/i.test(c));
  L.give=function(rid){ const z=Zf(), T=window.ZTread, out=[]; if(!z||!T) return out;
    const b=(t,m,min)=>{ T.tBoost&&T.tBoost(t,m,min); };
    switch(+rid){
      case 1: b('money',2,15); out.push('💰 Geld ×2 · 15 Min'); break;
      case 2: b('money',3,10); out.push('💰 Geld ×3 · 10 Min'); break;
      case 3: b('luck',2,20); out.push('🍀 Glück ×2 · 20 Min'); break;
      case 4: b('luck',3,10); out.push('🍀 Glück ×3 · 10 Min'); break;
      case 5: b('money',2,10); b('luck',2,10); out.push('💰 Geld ×2 + 🍀 Glück ×2 · 10 Min'); break;
      case 6: case 7: case 8: { const a=T.tAnimal&&T.tAnimal(rid==6?'rare':rid==7?'epic':'legendary'); if(a) out.push('🐾 '+a); break; }
      case 9: { const g=Math.max(1000,Math.floor((z.mt||0)*.1)); z.mt=(z.mt||0)+g; out.push('🪙 +'+nf(g)+' MT'); try{ ZG._updHUD&&ZG._updHUD(); }catch(e){} break; }
      case 10: { const g=Math.max(500,Math.floor((z.trPts||0)*.05)); z.trPts=(z.trPts||0)+g; out.push('🏃 +'+nf(g)+' Laufpunkte'); break; }
    }
    try{ ZS.save&&ZS.save(); }catch(e){} return out; };
  L.prog=function(){ const z=Zf(), c=L.cur; if(!z||!c) return null; if(!z.letters||z.letters.id!==c.id) z.letters={id:c.id,n:0,last:Date.now(),done:0}; return z.letters; };
  const wordHTML=(w,n,big)=>w.map((ch,i)=>i<n?'<span style="color:#ffe83a;text-shadow:0 2px 0 #b8860b,0 0 8px rgba(255,230,60,.6)">'+ch+'</span>':'<span style="color:rgba(255,255,255,.35)">_</span>').join('<span style="display:inline-block;width:'+(big?6:3)+'px"></span>');
  L.chip=function(){ let e=document.getElementById('lt-chip'); const c=L.cur, st=Zf()&&Zf().letters; if(!c||!Zf()){ if(e) e.remove(); return; }
    try{ if(localStorage.getItem('zlt_hid')===String(c.id)){ if(e) e.remove(); return; } }catch(_){}
    const w=letters(c.word), n=(st&&st.id===c.id)?st.n:0, done=st&&st.id===c.id&&st.done;
    if(!e){ e=document.createElement('div'); e.id='lt-chip'; e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:46px;z-index:115;cursor:pointer;max-width:92vw;font-family:Arial Black,Arial,sans-serif;filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))'; e.onclick=(ev)=>{ if(ev.target&&ev.target.id==='lt-x'){ ev.stopPropagation(); try{ localStorage.setItem('zlt_hid',String(L.cur&&L.cur.id)); }catch(_){} e.remove(); return; } L.info(); }; document.body.appendChild(e); }
    let tm=''; if(!done){ const left=Math.max(0,300000-(Date.now()-((st&&st.last)||Date.now()))); tm=Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'); }
    const dist=(!done&&L.pick)?Math.round(Math.hypot(ZG.pl.x-L.pick.x,ZG.pl.z-L.pick.z)):null;
    e.innerHTML='<div style="position:relative;background:#fff;border-radius:14px;padding:5px 9px 6px;min-width:150px"><div id="lt-x" style="position:absolute;top:-9px;right:-9px;width:24px;height:24px;border-radius:50%;background:#e53935;color:#fff;font:900 .8rem/24px Arial;text-align:center;border:2px solid #fff">✕</div><div style="display:flex;align-items:center;gap:7px"><div style="width:30px;height:30px;border-radius:50%;background:radial-gradient(circle,#ffb300,#ff7a00);display:flex;align-items:center;justify-content:center;font-size:.78rem;color:#2e7d32;font-weight:900;text-shadow:0 1px 0 #fff">ABC</div><div style="line-height:1.05"><div style="font-size:.78rem;color:#1b3a8a">Wort-Jagd</div><div style="font-size:.52rem;color:#e65100;letter-spacing:.5px">BUCHSTABEN SUCHEN</div></div>'+(done?'<div style="margin-left:auto;background:#2e9e3e;color:#fff;border-radius:10px;padding:1px 7px;font-size:.62rem">✅ FERTIG</div>':'<div style="margin-left:auto;background:#2e9e3e;color:#fff;border-radius:10px;padding:1px 7px;font-size:.62rem">'+(dist!=null?'📍 '+dist+' m':'⏱ '+tm)+'</div>')+'</div><div style="margin-top:4px;background:#5c6bc0;border-radius:8px;padding:3px 10px;text-align:center;font-size:1.15rem;letter-spacing:2px">'+wordHTML(w,n)+'</div></div>'; };
  L.info=function(){ const c=L.cur; if(!c) return; const st=L.prog(), w=letters(c.word); let o=document.getElementById('lt-info'); if(o) o.remove(); o=document.createElement('div'); o.id='lt-info'; o.style.cssText='position:fixed;inset:0;z-index:320;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px'; const rw=(REW.find(r=>r.id==c.rew)||REW[0]).n;
    o.innerHTML='<div style="background:#14143c;border:2px solid #ffd54f;border-radius:18px;padding:16px;max-width:340px;color:#fff;text-align:center;font-family:Arial,sans-serif"><div style="font-weight:900;font-size:1.1rem;color:#ffd54f">🔤 Wort-Jagd</div><div style="font-size:1.5rem;font-weight:900;letter-spacing:4px;margin:10px 0">'+wordHTML(w,st.n,1)+'</div><div style="font-size:.8rem;opacity:.8">Alle 5 Minuten gibt es eine Chance von 30 %, dass im Zoo der nächste Buchstabe erscheint. Laufe zu ihm, um ihn einzusammeln. Hast du alle Buchstaben, bekommst du:</div><div style="font-weight:900;margin:8px 0">'+rw+'</div>'+(st.done?'<div style="color:#7CFC8A;font-weight:900">✅ Schon geschafft!</div>':'<div style="opacity:.7;font-size:.8rem">'+st.n+' / '+w.length+' Buchstaben</div>')+'<button style="margin-top:10px;padding:10px 24px;border:none;border-radius:12px;background:#ffd54f;font-weight:900" onclick="this.closest(\'#lt-info\').remove()">OK</button></div>'; document.body.appendChild(o); };
  const letTex=ch=>{ const c=document.createElement('canvas'); c.width=128; c.height=256; const g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#b8ff5a'); gr.addColorStop(.5,'#3ddc3a'); gr.addColorStop(1,'#1f9d2a'); g.fillStyle=gr; g.fillRect(0,0,128,256); g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(8,8,30,240); g.font='900 150px Arial Black,Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=12; g.strokeStyle='#0b5d14'; g.strokeText(ch,64,134); g.fillStyle='#fff'; g.fillText(ch,64,134); return new THREE.CanvasTexture(c); };
  const rayTex=()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(255,240,120,.95)'); gr.addColorStop(.4,'rgba(255,210,60,.45)'); gr.addColorStop(1,'rgba(255,200,40,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); };
  L.spawn=function(ch){ try{ L.unspawn(); const g=new THREE.Group(); const a=Math.random()*6.283, d=14+Math.random()*8; let x=ZG.pl.x+Math.cos(a)*d, z=ZG.pl.z+Math.sin(a)*d; const lim=(ZG.WR||210)-10, rr=Math.hypot(x,z); if(rr>lim){ x*=lim/rr; z*=lim/rr; }
      const M=c=>new THREE.MeshBasicMaterial({color:c});
      const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:rayTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); halo.scale.set(11,11,1); halo.position.y=2.1; g.add(halo);
      const rays=new THREE.Group(); rays.position.y=2.1; for(let k=0;k<12;k++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,6),new THREE.MeshBasicMaterial({color:0xfff08a,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})); m.position.set(0,0,0); const pv=new THREE.Group(); m.position.y=3; pv.rotation.z=k/12*6.283; pv.add(m); rays.add(pv); } g.add(rays);
      const fr=new THREE.Mesh(new THREE.BoxGeometry(1.6,3,.5),M(0x111114)); fr.position.y=2.1; g.add(fr);
      const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.6),new THREE.MeshBasicMaterial({map:letTex(ch)})); sc.position.set(0,2.1,.27); g.add(sc);
      const sc2=sc.clone(); sc2.position.z=-.27; sc2.rotation.y=Math.PI; g.add(sc2);
      const tuft=new THREE.Mesh(new THREE.ConeGeometry(.4,.6,5),M(0x3aa04a)); tuft.position.set(.55,.3,.3); g.add(tuft); const fl=new THREE.Mesh(new THREE.SphereGeometry(.18,6,5),M(0xff4fa0)); fl.position.set(.6,.65,.3); g.add(fl);
      g.position.set(x,0,z); ZG.scene.add(g); L.pick={g,x,z,ch,rays,halo,fr,born:Date.now()}; }catch(e){} };
  L.unspawn=function(){ const p=L.pick; if(p&&p.g&&p.g.parent) p.g.parent.remove(p.g); L.pick=null; };
  L.take=function(){ const p=L.pick, z=Zf(); if(!p||!z||!L.cur) return; const st=L.prog(), w=letters(L.cur.word); L.unspawn(); st.n++; st.last=Date.now(); const ch=w[st.n-1];
    try{ window.ZSfx&&ZSfx.play&&ZSfx.play('coin'); }catch(e){}
    if(st.n>=w.length){ st.done=1; const out=L.give(L.cur.rew); L.done(w.join(''),out); } else toast('🔤 Buchstabe gefunden: '+ch+'  ('+st.n+' / '+w.length+')',4500);
    try{ ZS.save&&ZS.save(); }catch(e){} L.chip(); };
  L.done=function(word,out){ try{ window.ZGfx&&ZGfx.confetti(160); }catch(e){} let o=document.getElementById('lt-done'); if(o) o.remove(); o=document.createElement('div'); o.id='lt-done'; o.style.cssText='position:fixed;inset:0;z-index:520;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px';
    o.innerHTML='<div style="background:linear-gradient(160deg,#1a237e,#4527a0);border:3px solid #ffd54f;border-radius:20px;padding:18px;max-width:340px;color:#fff;text-align:center;font-family:Arial,sans-serif"><div style="font-size:2.4rem">🎉</div><div style="font-weight:900;color:#ffd54f;font-size:1.1rem">Wort gefunden!</div><div style="background:#5c6bc0;border-radius:10px;margin:10px 0;padding:6px;font:900 1.6rem Arial Black,Arial;letter-spacing:3px;color:#ffe83a">'+word+'</div><div style="font-size:.85rem;opacity:.85">Deine Belohnung:</div><div style="font-weight:900;margin:6px 0">'+(out.length?out.join('<br>'):'🎁')+'</div><button style="margin-top:8px;padding:10px 24px;border:none;border-radius:12px;background:#ffd54f;font-weight:900" onclick="this.closest(\'#lt-done\').remove()">Super!</button></div>'; document.body.appendChild(o); };
  L.tick=function(){ try{ const z=Zf(); if(!z||!L.cur||document.hidden) return; const st=L.prog(); if(st.done){ L.unspawn(); return; } const w=letters(L.cur.word); if(!w.length) return; const now=Date.now();
      if(L.pick){ if(now-L.pick.born>240000){ L.unspawn(); toast('🔤 Der Buchstabe ist wieder verschwunden…',3000); } return; }
      if(now-st.last<300000) return; const T=window.ZTread; if(T&&(T.on||T.tour)) return; st.last=now;
      if(Math.random()<.3){ L.spawn(w[st.n]); toast('🔤 Ein Buchstabe ist im Zoo erschienen! Finde ihn: '+(w[st.n])+' ✨',5000); }
      try{ ZS.save&&ZS.save(); }catch(e){} L.chip(); }catch(e){} };
  L.frame=function(){ try{ const p=L.pick; if(!p) return; const t=performance.now()/1000; p.g.position.y=Math.sin(t*2)*.18; p.rays.rotation.z=t*.5; p.g.rotation.y=Math.atan2(ZG.cam.position.x-p.x,ZG.cam.position.z-p.z); p.halo.material.opacity=.75+.25*Math.sin(t*3);
      if(Math.hypot(ZG.pl.x-p.x,ZG.pl.z-p.z)<2.6) L.take(); }catch(e){} };
  L._listen=function(){ const r=RTD(); if(!r||L._on) return; L._on=1; r.ref('zoo_letters/cmd').on('value',sn=>{ const v=sn.val(); if(!v||!v.id||v.id===L._cmdSeen) return; L._cmdSeen=v.id; if(Date.now()-v.id>120000) return; if(v.t==='spawn') L.spawnNext(); else if(v.t==='clear') L.unspawn(); }); r.ref('zoo_letters/cur').on('value',sn=>{ const n=sn.val(); if(!n||!L.cur||n.id!==L.cur.id) L.unspawn(); L.cur=n; L.chip(); }); };
  L.adminHTML=function(){ const inp='width:100%;padding:8px;border-radius:8px;background:#0d1f3c;color:#fff;border:1px solid rgba(255,255,255,.2);margin:3px 0 8px;font-size:.82rem';
    return '<div style="margin-top:12px;padding:10px;border:1px solid rgba(255,213,79,.4);border-radius:10px"><div style="font-weight:900;color:#ffd54f;font-size:.8rem;margin-bottom:6px">🔤 BUCHSTABEN SUCHE</div><label style="font-size:.74rem;color:rgba(255,255,255,.45)">Wort:</label><input id="lt-word" type="text" placeholder="z.B. Donnerstag" value="'+(L.cur?L.cur.word:'')+'" style="'+inp+'"><label style="font-size:.74rem;color:rgba(255,255,255,.45)">Belohnung:</label><select id="lt-rew" style="'+inp+';-webkit-appearance:none">'+REW.map(r=>'<option value="'+r.id+'"'+(L.cur&&L.cur.rew==r.id?' selected':'')+'>'+r.n+'</option>').join('')+'</select><div style="display:flex;gap:6px"><button class="btn btng" style="flex:2;font-size:.78rem;padding:9px" onclick="ZLetters.adminStart()">▶ Starten (für alle)</button><button class="btn btnd" style="flex:1;font-size:.78rem;padding:9px" onclick="ZLetters.adminEnd()">⏹ Ende</button></div><div style="font-size:.74rem;color:rgba(255,255,255,.45);margin:10px 0 4px">Buchstaben sofort erscheinen lassen:</div><div style="display:flex;flex-wrap:wrap;gap:6px"><button class="btn btng" style="flex:1;font-size:.74rem;padding:8px" onclick="ZLetters.adminSpawn(\'me\')">📍 Nur für mich</button><button class="btn btng" style="flex:1;font-size:.74rem;padding:8px" onclick="ZLetters.adminSpawn(\'all\')">🌍 Für alle</button><button class="btn btnd" style="flex:1;font-size:.74rem;padding:8px" onclick="ZLetters.adminSpawn(\'clear\')">🧹 Alle entfernen</button></div><div style="font-size:.68rem;opacity:.6;margin-top:4px">Aktiv: '+(L.cur?L.cur.word+' → '+(REW.find(r=>r.id==L.cur.rew)||{}).n:'nichts')+'</div></div>'; };
  L.spawnNext=function(){ try{ const z=Zf(); if(!z||!L.cur) return false; const st=L.prog(), w=letters(L.cur.word); if(st.done||st.n>=w.length) return false; if(L.pick) return false; L.spawn(w[st.n]); toast('🔤 Ein Buchstabe ist im Zoo erschienen! Finde ihn: '+w[st.n]+' ✨',5000); L.chip(); return true; }catch(e){ return false; } };
  L.adminSpawn=function(who){ if(!isAdm()) return; if(!L.cur) return toast('Erst ein Wort starten'); if(who==='me'){ if(!L.spawnNext()) toast('Für dich geht gerade kein Buchstabe (fertig oder schon einer da)',3000); return; } const r=RTD(); const c={id:Date.now(),t:who==='all'?'spawn':'clear'}; if(r) r.ref('zoo_letters/cmd').set(c); else { if(who==='all') L.spawnNext(); else L.unspawn(); } toast(who==='all'?'🌍 Buchstabe für alle gespawnt (jeder bekommt den, den er braucht)':'🧹 Alle Buchstaben im Zoo entfernt',3500); };
  L.refresh=function(){ setTimeout(()=>{ try{ const b=document.getElementById('padmin-wjagd-body'); if(b) b.innerHTML=L.adminHTML(); }catch(e){} },500); };
  L.adminStart=function(){ if(!isAdm()) return; const w=(document.getElementById('lt-word')||{}).value||''; const rew=+((document.getElementById('lt-rew')||{}).value||1); if(letters(w).length<2) return toast('Bitte ein Wort mit mind. 2 Buchstaben eingeben'); const c={id:Date.now(),word:w.trim(),rew,by:String(ZS.player||'')}; const r=RTD(); if(r) r.ref('zoo_letters/cur').set(c); else { L.cur=c; L.chip(); } toast('🔤 Buchstaben-Suche gestartet: '+c.word,3500); L.refresh(); };
  L.adminEnd=function(){ if(!isAdm()) return; const r=RTD(); if(r) r.ref('zoo_letters/cur').remove(); else { L.cur=null; L.chip(); } toast('🔤 Buchstaben-Suche beendet',2500); L.refresh(); };
  setInterval(()=>{ try{ L._listen(); L.tick(); }catch(e){} },15000); setInterval(()=>{ L.frame(); },100); setInterval(()=>{ try{ if(L.cur) L.chip(); }catch(e){} },1000); setTimeout(()=>{ try{ L._listen(); }catch(e){} },4000);

  /* ── Lauf-iPad ── */
  const T=window.ZTread; if(!T) return;
  T.pad=function(){ if(document.getElementById('zt-ipad')) return T.padClose(); const games=(typeof ARCADE_GAMES!=='undefined')?ARCADE_GAMES:[];
    const o=document.createElement('div'); o.id='zt-ipad'; o.style.cssText='position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);pointer-events:auto';
    o.innerHTML='<style>@keyframes ztPadIn{0%{transform:translate(-60vw,40vh) rotate(-35deg) scale(.2);opacity:0}60%{transform:translate(0,-2vh) rotate(4deg) scale(1.04);opacity:1}100%{transform:none;opacity:1}}@keyframes ztPadOut{to{transform:translate(-60vw,40vh) rotate(-35deg) scale(.2);opacity:0}}</style>'
      +'<div id="zt-ipad-b" style="position:relative;width:min(94vw,640px);height:min(86vh,440px);background:#1b1b1f;border-radius:26px;padding:14px 14px 22px;box-shadow:0 10px 40px #000,inset 0 0 0 3px #555;animation:ztPadIn .7s cubic-bezier(.2,.9,.3,1) both">'
      +'<div id="zt-ipad-s" style="width:100%;height:100%;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#1e3c72,#2a5298 60%,#7e57c2);position:relative">'
      +'<div style="color:#fff;font:900 .78rem Arial;padding:6px 12px;display:flex;justify-content:space-between;background:rgba(0,0,0,.25)"><span>📱 Denkspiele (keine Belohnung)</span><span id="zt-ipad-t"></span></div>'
      +'<div id="zt-ipad-g" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;padding:12px;overflow-y:auto;height:calc(100% - 30px)">'+games.map((g,i)=>'<button style="background:rgba(255,255,255,.14);border:none;border-radius:16px;padding:10px 4px;color:#fff;font:700 .7rem Arial;cursor:pointer" onclick="ZTread.padPlay('+i+')"><div style="font-size:1.9rem">'+g.e+'</div>'+g.n+'</button>').join('')+'</div></div>'
      +'<div style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);width:90px;height:5px;border-radius:3px;background:#777;cursor:pointer" onclick="ZTread.padHome()"></div>'
      +'<button style="position:absolute;top:-12px;right:-6px;width:34px;height:34px;border-radius:50%;border:none;background:#e53935;color:#fff;font-weight:900;font-size:1rem" onclick="ZTread.padClose()">✕</button></div>';
    document.body.appendChild(o); const tick=()=>{ const t=document.getElementById('zt-ipad-t'); if(t) t.textContent=new Date().toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'}); }; tick(); };
  T.padHome=function(){ const s=document.getElementById('zt-ipad-s'); if(!s) return; const f=s.querySelector('iframe'); if(f){ f.src='about:blank'; f.remove(); } const g=document.getElementById('zt-ipad-g'); if(g) g.style.display='grid'; };
  T.padPlay=function(i){ const s=document.getElementById('zt-ipad-s'); if(!s) return; const me=ZS.player||''; try{ sessionStorage.setItem('mischa_current',me); }catch(e){} const g=document.getElementById('zt-ipad-g'); if(g) g.style.display='none'; const f=document.createElement('iframe'); f.style.cssText='position:absolute;top:30px;left:0;width:100%;height:calc(100% - 30px);border:0;background:#0b1f12'; f.allow='autoplay'; f.src='index.html?fromZoo=1&embed=1&practice=1&game='+i+'&me='+encodeURIComponent(me)+'&t='+Date.now(); s.appendChild(f); };
  T.padClose=function(){ const o=document.getElementById('zt-ipad'); if(!o) return; T.padHome(); const b=document.getElementById('zt-ipad-b'); if(b){ b.style.animation='ztPadOut .4s ease-in both'; setTimeout(()=>o.remove(),380); } else o.remove(); };
  window.addEventListener('message',e=>{ try{ if(e.origin!==location.origin||!e.data) return; const f=document.querySelector('#zt-ipad-s iframe'); if(!f||e.source!==f.contentWindow) return; if(e.data.type==='mischa-world1-close'||e.data.type==='mischa-ipad-done'||e.data.type==='mischa-world1-result') T.padHome(); }catch(err){} });
  setInterval(()=>{ try{ let b=document.getElementById('zt-padbtn'); if(T.on&&!document.getElementById('zt-ipad')){ if(!b){ b=document.createElement('button'); b.id='zt-padbtn'; b.textContent='📱'; b.title='iPad'; b.style.cssText='position:fixed;left:12px;top:42%;z-index:430;width:54px;height:54px;border-radius:16px;border:2px solid #fff;background:linear-gradient(135deg,#444,#111);color:#fff;font-size:1.6rem;box-shadow:0 3px 10px #000;pointer-events:auto'; b.onclick=()=>T.pad(); document.body.appendChild(b); } } else if(b&&!T.on) b.remove(); }catch(e){} },500);
})();

/* ═══ ZGfx (v773): Himmel, Boden, Blumen, Aura, Staub, Konfetti, UI-Politur ═══ */
(function(){
  if(window.ZGfx) return;
  const G={auras:[],dust:[],dustI:0,clouds:null,t0:performance.now(),lastDust:0,pp:null,done:false};
  window.ZGfx=G;
  const cv=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  const rnd=(a,b)=>a+Math.random()*(b-a);
  // ── Konfetti ──
  G.confetti=function(n,ox,oy){ try{ n=n||110; const c=cv(innerWidth,innerHeight); c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99990'; document.body.appendChild(c); const g=c.getContext('2d'); const cols=['#ffd54f','#ff5252','#4fc3f7','#81c784','#ba68c8','#ffffff','#ff9800'];
      const P=[]; for(let i=0;i<n;i++){ const a=rnd(-Math.PI*.95,-Math.PI*.05), v=rnd(6,16); P.push({x:(ox==null?.5:ox)*c.width,y:(oy==null?.4:oy)*c.height,vx:Math.cos(a)*v*1.2,vy:Math.sin(a)*v,r:rnd(0,6.3),vr:rnd(-.3,.3),w:rnd(5,10),h:rnd(3,6),c:cols[i%cols.length]}); }
      let f=0; const step=()=>{ f++; g.clearRect(0,0,c.width,c.height); let alive=0; P.forEach(p=>{ p.vy+=.35; p.vx*=.992; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; if(p.y<c.height+20){ alive++; g.save(); g.translate(p.x,p.y); g.rotate(p.r); g.globalAlpha=Math.max(0,1-f/150); g.fillStyle=p.c; g.fillRect(-p.w/2,-p.h/2,p.w,p.h); g.restore(); } }); if(alive&&f<170) requestAnimationFrame(step); else c.remove(); }; requestAnimationFrame(step); }catch(e){} };
  // ── UI-Politur ──
  (function(){ try{ const st=document.createElement('style'); st.textContent=
    '.btn{border-radius:12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.18),0 3px 0 rgba(0,0,0,.3),0 6px 12px rgba(0,0,0,.25);text-shadow:0 1px 2px rgba(0,0,0,.35);transition:transform .08s,box-shadow .08s,filter .15s}'+
    '.btn:active{transform:translateY(2px) scale(.97);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 1px 0 rgba(0,0,0,.3)}'+
    '.btn:hover{filter:brightness(1.08)}'+
    '#hleft button,#hleft .hbtn{border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -3px 0 rgba(0,0,0,.2),0 3px 8px rgba(0,0,0,.35);transition:transform .1s,filter .15s}'+
    '#hleft button:active{transform:scale(.93)}'+
    '.padmin-btn{border-radius:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 2px 0 rgba(0,0,0,.3)}';
    document.head.appendChild(st);
    new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(n=>{ try{ if(n.nodeType!==1||!n.style) return; if(n.style.position!=='fixed') return; const z=parseInt(n.style.zIndex||'0',10); if(z<300||z>99000) return; if(n.id==='zt-tourui') return; n.animate&&n.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'}); const k=n.firstElementChild; if(k&&k.animate) k.animate([{transform:'scale(.93) translateY(10px)',opacity:.4},{transform:'none',opacity:1}],{duration:230,easing:'cubic-bezier(.2,.9,.3,1.2)'}); }catch(e){} })); }).observe(document.body,{childList:true});
  }catch(e){} })();
  // Konfetti bei besonderen Meldungen
  G._hookToast=function(){ try{ if(!window.ZP||ZP._gfxT||typeof ZP.toast!=='function') return; const o=ZP.toast; ZP.toast=function(m){ try{ if(typeof m==='string'&&/🎉|🏆|🌟|Level.?Up|Stufe|so schnell|HAUPTPREIS|Wort gefunden|Legendär|LEGENDÄR|Mythi|GOTT|SECRET/.test(m)&&Date.now()-(G._lc||0)>2500){ G._lc=Date.now(); G.confetti(70); } }catch(e){} return o.apply(this,arguments); }; ZP._gfxT=1; }catch(e){} };
  // ── Texturen ──
  const grassTex=()=>{ const c=cv(256,256), g=c.getContext('2d'); g.fillStyle='#5dbb63'; g.fillRect(0,0,256,256);
    const wrap=(fn)=>{ for(let ox=-256;ox<=256;ox+=256) for(let oy=-256;oy<=256;oy+=256) fn(ox,oy); };
    for(let i=0;i<70;i++){ const x=Math.random()*256,y=Math.random()*256,r=rnd(14,40),l=Math.random()<.5; wrap((ox,oy)=>{ const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r); gr.addColorStop(0,l?'rgba(130,215,110,.28)':'rgba(40,130,60,.25)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x+ox-r,y+oy-r,r*2,r*2); }); }
    const cols=['rgba(140,220,120,.55)','rgba(70,160,80,.55)','rgba(110,200,100,.5)','rgba(50,140,70,.45)','rgba(170,230,130,.4)'];
    for(let i=0;i<1400;i++){ const x=Math.random()*256,y=Math.random()*256,a=rnd(-2.2,-.9),l=rnd(5,11); g.strokeStyle=cols[i%cols.length]; g.lineWidth=rnd(1,1.8); wrap((ox,oy)=>{ if(x+ox<-12||x+ox>268||y+oy<-12||y+oy>268) return; g.beginPath(); g.moveTo(x+ox,y+oy); g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5+rnd(-2,2),y+oy+Math.sin(a)*l*.5,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l); g.stroke(); }); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; };
  const skyGradTex=()=>{ const c=cv(8,256), g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#b8b8b8'); gr.addColorStop(.28,'#d6d6d6'); gr.addColorStop(.5,'#ffffff'); gr.addColorStop(1,'#ffffff'); g.fillStyle=gr; g.fillRect(0,0,8,256); const t=new THREE.CanvasTexture(c); return t; };
  const cloudTex=()=>{ const c=cv(256,96), g=c.getContext('2d'); for(let i=0;i<14;i++){ const x=rnd(40,216),y=rnd(40,62),r=rnd(18,34); const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(.6,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); } return new THREE.CanvasTexture(c); };
  const glowTex=(rgb)=>{ const c=cv(128,128), g=c.getContext('2d'); const gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba('+rgb+',.95)'); gr.addColorStop(.35,'rgba('+rgb+',.4)'); gr.addColorStop(1,'rgba('+rgb+',0)'); g.fillStyle=gr; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); };
  // ── Aura ──
  const RC={epic:0x9B59B6,legendary:0xF39C12,god:0xE74C3C,mythic:0x00FF88,ultralegendary:0xFFD700,secret:0xFF1493,eternal:0xFFFFFF};
  const RS={epic:.85,legendary:1,god:1.15,mythic:1.3,ultralegendary:1.5,secret:1.4,eternal:1.7};
  const RT={epic:1,legendary:2,ultralegendary:3,god:3,mythic:3,secret:4,eternal:4};
  G.aura=function(g){ try{ const a=g.userData&&g.userData.animal; if(!a||g.userData.aura) return; const col=RC[a.r]; if(!col) return; g.userData.aura=1; const s=RS[a.r], tier=RT[a.r]; const A={g,tier,s,sparks:[],ph:Math.random()*6};
      const glow=new THREE.Mesh(new THREE.RingGeometry(s*.35,s*1.7,36),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); glow.rotation.x=-Math.PI/2; glow.position.y=.1; g.add(glow); A.glow=glow;
      if(tier>=2){ const n=tier*2+1; for(let i=0;i<n;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:G.sparkTex||(G.sparkTex=glowTex('255,255,255')),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); sp.scale.set(.5,.5,1); g.add(sp); A.sparks.push([sp,Math.random(),rnd(-1,1)*s,rnd(-1,1)*s]); } }
      if(tier>=3){ const pl=new THREE.Mesh(new THREE.CylinderGeometry(s*.45,s*.9,14,12,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); pl.position.y=7; g.add(pl); A.pillar=pl; }
      G.auras.push(A); }catch(e){} };
  // ── Init ──
  G.init=function(){ if(G.done) return; if(typeof ZG==='undefined'||!ZG.scene||!ZG._skyMat||!ZG.renderer||!ZG.cam) return; G.done=true; const sc=ZG.scene;
    try{ ZG._skyMat.map=skyGradTex(); ZG._skyMat.needsUpdate=true; ZG._skyDome.geometry.dispose(); ZG._skyDome.geometry=new THREE.SphereGeometry(400,32,16); if(ZG._starsGroup){ ZG._starsGroup.scale.setScalar(1.3); } }catch(e){}
    try{ const grp=new THREE.Group(); G.clouds=grp; const ct=cloudTex(); for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,opacity:.9,depthWrite:false,fog:false})); const a=i/16*6.283+rnd(-.2,.2), r=rnd(230,290); m.position.set(Math.cos(a)*r,rnd(40,95),Math.sin(a)*r); const w=rnd(55,95); m.scale.set(w,w*.36,1); m.userData={a,r,sp:rnd(.0015,.004)}; grp.add(m); } sc.add(grp);
      if(ZG._sunMesh){ const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('255,240,160'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); gl.scale.set(70,70,1); ZG._sunMesh.add(gl); }
      const haze=new THREE.Mesh(new THREE.CylinderGeometry(300,300,70,40,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,side:THREE.BackSide,depthWrite:false,map:(()=>{ const c=cv(4,64),g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,64); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(255,255,255,1)'); g.fillStyle=gr; g.fillRect(0,0,4,64); return new THREE.CanvasTexture(c); })()})); haze.position.y=15; sc.add(haze); G.haze=haze; }catch(e){}
    try{ const WR=ZG.WR||285; const gnd=sc.children.find(o=>o.geometry&&o.geometry.type==='CircleGeometry'&&o.geometry.parameters&&o.geometry.parameters.radius===WR); if(gnd&&!gnd.material.map){ const t=grassTex(); t.repeat.set(WR/3,WR/3); gnd.material.map=t; gnd.material.color.setRGB(1.2,1.2,1.2); gnd.material.needsUpdate=true; } // v851: neuer Rasen (zoo.html/ZLook) wird nicht mehr überschrieben
      // Blumen
      const N=520, fm=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,6,4),new THREE.MeshBasicMaterial({color:0xffffff}),N); const cl=[0xffffff,0xfff176,0xff8a80,0xce93d8,0xffb74d,0x90caf9], d=new THREE.Object3D(), cc=new THREE.Color();
      for(let i=0;i<N;i++){ const a=Math.random()*6.283, r=Math.sqrt(Math.random())*(WR-8); d.position.set(Math.cos(a)*r,.12,Math.sin(a)*r); d.scale.set(rnd(.8,1.3),rnd(.5,.8),rnd(.8,1.3)); d.updateMatrix(); fm.setMatrixAt(i,d.matrix); fm.setColorAt(i,cc.setHex(cl[i%cl.length])); } fm.instanceMatrix.needsUpdate=true; if(fm.instanceColor) fm.instanceColor.needsUpdate=true; sc.add(fm);
      // Büsche am Rand
      const bm=new THREE.MeshBasicMaterial({color:0x2e8b3d}), bm2=new THREE.MeshBasicMaterial({color:0x3fa34d}); for(let i=0;i<46;i++){ const a=i/46*6.283+rnd(-.05,.05), r=WR-rnd(8,30); const b=new THREE.Group(); for(let k=0;k<3;k++){ const s=new THREE.Mesh(new THREE.SphereGeometry(rnd(1.3,2.2),8,6),k%2?bm2:bm); s.position.set(rnd(-1.6,1.6),rnd(.8,1.4),rnd(-1.6,1.6)); s.scale.y=.8; b.add(s); } b.position.set(Math.cos(a)*r,0,Math.sin(a)*r); sc.add(b); }
    }catch(e){}
    // Staub-Pool
    try{ const dt=glowTex('225,210,170'); for(let i=0;i<22;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt,transparent:true,opacity:0,depthWrite:false})); s.visible=false; sc.add(s); G.dust.push({s,t:0,life:0}); } }catch(e){}
    // Aura-Hook
    try{ const o=ZG._anSp; if(typeof o==='function'&&!ZG._anSpG){ ZG._anSpG=1; ZG._anSp=function(a,s){ const g=o.call(this,a,s); G.aura(g); return g; }; } }catch(e){}
    // Render-Hook
    try{ const r=ZG.renderer, o=r.render.bind(r); r.render=function(s,c){ try{ if(s===ZG.scene) G.frame(c); }catch(e){} return o(s,c); }; }catch(e){}
  };
  G._last=null;
  G.frame=function(c){ const now=performance.now(), t=(now-G.t0)/1000; const cx=c.position.x, cz=c.position.z;
    if(ZG._skyDome){ ZG._skyDome.position.set(cx,0,cz); } if(ZG._starsGroup) ZG._starsGroup.position.set(cx,0,cz); if(G.haze) G.haze.position.set(cx,15,cz);
    if(ZG._sunMesh){ ZG._sunMesh.position.x=cx-80; ZG._sunMesh.position.z=cz-100; }
    if(G.clouds){ G.clouds.position.set(cx,0,cz); const col=ZG._skyMat.color, lum=Math.min(1,Math.max(.12,(col.r+col.g+col.b)/3/.62)); G.clouds.children.forEach(m=>{ const u=m.userData; u.a+=u.sp*.016; m.position.x=Math.cos(u.a)*u.r; m.position.z=Math.sin(u.a)*u.r; m.material.color.setScalar(lum); m.material.opacity=.55+.4*lum; }); if(G.haze){ G.haze.material.color.copy(col).lerp(new THREE.Color(0xffffff),.45); G.haze.material.opacity=.15+.3*lum; } }
    // Auren
    for(let i=G.auras.length-1;i>=0;i--){ const A=G.auras[i]; if(!A.g.parent){ if(A.g.userData&&!A.g.userData.aura) {} G.auras.splice(i,1); continue; } const gp=A.g.parent===ZG.scene?A.g.position:A.g.getWorldPosition(new THREE.Vector3()); if(Math.abs(gp.x-cx)+Math.abs(gp.z-cz)>150){ continue; }
      const k=1+.2*Math.sin(t*2.2+A.ph); A.glow.scale.set(k,k,1); A.glow.material.opacity=.3+.15*Math.sin(t*2.2+A.ph);
      A.sparks.forEach(q=>{ const u=(t*.45+q[1])%1; q[0].position.set(q[2]*(1-u*.4),.2+u*A.s*3.2,q[3]*(1-u*.4)); q[0].material.opacity=1-u; q[0].scale.setScalar(.35+.35*(1-u)); }); if(A.pillar) A.pillar.material.opacity=.07+.05*Math.sin(t*1.6+A.ph); }
    // Staub
    if(G._last){ const dt=Math.max(.001,(now-G._last.t)/1000), dx=ZG.pl.x-G._last.x, dz=ZG.pl.z-G._last.z, sp=Math.hypot(dx,dz)/dt; G._last={x:ZG.pl.x,z:ZG.pl.z,t:now};
      if(sp>9&&sp<60&&ZG.pl.y<4&&!(window.ZTread&&(ZTread.on||ZTread.tour))&&now-G.lastDust>110){ G.lastDust=now; const d=G.dust[G.dustI++%G.dust.length]; d.s.position.set(ZG.pl.x-dx/dt*.04+rnd(-.4,.4),.35,ZG.pl.z-dz/dt*.04+rnd(-.4,.4)); d.t=now; d.life=650; d.s.visible=true; } } else G._last={x:ZG.pl.x,z:ZG.pl.z,t:now};
    G.dust.forEach(d=>{ if(!d.s.visible) return; const u=(now-d.t)/d.life; if(u>=1){ d.s.visible=false; return; } d.s.scale.setScalar(.8+u*2.6); d.s.position.y=.35+u*.9; d.s.material.opacity=.5*(1-u); }); };
  setInterval(()=>{ try{ G.init(); G._hookToast(); if(G.done){ ZG.scene.children.forEach(o=>{ if(o.userData&&o.userData.animal&&!o.userData.aura) G.aura(o); }); } }catch(e){} },2500);
  setTimeout(()=>{ try{ G.init(); G._hookToast(); }catch(e){} },800);
})();

/* ZOrient (v878) — Einstieg im Hochformat, ab „Laufen lernen“ Querformat: erst Querformat-Sperre versuchen (Android, Vollbild), sonst animierte Dreh-Aufforderung. */
(function(){
  'use strict';
  if(window.ZOrient) return;
  const touch=()=>{ try{ return matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches&&Math.min(screen.width,screen.height)<=820; }catch(e){ return false; } };
  const land=()=>innerWidth>innerHeight;
  const lg=m=>{ try{ einstiegLog('Querformat: '+m); }catch(e){} };
  const O=window.ZOrient={shown:false,tried:false,
    enter(){
      if(!touch()||land()||O.tried) { lg('übersprungen (touch='+touch()+', quer='+land()+')'); return; } O.tried=true;
      O.lock();
      setTimeout(()=>{ if(!land()) O.hint(); else lg('jetzt Querformat'); },900);
    },
    lock(){
      const doLock=()=>{ try{ if(screen.orientation&&screen.orientation.lock){ screen.orientation.lock('landscape').then(()=>lg('Sperre auf Querformat OK')).catch(e=>lg('Sperre nicht möglich: '+(e&&e.name))); } else lg('orientation.lock nicht vorhanden (iPhone?)'); }catch(e){ lg('Sperre-Fehler '+e.message); } };
      try{ const de=document.documentElement, rf=de.requestFullscreen||de.webkitRequestFullscreen;
        if(rf&&!document.fullscreenElement&&!document.webkitFullscreenElement){ const p=rf.call(de); if(p&&p.then) p.then(()=>{ lg('Vollbild an (Adressleiste weg)'); doLock(); }).catch(e=>{ lg('Vollbild abgelehnt: '+(e&&e.message)); doLock(); }); else doLock(); }
        else doLock();
      }catch(e){ lg('Vollbild-Fehler '+e.message); doLock(); } },
    arm(){ // beim ersten Antippen: Vollbild (Adressleiste weg) + Querformat-Sperre – automatisch, ohne Extra-Knopf
      if(O._armed||!touch()) return; O._armed=true;
      const fn=()=>{ ['pointerup','touchend','click'].forEach(e=>document.removeEventListener(e,fn,true)); lg('erstes Antippen → Vollbild+Querformat'); O.lock(); };
      ['pointerup','touchend','click'].forEach(e=>document.addEventListener(e,fn,true)); },
    auto(){ // Rückkehrer: Zoo im Hochformat gestartet → Aufforderung zum Drehen
      if(!touch()||land()||O.shown||O.tried) return; O.tried=true; lg('Zoo im Hochformat gestartet → Aufforderung'); O.hint(); },
    hint(){
      if(O.shown||land()) return; O.shown=true; lg('zeige Dreh-Aufforderung');
      const st=document.createElement('style'); st.id='zor-css'; st.textContent='@keyframes zorRot{0%,15%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}@keyframes zorArr{0%,100%{opacity:.35;transform:translateX(0)}50%{opacity:1;transform:translateX(8px)}}';
      document.head.appendChild(st);
      const o=document.createElement('div'); o.id='zor'; o.style.cssText='position:fixed;inset:0;z-index:2147483100;background:rgba(2,4,12,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial,sans-serif;text-align:center;padding:24px;transition:opacity .5s';
      o.innerHTML='<div style="display:flex;align-items:center;gap:18px"><div style="width:62px;height:108px;border:5px solid #e9c46a;border-radius:14px;position:relative;animation:zorRot 2.4s ease-in-out infinite;box-shadow:0 0 24px rgba(233,196,106,.45)"><div style="position:absolute;left:50%;bottom:6px;width:16px;height:4px;margin-left:-8px;border-radius:2px;background:#e9c46a"></div></div><div style="font-size:2.6rem;color:#e9c46a;animation:zorArr 1.2s ease-in-out infinite">↻</div></div>'
        +'<div style="font:800 1.25rem Arial;margin-top:22px;color:#e9c46a">Dreh dein Handy</div><div style="margin-top:8px;font-size:.95rem;opacity:.85;max-width:300px;line-height:1.4">Ab hier spielt es sich im <b>Querformat</b> am besten.</div>'
        +'<button id="zor-go" style="margin-top:20px;padding:11px 22px;border:none;border-radius:22px;background:linear-gradient(180deg,#f2d27a,#c9972a);color:#1a1204;font-weight:800;font-size:.95rem">Querformat starten</button>'
        +'<button id="zor-no" style="margin-top:12px;padding:9px 18px;border:1px solid rgba(255,255,255,.35);border-radius:20px;background:none;color:#fff;font-weight:700">Lieber Hochformat</button>';
      document.body.appendChild(o);
      const close=()=>{ if(!o.parentNode) return; o.style.opacity='0'; setTimeout(()=>{ o.remove(); st.remove(); },520); window.removeEventListener('resize',chk); window.removeEventListener('orientationchange',chk); };
      const chk=()=>{ setTimeout(()=>{ if(land()){ lg('Querformat erreicht'); close(); } },250); };
      window.addEventListener('resize',chk); window.addEventListener('orientationchange',chk);
      o.querySelector('#zor-go').onclick=()=>{ lg('Knopf „Querformat starten“'); O.lock(); };
      o.addEventListener('pointerup',e=>{ if(e.target.id==='zor-no') return; O.lock(); });
      o.querySelector('#zor-no').onclick=()=>{ lg('bleibt im Hochformat'); close(); };
    }};
})();

(function(){ let n=0; const iv=setInterval(()=>{ try{ if(++n>60){ clearInterval(iv); return; } if(typeof ZS!=='undefined'&&ZS.zoo&&window.ZG&&ZG.pl===undefined&&false) return; if(typeof ZS!=='undefined'&&ZS.zoo&&ZS.zoo.tutorialSeen&&!(window.Tutorial&&Tutorial._active)&&!document.getElementById('z-entry-cover')){ clearInterval(iv); setTimeout(()=>{ try{ ZOrient.auto(); }catch(e){} },2500); } }catch(e){} },1500); })();

try{ ZOrient.arm(); }catch(e){}

/* v914: Querformat „merken“ – kommt man aus dem Browser/Handy-Sperrbildschirm zurück und das Handy steht wieder im Hochformat,
   wird die Querformat-Sperre erneut versucht (klappt auf Android in Chrome oft auch ohne Auto-Drehen); sonst erscheint wieder die Dreh-Aufforderung. */
(function(){
  const touch=()=>{ try{ return matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches&&Math.min(screen.width,screen.height)<=820; }catch(e){ return false; } };
  const land=()=>innerWidth>innerHeight;
  const KEY='zor_want';
  const get=()=>{ try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } };
  const set=v=>{ try{ if(v) localStorage.setItem(KEY,'1'); else localStorage.removeItem(KEY); }catch(e){} };
  // Merken, sobald der Spieler im Querformat spielt
  const remember=()=>{ try{ if(touch()&&land()&&!document.hidden&&window.ZS&&ZS.zoo) set(true); }catch(e){} };
  window.addEventListener('resize',()=>setTimeout(remember,400)); setInterval(remember,5000);
  // Wer ausdrücklich „Lieber Hochformat“ wählt, wird nicht mehr gefragt
  document.addEventListener('click',e=>{ try{ if(e.target&&e.target.id==='zor-no') set(false); }catch(_){} },true);
  const back=()=>{ try{
    if(document.hidden||!touch()||land()||!get()||!window.ZOrient||!window.ZS||!ZS.zoo) return;
    if(document.getElementById('zor')) return;
    ZOrient.tried=false; ZOrient.shown=false; ZOrient._armed=false;
    ZOrient.lock();                                   // klappt, wenn Chrome noch im Vollbild/Sperr-Modus ist
    setTimeout(()=>{ try{ if(!land()){ ZOrient.hint(); ZOrient.arm(); } }catch(e){} },900); // sonst: Aufforderung + nächstes Antippen sperrt
  }catch(e){} };
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(back,400); });
  window.addEventListener('pageshow',()=>setTimeout(back,600));
  window.addEventListener('focus',()=>setTimeout(back,600));
})();
