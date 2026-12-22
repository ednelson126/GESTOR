# Painel de Conformidade: como colocar no ar

## 1. Firebase (console.firebase.google.com)
1. Criar projeto (plano gratuito Spark). Não precisa de Google Analytics.
2. **Authentication > Método de login**: ative **E-mail/senha**.
3. **Authentication > Usuários > Adicionar usuário**: crie o SEU login, com e-mail real e senha forte.
   Faça isso antes de publicar.
4. **Firestore Database > Criar banco**: modo de produção, região southamerica-east1.
5. **Firestore > Regras**: cole o conteúdo de `firestore.rules`, troque `SEU_EMAIL@exemplo.com`
   pelo seu e-mail em minúsculas e clique em **Publicar**.
6. **Configurações do projeto > Seus apps > Web (</>)**: registre o app e copie os valores
   para o arquivo `firebase-config.js`.

## 2. GitHub Pages
1. Crie um repositório (ex.: `painel-sst`).
2. **Add file > Upload files**: envie todos os arquivos desta pasta (soltos, sem o ZIP).
3. **Settings > Pages > Deploy from a branch > main / (root)**.
4. No Firebase: **Authentication > Configurações > Domínios autorizados**, adicione `SEUUSUARIO.github.io`.

## 3. No celular
Abra o endereço, entre e use o menu do navegador > **Adicionar à tela inicial**.

## Cuidados
- Faça o **backup** toda semana e guarde fora do celular. Ele inclui históricos.
- Sem internet, use para consulta e lançamentos após já ter entrado uma vez; reconecte para sincronizar.
- Não publique arquivos de backup no repositório.
