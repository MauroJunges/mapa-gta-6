let POINTS=[];

const labels={missoes:"Missões",armas:"Armas",carros:"Carros",coletaveis:"Coletáveis",lugares:"Lugares",segredos:"Segredos",dinheiro:"Dinheiro",lojas:"Lojas e serviços",outro:"Outro"};
let selected=null;const selectedIds=new Set();
const visited=new Set(JSON.parse(localStorage.getItem("mapa-gta6-visited")||"[]"));
function saveVisited(){localStorage.setItem("mapa-gta6-visited",JSON.stringify([...visited]))}
function regionOf(p){const r=(p.region+" "+p.name).toLowerCase();
 if(/vice city|vice beach|ocean beach|downtown|crosstown|stockyard|rockridge|balsero|salton|tequesta|little cuba|la perle|peacock|decor|southside|washington|waxman|vespucci|starfish|dalton|vice-dale/.test(r))return"vice";
 if(/key lento|leonida keys|permit|southwind|mile zero|catalan|shoeless|goose key/.test(r))return"keys";
 if(/port gellhorn|kelly|frogswater|starlet/.test(r))return"gellhorn";
 if(/ambrosia/.test(r))return"ambrosia";
 if(/mount kalaga|lummox|grayson|millport|bonanza|hyde|moreau|tallaloko/.test(r))return"kalaga";
 if(/belville|waning sands|leonard|evergreen|lake leonida/.test(r))return"leonard";
 if(/grassrivers|hamlet|watson|capri|mariana|pelican/.test(r))return"grass";
 return p.y>76?"keys":p.x>60&&p.y>38?"vice":p.y<26?"kalaga":p.x<38?"gellhorn":"grass";}
const sectorBounds={vice:[58,38,92,62],keys:[22,74,66,92],gellhorn:[14,26,44,52],ambrosia:[40,30,60,48],kalaga:[28,6,76,30],grass:[26,52,68,78],leonard:[56,20,92,42],"":[14,6,92,92]};
function sectorOf(p,rf){const b=sectorBounds[rf||regionOf(p)]||sectorBounds[""];const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;const dx=(p.x-cx)/((b[2]-b[0])/2),dy=(p.y-cy)/((b[3]-b[1])/2);
 if(Math.abs(dx)<0.34&&Math.abs(dy)<0.34)return"centro";
 return Math.abs(dy)>=Math.abs(dx)?(dy<0?"norte":"sul"):(dx<0?"oeste":"leste");}
