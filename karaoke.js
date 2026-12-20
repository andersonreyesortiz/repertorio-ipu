// Atril IPU: vistas de letra para "Mi parte" (se agrega a cada atril; IPU_Stems la trae dentro del atril exportado).
//  - "Solo letra (coros)": la letra completa tipo karaoke, sin acordes.
//  - "Letra con acordes": la misma letra con cada acorde encima de la palabra donde entra.
//  - Las líneas que cantan solo los coros (ln.v==='c') van en lila con la etiqueta "Coros".
// También oculta las partituras en pentagrama mientras su transcripción no sea confiable (las vistas de teclado se quedan).
(function(){
if(window.__ipuKaraoke||typeof D==='undefined'||!document.getElementById('sel_parte'))return;window.__ipuKaraoke=1;
const sel=document.getElementById('sel_parte');
{let quitada=false;
 [...sel.options].forEach(o=>{const p=o.value!==''&&D.partes&&D.partes[+o.value];if(p&&p.tipo==='penta'){if(o.selected)quitada=true;o.remove();}});
 if(quitada){sel.value='';sel.onchange();}}
if(!D.letra||!D.letra.length)return;
const css=document.createElement('style');css.textContent=`
#karaoke{display:none;padding:6px 16px 40px;max-width:980px;margin:0 auto}
body.kara #karaoke{display:block}
body.kara #ahora,body.kara #grilla,body.kara #b_letra{display:none}
#karaoke .ks{margin:22px 4px 6px;font-weight:800;font-size:13px;letter-spacing:.6px;text-transform:uppercase;display:flex;align-items:center;gap:8px;color:var(--txt2)}
#karaoke .ks b{width:10px;height:10px;border-radius:3px;display:inline-block}
#karaoke .kl{font-size:calc(26px*var(--esc));line-height:1.35;font-weight:600;padding:8px 12px;border-radius:14px;color:#c4cfe9;cursor:pointer;transition:opacity .2s,background .2s}
#karaoke .kl.ya{opacity:.4}
#karaoke .kl.act{background:var(--panel);box-shadow:0 0 0 1px var(--borde) inset;color:#7d8db5;font-size:calc(31px*var(--esc));font-weight:800}
#karaoke .kl.act .w.ya{color:var(--txt)}
#karaoke .kl.act .w.dicha{color:var(--oro2)}
#karaoke .kl.prox{color:var(--txt)}
#karaoke .kfin{text-align:center;color:var(--txt2);font-size:13px;margin-top:26px}
/* con acordes (en celeste, para no confundirlos con la palabra que se está cantando, en dorado): cada palabra es un bloque con su(s) acorde(s) arriba; el bloque toma el ancho mayor, así nada se encima */
#karaoke .kl.ac{display:flex;flex-wrap:wrap;align-items:flex-end;column-gap:.3em;row-gap:.15em}
#karaoke .kl.ac .b{display:inline-flex;flex-direction:column;align-items:flex-start}
#karaoke .kl.ac .c{display:flex;gap:.55em;min-height:1.2em;font-size:max(16px,.72em);line-height:1.2;font-weight:800;color:#5cc8ff;white-space:nowrap}
#karaoke .kl.act.ac .c{color:#7fd6ff}
/* líneas que cantan solo los coros: en lila, con una etiqueta "Coros" */
#karaoke .kl.kc{color:#cdb4ff}
#karaoke .kl.kc.prox{color:#e2d3ff}
#karaoke .kl.act.kc{color:#9d86cf}
#karaoke .kl.act.kc .w.ya{color:#eadfff}
#karaoke .kl .et{display:inline-block;font-size:max(11px,.42em);font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:#0b0f1c;background:#b48cff;border-radius:6px;padding:1px 7px;margin-right:.5em;vertical-align:middle}
#karaoke .kl.ac .et{align-self:flex-end;margin-bottom:.35em}
@media (max-width:600px){#karaoke .kl{font-size:calc(22px*var(--esc))}#karaoke .kl.act{font-size:calc(25px*var(--esc))}}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='karaoke';
const g=document.getElementById('grilla');g.parentNode.insertBefore(box,g);

// acordes de cada palabra: el que suena al empezar la línea y los que entran durante cada palabra
function acordesDePalabras(ln){
  const P=ln.p,res=P.map(()=>[]);let ultimo=null;
  P.forEach((p,j)=>{
    const hasta=j<P.length-1?P[j+1][0]:p[1];
    if(j===0){const a=acordeEn(p[0]+0.05)||acordeEn(p[0]);if(a){res[0].push(a[2]);ultimo=a[2];}}
    for(const a of ACORDES){if(a[0]>=(j===0?p[0]+0.05:p[0])&&a[0]<hasta&&a[2]!==ultimo){res[j].push(a[2]);ultimo=a[2];}}
  });
  return res;
}
let filas=[],palabras=[],modo=false,act=-2;
function construir(){
  box.innerHTML='';filas=[];palabras=[];let secPrev=null;
  D.letra.forEach((ln,k)=>{
    const s=seccionEn(ln.i+0.05);
    if(s&&s!==secPrev){const h=document.createElement('div');h.className='ks';h.innerHTML='<b style="background:'+color(s)+'"></b>';h.appendChild(document.createTextNode(s.n));box.appendChild(h);secPrev=s;}
    const d=document.createElement('div');d.className='kl'+(modo==='letra_ac'?' ac':'')+(ln.v==='c'?' kc':'');
    if(ln.v==='c'){const et=document.createElement('span');et.className='et';et.textContent='Coros';d.appendChild(et);}
    const ac=modo==='letra_ac'?acordesDePalabras(ln):null,ws=[];
    ln.p.forEach((p,j)=>{
      const w=document.createElement('span');w.className='w';w.textContent=p[2].trim();
      if(ac){const b=document.createElement('span');b.className='b';const c=document.createElement('span');c.className='c';
        ac[j].forEach(n=>{const x=document.createElement('span');x.textContent=n;c.appendChild(x);});
        b.appendChild(c);b.appendChild(w);d.appendChild(b);}
      else{d.appendChild(w);if(j<ln.p.length-1)d.appendChild(document.createTextNode(' '));}
      ws.push(w);
    });
    d.onclick=()=>irA(Math.max(0,ln.i-0.4));
    box.appendChild(d);filas.push(d);palabras.push(ws);
  });
  const fin=document.createElement('div');fin.className='kfin';fin.textContent='Fin de la letra';box.appendChild(fin);
  act=-2;
}
function lineaEn(t){let k=-1;for(let j=0;j<D.letra.length;j++){if(D.letra[j].i-0.6<=t)k=j;else break;}return k;}
function kPintar(){
  const t=ahora(),k=lineaEn(t);
  if(k!==act){
    filas.forEach((f,j)=>{f.classList.toggle('ya',j<k);f.classList.toggle('act',j===k);f.classList.toggle('prox',j===k+1);
      if(j!==k)palabras[j].forEach(e=>e.classList.remove('ya','dicha'));});
    act=k;const f=filas[Math.max(0,k)];
    if(f&&seguir){const alto=document.getElementById('fijo').getBoundingClientRect().bottom,r=f.getBoundingClientRect();
      window.scrollBy({top:r.top-alto-Math.max(40,(innerHeight-alto-170)*0.3),behavior:tocando?'smooth':'auto'});}
  }
  if(k>=0){const ln=D.letra[k];palabras[k].forEach((e,j)=>{const p=ln.p[j];e.classList.toggle('dicha',p[0]<=t&&t<p[1]);e.classList.toggle('ya',p[1]<=t);});}
}
const pintarOrig=pintar;
pintar=function(){const sg=seguir;if(modo)seguir=false;/* la grilla está oculta: que no mueva la pantalla */try{pintarOrig.apply(this,arguments);}finally{seguir=sg;}if(modo)kPintar();};
// al transponer se redibuja la grilla: con acordes, también la letra
const grillaOrig=grilla;
grilla=function(){grillaOrig.apply(this,arguments);if(modo==='letra_ac'){construir();kPintar();}};
const VISTAS=[['letra','Solo letra (coros)'],['letra_ac','Letra con acordes']];
VISTAS.slice().reverse().forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.insertBefore(o,sel.options[1]||null);});
// "Acordes y letra" (la grilla por compás) sobra: "Letra con acordes" la reemplaza
const vieja=[...sel.options].find(o=>o.value==='');if(vieja)vieja.remove();
function activar(v){modo=v;document.body.classList.toggle('kara',!!v);if(v){construir();kPintar();}}
const cambioOrig=sel.onchange;
sel.onchange=function(){
  if(sel.value==='letra'||sel.value==='letra_ac'){parte=null;try{mezclaDeParte();}catch(e){}
    try{localStorage.setItem('ipu_parte','__'+sel.value);}catch(e){}modo=false;grilla();activar(sel.value);}
  else{activar(false);cambioOrig.apply(this,arguments);}
};
let guardada=null;try{guardada=localStorage.getItem('ipu_parte');}catch(e){}
if(guardada==='__letra'||guardada==='__letra_ac'){sel.value=guardada.slice(2);activar(sel.value);}
else if(!parte){sel.value='letra_ac';activar('letra_ac');}
})();
