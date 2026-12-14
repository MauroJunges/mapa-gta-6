function chapterOf(p){const t=(p.description+' '+p.region).toLowerCase();const m=t.match(/cap[ií]tulo\s*([1-9])/);return m?Number(m[1]):1}
let POINTS=[];
let coordinateRegionById=new Map();
const regionNames={vice:"Vice City e Vice Beach",keys:"Leonida Keys",gellhorn:"Port Gellhorn e Kelly County",ambrosia:"Ambrosia",kalaga:"Mount Kalaga e Lummox County",grass:"Grassrivers, Hamlet e Mariana County",leonard:"Leonard County (Belville e Waning Sands)"};
const regionCodes=new Map(Object.entries(regionNames).map(([code,name])=>[name,code]));
const labels={missoes:"Missões",armas:"Armas",carros:"Carros",coletaveis:"Coletáveis",lugares:"Lugares",segredos:"Segredos",dinheiro:"Dinheiro",lojas:"Lojas e serviços",corridas:"Corridas",acrobacias:"Acrobacias",golfe:"Golfe",basquete:"Basquete",videogames:"Videogames",sinuca:"Sinuca",pesca:"Pesca",caca:"Caça e animais",academia:"Academia",tiro:"Estandes de tiro",gangues:"Operações de gangue",aeroportos:"Aeroportos",casas:"Casas seguras e garagens"};
let selected=null;const selectedIds=new Set();
const visited=new Set(JSON.parse(localStorage.getItem("mapa-gta6-visited")||"[]"));
function saveVisited(){localStorage.setItem("mapa-gta6-visited",JSON.stringify([...visited]))}
function coordinateFallback(p){return p.y>76?"keys":p.y<26?"kalaga":p.x>60&&p.y>38?"vice":p.x<38?"gellhorn":"grass";}
function inferCoordinateRegions(points){
 const refs=points.map(p=>({p,code:regionCodes.get(p.region)})).filter(x=>x.code);
 const result=new Map(),k=3;
 for(const p of points){
  const nearest=[];
  for(const q of refs){
   if(q.p.id===p.id)continue;
   const dx=Number(q.p.x)-Number(p.x),dy=Number(q.p.y)-Number(p.y),d=dx*dx+dy*dy;
   let i=0;while(i<nearest.length&&nearest[i].d<=d)i++;
   if(i<k){nearest.splice(i,0,{code:q.code,d});if(nearest.length>k)nearest.pop();}
  }
  const scores=new Map();
  for(const n of nearest)scores.set(n.code,(scores.get(n.code)||0)+1/(Math.sqrt(n.d)+.05));
  const winner=[...scores].sort((a,b)=>b[1]-a[1])[0]?.[0];
  if(winner)result.set(p.id,winner);
 }
 return result;
}
function regionOf(p){return coordinateRegionById.get(p.id)||coordinateFallback(p)}
function regionLabel(p){return regionNames[regionOf(p)]||p.region}
const sectorBounds={vice:[58,38,92,62],keys:[22,74,66,92],gellhorn:[14,26,44,52],ambrosia:[40,30,60,48],kalaga:[28,6,76,30],grass:[26,52,68,78],leonard:[56,20,92,42],"":[14,6,92,92]};
function sectorOf(p,rf){const b=sectorBounds[rf||regionOf(p)]||sectorBounds[""];const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;const dx=(p.x-cx)/((b[2]-b[0])/2),dy=(p.y-cy)/((b[3]-b[1])/2);
 if(Math.abs(dx)<0.34&&Math.abs(dy)<0.34)return"centro";
 return Math.abs(dy)>=Math.abs(dx)?(dy<0?"norte":"sul"):(dx<0?"oeste":"leste");}
