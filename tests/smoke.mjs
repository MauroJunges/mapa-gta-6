// Teste funcional leve: roda depois do deploy com `node tests/smoke.mjs`
const base = process.env.SITE || "https://maurojunges.github.io/mapa-gta-6/";
let fails = 0;
const check = (name, ok) => { console.log((ok ? "OK  " : "FALHA ") + name); if (!ok) fails++; };
const get = async (path) => { const r = await fetch(base + path); return { status: r.status, text: await r.text() }; };
const home = await get("");
check("página inicial responde 200", home.status === 200);
for (const id of ["search","filter","regionFilter","sectorFilter","chapterFilter","map","list","detailTitle","showAllBtn","shareBtn","visitedBtn"])
  check("componente #" + id + " presente", home.text.includes(`id="${id}"`));
check("Leaflet carregado", home.text.includes("leaflet"));
check("link de privacidade presente", home.text.includes("privacidade.html"));
const css = await get("styles.css");
check("CSS com altura garantida do mapa", css.text.includes("min-height:520px"));
const js = await get("app.js");
check("JS com busca sem acento", js.text.includes("normalize"));
let ptsText = (await get("points.json")).text;
if (!ptsText.trimStart().startsWith("[")) // Vercel busca os pontos do GitHub Pages
  ptsText = await (await fetch("https://maurojunges.github.io/mapa-gta-6/points.json")).text();
const pts = JSON.parse(ptsText);
check("3638 pontos", pts.length === 3638);
check("carro da Barbie presente", pts.some(p => p.name.includes("Barbie")));
check("todas as missões com passo a passo", pts.filter(p=>p.category==="missoes").every(p=>p.description.includes("\n1.")));
check("Billy no Thrillbilly Mud Club", pts.some(p=>p.id===149&&p.x===33.11&&p.y===57.5));
check("busca precomputada e lista em lote", js.text.includes("_search")&&js.text.includes("addLayers"));
check("gestos só no toque, rodinha livre no PC", js.text.includes('matchMedia("(pointer:coarse)")')&&js.text.includes("scrollWheelZoom:true")&&!js.text.includes("gestureHandling:false"));
check("coordenadas dentro do mapa", pts.every(p=>p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100));
check("link compartilhado abre no pino", js.text.includes('location.hash.match(/ponto=')&&js.text.includes("map.setView(latlng(p),3)"));
const showAll = js.text.slice(js.text.indexOf('"showAllBtn"'), js.text.indexOf('"showAllBtn"') + 200);
check("Mostrar todos não resseleciona o pino do link", !showAll.includes("location.hash")&&showAll.includes("selectedIds.clear()"));
check("visitado verde no pino e na lista", css.text.includes(".pinbtn.visited{background:#22c55e")&&css.text.includes(".card.visited"));
check("filtros em duas colunas no celular", css.text.includes(".controls{grid-template-columns:1fr 1fr!important;gap:12px!important}"));
check("filtros empilhados no celular", css.text.includes(".controls{display:grid;grid-template-columns:1fr;gap:10px}"));
check("grupo de pinos abre em leque com linhas", js.text.includes("spiderLegPolylineOptions")&&js.text.includes("spiderfyOnMaxZoom:true"));
check("ids únicos (link e visitado sem colisão)", new Set(pts.map(p=>p.id)).size===pts.length);
check("foto de região rotulada", js.text.includes("Foto de referência da região")&&pts.some(p=>p.photoScope==="regiao"));
const priv = await get("privacidade.html");
check("página de privacidade responde 200", priv.status === 200 && priv.text.includes("LGPD"));
console.log(fails ? `\n${fails} falha(s)` : "\nTudo certo");
process.exit(fails ? 1 : 0);
