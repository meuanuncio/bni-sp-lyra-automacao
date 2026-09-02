# Pasta de credenciais do Google

Coloque aqui a chave JSON da sua **conta de serviço do Google Cloud** (Google Sheets API / Drive API).

Este arquivo `.json` é secreto — o `.gitignore` do projeto já impede que qualquer arquivo `.json` dentro
desta pasta seja commitado no Git. Só este `README.md` é versionado, para a pasta existir no repositório.

## Como gerar a sua chave

1. Acesse https://console.cloud.google.com
2. Crie um projeto novo (ex: "BNI Automação")
3. Ative a **Google Sheets API** (e a **Google Drive API**, se for usar os scripts de anexo/planilha no Drive)
4. Vá em **IAM e administrador → Contas de serviço → Criar conta de serviço**
5. Após criada, abra a conta de serviço → aba **Chaves → Adicionar chave → Criar nova chave → JSON**
6. Salve o arquivo baixado nesta pasta (`credentials.json/`), com qualquer nome, ex: `service-account.json`
7. Copie o e-mail da conta de serviço (algo como `nome@seu-projeto.iam.gserviceaccount.com`)
8. Na sua planilha do Google Sheets, clique em **Compartilhar** e adicione esse e-mail
   (permissão de **Editor**, se os scripts também precisarem atualizar células)

Se você colocar **mais de um** arquivo `.json` nesta pasta, defina explicitamente qual usar através da
variável `GOOGLE_CREDENTIALS_FILE` no seu `.env` (veja `.env.example` na raiz do projeto).
