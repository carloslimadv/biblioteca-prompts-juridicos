# Design System

## Direção

Página pública, clara e direta, para advogados que não entendem de IA. Segue o design system "Henrique Santana Advogados": base neutra clara, tipografia forte e um único destaque amarelo por seção. Simplicidade vem antes de tudo: o que não ajuda a escolher e copiar um prompt sai da página.

## Cena

Um advogado abre a página no intervalo entre dois atendimentos, acha o prompt pelo nome da tarefa ("Petição inicial", "Leitura de intimação"), copia e cola na IA que usa.

## Paleta

Superfície `off` (#fafaf7), seção da biblioteca em `branco`, seção de cuidados em `off-profundo`, rodapé em `noite`. Texto em `tinta` e `grafite`. Amarelo (#fae100) só em um gesto por seção: o destaque da frase de abertura e o filtro selecionado. Sobre amarelo, só `tinta`. Sem modo escuro.

## Tipografia

Archivo para títulos (peso 750 a 850, largura 105% a 115%) e Hanken Grotesk para o texto. Linha de leitura de 65 a 75 caracteres.

## Componentes

Lista de prompts agrupada por tema, na ordem de uso no dia a dia (petições primeiro). Cada linha mostra nome, uma frase do que faz e o botão "Copiar". Ao abrir o item, aparecem o que ter em mãos e "Ver o texto do prompt". O botão é contornado na lista e fica escuro no item aberto. Depois da cópia, um aviso na própria linha diz o próximo passo: colar na IA e trocar cada [preencher].

A abertura diz a quantidade e a área ("65 prompts jurídicos prontos para copiar"), sem linha em maiúsculas acima do título. Em telas de até 600px, os temas ficam em uma linha que desliza para o lado, para o primeiro prompt aparecer logo.

Botões em pílula, sem sombra em cards, separação por linha e espaço. Não exibir complexidade, arquitetura ou outros rótulos técnicos.

A seção "Escolha a sua IA" tem uma coluna por ferramenta, na ordem Claude, Gemini e ChatGPT, com as mesmas três perguntas em cada uma (repetir a tarefa, lei e julgados, privacidade) e a data da conferência dos menus. Sem logotipos.

## Não fazer

Imagens ilustrativas, linha em maiúsculas espaçadas acima de título, símbolos genéricos de advocacia (§, balança, martelo), numeração decorativa, gradientes e mais de um destaque amarelo por seção.

## Movimento

Microinterações discretas: hover, foco, expansão e confirmação de cópia. Respeitar `prefers-reduced-motion`.