function visible(){
 const q=document.getElementById("search").value.toLowerCase();
 const f=document.getElementById("filter").value;
 const rf=document.getElementById("regionFilter").value;
 const sf=document.getElementById("sectorFilter").value;
 return POINTS.filter(p=>(!f||p.category===f)&&(!rf||regionOf(p)===rf)&&(!sf||sectorOf(p,rf)===sf)&&(!q||(p.name+" "+p.region+" "+labels[p.category]).toLowerCase().includes(q)));
}
function render(){
 const pins=document.getElementById("pins");pins.innerHTML="";
 const list=document.getElementById("list");list.innerHTML="";
 const all=visible();
 document.getElementById("selCount").textContent=selectedIds.size?selectedIds.size+" selecionado(s): só eles aparecem no mapa.":"Nenhum selecionado: mostrando todos. Toque nos números da lista para marcar só alguns.";
 all.forEach((p,i)=>{
  const showPin=!selectedIds.size||selectedIds.has(p.id);
  const g=document.createElement("button");
  g.type="button";g.className="pinbtn"+(visited.has(p.id)?" visited":"");
  g.style.left=p.x+"%";g.style.top=p.y+"%";g.title=p.name;
  g.innerHTML=`<span>${i+1}</span>`;
  g.addEventListener("click",()=>select(p));if(showPin)pins.appendChild(g);
  const b=document.createElement("button");b.className="card"+(selectedIds.has(p.id)?" picked":"");
  b.innerHTML=`${selectedIds.has(p.id)?"☑":"☐"} ${i+1}. ${p.name}<small>${labels[p.category]} · ${p.region}${visited.has(p.id)?" · visitado":""}</small>`;
  b.addEventListener("click",()=>{selectedIds.has(p.id)?selectedIds.delete(p.id):selectedIds.add(p.id);select(p);render();});list.appendChild(b);
 });
 if(!all.length)list.innerHTML='<p class="muted">Nenhum ponto encontrado.</p>';
}
function select(p){
 selected=p;
 document.getElementById("detailTitle").textContent=p.name;
 document.getElementById("detailMeta").innerHTML=`<span class="badge">${labels[p.category]}</span><span class="badge">${p.confidence==="confirmado"?"Confirmado":"Especulação"}</span>`;
 document.getElementById("detailRegion").textContent=p.region;
 document.getElementById("detailText").textContent=p.description;
 document.getElementById("detailSource").innerHTML=p.sourceUrl?`<a href="${p.sourceUrl}" target="_blank" rel="noopener">Fonte</a>`:"";
 const btn=document.getElementById("visitedBtn");btn.hidden=false;
 btn.textContent=visited.has(p.id)?"Marcar como não visitado":"Marcar como visitado";
}
document.getElementById("visitedBtn").addEventListener("click",()=>{
 if(!selected)return;
 visited.has(selected.id)?visited.delete(selected.id):visited.add(selected.id);
 saveVisited();render();select(selected);
});
document.getElementById("showAllBtn").addEventListener("click",()=>{selectedIds.clear();render();});
document.getElementById("search").addEventListener("input",render);
document.getElementById("filter").addEventListener("change",render);
document.getElementById("sectorFilter").addEventListener("change",render);
const regionBounds={vice:[58,38,92,62],keys:[22,74,66,92],gellhorn:[14,26,44,52],ambrosia:[40,30,60,48],kalaga:[28,6,76,30],grass:[26,52,68,78],leonard:[56,20,92,42]};
document.getElementById("regionFilter").addEventListener("change",e=>{render();const b=regionBounds[e.target.value];
 if(!b){setZoom(1);mapWrap.scrollTo(0,0);return;}
 const w=mapWrap.clientWidth,h=mapWrap.clientHeight;const baseW=mapInner.offsetWidth/zoom;const baseH=mapInner.offsetHeight/zoom;
 const z=Math.max(1,Math.min(8,Math.min(w/(baseW*(b[2]-b[0])/100),h/(baseH*(b[3]-b[1])/100))));
 setZoom(z);mapWrap.scrollLeft=baseW*z*b[0]/100;mapWrap.scrollTop=baseH*z*b[1]/100;});
let zoom=1;const mapInner=document.getElementById("mapInner");const mapWrap=mapInner.parentElement;
function setZoom(z,cx,cy){const old=zoom;zoom=Math.min(20,Math.max(1,z));mapInner.style.width=(zoom*100)+"%";mapInner.style.setProperty("--zoom",zoom);
 if(cx!==undefined){const r=mapWrap.getBoundingClientRect();const px=(mapWrap.scrollLeft+cx-r.left)/old;const py=(mapWrap.scrollTop+cy-r.top)/old;mapWrap.scrollLeft=px*zoom-(cx-r.left);mapWrap.scrollTop=py*zoom-(cy-r.top);}}
document.getElementById("zoomIn").addEventListener("click",()=>setZoom(zoom*1.4));
document.getElementById("zoomOut").addEventListener("click",()=>setZoom(zoom/1.4));
document.getElementById("zoomReset").addEventListener("click",()=>setZoom(1));
let pinch=null;
mapWrap.addEventListener("touchstart",e=>{if(e.touches.length===2){pinch={d:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),z:zoom};}},{passive:true});
mapWrap.addEventListener("touchmove",e=>{if(pinch&&e.touches.length===2){e.preventDefault();const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);setZoom(pinch.z*d/pinch.d,(e.touches[0].clientX+e.touches[1].clientX)/2,(e.touches[0].clientY+e.touches[1].clientY)/2);}},{passive:false});
mapWrap.addEventListener("touchend",e=>{if(e.touches.length<2)pinch=null;});
mapWrap.addEventListener("wheel",e=>{if(e.ctrlKey){e.preventDefault();setZoom(zoom*(e.deltaY<0?1.15:0.87),e.clientX,e.clientY);}},{passive:false});


fetch("points.json").then(r=>r.json()).then(d=>{POINTS=d;render();if(POINTS[0])select(POINTS[0]);});
