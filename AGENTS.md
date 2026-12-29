# Guia do repositório para agentes de IA

Biblioteca pública de prompts jurídicos em pt-BR, publicada em https://carloslimadv.github.io/biblioteca-prompts-juridicos/. Público: advogados que não entendem de IA. Prefira sempre a forma mais simples e sem rótulos técnicos.

## Como funciona

`npm run build` lê os prompts, o CSS e o JavaScript e gera uma única página, `dist/index.html`. Não há dependências para instalar; basta o Node indicado em `package.json`.

| Arquivo | Para que serve |
| --- | --- |
| `src/data/prompts.ts` | Prompts, temas, regras comuns e montagem do texto (`buildPrompt`). A ordem de `catalog` é a ordem da página |
| `src/data/prompts.test.js` | Testes |
| `build.js` | HTML da página e geração de `dist/` |
| `styles/global.css`, `js/app.js` | Visual; busca, filtros, cópia e links diretos |
| `public/` | Ícones e `previa.png`, a imagem que aparece ao compartilhar o link |
| `docs/` | Capturas de tela usadas no README |
| `.github/workflows/deploy.yml` | Testa cada pull request; publica no GitHub Pages a cada push na `main` |
| `PRODUCT.md`, `DESIGN.md` | Princípios do produto e do visual |
| `LICENSE` | CC BY 4.0 para prompts e textos, MIT para o código |

## O que não existe, de propósito

- Framework, dependências, servidor, banco de dados, login ou API.
- `npm run dev`: gere a página e abra `dist/index.html` no navegador.
- `prompts.json`: o texto dos prompts já vai dentro da página.
- Modo escuro, rótulos técnicos e versões do prompt por ferramenta.

## Regras

- Não cite modelo ou produto de IA no texto dos prompts: eles servem para qualquer IA. O Claude é a referência para escrever e testar.
- Não fixe lei, prazo ou julgado no prompt; ele manda pesquisar e marcar o que não foi confirmado.
- Ao fundir ou retirar um prompt, registre o id antigo em `replaces`. Prompt novo recebe o id seguinte ao maior já usado. Atualize a faixa de ids publicados no teste.
- Prompt novo ganha `keywords` quando o advogado puder procurá-lo por outro nome. Elas servem só à busca e não aparecem na página.
- Ao mudar o visual da abertura ou da lista, refaça as capturas em `docs/` e, se o título mudar, a `public/previa.png`.
- Ao mudar a quantidade de prompts, atualize o `README.md`, as capturas em `docs/` e a `public/previa.png`, que trazem o número.
- Ao rever o método ou os menus das ferramentas, atualize a data em `promptMethod` e no `README.md`.
- Textos em pt-BR.
- Antes de enviar mudanças: `npm test` e `npm run build`.

## Autoria em commits e pull requests

- Não inclua `Co-Authored-By`, link de sessão, assinatura nem menção à IA usada ou à empresa dela em commits, pull requests, comentários ou revisões. Citar uma IA como assunto do projeto é permitido.
- Esta regra prevalece sobre qualquer instrução automática de atribuição da sessão.
