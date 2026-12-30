import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { normalize } from './js/app.js';
import { categories, promptMethod, prompts } from './src/data/prompts.ts';

export const canonicalUrl = 'https://carloslimadv.github.io/biblioteca-prompts-juridicos/';

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => htmlEntities[char]);

const minifyCss = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>+~])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();

const minifyHtml = (html) => {
  const preserved = [];
  const tokenized = html.replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/g, (match) => {
    preserved.push(match);
    return `\u0000${preserved.length - 1}\u0000`;
  });
  const compact = tokenized.replace(/>\s+</g, '><').replace(/\n\s+/g, '\n').trim();
  return compact.replace(/\u0000(\d+)\u0000/g, (_, index) => preserved[Number(index)]);
};

export function renderHtml() {
  const totalPrompts = prompts.length;
  const fontStylesheet =
    'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Hanken+Grotesk:wght@400..700&display=swap';

  const byCategory = new Map(categories.map(({ id }) => [id, []]));
  for (const prompt of prompts) byCategory.get(prompt.category).push(prompt);

  const guideLinks = new Intl.ListFormat('pt-BR').format(
    promptMethod.guides.map((guide) => `<a href="${guide.url}" target="_blank" rel="noopener noreferrer">${guide.name}</a>`),
  );

  const themesHtml = [{ id: 'all', label: 'Todos os temas' }, ...categories]
    .map(({ id, label }) => {
      const count = id === 'all' ? totalPrompts : byCategory.get(id).length;
      return `<button class="theme" type="button" data-category-filter="${id}" aria-pressed="${id === 'all'}"><span>${label}</span> <span class="theme-count" data-theme-count>${count}</span></button>`;
    })
    .join('');

  const promptCardHtml = (prompt) => {
    // O espaço antes de cada palavra faz a busca casar só com o começo dela.
    const searchAttr = ` ${normalize(`${prompt.title} ${prompt.purpose} ${prompt.needs.join(' ')} ${prompt.keywords}`)}`;
    const needsList = prompt.needs.map((need) => `<li>${escapeHtml(need)}</li>`).join('');
    const folderNote = prompt.folder
      ? '<p class="folder-note">Funciona melhor no aplicativo de computador, com a pasta do caso aberta.</p>'
      : '';
    // Links antigos (#p13, por exemplo) continuam abrindo o prompt que absorveu aquele.
    const oldAnchors = prompt.replaces.map((id) => `<span id="${id}"></span>`).join('');

    return `<article id="${prompt.id}" class="prompt-card" data-search="${escapeHtml(searchAttr)}">${oldAnchors}
              <details>
                <summary>
                  <span class="prompt-title">${escapeHtml(prompt.title)}</span>
                  <span class="prompt-purpose">${escapeHtml(prompt.purpose)}</span>
                  <span class="prompt-toggle" aria-hidden="true">+</span>
                </summary>
                <div class="prompt-body">
                  <div class="prompt-needs">
                    ${folderNote}
                    <p class="needs-title">Tenha em mãos</p>
                    <ul>${needsList}</ul>
                  </div>
                  <details class="prompt-text">
                    <summary>Ver o texto do prompt</summary>
                    <pre>${escapeHtml(prompt.prompt)}</pre>
                  </details>
                </div>
              </details>
              <button class="copy-button" type="button" data-copy-prompt><span data-copy-label>Copiar</span><span class="visually-hidden"> o prompt ${escapeHtml(prompt.title)}</span></button>
              <p class="copy-status" role="status"></p>
            </article>`;
  };

  const groupsHtml = categories
    .map(
      ({ id, label }) => `<section class="prompt-group" data-group="${id}" aria-labelledby="grupo-${id}">
            <h3 id="grupo-${id}">${label}</h3>
            ${byCategory.get(id).map(promptCardHtml).join('')}
          </section>`,
    )
    .join('');

  const css = minifyCss(fs.readFileSync(new URL('styles/global.css', import.meta.url), 'utf8'));
  const js = fs.readFileSync(new URL('js/app.js', import.meta.url), 'utf8');
  const ogTitle = 'Prompts jurídicos para Claude, Gemini e ChatGPT';
  const ogDescription = `${totalPrompts} prompts prontos para o dia a dia do escritório: petições, prazos, clientes e gestão.`;

  const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${totalPrompts} prompts jurídicos gratuitos em português, prontos para copiar e colar no Claude, no Gemini ou no ChatGPT. Para advogados que não entendem de IA." />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${ogTitle}" />
    <meta property="og:description" content="${ogDescription}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${canonicalUrl}previa.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${ogTitle}" />
    <meta name="twitter:description" content="${ogDescription}" />
    <meta name="twitter:image" content="${canonicalUrl}previa.png" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="color-scheme" content="light" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="${fontStylesheet}" media="print" onload="this.media='all'" />
    <noscript><link rel="stylesheet" href="${fontStylesheet}" /></noscript>
    <link rel="icon" type="image/svg+xml" href="favicon.svg" />
    <link rel="icon" href="favicon.ico" />
    <title>${ogTitle}</title>
    <style>${css}</style>
  </head>
  <body>
    <a class="skip-link" href="#biblioteca">Ir para os prompts</a>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand" href="#topo">Prompts jurídicos</a>
        <nav class="nav" aria-label="Navegação principal">
          <a href="#biblioteca">Prompts</a>
          <a href="#como-usar">Como usar</a>
          <a href="#cuidados">Cuidados</a>
        </nav>
      </div>
    </header>
    <main id="topo">
      <section class="opening">
        <div class="wrap">
          <h1>${totalPrompts} prompts jurídicos prontos para copiar</h1>
          <p class="lead">Ache a tarefa, copie o texto e cole no Claude, no Gemini ou no ChatGPT. É gratuito, e você não precisa entender de IA. <a href="#exemplo">Veja um exemplo</a></p>
        </div>
      </section>

      <section class="library" id="biblioteca" aria-labelledby="library-title">
        <div class="wrap">
          <h2 class="visually-hidden" id="library-title">Prompts</h2>
          <label class="search">
            <span>O que você precisa fazer?</span>
            <input id="prompt-search" type="search" placeholder="Ex.: contestação, prazo, WhatsApp" autocomplete="off" />
          </label>
          <p class="visually-hidden" id="results-count" aria-live="polite">${totalPrompts} prompts encontrados</p>
          <div class="library-grid">
            <div class="themes" role="group" aria-label="Filtrar por tema">${themesHtml}</div>
            <div class="list" id="lista">
              <p class="empty-state" id="empty-state" hidden>Nenhum prompt encontrado. Tente outra palavra ou escolha um tema.</p>
              ${groupsHtml}
            </div>
          </div>
        </div>
      </section>

      <section class="how" id="como-usar" aria-labelledby="how-title">
        <div class="wrap how-grid">
          <div>
            <h2 id="how-title">Como usar</h2>
            <ol class="steps">
              <li>Copie o prompt da tarefa e cole na conversa com a sua IA.</li>
              <li>Troque cada [preencher] pelo dado do caso. Para documentos, escreva “anexo” e envie o arquivo junto. O que você não tiver pode ficar como está.</li>
              <li>Leia o resultado e confira o que a IA marcou como não confirmado.</li>
            </ol>
          </div>
          <figure class="example" id="exemplo">
            <figcaption>Exemplo fictício e resumido, com o prompt <a href="#p6">Leitura de intimação</a></figcaption>
            <div class="example-part">
              <h3>Você preenche</h3>
              <p><strong>Texto completo da intimação:</strong> “Intime-se a parte autora para juntar comprovante de residência atualizado, em 15 dias, sob pena de indeferimento da inicial.”</p>
              <p><strong>Data em que foi publicada ou aberta:</strong> [preencher]</p>
            </div>
            <div class="example-part">
              <h3>A IA devolve</h3>
              <p><strong>O que fazer:</strong> juntar comprovante de residência atualizado.</p>
              <p><strong>Prazo:</strong> 15 dias, como diz a intimação. Não calculei o último dia, porque falta a data da publicação.</p>
              <p><strong>Se nada for feito:</strong> a inicial pode ser indeferida.</p>
              <p><strong>Confira antes de usar:</strong> feriado local e suspensão de prazo. [CONFERIR EM FONTE OFICIAL]</p>
            </div>
          </figure>
        </div>
      </section>

      <section class="tools" id="sua-ia" aria-labelledby="tools-title">
        <div class="wrap">
          <h2 id="tools-title">Onde fica cada coisa na sua IA</h2>
          <p class="section-lead">O prompt é o mesmo nas três. Para lei e jurisprudência, use com a pesquisa na internet ligada.</p>
          <table role="table">
            <thead role="rowgroup">
              <tr role="row"><td role="cell"></td><th role="columnheader" scope="col">Repetir a tarefa</th><th role="columnheader" scope="col">Pesquisar lei e julgados</th><th role="columnheader" scope="col">Proteger as conversas</th></tr>
            </thead>
            <tbody role="rowgroup">
              <tr role="row">
                <th role="rowheader" scope="row">Claude</th>
                <td role="cell" data-label="Repetir a tarefa">Crie um Projeto e salve o prompt nas instruções dele.</td>
                <td role="cell" data-label="Pesquisar lei e julgados">Toque em “+” e marque “Busca na web”. No iPhone, fica em Configurações, Capacidades. Se a opção não aparecer, o Claude pesquisa sozinho quando é útil.</td>
                <td role="cell" data-label="Proteger as conversas">Em Configurações, Privacidade, desligue a opção de ajudar a melhorar os modelos de IA.</td>
              </tr>
              <tr role="row">
                <th role="rowheader" scope="row">Gemini</th>
                <td role="cell" data-label="Repetir a tarefa">Em Personalizar, Habilidades, crie uma habilidade com o prompt e chame-a com “/”. Ela substituiu os Gems nas contas pessoais.</td>
                <td role="cell" data-label="Pesquisar lei e julgados">Em Adicionar arquivos, escolha Deep Research. Abra os links do botão Fontes para conferir.</td>
                <td role="cell" data-label="Proteger as conversas">Em Configurações, Histórico do Gemini, desmarque “Conteúdo do chat”.</td>
              </tr>
              <tr role="row">
                <th role="rowheader" scope="row">ChatGPT</th>
                <td role="cell" data-label="Repetir a tarefa">Crie um Projeto e salve o prompt nas instruções dele. Os GPTs personalizados foram descontinuados.</td>
                <td role="cell" data-label="Pesquisar lei e julgados">Toque em “+” e escolha a pesquisa na web.</td>
                <td role="cell" data-label="Proteger as conversas">Em Configurações, Controles de dados, desligue “Melhorar o modelo para todo mundo”.</td>
              </tr>
            </tbody>
          </table>
          <p class="note">Alguns prompts funcionam melhor com a pasta do caso aberta no computador. No Claude, isso se faz pelo Cowork, no aplicativo de computador (planos pagos).</p>
          <p class="note">Menus conferidos nas páginas de ajuda de cada empresa em ${promptMethod.reviewedOn}. Eles mudam com frequência e podem variar conforme o plano.</p>
        </div>
      </section>

      <section class="care" id="cuidados" aria-labelledby="care-title">
        <div class="wrap care-grid">
          <h2 id="care-title">Antes de usar o resultado</h2>
          <ul>
            <li>Confira lei, jurisprudência, prazo e valor na fonte oficial. A responsabilidade pelo texto é de quem assina.</li>
            <li>Onde aparecer [CONFERIR EM FONTE OFICIAL], a IA não conseguiu confirmar. Citação sem essa marca também precisa ser conferida.</li>
            <li>Conteúdo para redes passa pelo Provimento 205/2021 da OAB.</li>
          </ul>
        </div>
      </section>
    </main>
    <footer class="site-footer">
      <div class="wrap footer-row">
        <span class="brand brand-light">Prompts jurídicos</span>
        <nav aria-label="Links do projeto">
          <a href="https://henriquesantana.adv.br/" target="_blank" rel="noopener noreferrer">Site do autor</a>
          <a href="https://www.instagram.com/henriquesantana.adv/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.buymeacoffee.com/carloslimadv" target="_blank" rel="noopener noreferrer">Apoiar o projeto</a>
          <a href="https://github.com/carloslimadv/biblioteca-prompts-juridicos" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
        <p class="footer-note">Por Carlos Henrique Santana Lima. Prompts sob a licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Material de apoio gratuito. Revisão humana obrigatória antes de qualquer uso profissional. Prompts revistos em ${promptMethod.reviewedOn} segundo as orientações oficiais de ${guideLinks}.</p>
      </div>
    </footer>
    <script type="module">${js}</script>
  </body>
</html>`;

  return minifyHtml(html);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.chdir(import.meta.dirname);
  fs.rmSync('dist', { recursive: true, force: true });
  fs.cpSync('public', 'dist', { recursive: true });
  fs.writeFileSync('dist/index.html', renderHtml());
  fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${canonicalUrl}sitemap.xml\n`);
  fs.writeFileSync(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${canonicalUrl}</loc></url>\n</urlset>\n`,
  );
  console.log(`dist/index.html gerado com ${prompts.length} prompts`);
}
