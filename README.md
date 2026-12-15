# Prompt detalhado — Mapa GTA 6 (gtavihelper)

## O que é
Site público de fã, sem afiliação com a Rockstar, com mapa interativo de Leonida (GTA 6) e pinos de missões, itens e lugares para o jogador saber onde ir. Feito para compartilhar com amigos e amigos de amigos. Custo zero, sem domínio pago sem aprovação do dono (Mauro).

- Site principal: https://gtavihelper-mau-f1ae.vercel.app/
- Repositório: https://github.com/MauroJunges/mapa-gta-6
- GitHub Pages (pontos): https://maurojunges.github.io/mapa-gta-6/
- Fonte local: ~/workspace/mapa-gta-6-site/

## Arquitetura
- Site estático: index.html, styles.css, app.js, snow.js, points.json, privacidade.html, tests/smoke.mjs.
- Mapa Leaflet 1.9.4 com tiles do jogo (GTADB, CC BY 4.0, crédito no rodapé), self-hosted na Vercel, zoom 0–3, nítido até a rua.
- Pontos buscados do GitHub Pages (points.json com cache-bust; subir a versão ao mudar pontos).
- Deploy: push no GitHub, aguardar ~50s, redeploy na Vercel incluindo tiles (script ~/workspace/mapa-gta-6-tiles/redeploy.py), aguardar ~25s, rodar `node tests/smoke.mjs`. Só considerar pronto se o teste passar e avisar o resultado. Push no GitHub sozinho apaga os tiles da Vercel.
- Bibliotecas por CDN: Leaflet, GestureHandling, markercluster, fontes Baloo 2 + Nunito. Página de privacidade divulga serviços externos.

## Dados (points.json)
- 3.638 pontos. Cada ponto: id único e estável (nunca renumerar), nome, categoria, região, coordenadas x/y, descrição, confiança (confirmado/especulacao), fonte, foto opcional com crédito.
- Categorias: Missões, Armas, Carros, Coletáveis, Lugares, Segredos, Dinheiro, Lojas e serviços, Corridas, Acrobacias, Aeroportos, Casas seguras e garagens, Golfe, Basquete, Videogames, Sinuca, Pesca, Caça e animais, Academia, Estandes de tiro, Operações de gangue. Sem categoria genérica "Outro".
- Listas completas, nunca amostras. Conjuntos agrupados só quando não há localização individual publicada (ex.: Estudar animais 255).
- Tudo em pt-BR, mantendo nomes próprios do jogo. Descrições em passo a passo detalhado para missões ocultas e itens que precisem; pino de missão marca onde ela começa.
- Região calculada pela coordenada do pino, não pelo texto.
- Confiança honesta: descrição que pede "confirmar no jogo" é especulacao; confirmado só com fonte forte.
- Foto só do próprio ponto, com crédito e licença (Open GTA 6 Map, CC BY 4.0). Nunca foto de referência da região: foto errada é pior que foto nenhuma.
- Nomes repetidos ganham numeração (ex.: Fragmento de meteorito 3/210).
- Veículo que não é carro chama "Veículo raro", não "Carro raro".
- Correção relatada pelo jogador no jogo vence qualquer guia.

## Interface e usabilidade
- Visual Natal anime fofinho, mapa estilo mapa do jogo no PlayStation, não imagem real.
- Celular: pinça para zoom até a rua sem distorcer; um dedo rola a página, dois movem o mapa. PC: zoom com scroll do mouse.
- Pinos sempre pequenos e visíveis em qualquer zoom; agrupamento em leque ao clicar, sem grupo desenhado embaixo.
- Filtros combináveis de categoria, região, capítulo e setor; trocar filtro limpa seleção e detalhe. Filtros sem sobreposição: 2 colunas no celular, 4 no PC, altura fixa.
- Busca que ignora acentos, busca nome, região, categoria e descrição, com contagem de resultados.
- Lista mostra todos os itens filtrados mesmo com pinos agrupados; seleção múltipla; detalhe só com ponto selecionado e some ao deselecionar.
- Visitado muda de cor: pino verde vivo e card verde claro.
- Progresso 100% por categoria a partir dos visitados, salvo só no navegador do visitante (localStorage, chave mapa-gta6-visited, nunca mudar a chave nem renumerar ids).
- Compartilhar ponto gera link #ponto=<id> que abre com pino selecionado, detalhe aberto e mapa centralizado.
- Título sem pisca-piscas por cima; texto do detalhe legível, com contraste.
- Easter egg: Papai Noel clicável no canto, evento aleatório a cada clique com som e animação correspondentes à mensagem.
- Rodapé: crédito dos tiles GTADB CC BY 4.0, site de fã sem afiliação, posições aproximadas, "Site criado com ajuda de IA; pode conter erros, confira no jogo.", link de privacidade.

## Privacidade e LGPD
- Sem cadastro, sem dados pessoais identificáveis, sem cookies de rastreamento, sem anúncios, sem banco de dados de usuários. Contagem de visitas pelo Vercel Analytics (grátis, sem cookies, só números agregados), divulgada na página de privacidade.
- Progresso só no aparelho do visitante; atualizações do site não apagam o progresso.
- Página privacidade.html explica isso e os serviços externos (hospedagem, fontes, fotos).

## Regras de trabalho
- Melhorias que o agente vê: fazer direto, publicar e testar, sem pedir permissão a cada uma. Parar para perguntar só se envolver custo, apagar algo ou mudar o rumo do site.
- Depois de cada alteração/deploy: rodar o teste automatizado e só dizer pronto se passar, avisando o resultado.
- Revisar item por item, não só por regras em massa. Não entregar erro para o dono caçar por print.
- Em tarefa longa: barra de progresso e avisar quando estiver pronto.
- Ser honesto sobre o que é especulação, aproximado ou incompleto. Nunca inventar localização, foto ou confirmação.
- Não recriar site local/Space; melhorias só no site público.

