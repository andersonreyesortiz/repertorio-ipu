// Atril IPU: vista de guitarra para "Mi parte" → "Guitarra (mástil)" (se agrega a cada atril; IPU_Stems la trae dentro del exportado).
//  - Arriba, la tablatura que corre: cada columna es la posición del acorde en un rasgueo; en la franja, lo que toca ahora.
//  - Abajo, el mástil: puntos con el número de traste, un color por cuerda, y los diagramas del acorde actual y del que sigue.
//  - Las posiciones salen de los acordes de la canción (tabla FORMAS). Los rasgueos, de los ataques detectados en la pista de guitarra;
//    si la canción no los trae, se marca cada cambio de acorde y cada compás.
// La misma vista en la PC: app/guitarra_pc.py. FORMAS se genera y revisa nota por nota: "raíz|tipo|intervalo del bajo" → 6 trastes (6.ª a 1.ª) + 6 dedos.
(function(){
if(window.__ipuGuitarra||typeof D==='undefined'||!document.getElementById('sel_parte')||!D.acordes||!D.acordes.length)return;window.__ipuGuitarra=1;
const NOMBRE='Guitarra (mástil)',FORMAS={"0||0":"x32010032010","0||4":"032010032010","0||7":"332010342010","0|7|0":"x32310032410","0|dim|0":"x3454x012430","0|m|0":"x35543013421","0|m|3":"x6554x042310","0|m|7":"335543113421","0|m7|0":"x35343013121","0|maj7|0":"x32000032000","0|sus2|0":"x35533013411","0|sus4|0":"x33011034011","1||0":"x46664012341","1||4":"x8666x031110","1||7":"446664112341","1|7|0":"x46464013141","1|dim|0":"x4565x012430","1|m|0":"x46654013421","1|m|3":"x7665x042310","1|m|7":"446654113421","1|m7|0":"x46454013121","1|maj7|0":"x46564013241","1|sus2|0":"x46644013411","1|sus4|0":"x46674012341","2||0":"xx0232000132","2||4":"2x023x100230","2||7":"x00232000132","2|7|0":"xx0212000213","2|dim|0":"x5676x012430","2|m|0":"xx0231000231","2|m|3":"xx3231003241","2|m|7":"x00231000231","2|m7|0":"xx0211000211","2|maj7|0":"xx0222000111","2|sus2|0":"xx0230000130","2|sus4|0":"xx0233000134","3||0":"x68886012341","3||4":"3x134x201340","3||7":"668886112341","3|7|0":"x68686013141","3|dim|0":"x6787x012430","3|m|0":"x68876013421","3|m|3":"2x134x201340","3|m|7":"668876113421","3|m7|0":"x68676013121","3|maj7|0":"x68786013241","3|sus2|0":"x68866013411","3|sus4|0":"x68896012341","4||0":"022100023100","4||4":"422100423100","4||7":"x22100023100","4|7|0":"020100020100","4|dim|0":"x7898x012430","4|m|0":"022000023000","4|m|3":"322000312000","4|m|7":"x22000012000","4|m7|0":"020000020000","4|maj7|0":"021100031200","4|sus2|0":"x79977013411","4|sus4|0":"022200023400","5||7":"x33211034211","5||0":"133211134211","5||4":"x03211003211","5|7|0":"131211131211","5|dim|0":"x89a9x012430","5|m|7":"x33111034111","5|m|0":"133111134111","5|m|3":"4x356x201340","5|m7|0":"131111131111","5|maj7|0":"xx3210003210","5|sus2|0":"x8aa88013411","5|sus4|0":"133311123411","6||7":"x44322034211","6||0":"244322134211","6||4":"6x467x201340","6|7|0":"242322131211","6|dim|0":"x9abax012430","6|m|7":"x44222034111","6|m|0":"244222134111","6|m|3":"5x467x201340","6|m7|0":"242222131111","6|maj7|0":"243322142311","6|sus2|0":"x9bb99013411","6|sus4|0":"244422123411","7||7":"xx0003000003","7||0":"320003320004","7||4":"x20033010034","7|7|0":"320001320001","7|dim|0":"xabcbx012430","7|m|7":"x55333034111","7|m|0":"355333134111","7|m|3":"x10333010234","7|m7|0":"353333131111","7|maj7|0":"320002320001","7|sus2|0":"xaccaa013411","7|sus4|0":"330013340014","8||4":"x3111x031110","8||7":"x66544034211","8||0":"466544134211","8|7|0":"464544131211","8|dim|0":"xbcdcx012430","8|m|7":"x66444034111","8|m|0":"466444134111","8|m|3":"7x689x201340","8|m7|0":"464444131111","8|maj7|0":"465544142311","8|sus2|0":"xbddbb013411","8|sus4|0":"466644123411","9||4":"x4222x031110","9||7":"002220001230","9||0":"x02220001230","9|7|0":"x02020002030","9|dim|0":"xcdedx012430","9|m|3":"x32210042310","9|m|7":"002210002310","9|m|0":"x02210002310","9|m7|0":"x02010002010","9|maj7|0":"x02120002130","9|sus2|0":"x02200001200","9|sus4|0":"x02230001240","10||4":"xx0331000341","10||7":"113331112341","10||0":"x13331012341","10|7|0":"x13131013141","10|dim|0":"x1232x012430","10|m|3":"x4332x042310","10|m|7":"113321113421","10|m|0":"x13321013421","10|m7|0":"x13121013121","10|maj7|0":"x13231013241","10|sus2|0":"x13311013411","10|sus4|0":"x13341012341","11||4":"x6444x031110","11||7":"224442112341","11||0":"x24442012341","11|7|0":"x21202021304","11|dim|0":"x2343x012430","11|m|3":"x5443x042310","11|m|7":"224432113421","11|m|0":"x24432013421","11|m7|0":"x24232013121","11|maj7|0":"x24342013241","11|sus2|0":"x24422013411","11|sus4|0":"x24452012341"};
const COL=['#ff9d9d','#c4b0ff','#8fe3b0','#ffe07a','#f58ac0','#7fe3ea'],CUE=['E','A','D','G','B','e'];   // de la 6.ª a la 1.ª
const src=document.currentScript&&document.currentScript.src,IMG=window.__ipuGuitarraImg||new URL('guitarra.webp',src||location.href).href;
const IM={x0:-0.27,s:2000,w:3000,h:1200};                 // imagen: 2000 px por escala (cejuela a puente), cejuela en x=0, mástil centrado
const sel=document.getElementById('sel_parte');
const css=document.createElement('style');css.textContent=`
#mastil{display:none;width:100%;margin-top:8px;touch-action:manipulation}
body.gtr{padding-bottom:0;overflow:hidden}
body.gtr #mastil{display:block}
body.gtr #grilla,body.gtr #teclado_vivo,body.gtr #manos{display:none!important}
body.gtr #ahora{padding:2px 8px 0}
body.gtr #tarjeta{padding:6px 12px}
body.gtr #acorde{font-size:calc(34px*var(--esc))}
body.gtr #linea{font-size:15px;line-height:1.3;height:2.6em;min-height:0;overflow:hidden;margin-top:2px}
@media (max-height:520px){
  body.gtr header,body.gtr #barra .chips,body.gtr #tiempos,body.gtr #beats,body.gtr #linea{display:none!important}
  body.gtr #barra{padding:4px 8px 2px;flex-wrap:nowrap}
  body.gtr #barra #elegir{order:0}
  body.gtr #tarjeta{display:flex;align-items:center;gap:14px;padding:2px 12px;border-radius:12px}
  body.gtr #acorde{font-size:22px;order:-1}
  body.gtr #mastil{margin-top:4px}
  body.gtr #abajo{display:flex;gap:10px;align-items:center;padding:5px 10px calc(5px + env(safe-area-inset-bottom))}
  body.gtr #linea_t{flex:1}
  body.gtr #transp{flex:1}
  body.gtr #transp button{padding:7px 0}
}`;
document.head.appendChild(css);
const cv=document.createElement('canvas');cv.id='mastil';document.getElementById('ahora').appendChild(cv);
const g=cv.getContext('2d');let modo=false,foto=null,W=300,H=200,dpr=1;

// ---- posiciones
function forma(n){
  const m=/^([A-G][#b]?)([^\/]*)(?:\/([A-G][#b]?))?$/.exec(n||'');if(!m)return null;
  const r=IDX[m[1]],b=m[3]?((IDX[m[3]]-r)%12+12)%12:0,q=m[2];
  const c=FORMAS[r+'|'+q+'|'+b]||FORMAS[r+'|'+q+'|0'];if(!c)return null;
  const f=[...c.slice(0,6)].map(x=>x==='x'?-1:parseInt(x,16)),d=[...c.slice(6)].map(Number),p=f.filter(x=>x>0);
  return {n,f,d,min:p.length?Math.min(...p):1,max:p.length?Math.max(...p):1};
}
// ---- rasgueos: ataques de la guitarra (2 notas o más) llevados a la corchea más cercana
const golpes=(function(){
  const gt=(D.partes||[]).find(p=>/^Guitarra/.test(p.nombre)&&p.notas&&p.notas.length),B=D.beats||[];
  if(!gt||B.length<2)return null;
  const rej=[];B.forEach((b,i)=>{rej.push(b);if(i<B.length-1)rej.push((b+B[i+1])/2);});
  const n=new Array(rej.length).fill(0);let k=0;
  for(const a of gt.notas.map(x=>x[0]).sort((x,y)=>x-y)){while(k<rej.length-1&&Math.abs(rej[k+1]-a)<=Math.abs(rej[k]-a))k++;if(Math.abs(rej[k]-a)<0.13)n[k]++;}
  return rej.filter((_,i)=>n[i]>=2);
})();
let AC=[],COLS=[],deQuien=null;
function calcular(){
  if(deQuien===ACORDES)return;deQuien=ACORDES;AC=[];COLS=[];
  for(const a of ACORDES){const u=AC[AC.length-1];if(u&&u.n===a[2]&&a[0]-u.b<0.05)u.b=a[1];else AC.push({a:a[0],b:a[1],n:a[2],f:forma(a[2])});}
  const ts=golpes||downs;let k=0;
  for(const c of AC){                                      // el cambio de acorde siempre tiene su columna
    COLS.push({t:c.a,c,cambio:true});
    while(k<ts.length&&ts[k]<c.a+0.12)k++;
    for(;k<ts.length&&ts[k]<c.b-0.06;k++)COLS.push({t:ts[k],c});
  }
}
const ultimo=(l,t,de)=>{let lo=0,hi=l.length;while(lo<hi){const m=(lo+hi)>>1;if(de(l[m])<=t)lo=m+1;else hi=m;}return lo-1;};

// ---- dibujo
const X=n=>1-Math.pow(2,-n/12),yc=(i,x)=>(i-2.5)*(0.0108+0.0052*x);           // traste → x;  cuerda i (0 = 6.ª) → y (la 1.ª queda arriba)
const xp=n=>n?X(n)-(X(n)-X(n-1))*0.42:-0.004;                                   // dónde pisa el dedo
function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const letra=(px,b)=>{g.font=(b||700)+' '+px+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';};
function diagrama(fo,x,y,w,h,titulo,color){
  rr(x,y,w,h,10);g.fillStyle='#070d24e6';g.fill();g.strokeStyle='#ffffff1f';g.lineWidth=1;g.stroke();
  const th=Math.min(18,h*0.17);g.textBaseline='middle';g.textAlign='center';letra(th*0.86,800);g.fillStyle=color;g.fillText(titulo,x+w/2,y+th*0.8,w-10);
  if(!fo)return;
  const ini=fo.max<=4?1:fo.min,nf=4,x0=x+w*0.2,x1=x+w*0.9,y0=y+th*1.35+h*0.11,y1=y+h*0.94,dx=(x1-x0)/5,dy=(y1-y0)/nf,R=Math.min(dx*0.46,dy*0.44);
  g.strokeStyle='#cfd6ea';g.lineWidth=1;g.beginPath();for(let i=0;i<6;i++){g.moveTo(x0+i*dx,y0);g.lineTo(x0+i*dx,y1);}for(let i=0;i<=nf;i++){g.moveTo(x0,y0+i*dy);g.lineTo(x1,y0+i*dy);}g.stroke();
  if(ini===1){g.fillStyle='#fff';g.fillRect(x0-1,y0-3,x1-x0+2,3.5);}
  letra(Math.min(10,dy*0.62),600);g.fillStyle='#aab6d8';g.textAlign='right';for(let i=0;i<nf;i++)if(ini>1||h>130||i===0)g.fillText(ini+i,x0-R-2,y0+(i+0.5)*dy);
  g.textAlign='center';
  for(let d=1;d<=4;d++){const cs=[0,1,2,3,4,5].filter(i=>fo.d[i]===d);if(cs.length>1){const Y=y0+(fo.f[cs[0]]-ini+0.5)*dy;rr(x0+cs[0]*dx,Y-R*0.5,(cs[cs.length-1]-cs[0])*dx,R,R*0.5);g.fillStyle='#8fb8e8';g.fill();}}
  for(let i=0;i<6;i++){const X_=x0+i*dx;
    if(fo.f[i]>0){const Y=y0+(fo.f[i]-ini+0.5)*dy;g.fillStyle=COL[i];g.beginPath();g.arc(X_,Y,R,0,7);g.fill();letra(R*1.4,800);g.fillStyle='#0b0f1c';g.fillText(fo.d[i],X_,Y+0.5);}
    else{letra(Math.min(11,dx*0.8),700);g.fillStyle=fo.f[i]<0?'#ff8a8a':COL[i];g.fillText(fo.f[i]<0?'×':'○',X_,y0-h*0.06);}}
}
const VEN=2.6;                                                                  // segundos de tablatura que se ven venir
function tablaturaViva(t,x,y,w,h){
  const L=x+22,xc=x+w*0.27,sup=y+16,p=(h-16-10)/5.6,Y=i=>sup+p*0.3+(5-i)*p,v=(x+w-xc)/VEN,fz=Math.min(14,p*0.92),an=fz*1.75;
  const j=ultimo(AC,t,c=>c.a),act=j>=0&&t<AC[j].b?AC[j]:null,q=ultimo(COLS,t,c=>c.t),pul=q>=0?Math.max(0,1-(t-COLS[q].t)/0.28):0;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.textBaseline='middle';
  for(const b of downs){const X_=xc+(b-t)*v;if(X_>L&&X_<x+w){g.fillStyle='#ffffff26';g.fillRect(X_,Y(5),1,Y(0)-Y(5));}}
  for(let i=0;i<6;i++){g.fillStyle='#ffffff38';g.fillRect(L,Y(i)-0.5,w-26,1);letra(Math.min(13,p*0.85),800);g.textAlign='center';g.fillStyle=COL[i];g.fillText(CUE[i],x+11,Y(i));}
  rr(xc-an/2-2,sup-3,an+4,p*5.6+6,6);g.fillStyle='rgba(56,104,160,'+(0.45+0.35*pul)+')';g.fill();
  g.save();g.beginPath();g.rect(L,y,w,h);g.clip();let ant=-1e9,antN=null;
  for(let k=Math.max(0,ultimo(COLS,t-(xc-L)/v-0.2,c=>c.t));k<COLS.length;k++){
    const c=COLS[k],X_=xc+(c.t-t)*v;if(X_>x+w+20)break;
    if(!c.cambio&&X_-ant<fz*1.45)continue;                                      // muy juntas no se leen
    const pasa=c.t<=t;ant=X_;if(!c.c.f)continue;
    const lejos=Math.min(1,Math.abs(X_-xc)/(an*0.9));g.globalAlpha=(pasa?0.38:c.cambio?1:0.62)*(lejos<1?lejos*lejos:1);
    letra(fz,700);for(let i=0;i<6;i++)if(c.c.f.f[i]>=0){const s=String(c.c.f.f[i]),z=fz*(s.length>1?1.25:0.75);g.fillStyle='#0a1230';g.fillRect(X_-z/2,Y(i)-fz*0.5,z,fz);g.fillStyle=pasa?'#9aa3bd':COL[i];g.fillText(s,X_,Y(i)+0.5);}
    if(c.cambio){letra(11.5,800);g.fillStyle=pasa?'#9aa3bd':'#f2f4fa';g.fillText(c.c.n,X_,y+8);}
  }
  g.globalAlpha=1;g.restore();
  if(act&&act.f){letra(fz,800);for(let i=0;i<6;i++)if(act.f.f[i]>=0){rr(xc-an/2,Y(i)-p*0.44,an,p*0.88,4);g.globalAlpha=0.72+0.28*pul;g.fillStyle=COL[i];g.fill();g.globalAlpha=1;g.fillStyle='#0b0f1c';g.fillText(act.f.f[i],xc,Y(i)+0.5);}}
  g.restore();
}
const centro=f=>!f||f.max<=5?0.118:Math.max(0.118,(X(f.max)+X(Math.max(0,f.min-1)))/2);    // hacia dónde mira la cámara
function camara(t){
  let j=ultimo(AC,t,c=>c.a);if(j<0)j=0;const a=centro(AC[j].f),s=AC[j+1];if(!s)return a;
  const u=Math.max(0,Math.min(1,1-(s.a-t)/0.4)),e=u*u*(3-2*u);return a+(centro(s.f)-a)*e;
}
function mastil(t,x,y,w,h){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  let q=g.createLinearGradient(x,y+h,x+w,y);q.addColorStop(0,'#0b2f78');q.addColorStop(0.45,'#101a4c');q.addColorStop(1,'#43124f');g.fillStyle=q;g.fillRect(x,y,w,h);
  for(const [a,b,r,c] of [[0.2,0.75,0.55,'#1f6fd866'],[0.85,0.2,0.5,'#8a2a8a55']]){const X_=x+a*w,Y_=y+b*h,R=r*Math.max(w,h);q=g.createRadialGradient(X_,Y_,0,X_,Y_,R);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x,y,w,h);}
  const an=Math.max(0.2,Math.min(0.95,Math.atan2(h,w))),cs=Math.cos(an),sn=Math.sin(an),K=Math.max(h*2.6,Math.min(w/cs,h/sn)/0.36);
  const cx=camara(t),P=(u,v)=>{const a=(u-cx)*K,b=-v*K;return [x+w/2+a*cs-b*sn,y+h/2+a*sn+b*cs];};
  const j=ultimo(AC,t,c=>c.a),act=j>=0&&t<AC[j].b?AC[j]:null,sig=AC[j+1],qk=ultimo(COLS,t,c=>c.t),pul=qk>=0&&act?Math.max(0,1-(t-COLS[qk].t)/0.45):0;
  if(foto){g.save();g.translate(x+w/2,y+h/2);g.rotate(an);g.scale(K/IM.s,K/IM.s);g.imageSmoothingQuality='high';g.shadowColor='#000a';g.shadowBlur=14*dpr;g.shadowOffsetX=5*dpr;g.shadowOffsetY=7*dpr;
    g.drawImage(foto,-(cx-IM.x0)*IM.s,-IM.h/2);g.restore();}
  const R=Math.max(7,0.0068*K);g.textAlign='center';g.textBaseline='middle';
  letra(Math.max(10,R*1.05),700);g.fillStyle='#dfe6fb';
  for(let n=1;n<=21;n++){const u=(X(n)+X(n-1))/2,[a,b]=P(u,0.036+0.014*u+13/K);if(a>x&&a<x+w&&b>y&&b<y+h)g.fillText(n,a,b);}
  const f=act&&act.f;
  if(f){
    g.lineCap='round';
    for(let i=0;i<6;i++)if(f.f[i]>=0){const u0=xp(f.f[i]),[a,b]=P(u0,yc(i,u0)),[c,d]=P(1,yc(i,1));g.strokeStyle=COL[i];
      g.globalAlpha=0.22+0.3*pul;g.lineWidth=R*0.7;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.globalAlpha=0.75+0.25*pul;g.lineWidth=2;g.stroke();}
    g.globalAlpha=1;
    for(let d=1;d<=4;d++){const l=[0,1,2,3,4,5].filter(i=>f.d[i]===d);if(l.length>1){const u=xp(f.f[l[0]]),[a,b]=P(u,yc(l[0],u)),[c,e]=P(u,yc(l[l.length-1],u));g.strokeStyle='#10182fb0';g.lineWidth=R*1.5;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.stroke();}}
    for(let i=0;i<6;i++){const u=f.f[i]>0?xp(f.f[i]):-0.011,[a,b]=P(u,yc(i,0));
      if(f.f[i]>0){const [a2,b2]=P(u,yc(i,u));g.fillStyle='#10182f';g.beginPath();g.arc(a2,b2,R+1.6,0,7);g.fill();g.fillStyle=COL[i];g.beginPath();g.arc(a2,b2,R,0,7);g.fill();letra(R*(f.f[i]>9?1.05:1.3),800);g.fillStyle='#0b0f1c';g.fillText(f.f[i],a2,b2+0.5);}
      else{letra(R*1.5,900);g.lineWidth=3;g.strokeStyle='#0b0f1c';const s=f.f[i]<0?'×':'○';g.strokeText(s,a,b);g.fillStyle=f.f[i]<0?'#ff7d7d':COL[i];g.fillText(s,a,b);}}
  }
  if(sig&&sig.f&&sig.a-t<0.9){g.globalAlpha=Math.min(1,(0.9-(sig.a-t))/0.3)*0.9;g.lineWidth=2;                  // dónde caen los dedos del acorde que viene
    for(let i=0;i<6;i++)if(sig.f.f[i]>0&&!(f&&f.f[i]===sig.f.f[i])){const u=xp(sig.f.f[i]),[a,b]=P(u,yc(i,u));g.strokeStyle='#fff';g.beginPath();g.arc(a,b,R*0.95,0,7);g.stroke();}g.globalAlpha=1;}
  g.restore();return {act,sig};
}
function dibujar(t){
  calcular();g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.save();rr(0,0,W,H,12);g.clip();g.fillStyle='#0a1230';g.fillRect(0,0,W,H);
  const lado=W>H*1.25,j=ultimo(AC,t,c=>c.a),act=j>=0&&t<AC[j].b?AC[j]:null,sig=AC[j+1];
  if(lado){                                                                     // acostado o en la PC: diagramas y tablatura a la izquierda, mástil a la derecha
    const a=Math.round(W*0.44),dos=H>=250,hd=dos?Math.min(H*0.48,200):0,wd=Math.min(hd*0.95,a/2-12);
    mastil(t,a,0,W-a,H);
    if(dos){diagrama(act&&act.f,8,8,wd,hd-8,act?act.n:'–','#7fe3ea');if(sig)diagrama(sig.f,16+wd,8,wd,hd-8,'Sigue: '+sig.n,'#f2f4fa');tablaturaViva(t,0,hd+6,a,H-hd-10);}
    else{const d=Math.min(H-12,a*0.36);diagrama(act&&act.f,6,6,d*0.92,H-12,act?act.n:'–','#7fe3ea');tablaturaViva(t,d*0.92+8,4,a-d*0.92-8,H-8);}
  }else{
    const ht=Math.min(124,Math.max(96,H*0.27)),hm=H-ht,hd=Math.min(132,hm*0.4),wd=hd*0.92;
    tablaturaViva(t,0,3,W,ht-4);mastil(t,0,ht,W,hm);
    diagrama(act&&act.f,W-wd-8,ht+8,wd,hd,act?act.n:'–','#7fe3ea');if(sig)diagrama(sig.f,8,H-hd*0.86-8,wd*0.86,hd*0.86,'Sigue: '+sig.n,'#f2f4fa');
  }
  g.restore();
}
function medir(){
  const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=Math.max(200,r.width);
  H=Math.max(150,innerHeight-r.top-scrollY-document.getElementById('abajo').getBoundingClientRect().height-8);
  cv.style.height=H+'px';cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
}
function activar(v){
  modo=v;document.body.classList.toggle('gtr',v);if(!v)return;
  if(!foto){const i=new Image();i.onload=()=>{foto=i;if(modo)dibujar(ahora());};i.src=IMG;}
  scrollTo(0,0);medir();dibujar(ahora());
}
const pintarOrig=pintar;
pintar=function(){const sg=seguir;if(modo)seguir=false;try{pintarOrig.apply(this,arguments);}finally{seguir=sg;}if(modo)dibujar(ahora());};
const grillaOrig=grilla;
grilla=function(){grillaOrig.apply(this,arguments);if(modo){medir();dibujar(ahora());}};
const mezclaOrig=mezclaDeParte;                                                // la guitarra sube y el resto baja, como con las otras partes
mezclaDeParte=function(){if(!modo||parte)return mezclaOrig.apply(this,arguments);parte={nombre:NOMBRE,tipo:'mastil'};try{return mezclaOrig.apply(this,arguments);}finally{parte=null;}};
addEventListener('resize',()=>{if(modo){medir();dibujar(ahora());}});
const op=document.createElement('option');op.value='gtr';op.textContent=NOMBRE;
sel.insertBefore(op,[...sel.options].find(o=>/^Guitarra/.test(o.textContent))||null);
const cambioOrig=sel.onchange;
sel.onchange=function(){
  if(sel.value!=='gtr'){activar(false);return cambioOrig.apply(this,arguments);}
  sel.value='';cambioOrig.apply(this,arguments);                               // apaga la vista anterior (letra, manos, batería…)
  sel.value='gtr';try{localStorage.setItem('ipu_parte','__gtr');}catch(e){}
  activar(true);try{mezclaDeParte();}catch(e){}
};
let guardada=null;try{guardada=localStorage.getItem('ipu_parte');}catch(e){}
if(guardada==='__gtr'){sel.value='gtr';sel.onchange();}
})();
