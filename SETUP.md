# Guia de instalação — para outros coordenadores de anfitriões

Este projeto foi feito para o BNI SP Lyra, mas qualquer coordenador de anfitriões
de outro capítulo do BNI pode usá-lo. Ele não depende de nenhuma ferramenta de IA
específica — você pode configurá-lo manualmente pelo terminal, ou pedir ajuda a
qualquer assistente de IA (Claude, ChatGPT/Codex, Antigravity, Cursor etc.),
seguindo os passos abaixo.

**Nenhuma credencial deste projeto é sua.** Cada coordenador precisa gerar as
próprias chaves (Google, e-mail, WhatsApp) — nada aqui funciona "pronto",
por design: é assim que se evita expor dados de um capítulo para outro.

---

## 1. Pré-requisitos

- [Node.js](https://nodejs.org) instalado (versão 18 ou superior)
- Uma planilha Google Sheets com as colunas: `Nome` (ou `Nome completo`), `Email`,
  `Fone`, `Tipo` (`online`/`presencial`), `Presença` (`sim`/`não`), `Pago`
  (`sim`/`não`, só para presencial)

## 2. Baixar o projeto e instalar dependências

```bash
git clone <URL-deste-repositorio>
cd bni-sp-lyra-automacao
npm install
```

## 3. Criar seu arquivo de configuração (`.env`)

```bash
cp .env.example .env
```

Abra o `.env` e preencha cada variável — os passos 4, 5 e 6 abaixo explicam de
onde tirar cada uma. **Esse arquivo nunca deve ser enviado ao Git** (já está no
`.gitignore`).

## 4. Google Sheets (leitura da planilha de convidados)

1. Acesse https://console.cloud.google.com e crie um projeto novo.
2. Ative a **Google Sheets API**.
3. Vá em **IAM e administrador → Contas de serviço → Criar conta de serviço**.
4. Na conta criada, aba **Chaves → Adicionar chave → Criar nova chave → JSON**.
5. Salve o arquivo baixado dentro da pasta `credentials.json/` deste projeto
   (qualquer nome, ex: `service-account.json`) — veja `credentials.json/README.md`.
6. Copie o e-mail da conta de serviço (algo como `nome@projeto.iam.gserviceaccount.com`)
   e compartilhe sua planilha do Google Sheets com ele (permissão de Editor).
7. Copie o ID da planilha (está na URL, entre `/d/` e `/edit`) para `SHEET_ID` no `.env`.

## 5. E-mail — escolha uma opção no `.env` (`EMAIL_PROVIDER`)

**Opção A — Resend (mais simples, recomendado):**
Crie uma conta gratuita em https://resend.com, gere uma API key e coloque em
`RESEND_API_KEY`. Para enviar de um endereço `@seudominio.com.br`, verifique seu
domínio no painel da Resend; enquanto isso, pode usar o remetente de testes
`onboarding@resend.dev` (já é o padrão em `EMAIL_FROM` se você não preencher).

**Opção B — SMTP da sua própria conta de e-mail:**
Defina `EMAIL_PROVIDER=smtp` e preencha `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`,
`SMTP_PASS`. Para Gmail, gere uma "senha de app" em
https://myaccount.google.com/apppasswords (não funciona com a senha normal da
conta se você tiver verificação em duas etapas).

Em ambos os casos, ajuste `EMAIL_FROM` (remetente) e `EMAIL_CC` (cópia, opcional)
para o seu próprio e-mail.

## 6. WhatsApp — Evolution API

O projeto envia WhatsApp através da **Evolution API**
(https://github.com/EvolutionAPI/evolution-api), um gateway open-source que
conecta um número de WhatsApp comum (via QR Code) e expõe uma API HTTP.

- Você pode hospedar sua própria instância (Docker) ou contratar de um
  provedor que já ofereça Evolution API como serviço.
- Depois de ter sua instância rodando e um número conectado, preencha no `.env`:
  `EVOLUTION_URL` (endereço da sua instância), `EVOLUTION_INSTANCE` (nome da
  instância) e `EVOLUTION_API_KEY` (chave de acesso da sua instância).

Se você já usa outra API de WhatsApp (Z-API, Twilio, WPPConnect etc.), o único
arquivo que precisa adaptar é `src/whatsapp.js` — as funções `sendWhatsapp` e
`sendWhatsappImage` são o único ponto de integração; o resto do projeto não
precisa mudar.

## 7. Personalize os templates para o seu capítulo

`src/templates.js` tem textos, links e assinatura fixos do BNI SP Lyra —
edite antes de usar em outro capítulo:

- Nome do capítulo (ex: "BNI Lyra") nos assuntos e corpo das mensagens
- `ZOOM_LINK`, `FORMS_AVALIACAO`, `MEMBROS_SEM_FONE`, `LINK_CONEXOES_PADRAO`
- Endereço da reunião presencial (`Buffet Actuel, ...`)
- Assinatura (`assinatura()`) e handle do Instagram (`@bnisplyra`)

## 8. Teste antes de enviar de verdade

Sempre rode com `--preview` primeiro:

```bash
node bni.js --aba="NOME-DA-ABA" --etapa=pre --preview
```

Isso mostra os destinatários e o conteúdo das mensagens sem enviar nada. Veja
`README.md` para a lista completa de parâmetros e `COMO_USAR.txt` para um guia
rápido de rotina semanal.
