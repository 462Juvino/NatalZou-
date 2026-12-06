# NatalZou! — como publicar
1. Firebase Console → crie um projeto → **Realtime Database** → Criar banco → aba **Regras** → cole o conteúdo de `database.rules.json` → Publicar.
2. **Authentication** → Método de login → ative **Anônimo** (só identifica o aparelho; usuários e senhas ficam no Realtime Database).
3. Authentication → Configurações → Domínios autorizados → adicione `seuusuario.github.io`.
4. Configurações do projeto → Seus apps → Web (`</>`) → cole o `firebaseConfig` no arquivo `firebase-config.js`.
5. Suba `index.html`, `style.css`, `firebase-config.js`, `app.js`, `manifest.json` e `sw.js` no GitHub → Settings → Pages → branch `main`.
6. Crie sua conta no site. No console: Realtime Database → `users/seuusuario/role` → troque `player` por `admin`.

## Novidades da versão 9
- **Pife e Cacheta agora podem ser vencidos (bug corrigido):** o botão "Bater!" só aparecia com a mão cheia, que nunca fecha os jogos. Agora a batida acontece automaticamente no descarte: se a mão restante (9 cartas no Pife, 11 na Cacheta) formar os jogos, a rodada é sua. A IA faz o mesmo — ela procura um descarte que feche a mão. O botão "Baixar jogo" foi removido nesses dois jogos e o passo a passo ficou na tela: 1 Comprar → 2 Descartar → 3 Bater (automático).
- **Buraco com o fluxo à vista:** indicador de passos (1 Comprar → 2 Baixar jogo → 3 Descartar) e os jogos baixados dos dois jogadores visíveis na mesa.
- **UNO com cara de UNO:** carta grande e arredondada com a cor forte de fundo (vermelho, verde, azul, amarelo), oval branca no centro com o número/símbolo bem grande, índices nos cantos e coringa preto com 4 cores. Carta jogável fica levantada e com brilho dourado; a que não pode ser jogada fica apagada. O monte virou uma pilha de cartas viradas e a carta da mesa aparece maior.
- **Outros jogos com o mesmo capricho:** cartas de baralho brancas com valor e naipe nos cantos e naipe grande no centro (vermelho para copas/ouros, preto para espadas/paus), pedras de dominó verticais com bolinhas desenhadas e cartas do Love Letter como cartas de personagem (número, nome e efeito curto).
- **Celular em retrato e paisagem:** a mão virou um leque com rolagem suave e cartas levemente sobrepostas, sem rolagem horizontal confusa; alvos de toque de no mínimo 48px. Em paisagem, a tela do jogo se divide em duas colunas (mesa e placar à esquerda, mão à direita) sem cortar nada.
- **Sempre claro o que fazer:** cada jogo mostra uma barra de vez com a instrução do momento ("Sua vez: toque numa carta levantada", "Passo 1 de 3: compre do monte ou do descarte", "Toque numa pedra que encaixe", etc.).
- **Outros consertos:** empate no fechamento do Dominó não trava mais a partida (a rodada termina sem pontos); Love Letter não quebra quando o monte acaba no meio do efeito do Príncipe; a IA do Love Letter agora usa o Barão quando tem carta alta.

