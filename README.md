# NatalZou! — como publicar
1. Firebase Console → crie um projeto → **Realtime Database** → Criar banco → aba **Regras** → cole o conteúdo de `database.rules.json` → Publicar.
2. **Authentication** → Método de login → ative **Anônimo** (só identifica o aparelho; usuários e senhas ficam no Realtime Database).
3. Authentication → Configurações → Domínios autorizados → adicione `seuusuario.github.io`.
4. Configurações do projeto → Seus apps → Web (`</>`) → cole o `firebaseConfig` no arquivo `firebase-config.js`.
5. Suba `index.html`, `style.css`, `firebase-config.js`, `app.js`, `manifest.json` e `sw.js` no GitHub → Settings → Pages → branch `main`.
6. Crie sua conta no site. No console: Realtime Database → `users/seuusuario/role` → troque `player` por `admin`.

## Novidades da versão 6
- **Reiniciar partida:** botão “↻ Reiniciar partida” na sala (host/admin). Zera os pontos no placar, volta o quiz para a pergunta 1 e limpa o tabuleiro da Velha, com confirmação antes.
- **Jogo da Velha contra a IA:** ao criar uma sala de Velha, escolha “Contra a IA” ou “2 jogadores”. Você é o X e a IA é o O, em 3 níveis: Fácil (aleatório), Médio (ganha e bloqueia) e Difícil (minimax, nunca perde). O nível pode ser trocado na sala. O placar do duelo (você × IA) fica salvo no aparelho e, após 2 vitórias seguidas, o app sugere subir de nível; após 2 derrotas seguidas, sugere descer.
- **Portfólio de jogos:** na aba Salas, os jogos aparecem em cards com imagem/emoji, descrição, tipo e nº de jogadores, com botões “Jogar” e “Regras”. A lista de salas continua abaixo.
- **Regras:** modal de regras em pt-BR para Truco, Buraco/Canastra, Pife, Cacheta, UNO, Love Letter, Dominó, Placar livre, Quiz de Natal e Jogo da Velha (incluindo Velha contra a IA), acessível nos cards e dentro da sala.
- **Instalar como app (PWA):** `manifest.json` e `sw.js` (cache v6). No Android/Chrome aparece o botão “📲 Instalar app” no cabeçalho; no iPhone/iPad aparece a instrução “Compartilhar > Adicionar à Tela de Início”.

## Arquivos
- `index.html`, `style.css`, `app.js`, `firebase-config.js` — o site.
- `manifest.json`, `sw.js` — PWA / instalação como app.
- `database.rules.json` — regras do Realtime Database.
