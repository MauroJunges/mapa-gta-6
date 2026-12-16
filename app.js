function chapterOf(p){const t=(p.description+' '+p.region).toLowerCase();const m=t.match(/cap[ií]tulo\s*([1-9])/);return m?Number(m[1]):1}
let POINTS=[];
const labels={missoes:"Missões",armas:"Armas",carros:"Carros",coletaveis:"Coletáveis",lugares:"Lugares",segredos:"Segredos",dinheiro:"Dinheiro",lojas:"Lojas e serviços",corridas:"Corridas",acrobacias:"Acrobacias",golfe:"Golfe",basquete:"Basquete",videogames:"Videogames",sinuca:"Sinuca",pesca:"Pesca",caca:"Caça e animais",academia:"Academia",tiro:"Estandes de tiro",gangues:"Operações de gangue",aeroportos:"Aeroportos",casas:"Casas seguras e garagens"};
let selected=null;const selectedIds=new Set();let listLimit=300;function resetLimit(){listLimit=300}
const visited=new Set(JSON.parse(localStorage.getItem("mapa-gta6-visited")||"[]"));
function saveVisited(){localStorage.setItem("mapa-gta6-visited",JSON.stringify([...visited]))}
function regionOf(p){const m={"Vice City e Vice Beach":"vice","Leonida Keys":"keys","Port Gellhorn e Kelly County":"gellhorn","Ambrosia":"ambrosia","Mount Kalaga e Lummox County":"kalaga","Leonard County (Belville e Waning Sands)":"leonard","Grassrivers, Hamlet e Mariana County":"grass"};return m[p.region]||"grass";}
const sectorBounds={vice:[38,36,65,62],keys:[8,74,44,91],gellhorn:[6,27,38,52],ambrosia:[30,27,44,45],kalaga:[13,7,56,27],grass:[9,45,44,74],leonard:[44,28,59,38],"":[6,7,65,91]};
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
 const sf=document.getElementById("sectorFilter").value;const ch=document.getElementById("chapterFilter").value;const vf=document.getElementById("visitedFilter").value;
 const words=q?q.split(/\s+/):[];
 return POINTS.filter(p=>(q||!f||p.category===f)&&(!rf||regionOf(p)===rf)&&(!sf||sectorOf(p,rf)===sf)&&(!ch||chapterOf(p)<=Number(ch))&&(!vf||(vf==="sim")===visited.has(p.id))&&words.every(w=>p._search.includes(w)));
}
function render(){updateProgress();
 layer.clearLayers();
 const list=document.getElementById("list");
 const all=visible();document.getElementById("resultCount").textContent=all.length+" ponto(s) encontrado(s)"+(document.getElementById("search").value.trim()?" em todas as categorias":"");
 document.getElementById("selCount").textContent=selectedIds.size?selectedIds.size+" selecionado(s): só eles aparecem no mapa.":"Nenhum selecionado: mostrando todos. Toque nos números da lista para marcar só alguns.";
 const markers=[],frag=document.createDocumentFragment();const shown=all.slice(0,listLimit);const markerPoints=shown.slice();if(selected&&!markerPoints.some(p=>String(p.id)===String(selected.id)))markerPoints.push(selected);
 shown.forEach((p,i)=>{
  const b=document.createElement("button");b.className="card"+(selectedIds.has(p.id)?" picked":"")+(visited.has(p.id)?" visited":"");b.dataset.id=p.id;
  b.innerHTML=`${selectedIds.has(p.id)?"☑":"☐"} ${i+1}. ${p.name}<small>${labels[p.category]} · ${p.region}${visited.has(p.id)?" · visitado":""}</small>`;
  frag.appendChild(b);
 });
 markerPoints.forEach(p=>{if(!selectedIds.size||selectedIds.has(p.id)){const i=all.indexOf(p);const icon=L.divIcon({className:"",html:`<div class="pinbtn${visited.has(p.id)?" visited":""}">${i>=0?i+1:"★"}</div>`,iconSize:[19,19],iconAnchor:[10,10]});markers.push(L.marker(latlng(p),{icon,title:p.name}).on("click",()=>toggleSelect(p)));}});
 layer.addLayers(markers);
 list.replaceChildren(frag);
 if(shown.length<all.length){const m=document.createElement("p");m.className="muted";m.textContent="Mostrando "+shown.length+" de "+all.length+". ";const b=document.createElement("button");b.type="button";b.id="moreBtn";b.textContent="Mostrar mais";b.onclick=()=>{listLimit+=300;render();};m.appendChild(b);frag.appendChild(m);list.replaceChildren(frag);}
 if(!all.length){list.innerHTML='<div class="empty"><p class="muted">Nenhum ponto encontrado com esses filtros.</p><button type="button" id="clearFiltersBtn">Limpar busca e filtros</button></div>';document.getElementById("clearFiltersBtn").onclick=resetAll;}
}
document.getElementById("list").addEventListener("click",e=>{
 const b=e.target.closest(".card");if(!b)return;
 const p=POINTS.find(x=>String(x.id)===b.dataset.id);if(!p)return;
 toggleSelect(p);
});
function toggleSelect(p){if(selectedIds.has(p.id)){selectedIds.delete(p.id);if(selected&&String(selected.id)===String(p.id))clearDetail();}else{selectedIds.add(p.id);select(p,true);}render();}
function clearDetail(){selected=null;if(location.hash)history.replaceState(null,"",location.pathname+location.search);document.getElementById("detailTitle").textContent="Selecione um ponto";document.getElementById("detailMeta").innerHTML="";document.getElementById("detailRegion").textContent="";document.getElementById("detailText").textContent="Os pontos marcados aparecem no mapa e na lista abaixo.";document.getElementById("detailSource").innerHTML="";document.getElementById("visitedBtn").hidden=true;document.getElementById("shareBtn").hidden=true;document.getElementById("detailPhoto").hidden=true;}
function select(p,scroll){
 selected=p;
 document.getElementById("detailTitle").textContent=p.name;
 document.getElementById("detailMeta").innerHTML=`<span class="badge">${labels[p.category]}</span><span class="badge">${p.confidence==="confirmado"?"Confirmado":"Especulação"}</span>`;
 document.getElementById("detailRegion").textContent=p.region;
 document.getElementById("detailText").textContent=p.description;
 document.getElementById("detailSource").innerHTML=p.sourceUrl?`<a href="${p.sourceUrl}" target="_blank" rel="noopener">Fonte</a>`:"";
 const btn=document.getElementById("visitedBtn");btn.hidden=false;document.getElementById("shareBtn").hidden=false;const ph=document.getElementById("detailPhoto");if(p.photo){ph.src=p.photo;ph.alt="Foto de "+p.name;ph.hidden=false}else ph.hidden=true;document.getElementById("detailSource").innerHTML+=(p.photo?(p.photoScope==="regiao"?" · Foto de referência da região":" · Foto do ponto"):"")+(p.photoCredit?` · Foto: ${p.photoCredit}`:"");history.replaceState(null,"","#ponto="+encodeURIComponent(p.id));
 btn.textContent=visited.has(p.id)?"Marcar como não visitado":"Marcar como visitado";
 if(scroll&&window.matchMedia("(max-width:900px)").matches)document.getElementById("detailPanel").scrollIntoView({behavior:"smooth",block:"start"});
}
document.getElementById("visitedBtn").addEventListener("click",()=>{if(!selected)return;visited.has(selected.id)?visited.delete(selected.id):visited.add(selected.id);saveVisited();render();select(selected);});
document.getElementById("showAllBtn").addEventListener("click",()=>{selectedIds.clear();clearDetail();resetLimit();render();});
const searchEl=document.getElementById("search"),clearBtn=document.getElementById("clearSearch");
let searchTimer;searchEl.addEventListener("input",()=>{clearBtn.hidden=!searchEl.value;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{resetLimit();render();},150);});
clearBtn.addEventListener("click",()=>{searchEl.value="";clearBtn.hidden=true;resetLimit();render();searchEl.focus();});
document.getElementById("filter").addEventListener("change",()=>{selectedIds.clear();clearDetail();resetLimit();render();});
document.getElementById("sectorFilter").addEventListener("change",()=>{selectedIds.clear();clearDetail();resetLimit();render();});
document.getElementById("regionFilter").addEventListener("change",e=>{selectedIds.clear();clearDetail();resetLimit();render();const b=sectorBounds[e.target.value];
 if(!e.target.value){map.fitBounds([[300,300],[760,760]]);return;}
 map.fitBounds([latlng({x:b[0],y:b[3]}),latlng({x:b[2],y:b[1]})]);});
