# Prompts jurídicos para Claude, Gemini e ChatGPT

register: brand

## Usuários

Advogados brasileiros de escritório pequeno, sobretudo quem está começando a usar IA, seja qual for a ferramenta escolhida. O Claude é a mais usada pelo público e serve de referência para escrever e testar.

## Propósito

Oferecer uma biblioteca pública, prática e editorialmente cuidadosa de prompts jurídicos em pt-BR, adaptados para uso responsável com modelos de IA. O produto deve ajudar o advogado a transformar tarefas recorrentes em instruções claras, verificáveis e seguras.

## Tom

Sóbrio, técnico, direto e responsável. A página deve parecer feita por quem entende advocacia brasileira e engenharia de prompts, não por um template genérico de IA.

## Princípios

- Um só texto por tarefa, que funcione em qualquer IA: sem nome de modelo, de produto ou comando de aplicativo. O que muda de uma ferramenta para outra fica na página, em "Onde fica cada coisa na sua IA".
- Estrutura única: material a preencher, tarefa, entrega, regras, cuidados da tarefa, o que fazer se faltar informação e repetição do pedido no fim.
- O título promete o que o prompt entrega: se o nome é de peça, sai a minuta, separada da nota interna.
- Lei, prazo e julgado não ficam fixos no prompt, porque envelhecem. O prompt manda a IA pesquisar e marcar o que não confirmou.
- As instruções falam com a IA, em tom normal, e dizem o que fazer. Proibição só quando evita um erro concreto da tarefa.
- A revisão do método é datada (`promptMethod`) e segue a documentação oficial de Anthropic, Google e OpenAI.
- A biblioteca deve reforçar revisão humana, checagem de fontes e limites éticos.
- A interface deve ser simples para quem não entende de IA: nome da tarefa, uma frase e botão de copiar à vista; o que ter em mãos e o texto completo ao abrir. Nada de rótulos técnicos.
- A página começa pela busca e pela lista. Explicação, exemplo e cuidados vêm depois.
- A busca aceita as palavras em qualquer ordem, vale para todos os temas e reconhece outros nomes da tarefa ("execução" acha "Cumprimento de sentença").
- Link publicado não quebra: prompt fundido em outro entra no campo `replaces`.
- Os prompts aparecem por tema, na ordem de uso no dia a dia, com o mais usado primeiro.
- A publicação deve ser simples: HTML estático e GitHub Pages.

## Anti-referências

Nada de visual roxo genérico de startup de IA, hero com métricas clichê, cards ornamentais repetitivos, promessas de automação jurídica sem revisão humana ou linguagem de venda agressiva.
