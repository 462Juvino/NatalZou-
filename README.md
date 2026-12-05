# NatalZou! — como publicar
1. Firebase Console → crie um projeto → **Realtime Database** → Criar banco → aba **Regras** → cole o conteúdo de `database.rules.json` → Publicar.
2. **Authentication** → Método de login → ative **Anônimo** (só identifica o aparelho; usuários e senhas ficam no Realtime Database).
3. Authentication → Configurações → Domínios autorizados → adicione `seuusuario.github.io`.
4. Configurações do projeto → Seus apps → Web (`</>`) → copie o `firebaseConfig` para o topo do `app.js`.
5. Suba `index.html`, `style.css` e `app.js` no GitHub → Settings → Pages → branch `main`.
6. Crie sua conta no site. No console: Realtime Database → `users/seuusuario/role` → troque `player` por `admin`.
