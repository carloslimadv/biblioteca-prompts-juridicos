# Design System

## Direção

Ferramenta de consulta para advogados que não entendem de IA. A página começa pela tarefa: título, uma frase, busca e lista. O que não ajuda a escolher, copiar ou usar um prompt sai da página.

A organização é a de um índice ao lado da ficha: temas à esquerda, prompts à direita.

## Cena

Um advogado abre a página no intervalo entre dois atendimentos, acha o prompt pelo nome da tarefa ("Petição inicial", "Leitura de intimação"), copia e cola na IA que usa.

## O que vem da marca do escritório

- Amarelo `#fae100`, em um único lugar: o tema selecionado. Sobre amarelo, só `tinta`.
- Archivo nos títulos e Hanken Grotesk no texto.

O resto deste guia pode mudar se deixar a página mais fácil de usar.

## Paleta

Fundo `branco`. Seções "Como usar" e "Cuidados", item aberto ou sob o cursor em `fundo` (#f1f1ec). Botões da lista em `botao` (#d2d2cb), que se distingue do branco. Rodapé em `noite`. Texto em `tinta` e, no que é secundário, `grafite`. Sem modo escuro.

## Tipografia

- Títulos em Archivo, peso 600 e largura 108%. Só o nome da página, no cabeçalho, usa 700.
- Título principal em até duas linhas, de 34 a 60px. Títulos de seção, de 28 a 36px; temas e subtítulos, 22px.
- Texto corrido em 17px. Nada abaixo de 16px.
- Escrita normal em tudo, inclusive nos botões: sem maiúsculas espaçadas.
- Aspas curvas nos textos da página. Linha de até 75 caracteres.

## Componentes

- **Busca:** logo abaixo da frase de abertura, com a pergunta "O que você precisa fazer?".
- **Temas:** coluna fixa com a contagem de cada um, que acompanha a busca. Em telas de até 860px, viram uma linha que desliza para o lado.
- **Item da lista:** nome, uma frase e "Copiar". Ao abrir, aparecem o que ter em mãos e "Ver o texto do prompt". No item aberto, o botão fica escuro.
- **Depois da cópia:** um aviso no próprio item diz o próximo passo, colar na IA e trocar cada [preencher].
- **Exemplo:** mostra o que se preenche e o que a IA devolve. É sempre identificado como fictício.
- **Sua IA:** tabela na ordem Claude, Gemini e ChatGPT, com as mesmas três perguntas e a data da conferência dos menus. No celular, um bloco por IA. Sem logotipos.
- **Cantos:** 10px em botões, busca e painéis.

## Separação

Por espaço e por fundo. Sem linhas divisórias, sem sombras e sem contorno em botão.

## Não fazer

- Marca-texto ou faixa colorida atrás de palavras.
- Linha em maiúsculas acima de título.
- Título em duas frases curtas de contraste ("Isto faz X. Você faz Y.").
- Três cartões iguais lado a lado.
- Imagens ilustrativas, símbolos genéricos de advocacia (§, balança, martelo), gradientes e numeração decorativa. Número só em passos que têm ordem.

## Movimento

Microinterações discretas: cursor, foco, abertura do item e confirmação de cópia. Respeitar `prefers-reduced-motion`.