function loadPoints(){const st=document.getElementById("loadStatus");st.hidden=false;st.innerHTML="Carregando pontos…";document.getElementById("resultCount").textContent="Carregando pontos…";
 fetch("https://maurojunges.github.io/mapa-gta-6/points.json?v=3662stockyardbalsero20261216").then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(d=>{POINTS=d;POINTS.forEach(p=>p._search=norm(p.name+" "+p.region+" "+labels[p.category]+" "+p.description));st.hidden=true;const m=location.hash.match(/ponto=([^&]+)/);if(m){const p=POINTS.find(x=>String(x.id)===decodeURIComponent(m[1]));if(p){selectedIds.add(p.id);select(p);render();map.setView(latlng(p),3);return;}}render();}).catch(()=>{st.hidden=false;st.innerHTML='Não foi possível carregar os pontos. <button type="button" id="retryLoad">Tentar de novo</button>';document.getElementById("retryLoad").onclick=loadPoints;document.getElementById("resultCount").textContent="Erro ao carregar os pontos.";});}
loadPoints();

document.getElementById('shareBtn').addEventListener('click',async()=>{if(!selected)return;const url='https://mapa-gta6.vercel.app/#ponto='+encodeURIComponent(selected.id);try{if(navigator.share)await navigator.share({title:selected.name,url});else{await navigator.clipboard.writeText(url);alert('Link copiado: '+url)}}catch(e){if(e&&e.name!=="AbortError")alert('Link do ponto: '+url)}});
document.getElementById('chapterFilter').addEventListener('change',()=>{selectedIds.clear();clearDetail();resetLimit();render();});
document.getElementById('visitedFilter').addEventListener('change',()=>{selectedIds.clear();clearDetail();resetLimit();render();});
function updateProgress(){const total=POINTS.length,done=POINTS.filter(p=>visited.has(p.id)).length;document.getElementById('progressText').textContent=`Progresso: ${done}/${total} (${total?Math.round(done/total*100):0}%)`;document.getElementById('progressFill').style.width=(total?done/total*100:0)+'%';const by={};POINTS.forEach(p=>{by[p.category]=by[p.category]||[0,0];by[p.category][1]++;if(visited.has(p.id))by[p.category][0]++});document.getElementById('progressCats').textContent=Object.entries(by).map(([c,v])=>`${labels[c]||c} ${v[0]}/${v[1]}`).join(' · ')}

function resetAll(){document.getElementById("search").value="";clearBtn.hidden=true;document.getElementById("filter").selectedIndex=0;document.getElementById("regionFilter").value="";document.getElementById("chapterFilter").value="";document.getElementById("sectorFilter").value="";document.getElementById("visitedFilter").value="";selectedIds.clear();clearDetail();resetLimit();render();map.fitBounds([[300,300],[760,760]]);window.scrollTo({top:0,behavior:"smooth"});}
document.getElementById("siteTitle").addEventListener("click",resetAll);

const progressBox=document.getElementById("progressBox");function toggleProgress(){const c=document.getElementById("progressCats");const open=c.style.display!=="block";c.style.display=open?"block":"none";progressBox.setAttribute("aria-expanded",String(open));}progressBox.addEventListener("click",toggleProgress);progressBox.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleProgress();}});