const map=L.map("map",{crs:L.extend({},L.CRS.Simple,{transformation:new L.Transformation(1,0,-1,1024)}),minZoom:0,maxZoom:6,zoomSnap:.25,attributionControl:false,gestureHandling:window.matchMedia("(pointer:coarse)").matches,scrollWheelZoom:true,gestureHandlingOptions:{text:{touch:"Use dois dedos para mover o mapa",scroll:"Use Ctrl + rolagem para aproximar",scrollMac:"Use \u2318 + rolagem para aproximar"}}});
const bounds=[[0,0],[1024,1024]];
const Tiles=L.TileLayer.extend({getTileUrl(c){return `tiles/${c.z}/${c.z},${c.y},${c.x}.jpg`;}});
new Tiles("",{tileSize:256,bounds,noWrap:true,maxNativeZoom:3,errorTileUrl:"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}).addTo(map);
map.fitBounds([[300,300],[760,760]]);setTimeout(()=>{map.invalidateSize();map.fitBounds([[300,300],[760,760]]);},300);
const layer=L.markerClusterGroup({maxClusterRadius:55,spiderfyOnMaxZoom:true,zoomToBoundsOnClick:true,spiderLegPolylineOptions:{weight:1.5,color:"#ff4fa3",opacity:.7},showCoverageOnHover:false,iconCreateFunction:c=>L.divIcon({className:"",html:`<div class="clusterpin">${c.getChildCount()}</div>`,iconSize:[34,34],iconAnchor:[17,17]})}).addTo(map);
function latlng(p){const gx=(p.x-52)*210,gy=(52-p.y)*210;return[(gy+16384)/32,(gx+16384)/32]}
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function visible(){
 const q=norm(document.getElementById("search").value.trim());
 const f=document.getElementById("filter").value;
 const rf=document.getElementById("regionFilter").value;
 const sf=document.getElementById("sectorFilter").value;const ch=document.getElementById("chapterFilter").value;
 const words=q?q.split(/\s+/):[];
 return POINTS.filter(p=>(!f||p.category===f)&&(!rf||regionOf(p)===rf)&&(!sf||sectorOf(p,rf)===sf)&&(!ch||chapterOf(p)<=Number(ch))&&words.every(w=>p._search.includes(w)));
}
function render(){updateProgress();
 layer.clearLayers();
 const list=document.getElementById("list");
 const all=visible();document.getElementById("resultCount").textContent=all.length+" ponto(s) encontrado(s)";
 document.getElementById("selCount").textContent=selectedIds.size?selectedIds.size+" selecionado(s): só eles aparecem no mapa.":"Nenhum selecionado: mostrando todos. Toque nos números da lista para marcar só alguns.";
 const markers=[],frag=document.createDocumentFragment();
 all.forEach((p,i)=>{
  if(!selectedIds.size||selectedIds.has(p.id)){
   const icon=L.divIcon({className:"",html:`<div class="pinbtn${visited.has(p.id)?" visited":""}">${i+1}</div>`,iconSize:[19,19],iconAnchor:[10,10]});
   markers.push(L.marker(latlng(p),{icon,title:p.name}).on("click",()=>select(p)));
  }
  const b=document.createElement("button");b.className="card"+(selectedIds.has(p.id)?" picked":"")+(visited.has(p.id)?" visited":"");b.dataset.id=p.id;
  b.innerHTML=`${selectedIds.has(p.id)?"☑":"☐"} ${i+1}. ${p.name}<small>${labels[p.category]} · ${regionLabel(p)}${visited.has(p.id)?" · visitado":""}</small>`;
  frag.appendChild(b);
 });
 layer.addLayers(markers);
 list.replaceChildren(frag);
 if(!all.length)list.innerHTML='<p class="muted">Nenhum ponto encontrado.</p>';
}
document.getElementById("list").addEventListener("click",e=>{
 const b=e.target.closest(".card");if(!b)return;
 const p=POINTS.find(x=>x.id===Number(b.dataset.id));if(!p)return;
 if(selectedIds.has(p.id)){selectedIds.delete(p.id);clearDetail();}else{selectedIds.add(p.id);select(p);}
 render();
});
function clearDetail(){selected=null;if(location.hash)history.replaceState(null,"",location.pathname+location.search);document.getElementById("detailTitle").textContent="Selecione um ponto";document.getElementById("detailMeta").innerHTML="";document.getElementById("detailRegion").textContent="";document.getElementById("detailText").textContent="Os pontos marcados aparecem no mapa e na lista abaixo.";document.getElementById("detailSource").innerHTML="";document.getElementById("visitedBtn").hidden=true;document.getElementById("shareBtn").hidden=true;document.getElementById("detailPhoto").hidden=true;}
function select(p){
 selected=p;
 document.getElementById("detailTitle").textContent=p.name;
 document.getElementById("detailMeta").innerHTML=`<span class="badge">${labels[p.category]}</span><span class="badge">${p.confidence==="confirmado"?"Confirmado":"Especulação"}</span>`;
 document.getElementById("detailRegion").textContent=regionLabel(p);
 document.getElementById("detailText").textContent=p.description;
 document.getElementById("detailSource").innerHTML=p.sourceUrl?`<a href="${p.sourceUrl}" target="_blank" rel="noopener">Fonte</a>`:"";
 const btn=document.getElementById("visitedBtn");btn.hidden=false;document.getElementById("shareBtn").hidden=false;const ph=document.getElementById("detailPhoto");if(p.photo){ph.src=p.photo;ph.hidden=false}else ph.hidden=true;document.getElementById("detailSource").innerHTML+=(p.photo?(p.photoScope==="regiao"?" · Foto de referência da região":" · Foto do ponto"):"")+(p.photoCredit?` · Foto: ${p.photoCredit}`:"");history.replaceState(null,"","#ponto="+p.id);
 btn.textContent=visited.has(p.id)?"Marcar como não visitado":"Marcar como visitado";
}
document.getElementById("visitedBtn").addEventListener("click",()=>{if(!selected)return;visited.has(selected.id)?visited.delete(selected.id):visited.add(selected.id);saveVisited();render();select(selected);});
document.getElementById("showAllBtn").addEventListener("click",()=>{selectedIds.clear();clearDetail();render();});
const searchEl=document.getElementById("search"),clearBtn=document.getElementById("clearSearch");
let searchTimer;searchEl.addEventListener("input",()=>{clearBtn.hidden=!searchEl.value;clearTimeout(searchTimer);searchTimer=setTimeout(render,150);});
clearBtn.addEventListener("click",()=>{searchEl.value="";clearBtn.hidden=true;render();searchEl.focus();});
document.getElementById("filter").addEventListener("change",()=>{selectedIds.clear();clearDetail();render();});
document.getElementById("sectorFilter").addEventListener("change",()=>{selectedIds.clear();clearDetail();render();});
document.getElementById("regionFilter").addEventListener("change",e=>{selectedIds.clear();clearDetail();render();const b=sectorBounds[e.target.value];
 if(!e.target.value){map.fitBounds([[300,300],[760,760]]);return;}
 map.fitBounds([latlng({x:b[0],y:b[3]}),latlng({x:b[2],y:b[1]})]);});
fetch("https://maurojunges.github.io/mapa-gta-6/points.json?v=pins-fotos-28").then(r=>r.json()).then(d=>{POINTS=d;coordinateRegionById=inferCoordinateRegions(POINTS);POINTS.forEach(p=>p._search=norm(p.name+" "+regionLabel(p)+" "+labels[p.category]+" "+p.description));render();const m=location.hash.match(/ponto=([^&]+)/);if(m){const p=POINTS.find(x=>String(x.id)===decodeURIComponent(m[1]));if(p){selectedIds.add(p.id);select(p);render();map.setView(latlng(p),3);}}
});

document.getElementById('shareBtn').addEventListener('click',async()=>{if(!selected)return;const url=location.origin+location.pathname+'#ponto='+encodeURIComponent(selected.id);if(navigator.share)await navigator.share({title:selected.name,url});else{await navigator.clipboard.writeText(url);alert('Link copiado: '+url)}});
document.getElementById('chapterFilter').addEventListener('change',()=>{selectedIds.clear();clearDetail();render();});
function updateProgress(){const total=POINTS.length,done=POINTS.filter(p=>visited.has(p.id)).length;document.getElementById('progressText').textContent=`Progresso: ${done}/${total} (${total?Math.round(done/total*100):0}%)`;document.getElementById('progressFill').style.width=(total?done/total*100:0)+'%';const by={};POINTS.forEach(p=>{by[p.category]=by[p.category]||[0,0];by[p.category][1]++;if(visited.has(p.id))by[p.category][0]++});document.getElementById('progressCats').textContent=Object.entries(by).map(([c,v])=>`${labels[c]||c} ${v[0]}/${v[1]}`).join(' · ')}
