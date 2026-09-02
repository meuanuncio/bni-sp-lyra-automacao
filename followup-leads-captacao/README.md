# Follow-up de leads de captação (Meta Ads → BNI Lyra)

Diferente dos templates de `src/templates.js` (que são para **convidados já
confirmados** numa reunião — pré/lembrete/agradecimento/conexões), este
follow-up é o **primeiro contato manual** com leads que preencheram o
formulário da campanha de captação de membros (Meta Ads → LP
`online.meuanuncio.me` / `presencial.meuanuncio.me` → planilha
`1i2q-8oVakbqP09klxBNT3DtNywR-tP-FwkvSAHVRpvA`, aba "Página1").

Usado por Helder desde 01/08/2026 (outreach manual) e disparado via script
avulso em 06/08/2026 para 10 leads (linhas 125–134) pela instância Evolution
`helder_v3` (WhatsApp pessoal do Helder — mensagens saem em 1ª pessoa).

## Sequência (3 mensagens)

1. Saudação + identificação como time de anfitriões do grupo de network.
2. Confirmação de que recebeu o contato/interesse em conhecer uma reunião.
3. Pergunta qualificadora: área de atuação do lead + pedido do "perfil ideal
   de cliente" e dos "profissionais parceiros" com quem ele costuma fazer
   boas conexões (isso é o que alimenta as referências dentro do grupo).

## Regra anti-bloqueio (importante)

O WhatsApp pode banir/flagar um número que manda a **mesma mensagem** repetida
para muitos contatos em sequência. Por isso:

- **Nenhuma das 3 mensagens é enviada com o texto idêntico** de lead pra lead
  — `mensagens.json` tem 10 variações de cada uma das 3 mensagens (mesmo
  sentido, redação diferente), usadas em rotação.
- **Intervalo de 4–5s** entre cada mensagem enviada (tanto entre as 3 msgs de
  um mesmo lead quanto entre leads diferentes).
- Ajustar a saudação da mensagem 1 ao horário real de envio (não mandar "bom
  dia" à noite, por exemplo) — nas variações de `mensagens.json` está fixado
  como "boa noite", trocar a saudação conforme o horário de cada disparo.

## Arquivo `mensagens.json`

Contém `msg1`, `msg2`, `msg3`, cada um com 10 variações. Placeholders:
- `{nome}` — primeiro nome do lead (coluna "Nome" da planilha).
- `{area}` — área de atuação (coluna "Atuação"), minúscula, encaixada
  naturalmente na frase. Casos como "CEO" ou textos muito longos/genéricos
  precisam de ajuste manual na hora (ver caso do Elizeu Costa, tratado à
  parte como "Vi que você é CEO na {empresa}" em vez de "trabalha com CEO").

## Como reenviar para um lote novo

Não existe (ainda) um comando pronto no `bni.js` pra esse fluxo — foi feito
com um script Python avulso (`ads-manager` do Helder, fora deste repo,
usando `evolution.enviar_texto(..., instancia="helder_v3")`). Se quiser
trazer isso pra dentro deste projeto Node como um novo `--etapa` do
`bni.js`, os textos de `mensagens.json` já estão prontos pra virar funções
em `src/templates.js` (rotacionar índice por linha, igual foi feito no
script Python).
