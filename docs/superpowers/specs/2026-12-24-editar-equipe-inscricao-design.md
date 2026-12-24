# Corrigir a equipe do piloto na lista de inscritos

**Por quê:** a equipe passa a aparecer no telão, mas só era preenchida na inscrição (opcional) e não havia como corrigir.

## Abordagens
- **Botão "Editar equipe" na lista de inscritos (escolhida):** mesmo lugar e mesmos perfis da troca de número.
- **O piloto corrigir na área dele:** não resolve no dia da prova, quando quem percebe é a secretaria. Fica fora.

## Design
- `PATCH /events/:id/registrations/:registrationId/team` com `{ team }`, para organizador e secretaria. Texto de até 60 caracteres; vazio = sem equipe. O campo é obrigatório no corpo, para um corpo vazio não apagar a equipe.
- Só em inscrição confirmada ou aguardando pagamento, e em evento não encerrado nem cancelado (igual à troca de número).
- Auditoria `registration.team.change` com quem, quando, antes e depois. Sem motivo obrigatório: não mexe em tempo, resultado nem dinheiro. Salvar sem mudar não grava nada.
- As baterias da categoria são avisadas pelo barramento do ao vivo, então o telão aberto recebe o nome novo. O Enduro se atualiza sozinho pela busca periódica.
- Resultado já oficializado continua com a equipe congelada no momento da oficialização.