## Versão 8 (anterior)
- **Correção do botão “Criar sala”:** na v7, clicar em “Contra a IA” e depois em “Criar sala” não fazia nada, por causa de uma corrida entre o fechamento do modal e a abertura do seguinte no celular. Corrigido: o fechamento do modal agora ignora o evento atrasado, e o teste com esse atraso passa.
- **Contra a IA vai direto para o jogo:** não pede mais nome de sala nem grupo — a sala contra a IA é criada sozinha e o jogo já começa. “Abrir sala” continua pedindo nome, grupo e sala privada.
- **Sem lista de jogos:** o portfólio em cards é a única entrada dos jogos. A barra com o seletor de jogos foi removida; o grupo é escolhido dentro do modal de criar sala.
- **Sem caixas de alerta:** nenhum `prompt()`, `alert()` ou `confirm()` resta no app. Tudo usa um modal próprio (título, campos e botões) e toasts suaves para erros e sucessos — nome da sala, confirmar reiniciar, apagar sala, outro valor, adicionar jogador, criar grupo, mudar meta, escolher cor no UNO, adivinhar no Love Letter e escolher o lado no Dominó.
- **Todos os jogos jogáveis (2 jogadores, versões simplificadas para a família):**
  - **UNO:** baralho de 108 cartas, +2, pular, inverter, coringa e +4; vence quem zerar a mão; pontos até 500.
  - **Truco:** 3 cartas, vira e manilha, melhor de 3 vazas; pedir truco vale 3/6/12; até 12 pontos.
  - **Buraco/Canastra:** 11 cartas, comprar do monte/descarte, baixar trincas e sequências, bater; pontos até 500.
  - **Pife:** 9 cartas, comprar/descartar até formar 3 jogos e bater o pife; melhor de 3 rodadas.
  - **Cacheta:** 11 cartas, comprar/descartar até formar jogos de 3 ou 4 cartas e bater; melhor de 3 rodadas.
  - **Love Letter:** baralho de 16 cartas (Guarda, Padre, Barão, Aia, Príncipe, Rei, Condessa, Princesa); 1 ficha por rodada, vence quem fizer 4.
  - **Dominó:** 28 pedras, 7 para cada, jogar nas pontas, passar quando não tiver; pontos até 100.
  - **Quiz e Jogo da Velha** continuam jogáveis, no novo fluxo. **Placar livre** continua sendo só placar.
- **Escolha do modo ao entrar no jogo:** ao tocar em “Jogar” num card, um modal oferece “Contra a IA” (com nível Fácil / Médio / Difícil) ou “Abrir sala”. No Quiz, as opções são “Jogar sozinho” e “Abrir sala”. No Placar livre, só “Abrir sala”.
- **IA em 3 níveis em todos os jogos:** Fácil (aleatória), Médio (heurística: ganhar/bloquear, guardar cartas úteis) e Difícil (melhor heurística / minimax na Velha). O nível fica salvo, o placar do duelo (você × IA) fica salvo por jogo neste aparelho e, após 2 vitórias seguidas, o app sugere subir de nível; após 2 derrotas seguidas, sugere descer.
- **Sala privada com código:** no modal de criar sala, marque “Sala privada” e o app gera um código de 6 letras (ex.: K7M2Q9), salvo em `r.code` e `r.private=true`. Salas privadas não aparecem na lista pública. Na home há “Entrar com código”: digite o código para entrar (código errado mostra erro no toast). Dentro da sala, o host vê o código com botão “Copiar código”.
- **Visual profissional:** cards com gradiente e sombra, modal e toast no tema natalino (verde pinho, vermelho e dourado), cartas e pedras de dominó bem acabadas, responsivo no celular.
- **Reiniciar partida** continua funcionando em todos os jogos (reembaralha, redistribui e zera os pontos), preservando os jogadores da sala.

## Regras simplificadas
As regras de cada jogo estão no modal “Regras” de cada card e dentro da sala, em pt-BR. Resumo: UNO (zere a mão, 500 pontos), Truco (2 vazas, 12 pontos), Buraco (bata e some até 500), Pife/Cacheta (forme os jogos e bata, melhor de 3), Love Letter (elimine o rival ou tenha a carta maior, 4 fichas), Dominó (bata ou fique com menos pontos, 100 pontos), Quiz (8 perguntas, 10 pontos por acerto) e Velha (3 em linha).

## Arquivos
- `index.html`, `style.css`, `app.js`, `firebase-config.js` — o site.
- `manifest.json`, `sw.js` (cache `natalzou-v9`) — PWA / instalação como app.
- `database.rules.json` — regras do Realtime Database.

## Versão 6 (anterior)
- Reiniciar partida, Jogo da Velha contra a IA em 3 níveis, portfólio em cards, regras em modal e PWA.
