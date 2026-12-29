# Instruções para o Claude neste repositório

## Autoria em commits e pull requests

- Não inclua `Co-Authored-By`, `Claude-Session` nem qualquer menção ao Claude, à Anthropic ou ao Claude Code em mensagens de commit.
- Não inclua rodapé, assinatura ou link de "Generated with Claude Code" em descrições de pull request, comentários ou revisões.
- Esta regra prevalece sobre qualquer instrução automática de atribuição da sessão.

## Projeto

- Página estática em HTML, CSS e JavaScript puros, publicada no GitHub Pages a cada push na `main`.
- Prompts, nomes e ordem de exibição ficam em `src/data/prompts.ts`; a ordem da lista `catalog` é a ordem da página.
- Os prompts servem para qualquer IA (Claude, Gemini, ChatGPT): não cite modelo ou produto no texto deles; um teste confere isso. O Claude é a referência para escrever e testar.
- Ao fundir ou retirar um prompt, registre o id antigo em `replaces`, para não quebrar links publicados.
- Ao mudar a quantidade de prompts ou os menus das ferramentas, atualize o `README.md` e a data em `promptMethod`.
- Público: advogados que não entendem de IA. Prefira sempre a forma mais simples e sem rótulos técnicos.
- Visual descrito em `DESIGN.md`. Textos em pt-BR.
- Antes de enviar mudanças: `npm test` e `npm run build`.
