// Teste funcional leve: roda depois do deploy com `node tests/smoke.mjs`
const base = process.env.SITE || "https://maurojunges.github.io/mapa-gta-6/";
let fails = 0;
const check = (name, ok) => { console.log((ok ? "OK  " : "FALHA ") + name); if (!ok) fails++; };
const get = async (path) => { const r = await fetch(base + path); return { status: r.status, text: await r.text() }; };
const home = await get("");
check("página inicial responde 200", home.status === 200);
for (const id of ["search","filter","regionFilter","sectorFilter","map","list","detailTitle","showAllBtn"])
  check("componente #" + id + " presente", home.text.includes(`id="${id}"`));
check("Leaflet carregado", home.text.includes("leaflet"));
check("link de privacidade presente", home.text.includes("privacidade.html"));
const css = await get("styles.css");
check("CSS com altura garantida do mapa", css.text.includes("min-height:520px"));
const js = await get("app.js");
check("JS com busca sem acento", js.text.includes("normalize"));
const pts = JSON.parse((await get("points.json")).text);
check("604 pontos", pts.length === 604);
check("todas as missões com passo a passo", pts.filter(p=>p.category==="missoes").every(p=>p.description.includes("\n1.")));
check("coordenadas dentro do mapa", pts.every(p=>p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100));
const priv = await get("privacidade.html");
check("página de privacidade responde 200", priv.status === 200 && priv.text.includes("LGPD"));
console.log(fails ? `\n${fails} falha(s)` : "\nTudo certo");
process.exit(fails ? 1 : 0);
