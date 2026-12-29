import fs from 'node:fs';
import { categories, promptMethod, prompts } from './src/data/prompts.ts';

process.chdir(import.meta.dirname);

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const totalPrompts = prompts.length;
const canonicalUrl = 'https://carloslimadv.github.io/biblioteca-prompts-juridicos/';
const fontStylesheet =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Hanken+Grotesk:wght@400..700&display=swap';

const guideLinks = new Intl.ListFormat('pt-BR').format(
  promptMethod.guides.map((guide) => `<a href="${guide.url}" target="_blank" rel="noopener noreferrer">${guide.name}</a>`)
);

const filterChipsHtml = [{ id: 'all', label: 'Todos' }, ...categories]
  .map(
    ({ id, label }) => `
            <button class="chip" type="button" data-category-filter="${id}" aria-pressed="${id === 'all'}">${label}</button>`
  )
  .join('');

const promptCardHtml = (prompt, categoryLabel) => {
  const searchAttr = `${prompt.title} ${prompt.purpose} ${categoryLabel} ${prompt.needs.join(' ')} ${prompt.keywords}`;
  const needsList = prompt.needs.map((need) => `<li>${escapeHtml(need)}</li>`).join('');
  const folderNote = prompt.folder
    ? '<p class="folder-note">Funciona melhor no aplicativo de computador, com a pasta do caso aberta.</p>'
    : '';
  // Links antigos (#p13, por exemplo) continuam abrindo o prompt que absorveu aquele.
  const oldAnchors = prompt.replaces.map((id) => `<span id="${id}"></span>`).join('');

  return `
            <article id="${prompt.id}" class="prompt-card" data-search="${escapeHtml(searchAttr)}">${oldAnchors}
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
  .map(({ id, label }) => {
    const items = prompts.filter((prompt) => prompt.category === id);
    return `
          <section class="prompt-group" data-group="${id}" aria-labelledby="grupo-${id}">
            <h3 id="grupo-${id}"><span>${label}</span><small data-group-count>${items.length} prompt${items.length === 1 ? '' : 's'}</small></h3>
            ${items.map((prompt) => promptCardHtml(prompt, label)).join('')}
          </section>`;
  })
  .join('');

const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${totalPrompts} prompts jurídicos gratuitos em português, prontos para copiar e colar no Claude, no Gemini ou no ChatGPT. Para advogados que não entendem de IA." />
    <meta property="og:title" content="Prompts jurídicos para Claude, Gemini e ChatGPT" />
    <meta property="og:description" content="${totalPrompts} prompts prontos para o dia a dia do escritório: petições, prazos, clientes e gestão." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${canonicalUrl}previa.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#fafaf7" />
    <meta name="color-scheme" content="light" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="${fontStylesheet}" media="print" onload="this.media='all'" />
    <noscript><link rel="stylesheet" href="${fontStylesheet}" /></noscript>
    <link rel="icon" type="image/svg+xml" href="favicon.svg" />
    <link rel="icon" href="favicon.ico" />
    <title>Prompts jurídicos para Claude, Gemini e ChatGPT</title>
    <style>${fs.readFileSync('styles/global.css', 'utf8')}</style>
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
      <section class="hero">
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <h1>${totalPrompts} prompts jurídicos prontos para copiar.</h1>
            <p class="lead">Uma biblioteca gratuita para o dia a dia do escritório. Funciona no Claude, no Gemini e no ChatGPT. <mark>Não precisa entender de IA.</mark></p>
            <div class="hero-actions">
              <a class="button button-dark" href="#biblioteca">Ver os prompts</a>
              <a class="text-link" href="#como-usar">Como usar na sua IA</a>
            </div>
          </div>
          <ol class="steps">
            <li><span class="step-num">1</span><span><strong>Escolha o prompt da tarefa</strong>Petição, prazo, cliente ou gestão.</span></li>
            <li><span class="step-num">2</span><span><strong>Cole na sua IA e preencha</strong>Troque cada [preencher] pelo documento ou dado do caso.</span></li>
            <li><span class="step-num">3</span><span><strong>Revise antes de usar</strong>O prompt manda a IA marcar o que não conseguiu confirmar.</span></li>
          </ol>
        </div>
      </section>

      <section class="library" id="biblioteca" aria-labelledby="library-title">
        <div class="wrap library-inner">
          <div class="library-top">
            <h2 id="library-title">Os prompts</h2>
            <label class="search">
              <span>Buscar</span>
              <input id="prompt-search" type="search" placeholder="Ex.: inicial, prazo, WhatsApp" autocomplete="off" />
            </label>
          </div>
          <div class="chips" role="group" aria-label="Filtrar por assunto">${filterChipsHtml}
          </div>
          <p class="visually-hidden" id="results-count" aria-live="polite">${totalPrompts} prompts encontrados</p>
          <p class="empty-state" id="empty-state" hidden>Nenhum prompt encontrado. Tente outra palavra ou escolha um tema acima.</p>
          ${groupsHtml}
        </div>
      </section>

      <section class="how" id="como-usar" aria-labelledby="how-title">
        <div class="wrap">
          <h2 id="how-title">Escolha a sua IA</h2>
          <p class="how-lead">O texto do prompt é o mesmo nas três. Ele foi escrito primeiro para o Claude e segue também as orientações do Google e da OpenAI. Para uma tarefa só, cole na conversa, anexe os documentos e envie. Para lei e jurisprudência, use com a pesquisa na internet ligada.</p>
          <div class="how-grid">
            <article>
              <h3>Claude</h3>
              <p><strong>Para repetir a tarefa:</strong> crie um Projeto e salve o prompt nas instruções dele.</p>
              <p><strong>Para lei e julgados:</strong> toque em "+" e marque "Busca na web" (no iPhone, em Configurações, Capacidades). Se a opção não aparecer, o Claude pesquisa sozinho quando é útil.</p>
              <p><strong>Privacidade:</strong> em Configurações, Privacidade, desligue a opção de ajudar a melhorar os modelos de IA.</p>
            </article>
            <article>
              <h3>Gemini</h3>
              <p><strong>Para repetir a tarefa:</strong> em Personalizar, Habilidades, crie uma habilidade com o prompt e chame-a com "/". Ela substituiu os Gems nas contas pessoais.</p>
              <p><strong>Para lei e julgados:</strong> em Adicionar arquivos, escolha Deep Research. Abra os links do botão Fontes para conferir.</p>
              <p><strong>Privacidade:</strong> em Configurações, Histórico do Gemini, desmarque "Conteúdo do chat".</p>
            </article>
            <article>
              <h3>ChatGPT</h3>
              <p><strong>Para repetir a tarefa:</strong> crie um Projeto e salve o prompt nas instruções dele. Os GPTs personalizados foram descontinuados.</p>
              <p><strong>Para lei e julgados:</strong> toque em "+" e escolha a pesquisa na web.</p>
              <p><strong>Privacidade:</strong> em Configurações, Controles de dados, desligue "Melhorar o modelo para todo mundo".</p>
            </article>
          </div>
          <p class="how-note">Alguns prompts funcionam melhor com a pasta do caso aberta no computador. No Claude, isso se faz pelo Cowork, no aplicativo de computador (planos pagos).</p>
          <p class="how-note">Menus conferidos nas páginas de ajuda de cada empresa em ${promptMethod.reviewedOn}. Eles mudam com frequência e podem variar conforme o plano.</p>
        </div>
      </section>

      <section class="care" id="cuidados" aria-labelledby="care-title">
        <div class="wrap care-grid">
          <h2 id="care-title">A IA prepara. Quem assina é você.</h2>
          <ul>
            <li>Confira lei, jurisprudência, prazo e valor na fonte oficial antes de usar.</li>
            <li>Onde aparecer [CONFERIR EM FONTE OFICIAL], a IA não conseguiu confirmar. Citação sem essa marca também precisa ser conferida.</li>
            <li>Não envie dado de cliente sem necessidade. Antes de usar IA em um caso, informe o cliente e peça autorização por escrito, como orienta a Recomendação 001/2024 da OAB.</li>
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
    <script type="module">${fs.readFileSync('js/app.js', 'utf8')}</script>
  </body>
</html>
`;

fs.rmSync('dist', { recursive: true, force: true });
fs.cpSync('public', 'dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
console.log(`dist/index.html gerado com ${totalPrompts} prompts`);
