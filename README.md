# 🚀 BNI SP Lyra — Automação de E-mails & WhatsApp

Sistema de automação multicanal para gestão de comunicação das reuniões semanais (às quartas-feiras) do grupo de empresários **BNI SP Lyra**.

Dispara mensagens personalizadas via **Resend API ou SMTP próprio** (E-mail) e **Evolution API** (WhatsApp) integrando diretamente com o **Google Sheets**.

> 🔧 **Primeira vez usando este projeto?** Veja o **[SETUP.md](SETUP.md)** —
> guia de instalação passo a passo (funciona para qualquer coordenador de
> anfitriões, de qualquer capítulo do BNI, com qualquer assistente de IA ou
> manualmente pelo terminal).
>
> 🔐 **Nenhuma credencial vem incluída neste repositório.** Cada coordenador
> configura suas próprias chaves em um arquivo `.env` local (nunca commitado —
> veja `.env.example`) e sua própria chave do Google em `credentials.json/`
> (idem, nunca commitada).

---

## 🛡️ Estratégia Anti-Bloqueio no WhatsApp (Pré & Pós-Reunião)

Para evitar bloqueios e banimentos no WhatsApp, o sistema utiliza as seguintes diretrizes anti-spam:

1. **Mensagem Curta, Direta e Interativa**:
   - **Sem links externos em massa** no disparo do WhatsApp (os detalhes completos e o link do Zoom são enviados prioritariamente por e-mail).
   - Finaliza sempre com uma **pergunta de engajamento**: *"Você recebeu o e-mail certinho, ou prefere que eu te envie o link direto por aqui também?"*
   - **Objetivo**: Estimular respostas ativas dos convidados. O engajamento iniciado pelo destinatário eleva o score de reputação do número (instância `helder_v3`) e zera o risco de flag por spam.
2. **Intervalo Recomendado entre Envios (`--delay`)**:
   - Recomendado **30 segundos** entre cada mensagem no WhatsApp (`--delay=30`) para simular o ritmo de envio humano.
3. **Notificação Automática ao Admin (`--notificar-admin`)**:
   - Ao final do lote de envio, o sistema manda o link da pesquisa (NPS) diretamente para o WhatsApp do administrador para facilitar o envio manual quando o convidado responder.
4. **Envio de PDF & Lista Detalhada no Grupo (`BNI Lyra`)**:
   - Envio do PDF da lista de convidados para o grupo oficial do WhatsApp **`BNI Lyra`**.
   - Envio do texto detalhado agrupado por Anfitrião com pódio de posições, identificando cadastros diretos como **`🎗️ Observador / Membro BNI`**.

---

## 💻 Como Usar

### 1. Teste de Prévia (Segurança em 1º Lugar)
Sempre execute o comando com `--preview` para conferir a lista de destinatários e o conteúdo das mensagens sem realizar envios reais:
```bash
node bni.js --aba="246 - 12-08" --etapa=pre --preview
```

### 2. Disparo da Pré-Reunião (Véspera)
- **Apenas E-mail** (envio imediato):
  ```bash
  node bni.js --aba="246 - 12-08" --etapa=pre --canal=email
  ```
- **Apenas WhatsApp** (com delay de 30s anti-bloqueio):
  ```bash
  node bni.js --aba="246 - 12-08" --etapa=pre --canal=whatsapp --delay=30
  ```

### 3. Disparo da Pós-Reunião (Agradecimento + Conexões + NPS)
- **Apenas E-mail** (Unifica Agradecimento + Link Permanente de Conexões + Pesquisa NPS em 1 único envio):
  ```bash
  node bni.js --aba="246 - 12-08" --etapa=agradecimento --canal=email
  ```
- **Apenas WhatsApp (com delay de 30s e notificação ao admin)**:
  ```bash
  node bni.js --aba="246 - 12-08" --etapa=agradecimento --canal=whatsapp --delay=30 --notificar-admin=11999999999
  ```

---

## ⚙️ Parâmetros CLI (`bni.js`)

| Parâmetro | Descrição | Exemplo |
| :--- | :--- | :--- |
| `--aba` | Nome da aba na planilha (obrigatório) | `--aba="245 - 05-08-2026"` |
| `--etapa` | Etapa do envio: `pre`, `lembrete`, `agradecimento`, `conexoes` | `--etapa=agradecimento` |
| `--canal` | Canal de envio: `email`, `whatsapp`, `ambos` (padrão: `ambos`) | `--canal=whatsapp` |
| `--delay` | Delay em segundos entre envios (padrão: `30`) | `--delay=30` |
| `--notificar-admin` | Envia o link do Forms para o número do admin no final | `--notificar-admin=11999999999` |
| `--link-pagamento` | Link de cobrança R$ 100 (para presencial pré) | `--link-pagamento="https://..."` |
| `--link-membros` | Link do mapa de membros (para online conexoes) | `--link-membros="https://..."` |
| `--preview` | Exibe a lista de destinatários sem enviar nada | `--preview` |
| `--apenas` | Filtra o envio para convidados específicos | `--apenas="Christianne,Elaine"` |

---

## 📁 Estrutura do Projeto

- `bni.js`: Ponto de entrada CLI (parse de argumentos, controle de lote e fluxo).
- `src/templates.js`: Templates de e-mail (HTML) e WhatsApp (curto/interativo).
- `src/sheets.js`: Integração de leitura com a API do Google Sheets.
- `src/sender.js`: Envio de e-mails via Resend API ou SMTP próprio (`EMAIL_PROVIDER`), com suporte a anexos.
- `src/whatsapp.js`: Envio via Evolution API (com tratamento SSL/self-signed).
- `src/normalize.js`: Higienização de e-mails e telefones (com DDI 55 automático).
- `COMO_USAR.txt`: Guia rápido de terminal para operações de rotina.
- `followup-leads-captacao/`: Templates do follow-up manual (3 mensagens,
  com variações anti-bloqueio) para leads novos da campanha de captação de
  membros (Meta Ads), separado do fluxo de convidados de reunião acima —
  ver `README.md` da subpasta.
