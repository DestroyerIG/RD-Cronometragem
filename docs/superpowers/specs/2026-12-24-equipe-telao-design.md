# Nome da equipe no telão

**Pedido do contratante (24/12/2026):** o nome da equipe do piloto precisa aparecer no telão.

## Abordagens
- **A) Equipe embaixo do nome (escolhida):** serve para bateria e Enduro sem tirar espaço do nome. A letra da equipe é menor.
- **B) Coluna EQUIPE:** letra maior, mas corta nomes longos na bateria e, no Enduro com 3 especiais, deixa o piloto só com a inicial.

## Design
- Só front: `apps/web/public/telao.html` e `telao.js`. A API já envia `team` nas duas tabelas.
- Nome em `.26rem`; equipe em `.2rem`, cinza-claro, sem negrito. O que não couber termina em "…".
- Sem equipe: só o nome, centralizado na linha.
- Linhas de `.61rem` com patrocinador e `.7rem` sem; continuam 10 pilotos por página.
- Enduro: com 3 especiais e penalidade, a coluna do piloto sumia (defeito anterior: o respiro somava à largura das colunas). As larguras foram refeitas para o piloto ter pelo menos 17%.
- Só HTML/CSS antigo (ADR 0014); o texto da equipe passa por `esc()`.

## Verificação
Testes de bateria e Enduro (com e sem equipe, texto com HTML) e conferência visual em 1280×720 e 1920×1080.
A leitura de longe precisa ser conferida na TV Philco.
