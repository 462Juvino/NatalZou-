firebase.initializeApp(firebaseConfig);
const db=firebase.database(),A=firebase.auth(),TS=firebase.database.ServerValue.TIMESTAMP;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=s=>s.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
const clone=o=>JSON.parse(JSON.stringify(o));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
// id:[rótulo, tipo, meta] — tipo é o jogo jogável, exceto 'placar' (livre) e 'quiz' (quiz e emoji).
const GAMES={truco:['Truco','truco',12],buraco:['Buraco / Canastra','buraco',500],pife:['Pife','pife',3],cacheta:['Cacheta','cacheta',3],uno:['UNO','uno',500],loveletter:['Love Letter','loveletter',4],domino:['Dominó','domino',100],livre:['Placar livre','placar',0],quiz:['Quiz de Natal','quiz'],emoji:['Quiz de Emoji','quiz'],velha:['Jogo da Velha','velha'],damas:['Damas','damas',0],onca:['Jogo da Onça','onca',5],ludo:['Ludo','ludo',4],lig4:['Lig 4','lig4',4],naval:['Batalha Naval','naval',5],reversi:['Reversi','reversi',0],pontinhos:['Jogo dos Pontinhos','pontinhos',0],trilha:['Trilha','trilha',0],xrelampago:['Xadrez Relâmpago','xrelampago',0],reverso:['Áudio Reverso','reverso',0],desenho:['Adivinha o Desenho','desenho',0]};
const PLAYABLE=['truco','buraco','pife','cacheta','uno','loveletter','domino'];
const BOARD=['damas','onca','ludo','lig4','naval','reversi','pontinhos','trilha','xrelampago'];
// v33: jogos de carta (o Dominó tem mesa própria e fica no ritmo normal).
const CARD_GAMES=['truco','buraco','pife','cacheta','uno','loveletter'];
const SEAT_GAMES=[...PLAYABLE,...BOARD];
// Ludo e os jogos de cartas aceitam até 4 jogadores; os demais tabuleiros são 2.
function maxSeats(g){return (g==='reverso'||g==='desenho')?8:(g==='ludo'||PLAYABLE.includes(g))?4:2}
const GAME_META={
 truco:{emoji:'🃏',grad:'linear-gradient(135deg,#b3243b,#7a1626)',nome:'Truco',desc:'3 cartas, manilha e truco. Vença 2 vazas e leve a mão. Até 12 pontos. Com 2 jogadores é 1×1; com 4, em duplas 2×2.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 buraco:{emoji:'🃏',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:'Buraco / Canastra',desc:'Compre, forme jogos na mesa e bata. Some pontos até 500. Com 2 jogadores é 1×1; com 4, em duplas 2×2.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 pife:{emoji:'🃏',grad:'linear-gradient(135deg,#f2c14e,#b3243b)',nome:'Pife',desc:'9 cartas, compre e descarte até formar 3 jogos e bater o pife.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 cacheta:{emoji:'🃏',grad:'linear-gradient(135deg,#2a6b4a,#123524)',nome:'Cacheta',desc:'11 cartas, compre e descarte até formar os jogos e bater.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 uno:{emoji:'🎴',grad:'linear-gradient(135deg,#b3243b,#f2c14e)',nome:'UNO',desc:'Descarte as cartas, use +2, pular, inverter e coringa. Zere a mão!',tipo:'Jogável',jog:'2 a 4 jogadores'},
 loveletter:{emoji:'💌',grad:'linear-gradient(135deg,#c94f7c,#7a1626)',nome:'Love Letter',desc:'Blefe na corte com 16 cartas. Elimine os rivais ou fique com a carta maior.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 domino:{emoji:'🁣',grad:'linear-gradient(135deg,#f7f9f7,#b9d3c4)',nome:'Dominó',desc:'O trem vai se montando na mesa: encaixe as pedras nas pontas e bata. Some os pontos dos rivais até 100.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 livre:{emoji:'🔢',grad:'linear-gradient(135deg,#1c4a34,#2a6b4a)',nome:'Placar livre',desc:'Qualquer jogo, qualquer pontuação. Você define os pontos.',tipo:'Placar',jog:'2 ou mais'},
 quiz:{emoji:'🎄',grad:'linear-gradient(135deg,#123524,#b3243b)',nome:'Quiz de Natal',desc:'Dois bancos: 718 perguntas de Natal e 887 bíblicas. Escolha Natal, Bíblicas ou Geral. Cada acerto vale 10 pontos. Partidas de 20 perguntas.',tipo:'Jogável',jog:'1 ou mais'},
 emoji:{emoji:'😀',grad:'linear-gradient(135deg,#7b2fbe,#f2a33c)',nome:'Quiz de Emoji',desc:'Descubra a resposta pela pista e pela sequência de emojis. Dois bancos: 871 perguntas gerais e 670 bíblicas — escolha Geral, Bíblico ou Tudo (mistura os dois, 1541 perguntas). Cada acerto vale 10 pontos. Partidas de 20 perguntas.',tipo:'Jogável',jog:'1 ou mais'},
 velha:{emoji:'⭕',grad:'linear-gradient(135deg,#f2c14e,#123524)',nome:'Jogo da Velha',desc:'Três em linha para vencer. Jogue com um amigo ou contra a IA, em 3 níveis.',tipo:'Jogo com IA',jog:'1 ou 2 jogadores'},
 damas:{emoji:'⚫',grad:'linear-gradient(135deg,#6b4a2b,#2a1c10)',nome:'Damas',desc:'Captura obrigatória, dama no fim do tabuleiro. Capture todas as peças do rival.',tipo:'Jogável',jog:'2 jogadores'},
 onca:{emoji:'🐆',grad:'linear-gradient(135deg,#c98a2b,#123524)',nome:'Jogo da Onça',desc:'A onça caça os cachorros; os cachorros cercam a onça. Tradição brasileira.',tipo:'Jogável',jog:'2 jogadores'},
 ludo:{emoji:'🎲',grad:'linear-gradient(135deg,#b3243b,#2b6cb0)',nome:'Ludo',desc:'Dado, 4 peões por cor, capture e leve todos para o centro.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 lig4:{emoji:'🔴',grad:'linear-gradient(135deg,#2b6cb0,#b3243b)',nome:'Lig 4',desc:'Solte os discos e alinhe 4 em linha para vencer.',tipo:'Jogável',jog:'2 jogadores'},
 naval:{emoji:'🚢',grad:'linear-gradient(135deg,#1c4a6b,#123524)',nome:'Batalha Naval',desc:'Posicione a frota, atire e afunde todos os navios do rival.',tipo:'Jogável',jog:'2 jogadores'},
 reversi:{emoji:'🔄',grad:'linear-gradient(135deg,#1c6b3a,#0a2418)',nome:'Reversi',desc:'Vire os discos do rival e termine com mais discos no tabuleiro. Clássico jogo de estratégia 8×8.',tipo:'Jogável',jog:'2 jogadores'},
 pontinhos:{emoji:'▦',grad:'linear-gradient(135deg,#2b6cb0,#123524)',nome:'Jogo dos Pontinhos',desc:'Desenhe linhas entre os pontinhos e feche quadrados. Quem fechar mais quadrados vence. Cuidado com o terceiro lado!',tipo:'Jogável',jog:'2 jogadores'},
 trilha:{emoji:'♟️',grad:'linear-gradient(135deg,#6b4a2b,#2a1c10)',nome:'Trilha',desc:'Coloque 9 peças, forme moinhos de 3 em linha e remova as peças do rival até ele ficar com 2 ou sem lance.',tipo:'Jogável',jog:'2 jogadores'},
 reverso:{emoji:'🎙️',grad:'linear-gradient(135deg,#7b2fbe,#b3243b)',nome:'Áudio Reverso',desc:'Grave uma palavra, o app inverte o áudio e o outro tem que imitar o som estranho — ao inverter de novo, sai a palavra certa (ou quase!). No mesmo celular ou online com a turma.',tipo:'Jogável',jog:'2 ou mais'},
 desenho:{emoji:'🎨',grad:'linear-gradient(135deg,#2b6cb0,#c94f7c)',nome:'Adivinha o Desenho',desc:'Um desenha no quadro, o outro tem que descobrir o que é! Cores, pincéis e borracha. No mesmo celular ou online com a turma.',tipo:'Jogável',jog:'2 ou mais'},
 xrelampago:{emoji:'⚡',grad:'linear-gradient(135deg,#2b6cb0,#123524)',nome:'Xadrez Relâmpago',desc:'Xadrez sem peões num 6×6. Xeque-mate ou corrida do rei até o outro lado — partidas rápidas de 13 a 16 lances. Jogo criado pelo Rafael!',tipo:'Jogável',jog:'2 jogadores'}};
const RULES={
 truco:{t:'Truco — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> fazer 12 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 3 cartas e vira uma carta na mesa — a carta seguinte a ela é a manilha, a mais forte. Jogam-se até 3 vazas por mão: quem jogar a carta mais forte leva a vaza. Quem levar 2 vazas leva a mão.</p><p><b>Duplas (4 jogadores):</b> p1 e p3 formam uma dupla, p2 e p4 a outra — parceiros sentam frente a frente. A vez gira p1→p2→p3→p4 e a vaza é da dupla: a dupla que levar 2 vazas leva a mão e os pontos valem para os dois parceiros.</p><p><b>Truco:</b> toque em “Pedir truco!” para valer 3 pontos (depois 6 e 12). Qualquer jogador pode pedir; qualquer jogador da dupla adversária pode aceitar ou correr. A IA aceita ou corre conforme a mão dela.</p><p><b>Empate na vaza:</b> ninguém leva; a próxima vaza decide.</p><p><b>Contra a IA:</b> por enquanto, só 1×1. As duplas são só em salas multiplayer.</p>'},
 buraco:{t:'Buraco / Canastra — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> somar 500 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 11 cartas. Na sua vez, compre do monte ou do descarte, depois baixe jogos (trincas ou sequências do mesmo naipe, com 3 ou mais cartas) e descarte 1 carta.</p><p><b>Bater:</b> quando sua mão esvaziar (após baixar e descartar), você bate e soma 100 pontos + os pontos das cartas que restaram na mão dos rivais.</p><p><b>Comprar o descarte todo:</b> no Buraco, você pode comprar o descarte inteiro de uma vez (botão “Comprar o descarte todo”) — ótimo quando a mão trava sem jogo, pois injeta cartas novas.</p><p><b>Duplas (4 jogadores):</b> p1+p3 contra p2+p4. Os jogos baixados são de cada jogador, mas os pontos da batida valem para a dupla inteira.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Aumentar jogo na mesa:</b> você também pode somar cartas aos seus jogos já baixados: selecione 1 carta na mão e toque no jogo na mesa. Vale para sequências e trincas — e ajuda a esvaziar a mão para bater.</p><p><b>Monte esgotado:</b> se o monte precisar ser reembaralhado muitas vezes sem ninguém bater (3 vezes com 2 jogadores, 8 com 4), a rodada termina e contam-se os jogos baixados menos as cartas na mão de cada dupla — assim a partida nunca trava.</p><p><b>Pontos das cartas:</b> Ás 15, figuras 10, demais o valor da carta, coringa 20.</p><p><b>Contra a IA:</b> por enquanto, só 1×1. As duplas são só em salas multiplayer.</p>'},
 pife:{t:'Pife — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 3 rodadas. Ganha a rodada quem bater o pife primeiro.</p><p><b>Como joga:</b> cada um recebe 9 cartas. A vez gira entre todos os jogadores. Na sua vez, compre do monte ou do descarte e descarte 1 carta.</p><p><b>Bater o pife:</b> a batida é automática no descarte: se, depois de descartar, suas 9 cartas formarem 3 jogos (trincas ou sequências de 3), você bate na hora.</p><p><b>Sequência:</b> 3 cartas seguidas do mesmo naipe. <b>Trinca:</b> 3 cartas iguais.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 cacheta:{t:'Cacheta — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 3 rodadas. Ganha a rodada quem bater primeiro.</p><p><b>Como joga:</b> cada um recebe 11 cartas. A vez gira entre todos os jogadores. Na sua vez, compre do monte ou do descarte e descarte 1 carta.</p><p><b>Bater:</b> a batida é automática no descarte: se, depois de descartar, sua mão puder ser dividida em jogos (trincas ou sequências de 3 ou 4 cartas), você bate na hora.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 uno:{t:'UNO — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> descartar todas as cartas da mão. Some os pontos das cartas de TODOS os adversários e chegue a 500.</p><p><b>Como joga:</b> jogue uma carta da mesma cor, do mesmo número/símbolo da carta da mesa, ou um coringa. Sem carta jogável, compre 1 carta: se a carta comprada for jogável, você pode jogá-la na hora; senão, toque em “Passar a vez”. A vez gira entre todos os jogadores.</p><p><b>Ações:</b> +2 (o próximo jogador compra 2 e perde a vez), Pular (o próximo jogador perde a vez), Inverter (muda o sentido da vez; com 2 jogadores, você joga de novo), Coringa (escolha a cor) e +4 (o próximo jogador compra 4 e perde a vez).</p><p><b>Monte vazio:</b> um baralho novo é embaralhado com as cartas que não estão nas mãos nem na mesa.</p><p><b>Pontos:</b> números valem o número, ações 20, coringas 50.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 loveletter:{t:'Love Letter — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 4 rodadas. Vence a rodada quem for o último jogador vivo ou tiver a carta maior quando o monte acabar.</p><p><b>Como joga:</b> cada um tem 1 carta (1 carta fica oculta fora do jogo). Na sua vez, compre 1 e jogue 1, seguindo o efeito. Você escolhe o alvo dos efeitos entre os jogadores vivos (quem está protegido pela Aia não pode ser alvo): Guarda (1) adivinha a carta dele, Padre (2) vê a mão dele, Barão (3) compara as cartas, Aia (4) protege você até sua próxima vez, Príncipe (5) faz ele descartar e comprar outra, Rei (6) troca as mãos, Condessa (7) sem efeito, Princesa (8) — se você a jogar ou descartar, está fora.</p><p><b>Eliminação:</b> quem é eliminado pula a vez até a próxima rodada.</p><p><b>Fichas:</b> 1 por rodada vencida. Quem fizer 4, vence a partida.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 domino:{t:'Dominó — regras (clássico, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> somar 100 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 7 pedras (com 4 jogadores são as 28 pedras do jogo, sem monte). O trem vai se montando na mesa: cada pedra jogada tem que encaixar numa das duas pontas abertas, com o mesmo número — a pedra entra com o valor que encaixa virado para dentro e a outra ponta fica aberta. A carroça (pedra dupla, ex.: 5-5) fica atravessada no trem, como no dominó de verdade. As duas pontas abertas estão marcadas em dourado na mesa.</p><p><b>Bater:</b> quem descartar todas as pedras vence a rodada e soma os pontos das pedras de todos os demais.</p><p><b>Fechou:</b> se todos passarem em sequência, vence quem tiver menos pontos na mão e soma a diferença entre o total dos demais e o seu. Empate no menor total: rodada sem pontos.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 livre:{t:'Placar livre — regras',b:'<p><b>Objetivo:</b> você decide! Vale para qualquer jogo de mesa, cartas ou brincadeira.</p><p><b>Como usa:</b> crie a sala, adicione os jogadores ou times e some os pontos com os botões +10, +50, +100 e +500 (ou “Outro valor”).</p><p><b>Meta:</b> o host pode definir uma meta de pontos em “Mudar meta”.</p>'},
 quiz:{t:'Quiz de Natal — regras',b:'<p><b>Objetivo:</b> acertar o maior número de perguntas. Cada acerto vale 10 pontos.</p><p><b>Tópicos:</b> escolha antes de jogar: 🎄 Natal (718 perguntas — tradições, Papai Noel, ceia, músicas, filmes, história e curiosidades), 📖 Bíblicas (887 perguntas — Antigo e Novo Testamento) ou 🎲 Geral, que mistura os dois bancos.</p><p><b>Como joga:</b> as perguntas são sorteadas do banco do tópico escolhido. Cada jogador responde uma vez por pergunta.</p><p><b>Corrida:</b> quem acerta primeiro fecha a pergunta para todo mundo — os outros não podem mais responder aquela pergunta. A pergunta avança sozinha depois de uma pausa curta. Quem erra fica travado só naquela pergunta, mas os outros continuam podendo responder. Se ninguém acertar, a pergunta passa quando todos responderem (ou em 60 segundos).</p><p><b>Sem repetir:</b> nenhuma pergunta se repete dentro da mesma partida até o banco acabar; aí o baralho é embaralhado de novo.</p><p><b>Partida de 20 perguntas:</b> ao fim da 20ª pergunta a partida encerra sozinha e mostra o vencedor e o ranking de todos os jogadores. O host pode encerrar antes com “Encerrar partida” — e começar um quiz novo na mesma sala com “Iniciar novo quiz”.</p><p><b>Em sala:</b> o anfitrião escolhe o tópico ao criar a sala e começa o quiz com “Começar quiz” quando todos estiverem dentro.</p><p><b>Sozinho:</b> dá para jogar sozinho — também são 20 perguntas; depois de responder, a próxima pergunta vem sozinha, e no fim aparece a sua pontuação com “Jogar novamente”.</p>'},
 emoji:{t:'Quiz de Emoji — regras',b:'<p><b>Objetivo:</b> descobrir a resposta pela pista e pela sequência de emojis. Cada acerto vale 10 pontos.</p><p><b>Tópicos:</b> escolha antes de jogar: 😀 Geral (871 perguntas — filmes, músicas, comidas, animais, profissões, lugares, objetos, esportes, personagens, ditados e mais) ou 📖 Bíblico (670 perguntas — personagens, livros, milagres, parábolas, lugares, objetos e eventos da Bíblia) ou 🎲 Tudo, que mistura os dois bancos (1541 perguntas).</p><p><b>Como joga:</b> leia a pista, decifre os emojis e toque na alternativa certa. As perguntas são sorteadas do banco do tópico escolhido. Cada jogador responde uma vez por pergunta.</p><p><b>Corrida:</b> quem acerta primeiro fecha a pergunta para todo mundo — os outros não podem mais responder aquela pergunta. A pergunta avança sozinha depois de uma pausa curta. Quem erra fica travado só naquela pergunta, mas os outros continuam podendo responder. Se ninguém acertar, a pergunta passa quando todos responderem (ou em 60 segundos).</p><p><b>Sem repetir:</b> nenhuma pergunta se repete dentro da mesma partida até o banco acabar; aí o baralho é embaralhado de novo.</p><p><b>Partida de 20 perguntas:</b> ao fim da 20ª pergunta a partida encerra sozinha e mostra o vencedor e o ranking de todos os jogadores. O host pode encerrar antes com “Encerrar partida” — e começar um quiz novo na mesma sala com “Iniciar novo quiz”.</p><p><b>Em sala:</b> o anfitrião escolhe o tópico ao criar a sala e começa o quiz com “Começar quiz” quando todos estiverem dentro.</p><p><b>Sozinho:</b> dá para jogar sozinho — também são 20 perguntas; depois de responder, a próxima pergunta vem sozinha, e no fim aparece a sua pontuação com “Jogar novamente”.</p>'},
 velha:{t:'Jogo da Velha — regras',b:'<p><b>Objetivo:</b> fazer 3 em linha: na horizontal, na vertical ou na diagonal.</p><p><b>Como joga:</b> X começa. Cada jogador marca uma casa vazia por vez, alternando.</p><p><b>Empate:</b> se o tabuleiro encher sem ninguém completar a linha, deu velha (empate).</p><p><b>Contra a IA:</b> você é o X e a IA é o O. Escolha o nível: Fácil, Médio ou Difícil.</p>'},
 damas:{t:'Damas — regras (simplificado)',b:'<p><b>Objetivo:</b> capturar todas as peças do rival ou deixá-lo sem lance.</p><p><b>Como joga:</b> tabuleiro 8×8, 12 peças para cada lado, nas casas escuras. As peças andam 1 casa na diagonal, para frente. Toque numa peça com anel dourado e depois numa casa verde ● — só as casas verdes são destinos possíveis; as casas sem marca estão vazias.</p><p><b>Captura obrigatória:</b> se houver captura, você é obrigado a capturar — pulando por cima da peça rival para a casa vazia logo atrás, para frente <b>ou para trás</b>. Capturas em sequência continuam no mesmo lance: depois de capturar, a mesma peça tem que continuar se puder capturar de novo.</p><p><b>Dama:</b> ao chegar na última fileira, a peça vira dama 👑 e passa a andar e capturar a qualquer distância na diagonal. A promoção encerra o lance (a dama não continua capturando no mesmo lance).</p><p><b>Empate:</b> se a mesma posição se repetir 3 vezes ou passarem 60 lances sem nenhuma captura, a partida empata. Também empata na hora por material insuficiente: se restarem só damas, 1 contra 1 ou 2 contra 2.</p><p><b>Contra a IA:</b> Fácil joga aleatório; Médio prefere capturas longas e promoção; Difícil evita deixar peça na mira do rival.</p>'},
 onca:{t:'Jogo da Onça — regras (simplificado)',b:'<p><b>Objetivo:</b> jogo tradicional brasileiro, assimétrico: 1 onça contra 14 cachorros.</p><p><b>Tabuleiro:</b> 31 pontos — uma grade 5×5 com um triângulo (a toca) na borda de baixo. A onça começa no <b>ponto central</b> da grade; os cachorros começam nas duas primeiras fileiras e nos 4 pontos externos da terceira.</p><p><b>A toca:</b> o triângulo é uma armadilha com poucas saídas — entrar nela é perigoso para a onça, que pode ficar presa lá dentro.</p><p><b>A onça:</b> anda 1 ponto por vez pelas linhas e captura pulando sobre um cachorro para um ponto vazio logo atrás (pode encadear capturas). Vence ao capturar <b>5 cachorros</b>. A onça começa jogando.</p><p><b>Os cachorros:</b> andam 1 ponto por vez pelas linhas e <b>não capturam</b>. Vencem ao cercar a onça até ela não ter nenhum lance legal.</p><p><b>Escolha o lado:</b> contra a IA, você escolhe ser a Onça ou os Cachorros. Em sala, o anfitrião (p1) é a onça e o outro jogador é os cachorros.</p><p><b>Empate:</b> se a mesma posição se repetir 3 vezes ou passarem 60 lances sem nenhuma captura, a partida empata.</p><p><b>Contra a IA:</b> a onça da IA prefere as capturas mais longas; os cachorros da IA tentam fechar as saídas da onça.</p>'},
 ludo:{t:'Ludo — regras (simplificado)',b:'<p><b>Objetivo:</b> levar os 4 peões da sua cor até o centro do tabuleiro. Quem levar os 4 primeiro vence.</p><p><b>Como joga:</b> toque em “Rolar o dado” e depois num peão com anel dourado para mover — a casa verde ● mostra onde ele vai parar. Os peões andam no sentido horário pelo caminho.</p><p><b>Sair da base:</b> só com 6 no dado. Cada peão precisa de um 6 para sair.</p><p><b>Captura:</b> cair na casa de um peão rival (fora das casas ⭐ seguras) manda o peão dele de volta para a base.</p><p><b>Casas seguras ⭐:</b> as casas de saída de cada cor e as 4 estrelas — nelas ninguém é capturado.</p><p><b>Jogada extra:</b> tirar 6, capturar um peão ou levar um peão para casa dá direito a rolar o dado de novo. Mas três 6 seguidos passam a vez!</p><p><b>Chegada exata:</b> para entrar no centro, o dado precisa ser exato — se sobrar, o peão não anda.</p><p><b>Contra a IA:</b> você + 3 IAs (4 jogadores). Em sala, de 2 a 4 jogadores.</p>'},
 lig4:{t:'Lig 4 — regras',b:'<p><b>Objetivo:</b> alinhar 4 discos seus — na horizontal, na vertical ou na diagonal.</p><p><b>Como joga:</b> toque numa coluna (▼) para soltar o disco; ele cai na casa mais baixa livre da coluna — o ponto verde mostra onde ele vai parar.</p><p><b>Empate:</b> se o tabuleiro encher sem ninguém alinhar 4, deu empate.</p><p><b>Contra a IA:</b> Fácil joga aleatório; Médio ganha quando pode e bloqueia a sua vitória; Difícil enxerga jogadas futuras e monta armadilhas.</p>'},
 naval:{t:'Batalha Naval — regras (simplificado)',b:'<p><b>Objetivo:</b> afundar todos os navios do rival antes que ele afunde os seus.</p><p><b>Frota:</b> Porta-aviões (5), Encouraçado (4), Cruzador (3), Submarino (3) e Contratorpedeiro (2).</p><p><b>Posicionamento:</b> os navios já nascem posicionados. Toque em “Embaralhar navios” para sortear de novo; para mover um navio, toque nele e depois numa casa vazia (ele mantém a direção); “Girar navio” troca a direção do navio selecionado. Quando estiver pronto, toque em “Pronto para a batalha” — a partida só começa quando os dois posicionarem.</p><p><b>Tiros:</b> na sua vez, toque numa casa do tabuleiro inimigo: 💧 água, 🎯 acerto, 💥 navio afundado. Os tiros alternam entre os jogadores.</p><p><b>Contra a IA:</b> a IA posiciona a frota aleatoriamente e atira no modo caça: depois de um acerto, ela procura ao redor do acerto.</p><p><b>Privacidade:</b> cada jogador só vê os próprios navios e os tiros no tabuleiro do rival.</p>'},
 reversi:{t:'Reversi — regras',b:'<p><b>Objetivo:</b> terminar a partida com mais discos da sua cor no tabuleiro.</p><p><b>Como joga:</b> tabuleiro 8×8. Você joga com as pretas ⚫ e começa; o rival joga com as brancas ⚪. No centro já há 4 discos: 2 pretos e 2 brancos na diagonal.</p><p><b>A jogada:</b> na sua vez, toque num ponto ● — só valem as casas com ponto. Você coloca um disco numa casa vazia de modo a “sanduichar” discos do rival em linha (na horizontal, na vertical ou na diagonal): todos os discos sanduichados entre o seu disco novo e outro disco seu viram da sua cor.</p><p><b>Passar a vez:</b> se você não tiver nenhuma casa com ponto, não tem jogada — toque em “Passar a vez” e o rival joga de novo. Se nenhum dos dois tiver jogada, a partida termina na hora.</p><p><b>Fim de jogo:</b> quando o tabuleiro encher ou ninguém tiver jogada, vence quem tiver mais discos. Empate se os dois tiverem o mesmo número.</p><p><b>Dica:</b> os cantos são as casas mais fortes do jogo — um disco no canto nunca mais vira. Já as casas vizinhas aos cantos são perigosas: elas ajudam o rival a tomar o canto.</p><p><b>Contra a IA:</b> Fácil joga aleatório; Médio prefere cantos e bordas e captura mais discos; Difícil avalia a posição do tabuleiro (cantos valem muito, casas vizinhas aos cantos valem pouco) e pensa 1 lance à frente.</p>'},
 pontinhos:{t:'Jogo dos Pontinhos — regras',b:'<p><b>Objetivo:</b> fechar mais quadrados que o rival. São 16 quadrados (grade 5×5 de pontinhos, 40 linhas no total).</p><p><b>Como joga:</b> na sua vez, toque num traço entre dois pontinhos vizinhos (na horizontal ou na vertical) para desenhar a linha. Cada jogador desenha 1 linha por vez.</p><p><b>Fechou, jogou de novo:</b> quem fecha um quadrado marca o quadrado com a sua cor e joga de novo — dá para fechar vários quadrados numa só vez.</p><p><b>Cuidado com o terceiro lado:</b> deixar um quadrado com 3 lados desenhados é um convite: o rival fecha o quadrado na vez dele. Evite dar quadrados de presente!</p><p><b>Fim de jogo:</b> quando todas as 40 linhas forem desenhadas, vence quem fechou mais quadrados. Empate se os dois fecharem 8.</p><p><b>Contra a IA:</b> Fácil desenha linhas aleatórias; Médio fecha quadrados quando pode e evita dar o terceiro lado; Difícil pensa nas cadeias de quadrados — pega a cadeia inteira e entrega a menor cadeia possível ao rival.</p>'},
 trilha:{t:'Trilha — regras',b:'<p><b>Objetivo:</b> deixar o rival com 2 peças ou sem nenhum lance. Cada jogador tem 9 peças.</p><p><b>Tabuleiro:</b> 24 pontos — 3 quadrados ligados por linhas. As peças andam só pelas linhas.</p><p><b>1 · Colocar:</b> no começo, cada jogador coloca 1 peça por vez num ponto vazio, alternando, até os dois terem 9 peças no tabuleiro.</p><p><b>2 · Andar:</b> depois, toque numa peça sua e depois num ponto vazio vizinho (ligado por uma linha) para deslizá-la.</p><p><b>3 · Voar:</b> quem ficar com só 3 peças pode voar: mover a peça para QUALQUER ponto vazio do tabuleiro.</p><p><b>Moinho:</b> 3 peças suas em linha (numa das 16 linhas do tabuleiro) formam um moinho — e você remove 1 peça do rival na hora. Peças que estão num moinho não podem ser removidas, a não ser que TODAS as peças do rival estejam em moinhos.</p><p><b>Fim de jogo:</b> vence quem deixar o rival com 2 peças ou sem lance legal.</p><p><b>Contra a IA:</b> Fácil joga aleatório; Médio faz moinho quando pode, bloqueia o seu moinho e evita te entregar um; Difícil pensa 3 lances à frente (minimax) avaliando peças, moinhos, ameaças e mobilidade.</p>'},
 xrelampago:{t:'Xadrez Relâmpago — regras',b:'<p><b>Objetivo:</b> dar xeque-mate OU vencer a corrida do rei. Jogo criado pelo Rafael: xadrez sem peões num tabuleiro 6×6, 5 peças cada (rei, rainha, torre, bispo e cavalo).</p><p><b>Peças:</b> andam e capturam exatamente como no xadrez normal. Sem roque, promoção ou en passant. O rei nunca pode ficar em xeque nem pisar numa casa atacada.</p><p><b>Corrida do rei:</b> leve seu rei até a última fileira do rival — fileira 6 para as brancas, fileira 1 para as pretas — e você vence na hora. Se as brancas chegarem primeiro, as pretas têm UMA última chance: se o rei preto também chegar à fileira 1 com esse lance, é empate.</p><p><b>Limite:</b> 30 lances por jogador. No limite, mais material vence (rainha 9, torre 5, bispo 3, cavalo 3, rei 0); material igual é empate.</p><p><b>Outros empates:</b> afogamento (sem lance legal e sem xeque) e posição repetida 3 vezes.</p><p><b>Contra a IA:</b> Fácil pensa 1 lance à frente; Médio, 2; Difícil, 3 (minimax) avaliando material e o avanço do rei na corrida.</p>'},
 reverso:{t:'Áudio Reverso — regras',b:'<p><b>Objetivo:</b> descobrir a palavra secreta ouvindo ela de trás para frente — e imitar o som reverso para, ao inverter de novo, sair a palavra certa.</p><p><b>📱 Mesmo celular:</b> um jogador grava uma palavra ou nome falando certo (até 4 segundos). O app inverte o áudio e toca o reverso. O outro escuta o reverso quantas vezes quiser, grava imitando aquele som estranho e o app inverte a imitação: se imitou bem, sai a palavra certa! Os dois áudios ficam um embaixo do outro para comparar. Vocês julgam: tocou em “Acertou!”, quem imitou ganha 1 ponto. Na rodada seguinte, troca quem grava primeiro.</p><p><b>🌐 Online:</b> a cada rodada, um jogador é o gravador: grava a palavra certa e escreve em segredo o que falou. Os outros escutam o áudio reverso, gravam a tentativa imitando e escrevem o palpite. Na revelação, aparece a palavra secreta, o áudio original e a tentativa de cada um já invertida. Quem escrever igual à palavra secreta (sem se preocupar com acento ou maiúscula) ganha 1 ponto. O gravador roda a cada rodada.</p><p><b>Microfone:</b> o navegador pede permissão na hora de gravar — é só permitir. As gravações são curtinhas e ficam só na rodada atual.</p>'},
 desenho:{t:'Adivinha o Desenho — regras',b:'<p><b>Objetivo:</b> descobrir o que o outro desenhou no quadro.</p><p><b>📱 Mesmo celular:</b> um jogador pensa numa palavra (só na cabeça, sem escrever nada) e desenha no quadro — tem cores, 3 tamanhos de pincel, borracha, desfazer e limpar. Depois passa o celular: o outro olha o desenho e tenta descobrir falando em voz alta. Vocês julgam: tocou em “Acertou!”, quem adivinhou ganha 1 ponto. Na rodada seguinte, troca quem desenha.</p><p><b>🌐 Online:</b> a cada rodada, um jogador escreve a palavra em segredo e desenha no quadro — o desenho aparece para a sala enquanto ele desenha. Os outros escrevem o palpite. Na revelação, aparece a palavra secreta e o palpite de cada um: quem escrever igual (sem se preocupar com acento ou maiúscula) ganha 1 ponto. Quem desenha roda a cada rodada; só quem desenha mexe no quadro.</p>'},
 'velha-ia':{t:'Jogo da Velha contra a IA — regras',b:'<p><b>Objetivo:</b> fazer 3 em linha antes da IA. Você é o X e começa; a IA é o O.</p><p><b>Fácil:</b> a IA joga em casas aleatórias. Bom para começar e para as crianças.</p><p><b>Médio:</b> a IA ganha quando pode e bloqueia a sua vitória. Quando não há lance óbvio, prefere o centro e os cantos.</p><p><b>Difícil:</b> a IA joga perfeito (minimax) e nunca perde — no máximo você empata. Desafio para quem já domina o jogo.</p><p><b>Adaptação:</b> com 2 vitórias seguidas, o app sugere subir de nível; com 2 derrotas seguidas, sugere descer. O placar do duelo (você × IA) fica salvo neste aparelho.</p>'}};
const QZ_FALLBACK=[["Em que data se comemora o Natal?",["24 de dezembro","25 de dezembro","31 de dezembro","6 de janeiro"],1],
["Quantas renas puxam o trenó do Papai Noel, contando o Rodolfo?",["7","8","9","12"],2],
["Qual cor se costuma vestir no Réveillon para simbolizar paz?",["Branco","Vermelho","Preto","Verde"],0],
["Qual alimento se come na virada para atrair dinheiro?",["Batata","Lentilha","Beterraba","Macarrão"],1],
["Em que cidade fica a famosa festa de Réveillon na Praia de Copacabana?",["Santos","Salvador","Rio de Janeiro","Recife"],2],
["Em que cidade nasceu Jesus, segundo a Bíblia?",["Belém","Nazaré","Jerusalém","Roma"],0],
["De que país vem o panetone?",["França","Portugal","Itália","Espanha"],2],
["Quais foram os presentes dos Reis Magos?",["Ouro, prata e bronze","Ouro, incenso e mirra","Mirra, trigo e vinho","Incenso, sal e ouro"],1]];
const QZ=(typeof globalThis!=='undefined'&&Array.isArray(globalThis.QZ)&&globalThis.QZ.length>=8)?globalThis.QZ:QZ_FALLBACK;
// v29: banco bíblico (quiz-questions-bible.js) — mesmo formato do QZ.
const QZB_FALLBACK=[["Em que cidade nasceu Jesus, segundo a Bíblia?",["Belém","Nazaré","Jerusalém","Roma"],0],
["Quem construiu a arca?",["Moisés","Davi","Noé","Abraão"],2],
["Quem foi jogado na cova dos leões?",["Daniel","José","Jonas","Elias"],0],
["Quantos mandamentos Deus deu a Moisés?",["7","10","12","5"],1],
["Quem traiu Jesus por 30 moedas de prata?",["Pedro","Judas Iscariotes","Tomé","Mateus"],1],
["Qual é o primeiro livro da Bíblia?",["Êxodo","Gênesis","Salmos","Mateus"],1],
["Quem foi o primeiro homem criado por Deus?",["Noé","Adão","Abraão","Moisés"],1],
["Quantos apóstolos Jesus escolheu?",["10","7","12","40"],2]];
const QZB=(typeof globalThis!=='undefined'&&Array.isArray(globalThis.QZB)&&globalThis.QZB.length>=8)?globalThis.QZB:QZB_FALLBACK;
// v45: bancos do Quiz de Emoji (quiz-questions-emoji.js / -bible.js).
// Mesmo formato do QZ: [pergunta, [4 opções], índice da correta], com a
// pergunta no formato "Pista: <categoria>\n<sequência de emojis>".
const QZE_FALLBACK=[["Pista: Apóstolo\n🎣🐓🗝️",["Paulo","Pedro","João","Tiago"],1],
["Pista: Filme\n🦁👑",["O Rei Leão","Aladdin","Mulan","A Bela e a Fera"],0],
["Pista: Animal\n🐶🏠",["Gato","Cachorro","Papagaio","Coelho"],1],
["Pista: Comida\n🍝🍅",["Pizza","Lasanha","Macarrão","Risoto"],2],
["Pista: Profissão\n🩺💉",["Professor","Médico","Engenheiro","Cozinheiro"],1],
["Pista: Personagem bíblico\n👨🍎🐍",["Noé","Adão","Moisés","Davi"],1],
["Pista: Livro bíblico\n🌱🌍",["Êxodo","Gênesis","Salmos","Mateus"],1],
["Pista: Milagre de Jesus\n🍷💧",["Água transformada em vinho","Multiplicação dos pães","Jesus anda sobre as águas","Cura do leproso"],0]];
const QZE=(typeof globalThis!=='undefined'&&Array.isArray(globalThis.QZE)&&globalThis.QZE.length>=8)?globalThis.QZE:QZE_FALLBACK;
const QZEB_FALLBACK=[["Pista: Personagem bíblico\n🌊🪨",["Moisés","Noé","Davi","Abraão"],0],
["Pista: Livro bíblico\n🦁🙏",["Daniel","Ester","Rute","Jonas"],0],
["Pista: Milagre bíblico\n🌊🪨",["Abertura do Mar Vermelho","Maná do céu","Água da rocha","Sol parado"],0],
["Pista: Parábola de Jesus\n👦🐷",["O Filho Pródigo","O Bom Samaritano","O Semeador","A Ovelha Perdida"],0],
["Pista: Lugar bíblico\n⭐👶",["Nazaré","Belém","Jerusalém","Cafarnaum"],1],
["Pista: Mandamento\n6️⃣🔪",["Não matarás","Não furtarás","Não adulterarás","Não cobiçarás"],0],
["Pista: Salmo\n🐑🙏",["Salmo 23","Salmo 91","Salmo 1","Salmo 150"],0],
["Pista: Tribo de Israel\n🦁👑",["Judá","Levi","Benjamim","Rúben"],0]];
const QZEB=(typeof globalThis!=='undefined'&&Array.isArray(globalThis.QZEB)&&globalThis.QZEB.length>=8)?globalThis.QZEB:QZEB_FALLBACK;
// --- Quiz sem repetição (v10): s.asked guarda os índices já sorteados na sala;
// s.qi é a pergunta atual; s.q é quantas já foram feitas na sala (não o total
// do banco). Quando todas já saíram, o baralho recomeça (asked é zerado).
// v18: cada partida de Quiz tem QUIZ_LEN perguntas; ao fim da última, a
// partida encerra e mostra vencedor + ranking.
const QUIZ_LEN=20;
// v29: tópicos do Quiz — natal (QZ), biblia (QZB) ou geral (os dois bancos).
// O tópico fica em s.topic e viaja com o estado da sala (Firebase); sem
// tópico, salas antigas caem em 'natal'. QUIZ_TOPIC_SEL é a escolha do
// jogador no modal de entrada (solo e multiplayer).
const QUIZ_TOPICS={natal:{emoji:'🎄',nome:'Natal'},biblia:{emoji:'📖',nome:'Bíblicas'},geral:{emoji:'🎲',nome:'Geral'}};
let QUIZ_TOPIC_SEL='natal';
// v45: tópicos do Quiz de Emoji — geral (QZE) ou biblia (QZEB). O tópico
// salvo em s.topic usa o prefixo 'emoji-' (ex.: 'emoji-geral') para o
// quizBank rotear só pelo tópico, sem precisar saber o jogo — o estado
// da sala não carrega o jogo. EMOJI_TOPIC_SEL é a escolha no modal.
// v46: 'tudo' mistura os dois bancos (QZE.concat(QZEB)), como o Geral
// do Quiz de Natal mistura QZ e QZB.
const EMOJI_TOPICS={geral:{emoji:'😀',nome:'Geral'},biblia:{emoji:'📖',nome:'Bíblico'},tudo:{emoji:'🎲',nome:'Tudo'}};
let EMOJI_TOPIC_SEL='emoji-geral';
// v45: helper — quiz e emoji compartilham o motor (kind 'quiz').
function isQuizGame(g){return g==='quiz'||g==='emoji'}
function quizTopic(s){const t=s&&s.topic;if(t&&QUIZ_TOPICS[t])return t;if(typeof t==='string'&&t.startsWith('emoji-')&&EMOJI_TOPICS[t.slice(6)])return t;return 'natal'}
function quizTopicOf(extra){const t=extra&&extra.topic;if(t&&QUIZ_TOPICS[t])return t;if(typeof t==='string'&&t.startsWith('emoji-')&&EMOJI_TOPICS[t.slice(6)])return t;return 'natal'}
function quizBank(s){const t=quizTopic(s);if(t==='emoji-tudo')return QZE.concat(QZEB);if(t==='emoji-biblia')return QZEB;if(t==='emoji-geral')return QZE;if(t==='biblia')return QZB;if(t==='geral')return QZ.concat(QZB);return QZ}
function quizTopicLabel(s){const t=quizTopic(s);if(t.startsWith('emoji-')){const e=EMOJI_TOPICS[t.slice(6)];return e.emoji+' '+e.nome}const q=QUIZ_TOPICS[t];return q.emoji+' '+q.nome}
function quizCurrentIndex(s){const B=quizBank(s);if(s.qi!=null&&B[s.qi])return s.qi;return (s.q||0)%B.length}
function quizDrawNext(s){const B=quizBank(s);let asked=Array.isArray(s.asked)?[...s.asked]:[];if(asked.length>=B.length)asked=[];let idx;do{idx=Math.floor(Math.random()*B.length)}while(asked.includes(idx));asked.push(idx);s.asked=asked;s.qi=idx;s.q=(s.q||0)+1;s.qAt=Date.now();
// v31: sortear uma pergunta NOVA limpa o fechamento, a reivindicação e
// as respostas da pergunta anterior. Isso importa no "Iniciar novo quiz"
// e no Reiniciar, que constroem um estado novo e salvam com update():
// o update() funde folha a folha, então um estado novo SEM essas chaves
// deixaria o qClosed/qAdv/ans da partida anterior vivos — a pergunta 1
// do novo quiz já nasceria fechada (e com os botões travados para quem
// respondeu a última pergunta). O null vira delete no update.
s.qClosed=null;s.qAdv=null;s.ans=null;return idx}
// v31: corrida do Quiz — o primeiro acerto fecha a pergunta para todo
// mundo e ela avança sozinha depois de uma pausa curta (não há mais o
// botão "Próxima pergunta"). Marcadores no estado: s.qClosed={by,at}
// (quem acertou) e s.qAdv={by,at} (reivindicação do avanço, com
// expiração). s.qAt marca quando a pergunta foi sorteada: se ninguém
// acertar e o tempo (60s) esgotar, a pergunta passa sem ponto.
const QUIZ_ADV_MS=2500; // pausa para todo mundo ver o resultado antes de avançar
const QUIZ_Q_TIMEOUT_MS=60000; // pergunta sem acerto passa sozinha após 60s
const QUIZ_ADV_CLAIM_MS=10000; // reivindicação de avanço expira em 10s
let QUIZ_ADV={sig:'',timer:null};
function quizClosedInfo(r){
 const s=r&&r.s;if(!s||s.qi==null)return null;
 if(s.qClosed&&typeof s.qClosed==='object')return {by:s.qClosed.by||'',at:s.qClosed.at||0,marked:true,timeout:false};
 // Sem acerto: fecha quando todos os jogadores da partida (chaves de
 // s.pts, que nascem no início) já responderam — ou saíram da sala.
 // Todos erraram: a pergunta passa sem ponto para ninguém.
 const pts=Object.keys(s.pts||{}),ans=s.ans||{},pl=r.players||{};
 if(pts.length&&pts.every(k=>ans[k]!=null||!pl[k]))return {by:'',at:0,marked:false,timeout:false};
 // Tempo esgotado sem acerto: também fecha (a pergunta passa sem ponto).
 if(s.qAt&&Date.now()-s.qAt>QUIZ_Q_TIMEOUT_MS)return {by:'',at:0,marked:false,timeout:true};
 return null}
// v31: no Node (suítes de teste sem relógio virtual), um timer pendente
// seguraria o processo aberto até disparar; unref() deixa o processo
// sair. No navegador setTimeout devolve número (sem unref) e nada muda.
function quizTimer(fn,ms){const t=setTimeout(fn,ms);if(t&&typeof t.unref==='function')t.unref();return t}
function quizMaybeAdvance(r){
 try{
  if(!r||!isQuizGame(r.g)||r.status!=='open'||!r.s||r.s.qi==null)return;
  const info=quizClosedInfo(r);
  const sig=rid+'|'+r.s.qi+'|'+(info?(info.by||'all'):'open');
  if(QUIZ_ADV.sig===sig){
   if(QUIZ_ADV.timer)return; // já agendado para este fechamento/pergunta
   // O timer disparou e a pergunta continua fechada (quem reivindicou o
   // avanço sumiu): tenta de novo depois do prazo da reivindicação.
   const myRid=rid;
   QUIZ_ADV.timer=quizTimer(()=>{QUIZ_ADV.timer=null;quizAdvanceAttempt(myRid)},QUIZ_ADV_CLAIM_MS);
   return}
  QUIZ_ADV.sig=sig;
  if(QUIZ_ADV.timer)clearTimeout(QUIZ_ADV.timer);
  const myRid=rid;
  let delay=QUIZ_ADV_MS;
  if(!info){ // pergunta aberta: acorda quando o tempo esgotar
   const qAt=r.s.qAt||0;delay=qAt?Math.max(1000,QUIZ_Q_TIMEOUT_MS-(Date.now()-qAt)):QUIZ_Q_TIMEOUT_MS}
  QUIZ_ADV.timer=quizTimer(()=>{QUIZ_ADV.timer=null;quizAdvanceAttempt(myRid)},delay);
 }catch(e){}}
async function quizAdvanceAttempt(myRid){
 try{
  if(myRid!==undefined&&myRid!==rid)return; // saiu da sala: cancela
  const cur=rooms[rid];if(!cur||!isQuizGame(cur.g)||cur.status!=='open'||!cur.s)return;
  if(cur.s.qi==null)return;
  if(!quizClosedInfo(cur))return; // pergunta já avançou
  // Reivindica o avanço: só um cliente avança. Reivindicação velha (o
  // cliente sumiu no meio) expira e outro cliente assume.
  const res=await R().child('s/qAdv').transaction(v=>{
   if(!v||!v.at||Date.now()-(v.at||0)>QUIZ_ADV_CLAIM_MS)return {by:me.k,at:Date.now()};
   return undefined});
  if(!res||!res.committed)return; // outro cliente está avançando
  // Releitura após reivindicar: a pergunta pode ter avançado nesse meio tempo.
  const cur2=rooms[rid];if(!cur2||!isQuizGame(cur2.g)||cur2.status!=='open'||!cur2.s)return;
  if(!quizClosedInfo(cur2)){await R().child('s/qAdv').set(null);return}
  if((cur2.s.q||0)>=QUIZ_LEN){await R().child('s/qAdv').set(null);await finish();return}
  const ns=clone(cur2.s);quizDrawNext(ns); // quizDrawNext limpa ans/qClosed/qAdv
  await R().update(stateUpdate({s:ns}));
 }catch(e){}}
const AI_LEVELS={facil:'Fácil',medio:'Médio',dificil:'Difícil'};
const WIN_LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const aiEmpty=b=>[...b].map((c,i)=>c==='-'?i:-1).filter(i=>i>=0);
const aiWinner=b=>{for(const l of WIN_LINES){if(b[l[0]]!=='-'&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]]}return null};
function aiMinimax(b,turn){const w=aiWinner(b);if(w==='O')return 10;if(w==='X')return -10;const e=aiEmpty(b);if(!e.length)return 0;
 if(turn==='O'){let best=-99;for(const i of e){b[i]='O';best=Math.max(best,aiMinimax(b,'X'));b[i]='-'}return best}
 let best=99;for(const i of e){b[i]='X';best=Math.min(best,aiMinimax(b,'O'));b[i]='-'}return best}
function aiMove(board,level){
 const b=[...board],e=aiEmpty(b);if(!e.length)return -1;
 if(level==='facil')return e[Math.floor(Math.random()*e.length)];
 if(level==='medio'){
  for(const i of e){b[i]='O';if(aiWinner(b)==='O')return i;b[i]='-'}
  for(const i of e){b[i]='X';if(aiWinner(b)==='X'){b[i]='-';return i}b[i]='-'}
  if(b[4]==='-')return 4;
  const corners=e.filter(i=>[0,2,6,8].includes(i));if(corners.length)return corners[Math.floor(Math.random()*corners.length)];
  return e[Math.floor(Math.random()*e.length)]}
 let best=-99,move=e[0];for(const i of e){b[i]='O';const s=aiMinimax(b,'X');b[i]='-';if(s>best){best=s;move=i}}return move}
// Desempenho contra a IA, por jogo, salvo só neste aparelho.
function aiStats(g){try{return JSON.parse(localStorage.getItem('nz_ai_'+g)||'{}')}catch(e){return{}}}
function aiSaveStats(g,s){try{localStorage.setItem('nz_ai_'+g,JSON.stringify(s))}catch(e){}}
function aiLevel(g){return aiStats(g).level||'medio'}
function aiRecord(g,result){const s=aiStats(g);s.wins=s.wins||0;s.losses=s.losses||0;s.draws=s.draws||0;s.streakW=s.streakW||0;s.streakL=s.streakL||0;
 if(result==='win'){s.wins++;s.streakW++;s.streakL=0}else if(result==='loss'){s.losses++;s.streakL++;s.streakW=0}else{s.draws++;s.streakW=0;s.streakL=0}
 s.level=s.level||'medio';aiSaveStats(g,s);return s}
function aiSuggestion(g){const s=aiStats(g),ord=['facil','medio','dificil'],i=ord.indexOf(s.level||'medio');
 if((s.streakW||0)>=2&&i<2)return 'Você venceu 2 seguidas! Que tal subir para o nível '+AI_LEVELS[ord[i+1]]+'?';
 if((s.streakL||0)>=2&&i>0)return 'Você perdeu 2 seguidas. Que tal descer para o nível '+AI_LEVELS[ord[i-1]]+'?';
 return ''}
function openRules(g){const r=RULES[g]||RULES.velha,dlg=$('#rulesDlg');if(!dlg)return;
 $('#rulesTitle').textContent=r.t;$('#rulesBody').innerHTML=r.b;if(typeof dlg.showModal==='function')dlg.showModal();else dlg.hidden=false}
// --- Sons básicos (v16): Web Audio, sem arquivos externos ---
// Tons curtos gerados por oscilador (nada de arquivo de áudio): um som
// para cada momento do jogo. O AudioContext só é criado depois do primeiro
// toque do usuário (regra dos navegadores contra autoplay) e tudo tem
// try/catch: se o áudio estiver indisponível, o jogo segue em silêncio,
// sem quebrar nada. A preferência fica em localStorage (natalzou-sound).
let AUDIO_CTX=null,SOUND_ON=true;
try{SOUND_ON=localStorage.getItem('natalzou-sound')!=='off'}catch(e){}
function audioCtx(){
 try{
  const AC=(typeof AudioContext!=='undefined')?AudioContext:((typeof webkitAudioContext!=='undefined')?webkitAudioContext:null);
  if(!AC)return null;
  if(!AUDIO_CTX)AUDIO_CTX=new AC();
  if(AUDIO_CTX.state==='suspended'){const p=AUDIO_CTX.resume();if(p&&p.catch)p.catch(()=>{})}
  return AUDIO_CTX;
 }catch(e){return null}}
function sfx(name){
 if(!SOUND_ON)return;
 try{
  const ctx=audioCtx();if(!ctx)return;
  const TONES={select:[[660,0.06]],play:[[520,0.08],[780,0.1]],capture:[[520,0.09],[300,0.14]],draw:[[300,0.07]],dice:[[700,0.05],[500,0.05],[820,0.06]],win:[[523,0.12],[659,0.12],[784,0.12],[1046,0.22]],lose:[[392,0.14],[330,0.14],[262,0.24]],turn:[[880,0.09],[1174,0.12]]};
  const seq=TONES[name]||TONES.select;
  let at=ctx.currentTime;
  for(const [f,d] of seq){
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(0.0001,at);
   g.gain.exponentialRampToValueAtTime(0.12,at+0.012);
   g.gain.exponentialRampToValueAtTime(0.0001,at+d);
   o.connect(g);g.connect(ctx.destination);
   o.start(at);o.stop(at+d+0.03);
   at+=d*0.85;
  }
 }catch(e){}}
function setSound(on){
 SOUND_ON=!!on;
 try{localStorage.setItem('natalzou-sound',SOUND_ON?'on':'off')}catch(e){}
 const b=document.querySelector('#soundBtn');
 if(b)b.textContent=SOUND_ON?'🔊 Som':'🔇 Mudo';
}
function soundOn(){return SOUND_ON}
// --- Modal e toast: substituem prompt/alert/confirm ---
let dlgResolve=null,dlgIgnoreClose=false,toastTimer=null;
function toast(msg,kind){const t=$('#toast');if(!t)return;t.textContent=msg;t.className=kind||'';t.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},3800)}
function showDlg(title,bodyHTML,buttons){
 const dlg=$('#appDlg');if(!dlg)return Promise.resolve(null);
 // Se outro modal ainda estava pendente, resolve ele com null antes de
 // reaproveitar o diálogo — nunca deixe dois resolves disputando o mesmo dlgResolve.
 if(dlgResolve){const r=dlgResolve;dlgResolve=null;r(null)}
 $('#dlgTitle').textContent=title;$('#dlgBody').innerHTML=bodyHTML;
 $('#dlgFoot').innerHTML=(buttons||[{v:'ok',label:'OK',cls:'gold'}]).map(b=>`<button type="button" data-dlg="${esc(b.v)}" class="${esc(b.cls||'')}">${esc(b.label)}</button>`).join('');
 if(typeof dlg.showModal==='function'&&!dlg.open)dlg.showModal();
 return new Promise(res=>{dlgResolve=res})}
// A ordem aqui é o conserto do bug da v7: limpe dlgResolve ANTES de fechar,
// para que o evento 'close' (que pode chegar atrasado no celular) não
// resolva o modal seguinte com null e faça o botão "Criar sala" não fazer nada.
function closeDlg(v){const dlg=$('#appDlg');const r=dlgResolve;dlgResolve=null;if(dlg&&dlg.open){dlgIgnoreClose=true;dlg.close()}if(r)r(v)}
async function confirmDlg(title,text,okLabel){return (await showDlg(title,`<p>${esc(text)}</p>`,[{v:'cancel',label:'Cancelar',cls:'ghost'},{v:'ok',label:okLabel||'Confirmar',cls:'gold'}]))==='ok'}
async function inputDlg(title,label,opts){
 opts=opts||{};const val=await showDlg(title,`<div class="dlg-field"><label for="dlgInput">${esc(label)}</label><input id="dlgInput" type="${opts.type||'text'}" placeholder="${esc(opts.placeholder||'')}" value="${esc(opts.value||'')}" maxlength="${opts.max||40}"></div>`,[{v:'cancel',label:'Cancelar',cls:'ghost'},{v:'ok',label:opts.ok||'Salvar',cls:'gold'}]);
 if(val!=='ok')return null;const el=$('#dlgInput');return el?el.value.trim():''}
function groupOptions(sel){return '<option value="">🌍 Pública — todos veem</option>'+Object.entries(G).filter(([i,g])=>g.members?.[me.k]).map(([i,g])=>`<option value="${esc(i)}"${i===sel?' selected':''}>🔒 ${esc(g.name)} — só membros</option>`).join('')}
// --- Grupos (v17): membros guardam quando entraram (número); grupos antigos
// têm `true` (vale como 0 = mais antigo). O host que sai passa o grupo para
// o membro mais antigo; sem membros, o grupo é apagado.
function joinAt(v){return typeof v==='number'?v:0}
function groupSuccessor(g,leaving){
 const ms=Object.entries(g?.members||{}).filter(([k])=>k!==leaving);
 if(!ms.length)return null;
 ms.sort((a,b)=>(joinAt(a[1])-joinAt(b[1]))||(a[0]<b[0]?-1:1));
 return ms[0][0]}
let me=null,tab='home',rid=null,rooms={},H={},U={},offs=[],G={},ST={},GS={},SV=new Set();
let gamePage=null,groupPage=null,lastPage=null; // v17: página do jogo / do grupo e volta (de onde a sala foi aberta)
const AI_DONE=new Set();let SEL=new Set(),pendingPlay=null,ORGANIZE=false;
// Seleção de casa nos tabuleiros (Damas/Onça) e de navio na Batalha Naval:
// só existe neste aparelho, como a seleção de cartas (SEL).
let BSEL=null,NAVSEL=null;
// Animação de movimento nos tabuleiros (v14): fila de jogadas aplicadas
// localmente (sua, da IA ou do adversário, via diff do tabuleiro). É SÓ
// deste aparelho — nunca entra no estado do Firebase (o save passa por
// stateUpdate com o estado puro) e serve para o fantasma deslizar da casa
// de origem até a de destino na renderização seguinte.
let MOVE_QUEUE=[];
// Arrastar carta (v11): estado do arraste em curso e da carta comprada nesta vez.
let DRAG=null,DRAWN=null,suppressClick=false;
// Grupos de cartas adjacentes que formam um jogo válido (v11): varre a mão
// da esquerda para a direita e marca o maior jogo válido a partir de cada
// posição. Pife: só jogos de 3; Cacheta: 3 ou 4; Buraco: 3 ou mais.
function meldGroups(hand,g){
 const idxs=new Set(),starts=new Set();
 const maxLen=g==='pife'?3:g==='cacheta'?4:(hand||[]).length;
 let i=0;
 while(i<(hand||[]).length){
  let found=0;
  for(let len=Math.min(maxLen,hand.length-i);len>=3;len--){
   if(isMeld(hand.slice(i,i+len))){found=len;break}}
  if(found){for(let k=i;k<i+found;k++)idxs.add(k);starts.add(i);i+=found}
  else i++}
 return {idxs,starts}}
// Índices da mão que são a(s) carta(s) comprada(s) nesta vez (v11): a carta
// comprada entra no fim da mão, então é a última ocorrência do valor.
function freshIdxs(hand){
 const out=new Set();
 if(!DRAWN||!hand)return out;
 for(const c of DRAWN.cards){
  for(let i=hand.length-1;i>=0;i--){if(hand[i]===c){out.add(i);break}}}
 return out}
// Reordenar por arrastar (v11): move a carta do índice fromIdx para toIdx
// e devolve o novo índice (ou -1 se inválido). Função pura — testável.
function dragReorderHand(s,seat,fromIdx,toIdx){
 const hand=s.hands?.[seat];if(!hand)return -1;
 if(fromIdx==null||toIdx==null||fromIdx<0||fromIdx>=hand.length||toIdx<0||toIdx>=hand.length)return -1;
 const [card]=hand.splice(fromIdx,1);
 hand.splice(toIdx,0,card);
 return toIdx}
// Reordenar a mão (v10): move a carta do índice idx d posições (-1/+1).
// Retorna o novo índice ou -1 se não der para mover. A ordem vive no array
// da mão no estado (Firebase), por isso sobrevive a compras, descartes,
// baixas e renderizações. Usado por Pife/Cacheta/Buraco, UNO e Dominó.
function moveHandCard(s,seat,idx,d){const hand=s.hands?.[seat];if(!hand||idx==null||idx<0||idx>=hand.length)return -1;const ni=idx+d;if(ni<0||ni>=hand.length)return -1;const c=hand.splice(idx,1)[0];hand.splice(ni,0,c);return ni}
function moveBarHTML(r){
 const s=r.s,my=seatOf(r);
 if(!my||r.status==='done'||!s.hands?.[my])return '';
 const meld=['buraco','pife','cacheta'].includes(r.g);
 if(!meld&&!ORGANIZE)return '';
 return `<div id="moveBar" class="move-bar" ${SEL.size===1?'':'hidden'}><span class="mut">Mover a carta selecionada:</span> <button data-a="move-card" data-d="-1">⬅️ Esquerda</button> <button data-a="move-card" data-d="1">Direita ➡️</button></div>`}
async function hash(u,p){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('natalzou:'+u),iterations:150000,hash:'SHA-256'},k,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
// v26: a sessão anônima salva no aparelho pode ficar inválida (o token
// não valida mais) — aí o banco recusa tudo com PERMISSION_DENIED. Para o
// app se recuperar sozinho, o uid nunca é guardado de um `ready` já
// resolvido: `anonUser` acompanha o usuário corrente via
// onAuthStateChanged e `curUid()` sempre devolve o uid atual.
let anonUser=null;
A.onAuthStateChanged(u=>{anonUser=u||null});
const ready=new Promise((res,rej)=>{A.onAuthStateChanged(u=>u&&res(u));A.signInAnonymously().catch(rej)});
async function curUid(){const u=await ready;return (A.currentUser||anonUser||u).uid}
function isDenied(e){const t=e?.code||e?.message||'';return typeof t==='string'&&t.indexOf('PERMISSION_DENIED')>=0}
// v26: encerra a sessão anônima inválida e entra anonimamente de novo;
// devolve o NOVO usuário. Cada operação tenta o reauth no máximo UMA
// vez: se o reauth falhar, o erro aparece normalmente, sem nova tentativa.
async function reauth(){await A.signOut();const c=await A.signInAnonymously();const u=(c&&c.user)||A.currentUser;if(u)anonUser=u;return u}
async function bootCheck(){const uid=await curUid(),s=await db.ref('sessions/'+uid+'/user').get();s.exists()?boot(s.val()):$('#auth').hidden=false}
(async()=>{try{await bootCheck()}catch(e){
 // v26: PERMISSION_DENIED no boot = sessão anônima inválida: reautentica
 // uma vez e refaz a leitura com o novo uid. Outro erro (ou a segunda
 // falha) mostra a mensagem de sempre.
 if(!isDenied(e)){$('#auth').hidden=false;say(why(e));return}
 try{await reauth();await bootCheck()}catch(e2){$('#auth').hidden=false;say(why(e2))}
}})();
let amode='login',busy=false;
const ERR={PERMISSION_DENIED:'O banco recusou o acesso. Publique as regras do Realtime Database (arquivo database.rules.json) e tente de novo.','auth/network-request-failed':'Sem conexão com a internet. Confira e tente de novo.','auth/configuration-not-found':'O login do Firebase não está ativado. Em Authentication, clique em Começar e ative o método Anônimo.','auth/operation-not-allowed':'O método de login Anônimo está desativado no Firebase.','auth/unauthorized-domain':'Este endereço não está autorizado. Adicione o domínio em Authentication > Configurações > Domínios autorizados.'};
function why(e){if(typeof e==='string')return e;const t=e?.code||e?.message||'';const k=Object.keys(ERR).find(x=>t.includes(x));return k?ERR[k]:'Não foi possível concluir. Detalhe: '+t}
function say(t,ok){const m=$('#msg');m.textContent=t;m.className=t?(ok?'ok':'err'):''}
function setMode(m){amode=m;const r=m==='reg';$('#n').hidden=$('#p2').hidden=!r;$('#at').textContent=r?'Criar sua conta':'Entrar na sua conta';$('#go').textContent=r?'Criar conta':'Entrar';$('#sw').textContent=r?'Já tenho conta. Entrar':'Não tem conta? Criar conta';say('')}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('#auth').hidden)enter(amode==='reg')});
$('#sp')?.addEventListener('change',e=>{$('#p').type=$('#p2').type=e.target.checked?'text':'password'});
const bad=(f,m)=>{throw{ui:1,f,m}};
async function enter(reg){
 if(busy)return;
 const raw=$('#u').value.trim(),p=$('#p').value,u=raw.toLowerCase(),btn=$('#go');
 try{
  if(!raw)bad('#u','Digite o seu usuário.');
  if(!/^[a-z0-9_]{3,20}$/.test(u))bad('#u','Usuário inválido: use de 3 a 20 letras sem acento, números ou _ (sem espaços).');
  if(!p)bad('#p','Digite a sua senha.');
  if(reg){if(p.length<4)bad('#p','A senha precisa ter pelo menos 4 caracteres.');if(p!==$('#p2').value)bad('#p2','As duas senhas não são iguais.')}
  busy=btn.disabled=true;btn.textContent=reg?'Criando conta…':'Entrando…';say('');
  // v26: o fluxo de banco roda numa função própria para poder ser refeito
  // do zero (reler users, rechecar a senha, escrever a sessão sob o NOVO
  // uid) depois de um reauth — nunca sob o uid velho.
  const run=async()=>{
   const uid=await curUid(),h=await hash(u,p),ud=(await db.ref('users/'+u).get()).val();
   if(reg){if(ud)bad('#u','Esse usuário já existe. Escolha outro ou toque em "Já tenho conta".');await db.ref(`auth/${u}/${h}`).set(true)}
   else{if(!ud)bad('#u','Usuário não encontrado. Confira o nome ou toque em "Criar conta".');
    if(ud.banned)bad('#u','Esta conta foi bloqueada pelo administrador.');
    if(!(await db.ref(`auth/${u}/${h}`).get()).exists())bad('#p','Senha incorreta. Tente de novo.')}
   await db.ref('sessions/'+uid).set({user:u,proof:h,at:TS});
   if(reg)await db.ref('users/'+u).set({name:($('#n').value.trim()||raw).slice(0,20),role:'player',created:TS});
  };
  try{await run()}
  catch(e){
   // v26: só o PERMISSION_DENIED (sessão anônima inválida) tenta o reauth,
   // uma única vez; erro de validação (bad) ou de senha nunca reautentica.
   if(e.ui||!isDenied(e))throw e;
   await reauth();
   await run();
  }
  say(reg?'Conta criada! Entrando…':'Tudo certo! Entrando…',1);boot(u);
 }catch(e){say(e.ui?e.m:why(e));if(e.f)$(e.f)?.focus()}
 finally{busy=false;btn.disabled=false;btn.textContent=amode==='reg'?'Criar conta':'Entrar'}
}
function boot(k){
 offs.forEach(f=>f());offs=[];
 const L=(r,cb)=>{r.on('value',cb);offs.push(()=>r.off('value',cb))};
 L(db.ref('users'),s=>{U=s.val()||{};if(!U[k]||U[k].banned){out('Conta bloqueada ou inexistente.');return}me={k,...U[k]};render()});
 L(db.ref('rooms'),s=>{rooms=s.val()||{};ROOMS_LOADED=true;Object.values(rooms).forEach(r=>{try{normalizeRoom(r)}catch(e){}});render()});
 L(db.ref('history/'+k),s=>{H=s.val()||{};render()});
 L(db.ref('groups'),s=>{G=s.val()||{};render()});
 L(db.ref('stats'),s=>{ST=s.val()||{};render()});
 L(db.ref('gstats'),s=>{GS=s.val()||{};render()});
}
function out(m){if(VOICE.on)voiceStop(VOICE.rid);offs.forEach(f=>f());offs=[];me=null;rid=null;
 if(A.currentUser)db.ref('sessions/'+A.currentUser.uid).remove();
 $('#main').hidden=true;$('#auth').hidden=false;say(m||'');$('#p').value=$('#p2').value=''}
// --- Assentos v10: até 4 jogadores (p1..p4). Salas da v9 (só p1/p2) seguem
// funcionando: p3/p4 ausentes são tratados como vazios.
const SEATS=['p1','p2','p3','p4'];
function seatList(s){return SEATS.filter(x=>s&&s[x])}
function isAiKey(k){return typeof k==='string'&&k.indexOf('ia')===0}
function isAiSeat(s,seat){return isAiKey(s&&s[seat])}
function nextSeat(s,seat){const l=seatList(s);if(!l.length)return seat;const i=l.indexOf(seat);if(i<0)return l[0];const dir=s.dir===-1?-1:1;return l[(i+dir+l.length)%l.length]}
function seatOf(r){const s=r.s||{};for(const x of SEATS)if(s[x]===me.k)return x;return ''}
function oppSeat(seat){return seat==='p1'?'p2':'p1'} // só para jogos 1×1 (Velha/Truco/Buraco contra a IA)
function seatKey(r,seat){return (r.s||{})[seat]}
// v35: cada nível da IA tem nome e emoji próprios — Pintinho (fácil),
// Raposa (médio), Leão (difícil). Numa sala com várias IAs, a 2ª/3ª/4ª
// ganham número (Raposa 2, Raposa 3) para diferenciar uma da outra.
const AI_NAMES={facil:'🐣 Pintinho',medio:'🦊 Raposa',dificil:'🦁 Leão'};
function aiNameFor(level,key){
 const base=AI_NAMES[level||'medio']||AI_NAMES.medio;
 if(!key||key==='ia')return base;
 const n=key.slice(2); // 'ia2' -> '2'
 return n?base+' '+n:base}
function seatName(r,seat){const k=seatKey(r,seat);if(isAiKey(k))return aiNameFor(r.s&&r.s.aiLevel,k);return (r.players||{})[k]||'—'}
// Nome curto para os placares: a IA já é curta ("🦊 Raposa"); o humano
// usa só o primeiro nome ("RAFAEL BATISTA" -> "RAFAEL").
function shortSeatName(r,seat){const nm=seatName(r,seat),k=seatKey(r,seat);return isAiKey(k)?nm:(nm.split(' ')[0]||nm)}
// v35: mão de onze — 11 a 11 no Truco: a mão vale 3 e não aceita pedido.
function isMaoDeOnze(s){return teamPts(s,'A')===11&&teamPts(s,'B')===11}
// v50: escada completa do truco (1→3→6→9→12) e o nome de cada pedido.
// Os pedidos ALTERNAM entre as duplas: quem pediu truco não pede seis —
// quem aceitou é quem pode levantar (o Rafael cobrou: a Raposa pedia
// truco, seis, nove e doze sozinha). s.lastRaiseTeam guarda a dupla do
// último pedido da mão; aceitar NÃO muda, só um novo pedido muda. Sala
// antiga sem o campo = nenhum pedido ainda nesta mão.
function trucoNextStake(v){return v===1?3:v===3?6:v===6?9:12}
function trucoCallName(v){return v===3?'TRUCO':v===6?'SEIS':v===9?'NOVE':'DOZE'}
function teamOf(seat){return seat==='p1'||seat==='p3'?'A':'B'}
function teamSeats(s,team){return seatList(s).filter(x=>teamOf(x)===team)}
// Pontos da dupla = o valor guardado em cada parceiro (os dois recebem o
// mesmo valor quando a dupla pontua, então basta ler o primeiro parceiro).
function teamPts(s,team){const t=teamSeats(s,team);return t.length?(s.pts?.[t[0]]||0):0}
function addPts(s,seat,n,g){if((g==='truco'||g==='buraco')&&seatList(s).length>2){teamSeats(s,teamOf(seat)).forEach(x=>{s.pts[x]=(s.pts[x]||0)+n})}else{s.pts[seat]=(s.pts[seat]||0)+n}}
// --- Normalização do estado (v12): o Firebase Realtime Database APAGA
// valores null, arrays vazios e objetos vazios ao gravar, e converte arrays
// com buracos em objetos de chaves numéricas. O estado da v11 usava nulls em
// vários lugares (mesa do Truco, tabuleiros, tiros da Batalha Naval,
// descartes do Love Letter, pontas do Dominó) — ao ler de volta, esses campos
// sumiam ou viravam objetos sem .map e o app quebrava. A v12 grava só
// marcadores seguros ('', '-', -1, false) e, ao ler, reconstrói o que faltar.
// Normalizar é só leitura local: nada aqui grava no Firebase.
function toArr(v,len,fill){
 if(Array.isArray(v)){const a=v.slice(0,len);while(a.length<len)a.push(fill);for(let i=0;i<a.length;i++)if(a[i]==null)a[i]=fill;return a}
 if(v&&typeof v==='object'){const a=Array(len).fill(fill);for(const k of Object.keys(v)){const i=+k;if(Number.isInteger(i)&&i>=0&&i<len&&v[k]!=null)a[i]=v[k]}return a}
 return Array(len).fill(fill)}
function arrFrom(v){
 if(Array.isArray(v))return v.filter(x=>x!=null);
 if(v&&typeof v==='object')return Object.keys(v).map(Number).filter(i=>Number.isInteger(i)&&i>=0).sort((a,b)=>a-b).map(i=>v[i]).filter(x=>x!=null);
 return []}
function objArr(v){
 const o={};if(v&&typeof v==='object')for(const k of Object.keys(v))o[k]=arrFrom(v[k]);return o}
function normalizeState(g,s){
 if(!s||typeof s!=='object')return null;
 if(!s.mode)s.mode=s.ai?'ai':'mp';
 if(typeof s.turn!=='string'||!s.turn)s.turn='p1';
 if(s.dir==null)s.dir=1;
 if(!s.pts||typeof s.pts!=='object')s.pts={};
 if(s.phase==null)s.phase='play';
 if(s.log==null)s.log='';
 // Transientes: só valem na vez de quem os criou. Salas antigas (salvas antes
 // do hotfix v13) podem ter um valor obsoleto no banco — limpa quando estiver
 // obsoleto. Salas novas já apagam a chave no próprio save (stateUpdate põe
 // null dentro do estado).
 if(s.mid!=null&&(typeof s.mid!=='object'||s.mid.seat!==s.turn))delete s.mid;
 if(!s.drew)delete s.drewCard;
 if(s.dice!=null&&(typeof s.dice!=='number'||s.dice<1||s.dice>6))delete s.dice;
 if(s.trucoPending!=null&&typeof s.trucoPending!=='object')delete s.trucoPending;
 if(g==='velha'){
  if(typeof s.b!=='string'||s.b.length!==9)s.b='---------';
  if(s.t!=='X'&&s.t!=='O')s.t='X';
  return s}
 if(isQuizGame(g)){
  if(!s.ans||typeof s.ans!=='object')s.ans={};
  if(!Array.isArray(s.asked))s.asked=arrFrom(s.asked);
  // v31: marcadores da corrida — formato errado de sala antiga some.
  if(s.qClosed!=null&&typeof s.qClosed!=='object')delete s.qClosed;
  if(s.qAdv!=null&&typeof s.qAdv!=='object')delete s.qAdv;
  if(s.qAt!=null&&typeof s.qAt!=='number')delete s.qAt;
  // v29: tópico válido + qi dentro do banco DO TÓPICO (Bíblicas/Geral têm
  // tamanho diferente do de Natal — o teto antigo, QZ.length, cortava qi
  // válido de tópico bíblico/geral).
  // v45: tópico do Emoji usa o prefixo 'emoji-'; tópico inválido cai no
  // Geral do Emoji (nunca no Natal, que é outro banco).
  if(g==='emoji'){if(!(typeof s.topic==='string'&&s.topic.startsWith('emoji-')&&EMOJI_TOPICS[s.topic.slice(6)]))s.topic='emoji-geral'}
  else if(!QUIZ_TOPICS[s.topic])s.topic='natal';
  if(s.qi==null||s.qi<0||s.qi>=quizBank(s).length)s.qi=(s.q||0)%quizBank(s).length;
  if(s.q==null)s.q=0;
  return s}
 if(g==='reverso'){
  // v52: Áudio Reverso — s.ar guarda a rodada (online ou local). O
  // Firebase apaga objetos vazios e null: guesses/audio podem sumir.
  if(!s.ar||typeof s.ar!=='object')s.ar={};
  const ar=s.ar;
  if(ar.round==null)ar.round=1;
  if(!ar.phase)ar.phase=ar.local?'rec1':'record';
  if(!ar.guesses||typeof ar.guesses!=='object')ar.guesses={};
  if(ar.secret==null)ar.secret='';
  if(ar.scored==null)ar.scored=false;
  if(ar.local){
   if(!ar.scores||typeof ar.scores!=='object')ar.scores={a:0,b:0};
   if(ar.scores.a==null)ar.scores.a=0;
   if(ar.scores.b==null)ar.scores.b=0;
   if(ar.first!=='a'&&ar.first!=='b')ar.first='a';
   if(ar.judged==null)ar.judged=false}
  return s}
 if(g==='desenho'){
  // v53: Adivinha o Desenho — s.dz guarda a rodada (online ou local).
  // Os traços são uma lista {c,w,p}; o Firebase pode devolver a lista
  // como objeto de chaves numéricas — arrFrom normaliza, e traço
  // inválido de sala antiga é descartado.
  if(!s.dz||typeof s.dz!=='object')s.dz={};
  const dz=s.dz;
  if(dz.round==null)dz.round=1;
  if(!dz.phase)dz.phase=dz.local?'draw':'secret';
  if(!dz.guesses||typeof dz.guesses!=='object')dz.guesses={};
  if(typeof dz.secret!=='string')dz.secret='';
  if(dz.scored==null)dz.scored=false;
  dz.strokes=arrFrom(dz.strokes).map(dzNormStroke).filter(Boolean);
  if(dz.local){
   if(!dz.scores||typeof dz.scores!=='object')dz.scores={a:0,b:0};
   if(dz.scores.a==null)dz.scores.a=0;
   if(dz.scores.b==null)dz.scores.b=0;
   if(dz.first!=='a'&&dz.first!=='b')dz.first='a';
   if(dz.judged==null)dz.judged=false}
  return s}
 if(!GAMES[g]||GAMES[g][1]==='placar')return s;
 if(!s.hands||typeof s.hands!=='object')s.hands={};
 seatList(s).forEach(x=>{if(!Array.isArray(s.hands[x]))s.hands[x]=arrFrom(s.hands[x])});
 switch(g){
  case 'truco':
   if(!Array.isArray(s.deck))s.deck=arrFrom(s.deck);
   if(!s.table||typeof s.table!=='object')s.table={};
   seatList(s).forEach(x=>{if(s.table[x]==null)s.table[x]=''});
   if(!s.lastTable||typeof s.lastTable!=='object')s.lastTable={}; // v33: última vaza resolvida
   if(!s.trickWins||typeof s.trickWins!=='object')s.trickWins={}; // v35: quem levou cada vaza (1ª/2ª/3ª)
   if(!s.roundWins||typeof s.roundWins!=='object')s.roundWins={};
   seatList(s).forEach(x=>{if(s.roundWins[x]==null)s.roundWins[x]=0});
   if(s.stake==null)s.stake=1;if(s.roundNo==null)s.roundNo=1;if(!s.first)s.first='p1';
   if(s.lastRaiseTeam!=='A'&&s.lastRaiseTeam!=='B')s.lastRaiseTeam=''; // v50: dupla do último pedido (sala antiga: nenhum)
   if(!s.vira)s.vira='2H';
   break;
  case 'uno':
   if(!Array.isArray(s.deck))s.deck=arrFrom(s.deck);
   if(typeof s.top!=='string'||!s.top){s.top=(s.deck&&s.deck.length?s.deck.pop():'R0');s.color=s.top[0]==='W'?'R':s.top[0]}
   if(!s.color)s.color=unoColor(s.top)||'R';
   break;
  case 'buraco': case 'pife': case 'cacheta':
   if(!Array.isArray(s.discard))s.discard=arrFrom(s.discard);
   if(!Array.isArray(s.deck))s.deck=arrFrom(s.deck);
   if(s.drawn==null)s.drawn=false;
   if(g==='buraco'){s.melds=objArr(s.melds);seatList(s).forEach(x=>{if(!Array.isArray(s.melds[x]))s.melds[x]=[]})}
   if(s.reshuffles==null)s.reshuffles=0;
   break;
  case 'loveletter':
   if(!Array.isArray(s.deck))s.deck=arrFrom(s.deck);
   s.discards=objArr(s.discards);seatList(s).forEach(x=>{if(!Array.isArray(s.discards[x]))s.discards[x]=[]});
   if(!s.prot||typeof s.prot!=='object')s.prot={};
   if(!s.alive||typeof s.alive!=='object')s.alive={};
   seatList(s).forEach(x=>{if(s.prot[x]==null)s.prot[x]=false;if(s.alive[x]==null)s.alive[x]=true});
   // O Padre (peek) só vale enquanto o alvo ainda tem a carta espiada; se
   // a mão dele mudou (jogou, comprou ou a rodada recomeçou), o espiado
   // está obsoleto e some — senão o banner mostraria uma carta errada.
   if(s.peek&&((s.hands[s.peek.target]||[])[0]!==s.peek.card))delete s.peek;
   if(s.peek!=null&&typeof s.peek!=='object')delete s.peek;
   break;
  case 'domino':
   if(!Array.isArray(s.deck))s.deck=arrFrom(s.deck);
   if(!Array.isArray(s.board))s.board=arrFrom(s.board);
   if(!s.ends||typeof s.ends!=='object')s.ends={l:-1,r:-1};
   if(s.ends.l==null)s.ends.l=-1;if(s.ends.r==null)s.ends.r=-1;
   if(s.passes==null)s.passes=0;
   // v14: salas antigas guardavam o trem em ordem de jogo (sem
   // orientação). Reconstrói a ordem espacial na leitura; salas novas já
   // gravam o trem orientado (s.domV===2).
   if(s.board.length>1&&s.domV!==2){
    const rebuilt=domChain(s.board,s.ends.l,s.ends.r);
    if(rebuilt)s.board=rebuilt;
    s.domV=2;
   }
   break;
  case 'damas':
   s.board=toArr(s.board,64,'-');
   if(!s.caps||typeof s.caps!=='object')s.caps={};
   seatList(s).forEach(x=>{if(s.caps[x]==null)s.caps[x]=0});
   if(!Array.isArray(s.hist))s.hist=arrFrom(s.hist);
   if(s.quiet==null)s.quiet=0;
   // Um mid obsoleto (a peça em cadeia já saiu da casa, ex.: sala antiga
   // salva antes da correção do update) trava o jogo sem lance — descarta.
   if(s.mid){const pc=s.board[s.mid.pos];const ok=s.mid.seat==='p1'?(pc==='w'||pc==='W'):(pc==='b'||pc==='B');if(!ok)delete s.mid}
   break;
  case 'onca':
   s.board=toArr(s.board,31,'-');
   if(s.captured==null)s.captured=0;
   if(!s.side||typeof s.side!=='object')s.side={p1:'onca',p2:'dog'};
   if(!Array.isArray(s.hist))s.hist=arrFrom(s.hist);
   if(s.quiet==null)s.quiet=0;
   // O mid só vale para a cadeia de capturas da onça ('J').
   if(s.mid&&s.board[s.mid.pos]!=='J')delete s.mid;
   break;
  case 'ludo':
   if(!s.pawns||typeof s.pawns!=='object')s.pawns={};
   if(!s.colors||typeof s.colors!=='object')s.colors={};
   seatList(s).forEach(x=>{
    const p=arrFrom(s.pawns[x]);while(p.length<4)p.push(-1);s.pawns[x]=p.slice(0,4);
    if(s.colors[x]==null){const used=new Set(Object.values(s.colors));s.colors[x]=[0,1,2,3].find(c=>!used.has(c))??0}});
   if(!s.ludoPhase)s.ludoPhase='roll';
   if(s.sixStreak==null)s.sixStreak=0;
   break;
  case 'lig4':
   s.board=toArr(s.board,42,'-');
   break;
  case 'reversi':
   s.board=toArr(s.board,64,'-');
   // Tabuleiro vazio ou sem nenhum disco (sala antiga/corrompida): volta
   // para a posição inicial — sem isso não haveria nenhuma jogada válida.
   if(!s.board.includes('B')&&!s.board.includes('W')){s.board[27]='W';s.board[28]='B';s.board[35]='B';s.board[36]='W'}
   break;
  case 'pontinhos': // v37: linhas e quadrados — só '' ou assento ('p1'/'p2')
   s.h=toArr(s.h,20,'');s.v=toArr(s.v,20,'');s.boxes=toArr(s.boxes,16,'');
   seatList(s).forEach(x=>{if(s.pts[x]==null)s.pts[x]=0});
   break;
  case 'trilha': // v37: 24 pontos, peças na mão, fase e moinho pendente
   s.board=toArr(s.board,24,'-');
   if(!s.inHand||typeof s.inHand!=='object')s.inHand={};
   // Assentos fixos (p1/p2): seatList(s) é vazio se a sala perdeu os
   // assentos, e a mão ficaria sem o padrão de 9 peças.
   ['p1','p2'].forEach(x=>{if(s.inHand[x]==null)s.inHand[x]=9});
   // Fase inválida ou 'play' com peças ainda na mão: volta para 'place'
   // (o padrão genérico acima põe 'play' quando phase é null). 'over'
   // NUNCA vira 'place': a partida terminada tem que continuar terminada
   // na cópia local — senão o teste lê phase 'place' numa sala 'done'.
   if(s.phase!=='place'&&s.phase!=='play'&&s.phase!=='over')s.phase='place';
   if(s.phase==='play'&&(s.inHand.p1>0||s.inHand.p2>0))s.phase='place';
   if(s.mill&&!seatList(s).includes(s.mill))s.mill='';
   break;
  case 'xrelampago': // v38: tabuleiro 6×6, lances por lado (limite de
   // 30), histórico de posições e flag da última chance.
   s.board=toArr(s.board,36,'-');
   s.board=s.board.map(c=>(c&&c!=='-'&&'KQRBNkqrbn'.includes(c))?c:'-');
   if(!s.board.includes('K')||!s.board.includes('k')){
    // Tabuleiro sem rei (sala corrompida): volta à posição inicial.
    const b=xrInitialBoard();s.board=b;s.moves={p1:0,p2:0};s.hist=[xrKey(b,'p1')];s.lastChance=false}
   if(!s.moves||typeof s.moves!=='object')s.moves={p1:0,p2:0};
   ['p1','p2'].forEach(x=>{if(s.moves[x]==null)s.moves[x]=0});
   if(!Array.isArray(s.hist))s.hist=arrFrom(s.hist);
   if(!s.hist.length)s.hist=[xrKey(s.board,s.turn||'p1')];
   if(s.lastChance==null)s.lastChance=false;
   break;
  case 'naval':
   if(!s.ships||typeof s.ships!=='object')s.ships={};
   if(!s.placed||typeof s.placed!=='object')s.placed={};
   if(!s.shots||typeof s.shots!=='object')s.shots={};
   seatList(s).forEach(x=>{
    if(!Array.isArray(s.ships[x]))s.ships[x]=arrFrom(s.ships[x]);
    if(s.placed[x]==null)s.placed[x]=false;
    if(!s.shots[x]||typeof s.shots[x]!=='object')s.shots[x]={}});
   if(!s.phase)s.phase='place';
   break;
 }
 return s}
function normalizeRoom(r){
 if(!r||typeof r!=='object')return null;
 if(r.status==='lobby')return r; // saguão: só assentos, sem estado de jogo
 if(!r.s||typeof r.s!=='object'){r.s=null;return r}
 const s=normalizeState(r.g,r.s);
 r.s=s; // null se o estado estiver irreconhecível → vista de reparo
 return r}
// Nova rodada preservando assentos e pontos (usado por todos os jogos de cartas).
function nextRoundState(g,s){const ns=initialState(g,s.mode,s.aiLevel,seatList(s).map(x=>s[x]));const pts={...ns.pts};seatList(s).forEach(x=>{pts[x]=s.pts?.[x]||0});ns.pts=pts;ns.log=s.log||'';
// v36: a mão nova tem número novo — as últimas cartas da mão anterior
// não podem vazar para a mesa dela (salas antigas sem handNo caem no 1).
ns.handNo=(s.handNo||0)+1;
// v35: mão de onze — 11 a 11 no Truco: cada mão vale 3 até acabar a partida.
if(g==='truco'&&isMaoDeOnze(s))ns.stake=3;
return ns}
function aliveList(s){return seatList(s).filter(x=>s.alive?.[x]!==false)}
function nextAliveSeat(s,seat){const l=aliveList(s);if(!l.length)return seat;const i=l.indexOf(seat);if(i<0)return l[0];const dir=s.dir===-1?-1:1;return l[(i+dir+l.length)%l.length]}
// Rede de segurança (v12): se a sala aberta é contra a IA e a vez é dela,
// a IA joga sozinha. Cobre salas que nasceram ou ficaram com a vez da IA
// (ex.: Onça com você de cachorros após um reinício, ou uma sala antiga
// salva no meio da vez da IA). Só roda uma vez por estado (AI_CATCH).
let AI_CATCH='';
async function aiCatchUp(r){
 // v16: a IA não joga mais tudo de uma vez aqui. Agenda UM passo (scheduleAi):
 // o passo salva, o save dispara o render, e o render agenda o próximo —
 // um lance por vez, no ritmo humano, cada um com sua animação e seu som.
 const s=r.s;if(!s||!s.ai||s.phase==='over'||s._winner||r.status==='done')return;
 scheduleAi(r)}
// v15: o render() só recria o DOM quando o HTML mudou (LAST_VIEW_*).
// Um render redundante — ex.: o render() explícito depois de criar a sala,
// ou a confirmação do servidor resolvendo o created: TS — substituía o
// #view.innerHTML e destruía o fantasma da animação no meio do deslize:
// a peça aparecia direto no destino. Com o HTML igual, o DOM fica como
// está (o fantasma sobrevive, assim como foco e rolagem); o aiCatchUp e
// os loops de fim de jogo continuam rodando a cada render.
let LAST_VIEW_HTML=null,LAST_VIEW_KEY=null;
// --- v24: atualização por seção da view (patch) ---
// Chave de casamento de um elemento: tag + id + classes + data-i + a
// assinatura do primeiro filho. Serve para achar o mesmo nó na view viva
// e no HTML novo — ex.: as duas .game-col se distinguem pelo primeiro
// filho (score-line vs. hand-label) e cada carta da mão pelo data-i.
// As classes transitórias de arraste (dragging/drop-hint) NÃO entram na
// chave: elas só existem no DOM vivo e mudariam a identidade do nó no
// meio de um arraste — sem isso, um lance da IA durante um arraste
// destruiria a carta arrastada.
function patchKey(el){
 const clean=s=>(s||'').toString().trim().split(/\s+/).filter(Boolean).filter(c=>c!=='dragging'&&c!=='drop-hint').sort().join(' ');
 const cls=clean(el.className);
 const id=el.id?'#'+el.id:'';
 const di=(el.dataset&&el.dataset.i!=null)?'[i='+el.dataset.i+']':'';
 let fc='';
 const f=el.firstElementChild;
 if(f){
  const fcls=clean(f.className).split(' ').join('.');
  const fdi=(f.dataset&&f.dataset.i!=null)?'[i='+f.dataset.i+']':'';
  fc='|'+f.tagName+'.'+fcls+fdi;
 }
 return el.tagName+'|'+id+'|'+cls+'|'+di+fc;
}
// Cópia "limpa" de um nó para comparar: tira as marcas transitórias de
// arraste (classes dragging/drop-hint e estilo inline), que só existem no
// DOM vivo e nunca no HTML novo — sem isso, um arraste em andamento seria
// morto por qualquer lance da IA.
function handClean(el){
 const c=el.cloneNode(true);
 c.querySelectorAll('.dragging,.drop-hint').forEach(n=>{n.classList.remove('dragging');n.classList.remove('drop-hint')});
 c.querySelectorAll('[style]').forEach(n=>n.removeAttribute('style'));
 if(c.classList){c.classList.remove('dragging');c.classList.remove('drop-hint')}
 if(c.hasAttribute&&c.hasAttribute('style'))c.removeAttribute('style');
 return c;
}
// Dois nós são "iguais" para o patch? Para cartas da mão, ignora as marcas
// transitórias de arraste (ver handClean).
function nodesEqual(a,b){
 if(a.outerHTML===b.outerHTML)return true;
 if(a.classList&&(a.classList.contains('pcard')||a.classList.contains('domino')||a.classList.contains('hand-cell'))){
  return handClean(a).outerHTML===handClean(b).outerHTML;
 }
 return false;
}
// Atualiza os filhos de liveParent para ficarem iguais aos de tplParent:
// remove os que sumiram, insere os novos e atualiza os que mudaram (por
// patchNode), na ordem do template. Devolve false se não conseguir casar
// os filhos (chaves duplicadas) — o chamador cai para o rebuild.
function patchKids(liveParent,tplParent,depth){
 const L=[...liveParent.children],T=[...tplParent.children];
 const lKeys=L.map(patchKey),tKeys=T.map(patchKey);
 if(new Set(lKeys).size!==lKeys.length||new Set(tKeys).size!==tKeys.length)return false;
 for(const el of [...L])if(!tKeys.includes(patchKey(el)))el.remove();
 let ref=null;
 for(const tEl of T){
  const k=patchKey(tEl);
  let lEl=[...liveParent.children].find(e=>patchKey(e)===k);
  if(!lEl){
   lEl=tEl.cloneNode(true);
   liveParent.insertBefore(lEl,ref?ref.nextSibling:null);
  }else if(!nodesEqual(lEl,tEl)){
   if(!patchNode(lEl,tEl,depth))return false;
   lEl=[...liveParent.children].find(e=>patchKey(e)===k);
   if(!lEl)return false;
  }
  const wantAfter=ref?ref.nextSibling:null;
  if(lEl!==wantAfter)liveParent.insertBefore(lEl,wantAfter);
  ref=lEl;
 }
 return true;
}
// Atualiza um nó vivo para ficar igual ao do template. Desce recursivamente
// em .game-layout/.game-col/.hand-row/.hand (a mão é atualizada carta a
// carta — uma carta que não mudou mantém o nó, o arraste e a seleção);
// qualquer outro nó que mudou é substituído inteiro, preservando a rolagem
// da mão. v35: o Truco embrulha a mão em .hand-row (botão Truco ao lado),
// um nível a mais — o limite de profundidade subiu de 4 para 5 para a mão
// continuar sendo atualizada carta a carta.
function patchNode(liveEl,tplEl,depth){
 if(nodesEqual(liveEl,tplEl))return true;
 const cls=liveEl.classList;
 if(depth<5&&cls&&(cls.contains('game-layout')||cls.contains('game-col')||cls.contains('hand')||cls.contains('hand-cell')||cls.contains('hand-row'))){
  return patchKids(liveEl,tplEl,depth+1);
 }
 // v25: o botão da carta cuja única diferença é um atributo (ex.: disabled
 // quando a vez volta ao humano) é atualizado no lugar, sem destruir o nó.
 // Antes, o disabled virava e o patch trocava a célula inteira — a mão
 // piscava a cada volta de vez no Truco, mesmo sem nada mudar nela. Só vale
 // para o botão da carta (filhos com chaves únicas); se o patch dos filhos
 // falhar, cai para a troca inteira de antes (nunca quebra o render).
 if(liveEl.tagName===tplEl.tagName&&cls&&cls.contains('pcard')){
  for(const a of [...liveEl.attributes]){if(!tplEl.hasAttribute(a.name))liveEl.removeAttribute(a.name)}
  for(const a of [...tplEl.attributes]){if(liveEl.getAttribute(a.name)!==a.value)liveEl.setAttribute(a.name,a.value)}
  if(patchKids(liveEl,tplEl,depth+1))return true;
 }
 const isHand=cls&&cls.contains('hand');
 const sc=isHand?liveEl.scrollLeft:0;
 liveEl.replaceWith(tplEl.cloneNode(true));
 if(isHand&&sc){
  const nh=document.querySelector('.hand');
  if(nh)nh.scrollLeft=sc;
 }
 return true;
}
// Tenta atualizar a #view por seção, sem reconstruir tudo. Só vale dentro
// da mesma sala (mesmo viewKey) e quando há um .game-layout nos dois lados.
// Os filhos diretos da #view (cabeçalho, card da IA, barra de ação, log,
// botões) são atualizados por chave — a barra muda a cada compra/descarte
// e o log aparece/some, e isso NÃO pode derrubar a mesa inteira. O layout
// em si é atualizado por seção (patchKids desce nele). Também cai para o
// rebuild quando o fim de partida aparece/desaparece (end-overlay/end-fab),
// para a tela de fim nunca ficar pela metade.
function patchView(html){
 try{
  const live=document.querySelector('#view');
  if(!live||!LAST_VIEW_HTML)return false;
  const endRe=/end-overlay|end-fab|Partida encerrada/;
  if(endRe.test(html)!==endRe.test(LAST_VIEW_HTML))return false;
  const t=document.createElement('template');
  t.innerHTML=html;
  const tpl=t.content;
  const liveLayout=live.querySelector('.game-layout'),tplLayout=tpl.querySelector('.game-layout');
  if(!liveLayout||!tplLayout)return false;
  return patchKids(live,tpl,0);
 }catch(e){return false}
}
// v19: sala para a qual a mesa já foi rolada ao centro (uma vez por
// entrada). Volta a null ao sair da sala, para rolar de novo ao reentrar.
let LAST_SCROLLED_RID=null;
// v30: último estado de assento/fila deste aparelho — para avisar quem
// estava na fila e sentou na partida (transição fila → assento).
let LAST_SEAT={rid:null,seated:false,queued:false};
// v44: o tabuleiro não pode passear na tela a cada jogada (Rafael: no Ludo
// e nas Damas, ao fazer a jogada o tabuleiro desce e ele precisa rolar de
// volta). A causa é a altura do que fica acima do tabuleiro mudando no
// render — o chip de última jogada aparece/some, os botões de peão do
// Ludo aparecem/somem, a faixa de vez troca de texto. Em vez de caçar
// cada um, o render grava a posição do tabuleiro no documento antes de
// atualizar o DOM e devolve a rolagem depois: o tabuleiro fica no mesmo
// lugar da tela e só sai quando o jogador rola a tela. A medida é
// relativa ao documento, então rolar a tela entre renders não conta como
// mudança (não briga com a rolagem do usuário). O elemento medido é o
// tabuleiro em si (.board-grid/.board) — a .table-area vira
// display:contents em paisagem e não tem caixa própria para medir.
function boardDocTop(){
 try{
  const el=document.querySelector('#view .board-grid')||document.querySelector('#view .board')||document.querySelector('#view .table-area')||document.querySelector('#view .quiz-area');
  if(!el||typeof el.getBoundingClientRect!=='function')return null;
  return el.getBoundingClientRect().top+(window.scrollY||window.pageYOffset||0);
 }catch(e){return null}
}
function restoreBoardScroll(before){
 try{
  if(before==null)return;
  const after=boardDocTop();
  if(after==null)return;
  const d=after-before;
  if(Math.abs(d)<=1)return; // 1px é arredondamento, não é passeio
  window.scrollBy(0,d);
 }catch(e){}
}
function render(){
 if(!me)return;
 if(rid&&!rooms[rid])rid=null;
 // v48: fora da sala, a tela cheia não existe — sair (Voltar, aba, sala
 // apagada) sempre desliga o modo, para o portfólio nunca abrir expandido.
 // O mesmo quando a partida encerra (a tela de fim não vive no overlay).
 if((!rid||rooms[rid]?.status==='done')&&TABLE_FULL)tableFullSet(false);
 $('#auth').hidden=true;$('#main').hidden=false;
 $('#who').textContent=me.name+(me.role==='admin'?' 👑':'');
 $('#adm').hidden=me.role!=='admin';
 // Botão de som (v16): o texto acompanha a preferência (persistida).
 const sb=$('#soundBtn');if(sb)sb.textContent=SOUND_ON?'🔊 Som':'🔇 Mudo';
 // v16: detecta a última jogada e os sons ANTES de montar o HTML, para o
 // chip e o anel já entrarem neste render (não no próximo).
 if(rid&&rooms[rid]){
  if(rooms[rid].status!=='done')delete END_HIDDEN[rid];
  try{detectRoomChange(rooms[rid])}catch(e){}
  // v27: s.log novo vira flash na faixa de vez (só exibição local).
  try{detectLogFlash(rooms[rid])}catch(e){}
  // v47: virada de mão — as cartas voam do monte para cada assento.
  try{noteDealAnim(rooms[rid])}catch(e){}
 }
 document.querySelectorAll('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab&&!rid&&!gamePage&&!groupPage));
 let html;
 try{html=rid?roomV(rooms[rid]):gamePage?gameV(gamePage):groupPage?groupV(groupPage):tab==='rank'?rankV():tab==='me'?meV():tab==='adm'&&me.role==='admin'?admV():homeV()}
 catch(e){html=`<button class="ghost" data-a="back">Voltar aos jogos</button><h2>Ops, algo deu errado ao abrir esta sala</h2><p class="mut">A sala pode estar com dados de uma versão antiga. Volte aos jogos, apague a sala e crie outra — ou toque em Reiniciar dentro dela.</p><p class="mut">Detalhe: ${esc(e?.message||'erro')}</p>`}
 const viewKey=(rid||'')+'|'+tab+'|'+(gamePage||'')+'|'+(groupPage||'');
 if(html!==LAST_VIEW_HTML||viewKey!==LAST_VIEW_KEY){
  // v24: atualização POR SEÇÃO. Antes, qualquer mudança no HTML (chip de
  // última jogada, faixa de vez, contagem de cartas dos oponentes) fazia o
  // #view inteiro ser reconstruído — a cada lance da IA o DOM da mão era
  // destruído e recriado: o baralho piscava, o arraste morria no meio e um
  // toque que caísse no instante do rebuild era engolido (parecia que a
  // seleção "deselecionava"). Agora, dentro da mesma sala, só as seções
  // cujo HTML mudou são substituídas; a mão fica intacta enquanto ela
  // mesma não mudar (comprar/descartar). A virada de vez (só o disabled
  // dos botões) também é sincronizada no lugar (v25) — antes, o disabled
  // virando trocava a célula inteira e a mão piscava a cada volta de vez
  // no Truco. Qualquer falha do patch cai para o innerHTML total de antes
  // — nunca quebra o render.
  // v44: grava a posição do tabuleiro no documento ANTES de atualizar o
  // DOM (ver boardDocTop acima); depois do patch, restoreBoardScroll
  // devolve a rolagem para ele ficar no mesmo lugar da tela.
  // v48: com a tela cheia ligada, NÃO mede nem restaura — o tabuleiro vive
  // dentro do overlay fixo e a janela atrás não rola; medir ali faria o
  // restoreBoardScroll rolar a página escondida e, ao sair da tela cheia,
  // o tabuleiro apareceria noutro lugar (o passeio da v44, ao contrário).
  const boardTopBefore=TABLE_FULL?null:boardDocTop();
  const patched=(viewKey===LAST_VIEW_KEY&&LAST_VIEW_HTML!=null)?patchView(html):false;
  LAST_VIEW_HTML=html;LAST_VIEW_KEY=viewKey;
  if(!patched)$('#view').innerHTML=html;
  // Animação de movimento do tabuleiro (v14): desliza a peça que andou
  // desde o render anterior. Roda depois do patch/innerHTML, sobre o
  // tabuleiro já desenhado; não mexe no estado nem no save. Depois de um
  // patch bem-sucedido é no-op quando nada se moveu (PREV_ANIM igual).
  if(rid&&rooms[rid])playBoardAnim(rooms[rid]);
  // v47: voo da carta jogada até a mesa + rolagem do trem do Dominó até a
  // última pedra. Locais, sem estado no Firebase; em jsdom são no-op.
  if(rid&&rooms[rid]){try{maybeCardFlight(rooms[rid])}catch(e){}try{maybeDomScroll(rooms[rid])}catch(e){}}
  // v44: devolve a rolagem para o tabuleiro ficar no mesmo lugar da tela.
  // Roda antes do scrollIntoView de entrada (v19), que só acontece uma
  // vez por entrada e continua valendo.
  restoreBoardScroll(boardTopBefore);
 }
 // v53: o canvas do Adivinha o Desenho é repintado a partir dos traços
 // depois de qualquer render (patch ou innerHTML novo apaga o desenho).
 if(rid&&rooms[rid]?.g==='desenho'){try{dzPaintAll()}catch(e){}}
 // v19: ao ENTRAR numa sala, a mesa/tabuleiro rola para o centro da tela
 // UMA vez — antes, a tela abria no topo (cabeçalho, card da IA, faixa de
 // vez) e o tabuleiro ficava lá embaixo, cortado. Só rola na entrada: se
 // rolasse a cada render, a tela puxaria a visão a cada lance do oponente.
 // Só marca como rolada quando a mesa existe de fato (se os dados da sala
 // ainda não chegaram, tenta de novo no próximo render).
 if(!rid)LAST_SCROLLED_RID=null;
 else if(rid!==LAST_SCROLLED_RID){
  try{
   const area=document.querySelector('#view .table-area')||document.querySelector('#view .board')||document.querySelector('#view .quiz-area');
   if(area&&typeof area.scrollIntoView==='function'){area.scrollIntoView({block:'center'});LAST_SCROLLED_RID=rid}
  }catch(e){}
 }
 // Se a sala aberta é contra a IA e a vez é dela, ela joga sozinha. É a rede
 // de segurança para salas que nasceram (ou ficaram) com a vez da IA — ex.:
 // Onça com você de cachorros, depois de um reinício. Só roda uma vez por
 // estado (AI_CATCH), para não jogar duas vezes o mesmo lance.
 if(rid&&rooms[rid])aiCatchUp(rooms[rid]);
 // v31: Quiz em corrida — pergunta fechada (ou com o tempo esgotado)
 // avança sozinha, com reivindicação anti-duplo-avanço (se o host dormir,
 // outro cliente assume o avanço).
 if(rid&&rooms[rid]){try{quizMaybeAdvance(rooms[rid])}catch(e){}}
 // v52: Áudio Reverso online — quando todos palpitaram, o cliente do
 // gravador revela e pontua sozinho (o botão de forçar cobre o resto).
 if(rid&&rooms[rid]){try{arMaybeReveal(rooms[rid])}catch(e){}}
 // v53: Adivinha o Desenho online — todos palpitaram, o cliente de quem
 // desenha revela e pontua sozinho (o botão de forçar cobre o resto).
 if(rid&&rooms[rid]){try{dzMaybeReveal(rooms[rid])}catch(e){}}
 // v30: voz — saiu da sala (ou trocou de sala) desliga a voz da sala
 // antiga; dentro da sala, a sinalização anda a cada render. O indicador
 // de quem fala é repintado depois de cada patch do DOM.
 if(VOICE.on&&VOICE.rid&&VOICE.rid!==rid)voiceStop(VOICE.rid);
 else if(VOICE.on&&rid&&rooms[rid]){try{voiceSync(rooms[rid])}catch(e){}}
 if(rid&&rooms[rid])voicePaintSpeaking();
 // v30: quem estava na fila e sentou na partida (reinício) é avisado.
 if(rid&&rooms[rid]){
  const rr=rooms[rid],seatedNow=roomSeatedKeys(rr).includes(me.k),queuedNow=queueOf(rr).includes(me.k);
  if(LAST_SEAT.rid===rid&&LAST_SEAT.queued&&!LAST_SEAT.seated&&seatedNow&&rr.status==='open')toast('Sua vez! Você entrou na partida 🎉','ok');
  LAST_SEAT={rid,seated:seatedNow,queued:queuedNow};
 }else if(!rid)LAST_SEAT={rid:null,seated:false,queued:false};
 // v30: link de convite ?sala= — processa uma vez, depois do login e com
 // as salas carregadas (o processInvite consome o PENDING_INVITE).
 if(PENDING_INVITE)processInvite();
 for(const[id,r]of Object.entries(rooms))if(r.status==='done'&&r.players?.[me.k]&&!r.saved?.[me.k]&&!SV.has(id)){
  SV.add(id);const w=r.winner===me.k,up=v=>({name:me.name,p:(v?.p||0)+1,w:(v?.w||0)+(w?1:0)});
  db.ref(`rooms/${id}/saved/${me.k}`).set(true);
  db.ref(`history/${me.k}/${id}`).set({name:r.name,label:GAME_META[r.g]?.nome||r.g,at:TS,win:w});
  db.ref('stats/'+me.k).transaction(up);
  if(r.grp&&G[r.grp]?.members?.[me.k])db.ref(`gstats/${r.grp}/${me.k}`).transaction(up)}
 for(const[id,r]of Object.entries(rooms))if(r.status==='done'&&r.s?.ai&&r.host===me.k&&!AI_DONE.has(id)){
  AI_DONE.add(id);
  if(r.winner==='empate')aiRecord(r.g,'draw');else if(r.winner===me.k)aiRecord(r.g,'win');else if(String(r.winner||'').indexOf('ia')===0)aiRecord(r.g,'loss')}
}

// --- Link de convite (v30): ?sala=<id da sala ou código de 6 letras> ---
// O identificador do link é o rid (a chave da sala no Firebase): ele existe
// para TODAS as salas (públicas, privadas e antigas) e é único. O código de
// 6 letras só existe nas salas privadas, então o leitor também aceita o
// código (para links curtos digitados à mão), mas o botão "Copiar link"
// sempre gera o link com o rid. O service worker não quebra isso: a
// navegação (HTML) é network-first, e o parâmetro vive só na URL.
let PENDING_INVITE=null,ROOMS_LOADED=false;
function inviteCodeFromURL(search){
 try{
  const s=search!=null?search:((typeof location!=='undefined'&&location.search)||'');
  const m=String(s).match(/[?&]sala=([^&#]*)/);
  if(!m)return null;
// v36: o valor volta COMO VEIO (só trim) — as chaves do Firebase (push
// keys, ex.: -NfXyZAbC123) são case-sensitive e têm maiúsculas e
// minúsculas misturadas. O .toUpperCase() antigo transformava o rid e
// NENHUM link compartilhado resolvia: resolveInvite não achava a sala e
// caía no "essa sala não existe mais". A insensibilidade a caixa continua
// SÓ para o código de 6 letras, dentro do resolveInvite.
  const v=decodeURIComponent(m[1].replace(/\+/g,' ')).trim();
  return v||null}catch(e){return null}}
try{PENDING_INVITE=inviteCodeFromURL()}catch(e){PENDING_INVITE=null}
function inviteLinkFor(id){
 try{
  const o=(typeof location!=='undefined'&&location.origin)?location.origin:'';
  const p=(typeof location!=='undefined'&&location.pathname)?location.pathname:'/';
  return (o||'')+p+'?sala='+encodeURIComponent(id)}catch(e){return '?sala='+encodeURIComponent(id)}}
function resolveInvite(code){
 if(!code)return null;
 const c=String(code).trim();if(!c)return null;
 if(rooms[c])return c;
 const up=c.toUpperCase();
 const found=Object.entries(rooms).find(([id,r])=>r.private&&String(r.code||'').toUpperCase()===up);
 return found?found[0]:null}
async function processInvite(){
 if(!PENDING_INVITE||!me||!ROOMS_LOADED)return;
 const code=PENDING_INVITE;PENDING_INVITE=null;
 try{const h=(typeof window!=='undefined')?window.history:null;if(h&&h.replaceState)h.replaceState(null,'',(typeof location!=='undefined'&&location.pathname)||'/')}catch(e){}
 const id=resolveInvite(code);
 if(!id){toast('Link de convite inválido: essa sala não existe mais.','err');return}
 const st=await joinRoom(id);
 if(st==='ok')toast('Você entrou na sala pelo convite!','ok');
 // 'cheia'/'grupo' já avisaram dentro do joinRoom.
}
// --- Chat de voz (v30): WebRTC ponto a ponto, sem servidor de mídia e sem
// custo. A sinalização (oferta/resposta/candidatos ICE) viaja pelo Realtime
// Database que o app já usa, em rooms/<rid>/voice/<de>/to/<para>/... —
// dados efêmeros, apagados ao sair da sala, e cobertos pela regra de escrita
// de rooms/$r que já existe (qualquer usuário com sessão pode escrever sob
// uma sala existente). Só STUN público e gratuito (Google); NENHUM TURN
// (relé pago): em redes restritas a voz pode não conectar — aí o painel
// mostra "voz indisponível nesta rede" em vez de silêncio misterioso.
// Regras de conexão: quem tem a chave menor inicia a oferta (evita oferta
// dupla); espectadores também falam e ouvem (a voz é da sala, não do
// assento). Nada é gravado nem armazenado. O microfone só é pedido quando
// o jogador liga a voz — nunca na entrada da sala.
const VOICE_ICE=[{urls:'stun:stun.l.google.com:19302'}];
const VOICE_HELLO_TTL=90000,VOICE_BEAT_MS=20000;
let VOICE={on:false,muted:false,state:'off',stream:null,pcs:{},seen:new Set(),offered:new Set(),speaking:new Set(),analysers:{},audioEls:{},failedPeers:new Set(),timer:null,lastBeat:0,rid:null};
function voiceSupported(){try{return (typeof RTCPeerConnection!=='undefined')&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}catch(e){return false}}
function voiceRef(id){const r=id||rid;return r?db.ref('rooms/'+r+'/voice'):null}
function voicePeers(r){return Object.keys(r.players||{}).filter(k=>k!==me.k&&!isAiKey(k))}
function voiceIsLive(v){return !!(v&&v.hello&&(Date.now()-(v.hello.at||0)<VOICE_HELLO_TTL))}
async function voiceStart(){
 if(!me||!rid)return;
 if(!voiceSupported()){VOICE.state='unsupported';render();return}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  VOICE.stream=stream;VOICE.on=true;VOICE.muted=false;VOICE.state='on';VOICE.failedPeers=new Set();VOICE.rid=rid;VOICE.lastBeat=0;
  await voiceRef().child(me.k+'/hello').set({at:Date.now()});
  VOICE.timer=setTimeout(voiceSampleTick,500);
  voiceSync(rooms[rid]);
  render();
 }catch(e){
  VOICE.on=false;VOICE.stream=null;
  VOICE.state=(e&&e.name==='NotAllowedError')?'denied':(e&&e.name==='NotFoundError')?'no-mic':'failed';
  render()}}
async function voiceStop(roomId){
 const id=roomId||VOICE.rid||rid;
 VOICE.on=false;VOICE.state='off';VOICE.muted=false;VOICE.rid=null;
 for(const p of Object.keys(VOICE.pcs))voiceClosePeer(p);
 VOICE.seen=new Set();VOICE.offered=new Set();VOICE.speaking=new Set();VOICE.analysers={};
 for(const p of Object.keys(VOICE.audioEls)){try{VOICE.audioEls[p].remove()}catch(e){}}
 VOICE.audioEls={};
 if(VOICE.stream){try{VOICE.stream.getTracks().forEach(t=>{try{t.stop()}catch(e){}})}catch(e){}}
 VOICE.stream=null;
 if(VOICE.timer){try{clearTimeout(VOICE.timer)}catch(e){}VOICE.timer=null}
 if(id&&me){try{await voiceRef(id).child(me.k).remove()}catch(e){}}
 render()}
function voiceToggleMute(){
 if(!VOICE.on||!VOICE.stream)return;
 VOICE.muted=!VOICE.muted;
 try{VOICE.stream.getAudioTracks().forEach(t=>{t.enabled=!VOICE.muted})}catch(e){}
 render()}
function voiceTryPlay(el){
 // O elemento de áudio remoto PRECISA de play() explícito: o `autoplay`
 // do HTML não dispara quando a trilha chega segundos depois do toque
 // (a ativação do usuário já expirou — regra contra autoplay do Chrome).
 // Sem isso a conexão fica "conectada", o indicador mostra quem fala, mas
 // nenhum som sai do alto-falante. A rejeição (autoplay bloqueado) é
 // engolida aqui; o próximo toque tenta de novo (voiceResumeAudio).
 try{el.muted=false;const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
function voiceResumeAudio(){
 // Próximo toque do usuário retoma qualquer áudio remoto pausado.
 try{for(const p of Object.keys(VOICE.audioEls)){const a=VOICE.audioEls[p];if(a&&a.paused)voiceTryPlay(a)}}catch(e){}}
function voiceClosePeer(p){
 const pc=VOICE.pcs[p];if(pc){try{pc.close()}catch(e){}delete VOICE.pcs[p]}
 VOICE.offered.delete(p);
 const el=VOICE.audioEls[p];if(el){try{el.remove()}catch(e){}delete VOICE.audioEls[p]}
 if(VOICE.analysers[p])delete VOICE.analysers[p];
 VOICE.speaking.delete(p)}
function voicePeerFailed(p){
 VOICE.failedPeers.add(p);
 voiceClosePeer(p);
 // Se TODOS os pares falharam, a voz fica indisponível nesta rede.
 try{
  const r=rooms[VOICE.rid||rid];
  if(VOICE.on&&r){const ps=voicePeers(r);if(ps.length&&ps.every(x=>VOICE.failedPeers.has(x)))VOICE.state='failed'}
 }catch(e){}
 render()}
function voiceNewPC(p){
 const pc=new RTCPeerConnection({iceServers:VOICE_ICE});
 pc.onicecandidate=ev=>{
  if(ev&&ev.candidate){try{voiceRef().child(me.k+'/to/'+p+'/cands').push().set({candidate:ev.candidate,at:Date.now()})}catch(e){}}};
 pc.ontrack=ev=>{
  try{
   const stream=(ev.streams&&ev.streams[0])||null;
   if(!stream)return;
   let el=VOICE.audioEls[p];
   if(!el){el=document.createElement('audio');el.autoplay=true;try{el.playsInline=true}catch(e){}el.setAttribute('data-voice-audio',p);document.body.appendChild(el);VOICE.audioEls[p]=el}
   el.srcObject=stream;
   voiceTryPlay(el);
   voiceAttachAnalyser(p,stream);
  }catch(e){}};
 pc.onconnectionstatechange=()=>{
  try{const st=pc.connectionState;
   if(st==='failed')voicePeerFailed(p);
   else if(st==='connected')VOICE.failedPeers.delete(p);
  }catch(e){}};
 return pc}
async function voiceMakeOffer(p){
 if(!VOICE.stream||VOICE.pcs[p])return;
 const pc=voiceNewPC(p);
 VOICE.pcs[p]=pc;VOICE.offered.add(p);
 try{
  VOICE.stream.getTracks().forEach(t=>{try{pc.addTrack(t,VOICE.stream)}catch(e){}});
  const offer=await pc.createOffer();
  await pc.setLocalDescription(offer);
  await voiceRef().child(me.k+'/to/'+p+'/offer').set({type:'offer',sdp:offer.sdp,at:Date.now()});
 }catch(e){voicePeerFailed(p)}}
async function voiceHandleRemote(p,mine){
 if(!VOICE.on)return;
 if(mine.offer&&!VOICE.seen.has('offer:'+p)&&!VOICE.pcs[p]){
  VOICE.seen.add('offer:'+p);
  try{
   const pc=voiceNewPC(p);VOICE.pcs[p]=pc;
   VOICE.stream.getTracks().forEach(t=>{try{pc.addTrack(t,VOICE.stream)}catch(e){}});
   await pc.setRemoteDescription({type:'offer',sdp:mine.offer.sdp});
   const ans=await pc.createAnswer();
   await pc.setLocalDescription(ans);
   await voiceRef().child(me.k+'/to/'+p+'/answer').set({type:'answer',sdp:ans.sdp,at:Date.now()});
  }catch(e){voicePeerFailed(p)}}
 if(mine.answer&&!VOICE.seen.has('answer:'+p)){
  VOICE.seen.add('answer:'+p);
  try{const pc=VOICE.pcs[p];if(pc)await pc.setRemoteDescription({type:'answer',sdp:mine.answer.sdp})}catch(e){voicePeerFailed(p)}}
 if(mine.cands){
  for(const [cid,c] of Object.entries(mine.cands)){
   if(VOICE.seen.has('cand:'+p+':'+cid))continue;
   VOICE.seen.add('cand:'+p+':'+cid);
   try{const pc=VOICE.pcs[p];if(pc&&c&&c.candidate)await pc.addIceCandidate(c.candidate)}catch(e){}
  }}}
function voiceSync(r){
 if(!VOICE.on||!r||!me)return;
 if(!voiceSupported())return;
 const now=Date.now();
 // Presença: renova o hello a cada ~20s — sem isso, um hello de quem fechou
 // o app ficaria para sempre e os outros achariam que ele ainda está na voz.
 if(!VOICE.lastBeat||now-VOICE.lastBeat>VOICE_BEAT_MS){VOICE.lastBeat=now;try{voiceRef().child(me.k+'/hello').set({at:now})}catch(e){}}
 const peers=voicePeers(r);
 for(const p of peers){
  const sig=(r.voice||{})[p]||{};
  if(!voiceIsLive(sig)){voiceClosePeer(p);continue}
  // Eu inicio a oferta quando minha chave é menor (evita oferta dupla).
  if(me.k<p&&!VOICE.pcs[p]&&!VOICE.offered.has(p))voiceMakeOffer(p);
  const mine=sig.to&&sig.to[me.k];
  if(mine)voiceHandleRemote(p,mine);
 }
 // Fecha conexões de quem saiu da sala.
 for(const p of Object.keys(VOICE.pcs))if(!peers.includes(p))voiceClosePeer(p);
}
// --- Indicador de quem está falando (v30): o volume de cada fluxo é lido
// localmente com AnalyserNode — nada vai ao Firebase. A classe 'speaking'
// é aplicada direto no DOM (fora do HTML do render), para não reconstruir
// a view a cada mudança de volume.
function voiceAttachAnalyser(p,stream){
 try{
  const ctx=audioCtx();if(!ctx||!ctx.createAnalyser||!ctx.createMediaStreamSource)return;
  const src=ctx.createMediaStreamSource(stream);
  const an=ctx.createAnalyser();an.fftSize=512;src.connect(an);
  VOICE.analysers[p]={an,buf:new Uint8Array(an.fftSize)};
 }catch(e){}}
function voiceSampleLevels(){
 try{
  for(const p of Object.keys(VOICE.analysers)){
   const a=VOICE.analysers[p];if(!a||!a.an.getByteTimeDomainData)continue;
   a.an.getByteTimeDomainData(a.buf);
   let sum=0;for(let i=0;i<a.buf.length;i++){const v=(a.buf[i]-128)/128;sum+=v*v}
   voiceMarkSpeaking(p,Math.sqrt(sum/a.buf.length)>0.02)}
 }catch(e){}}
function voiceSampleTick(){
 if(!VOICE.on)return;
 voiceSampleLevels();
 // Meu microfone também entra no indicador.
 try{if(VOICE.stream&&!VOICE.analysers.me)voiceAttachAnalyser('me',VOICE.stream)}catch(e){}
 VOICE.timer=setTimeout(voiceSampleTick,500)}
function voiceMarkSpeaking(p,on){
 if(on)VOICE.speaking.add(p);else VOICE.speaking.delete(p);
 voicePaintSpeaking()}
function voicePaintSpeaking(){
 try{
  document.querySelectorAll('[data-voice-peer]').forEach(el=>{
   el.classList.toggle('speaking',VOICE.speaking.has(el.dataset.voicePeer))});
 }catch(e){}}
function voiceV(r){
 if(!r||r.s?.ai||!me||r.g==='reverso')return ''; // v52: no Áudio Reverso o microfone é do jogo
 const peers=voicePeers(r);
 const st=VOICE.state;
 let statusTxt='';
 if(st==='on')statusTxt=VOICE.muted?'🎙️ Voz ligada · você está mudo':'🎙️ Voz ligada · falando com a sala';
 else if(st==='failed')statusTxt='⚠️ Voz indisponível nesta rede — a conexão direta não funcionou aqui.';
 else if(st==='denied')statusTxt='⚠️ Microfone não permitido — libere o microfone nas configurações do navegador para falar.';
 else if(st==='no-mic')statusTxt='⚠️ Nenhum microfone encontrado neste aparelho.';
 else if(st==='unsupported')statusTxt='⚠️ Voz não suportada neste navegador/aparelho.';
 else statusTxt='🎙️ Voz desligada — ligue para falar com quem está na sala.';
 const btns=VOICE.on
  ?`<button data-a="voice-toggle">🎙️ Desligar voz</button> <button data-a="voice-mute">${VOICE.muted?'🔇 Mudo':'🔊 Com som'}</button>`
  :`<button data-a="voice-toggle">🎙️ Ligar voz</button>`;
 const rows=peers.map(p=>{
  const live=voiceIsLive((r.voice||{})[p]);
  const failed=VOICE.failedPeers.has(p);
  const nm=esc((r.players||{})[p]||p);
  return `<div class="voice-peer${live?' live':''}" data-voice-peer="${esc(p)}"><b>${nm}</b><small>${live?'🎙️ na voz':failed?'⚠️ sem conexão':'sem voz'}</small></div>`}).join('');
 const meRow=`<div class="voice-peer${VOICE.on?' live':''}" data-voice-peer="me"><b>Você</b><small>${VOICE.on?(VOICE.muted?'🔇 mudo':'🎙️ falando'):'voz desligada'}</small></div>`;
 return `<div class="card voice-card"><b>🎙️ Voz na sala</b><span>${btns}</span><small>${esc(statusTxt)}</small><div class="voice-peers">${meRow}${rows}</div><small class="mut">A voz vai direto de um celular para o outro, sem servidor. Em algumas redes a conexão direta pode não funcionar.</small></div>`;
}

// --- Fluxo de entrada no jogo ---
async function openPlay(g){
 const m=GAME_META[g];
 if(g==='livre')return openCreate(g,'mp',null);
 // v52: Áudio Reverso tem dois modos próprios — mesmo celular (passando
 // de mão em mão) ou sala online. Sem IA e sem nível.
 if(g==='reverso'||g==='desenho'){
  const localTxt=g==='reverso'?'Um grava a palavra certa, passa o celular, o outro escuta o reverso e imita. Placar de rodadas neste aparelho.':'Um desenha no quadro, passa o celular, o outro tenta descobrir falando em voz alta. Sem caixa de texto. Placar de rodadas neste aparelho.';
  const mpTxt=g==='reverso'?'Sala com código para a turma: um grava e escreve a palavra em segredo, os outros escutam o reverso, imitam e escrevem o palpite.':'Sala com código para a turma: um escreve a palavra em segredo e desenha, os outros veem o desenho e escrevem o palpite.';
  const body=`<p>Como você quer jogar <b>${esc(m.nome)}</b>?</p>
 <div class="mode-pick">
  <button type="button" class="mode-opt" data-a="play-local" data-g="${esc(g)}"><span class="mode-emoji">📱</span><span><b>Mesmo celular</b><small>${localTxt}</small></span></button>
  <button type="button" class="mode-opt" data-a="play-mp" data-g="${esc(g)}"><span class="mode-emoji">🌐</span><span><b>Online</b><small>${mpTxt}</small></span></button>
 </div>`;
  pendingPlay=g;await showDlg('Jogar — '+m.nome,body,[{v:'cancel',label:'Cancelar',cls:'ghost'}]);pendingPlay=null;return}
 const lvlBtns=Object.entries(AI_LEVELS).map(([v,l])=>`<button type="button" class="seg-btn${v===aiLevel(g)?' sel':''}" data-lvl="${v}">${l}</button>`).join('');
 // v31: janela ÚNICA de escolha — aqui se decide Contra a IA ou sala
 // online; no Quiz, o tópico (vale para solo e sala); nos outros jogos, a
 // dificuldade da IA (vale só para Contra a IA); na Onça, o lado. A
 // página do jogo só tem o botão "▶ Iniciar" (gameV) — os botões
 // separados "Contra a IA" e "Abrir sala" saíram de lá.
 const aiBtn=g==='onca'
  ?`<button type="button" class="mode-opt" data-a="play-ai" data-g="onca" data-side="onca"><span class="mode-emoji">🐆</span><span><b>Ser a Onça</b><small>Você é a onça: capture 5 cachorros. A IA comanda os cachorros.</small></span></button>
  <button type="button" class="mode-opt" data-a="play-ai" data-g="onca" data-side="dog"><span class="mode-emoji">🐕</span><span><b>Ser os Cachorros</b><small>Você comanda os 14 cachorros: cerque a onça até ela não ter lance. A IA é a onça e começa.</small></span></button>`
  :`<button type="button" class="mode-opt" data-a="play-ai" data-g="${esc(g)}"><span class="mode-emoji">🤖</span><span><b>Contra a IA</b><small>Você contra a IA, em 3 níveis: 🐣 Pintinho, 🦊 Raposa ou 🦁 Leão. O placar do duelo fica salvo neste aparelho.</small></span></button>`;
 const body=`<p>Como você quer jogar <b>${esc(m.nome)}</b>?</p>
 <div class="mode-pick">
  ${g==='quiz'?`<div class="dlg-field"><label>Tópico das perguntas</label><div class="seg" id="topicSeg">${Object.entries(QUIZ_TOPICS).map(([v,t])=>`<button type="button" class="seg-btn${v===QUIZ_TOPIC_SEL?' sel':''}" data-topic="${v}">${t.emoji} ${t.nome}</button>`).join('')}</div><p class="mut">Natal: ${QZ.length} perguntas · Bíblicas: ${QZB.length} · Geral: mistura os dois bancos.</p></div>`:''}
  ${g==='emoji'?`<div class="dlg-field"><label>Tópico das perguntas</label><div class="seg" id="emojiTopicSeg">${Object.entries(EMOJI_TOPICS).map(([v,t])=>`<button type="button" class="seg-btn${'emoji-'+v===EMOJI_TOPIC_SEL?' sel':''}" data-etopic="emoji-${v}">${t.emoji} ${t.nome}</button>`).join('')}</div><p class="mut">Geral: ${QZE.length} · Bíblico: ${QZEB.length} · Tudo: ${QZE.length + QZEB.length} perguntas.</p></div>`:''}
  ${isQuizGame(g)?'':`${aiBtn}
  <div class="dlg-field"><label>Nível da IA</label><div class="seg" id="playSeg">${lvlBtns}</div><p class="mut">Vale só para "Contra a IA".</p></div>`}
  <button type="button" class="mode-opt" data-a="play-mp" data-g="${esc(g)}"><span class="mode-emoji">👥</span><span><b>Sala online</b><small>Crie uma sala para jogar com a família e os amigos, na mesma sala ou à distância.</small></span></button>
  ${isQuizGame(g)?`<button type="button" class="mode-opt" data-a="play-solo" data-g="${esc(g)}"><span class="mode-emoji">${g==='emoji'?'😀':'🎄'}</span><span><b>Jogar sozinho</b><small>Responda as 20 perguntas no seu ritmo, sem sala.</small></span></button>`:''}
 </div>`;
 pendingPlay=g;await showDlg('Jogar — '+m.nome,body,[{v:'cancel',label:'Cancelar',cls:'ghost'}]);pendingPlay=null}
function playLevel(){const b=document.querySelector('#playSeg .seg-btn.sel');return b?b.dataset.lvl:'medio'}
async function openCreate(g,mode,level){
 const m=GAME_META[g];
 const body=`<div class="dlg-field"><label for="roomName">Nome da sala</label><input id="roomName" type="text" value="${esc(m.nome+' de '+me.name)}" maxlength="30"></div>
 <div class="dlg-field"><label for="roomGrp">Visibilidade</label><select id="roomGrp">${groupOptions('')}</select></div>
 ${mode==='mp'?`<label class="chk"><input type="checkbox" id="roomPriv"> Sala privada — só entra com o código</label><p class="mut" style="color:#4a6355">A sala privada não aparece na lista pública. Você recebe um código de 6 letras para compartilhar.</p>`:''}
 ${mode==='ai'?`<p class="mut" style="color:#4a6355">Modo contra a IA · Nível ${esc(AI_LEVELS[level||'medio'])} · Você joga primeiro.</p>`:''}`;
 const v=await showDlg('Abrir sala — '+m.nome,body,[{v:'cancel',label:'Voltar',cls:'ghost'},{v:'ok',label:mode==='ai'?'Criar e jogar':'Criar sala',cls:'gold'}]);
 if(v!=='ok')return;await createFromDlg(g,mode,level);
}
// Contra a IA vai direto para o jogo, sem pedir nome de sala nem grupo:
// a sala é criada sozinha, com nome padrão, e o jogo já começa.
// extra: opções do jogo (ex.: {side:'onca'|'dog'} no Jogo da Onça).
async function createAiRoom(g,level,extra){
 const lv=level||aiLevel(g);const st=aiStats(g);st.level=lv;aiSaveStats(g,st);
 const s=initialState(g,'ai',lv,undefined,extra);
 const players={[me.k]:me.name};
 seatList(s).forEach(seat=>{if(isAiKey(s[seat]))players[s[seat]]=aiNameFor(lv,s[seat])});
 // v17: lembrar de onde a sala foi aberta, para o Voltar retornar à página
 // do jogo (ou do grupo) em vez de cair na home.
 if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};
 const ref=db.ref('rooms').push();rid=ref.key;
 await ref.set({g,name:GAME_META[g].nome+' contra a IA',host:me.k,status:'open',created:TS,grp:null,players,s,private:null,code:null});
 SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;
 // A IA pode começar (ex.: no Jogo da Onça, quando você é os cachorros,
 // a onça — a IA — joga primeiro): o primeiro lance dela roda no
 // aiCatchUp, chamado no fim do render() — que já disparou pelo listener
 // do ref.set() acima (ou, no mais tardar, pelo render() explícito abaixo).
 // v15: NÃO rode o aiLoop aqui. Antes, ele rodava de novo sobre o estado
 // inicial local (já obsoleto, pois o aiCatchUp tinha acabado de jogar e
 // salvar): a IA jogava duas vezes, e o segundo save disparava um render
 // que destruía o fantasma da animação do primeiro lance — a onça aparecia
 // direto no destino, sem deslizar.
 render();
 const n=seatList(s).length;
 toast(n>2?'Você + '+(n-1)+' IAs! Boa sorte. Nível '+AI_LEVELS[lv]+'.':'Boa sorte contra a IA! Nível '+AI_LEVELS[lv]+'.','ok')}
let createCtx=null;
async function createFromDlg(g,mode,level){
 const nameEl=document.querySelector('#roomName'),grpEl=document.querySelector('#roomGrp'),privEl=document.querySelector('#roomPriv');
 const nm=(nameEl?nameEl.value.trim():'')||GAME_META[g].nome;
 const priv=!!(privEl&&privEl.checked);
 const code=priv?genCode():'';
 // v10: sala multiplayer nasce em saguão (lobby): sem jogo ainda, só os
 // assentos. O anfitrião começa com 2, 3 ou 4 jogadores. Vale para jogos de
 // cartas e de tabuleiro.
 let status='open',s=initialState(g,mode,level);
 if(mode==='mp'&&SEAT_GAMES.includes(g)){status='lobby';s={mode:'mp',p1:me.k,ai:false}}
 // v18: sala multiplayer de Quiz nasce em saguão, SEM pergunta sorteada —
 // antes, a primeira pergunta já ia ao ar na criação e não dava para
 // esperar as pessoas entrarem. A pergunta só é sorteada no Começar.
 else if(mode==='mp'&&isQuizGame(g)){status='lobby';s={mode:'mp',q:0,pts:{[me.k]:0},ans:{},asked:[],topic:g==='emoji'?EMOJI_TOPIC_SEL:QUIZ_TOPIC_SEL}}
 // v52: Áudio Reverso online também nasce em saguão — a primeira rodada
 // (gravador = anfitrião) só começa no Começar, com todos dentro.
 else if(mode==='mp'&&g==='reverso'){status='lobby';s={mode:'mp',pts:{[me.k]:0},ar:{round:0,phase:'lobby',recorder:'',secret:'',guesses:{},scored:false}}}
 // v53: Adivinha o Desenho online também nasce em saguão — a primeira
 // rodada (desenhista = anfitrião) só começa no Começar.
 else if(mode==='mp'&&g==='desenho'){status='lobby';s={mode:'mp',pts:{[me.k]:0},dz:{round:0,phase:'lobby',drawer:'',secret:'',guesses:{},scored:false}}}
 const players={[me.k]:me.name};if(mode==='ai')players.ia=aiNameFor(level,'ia');
 if(isQuizGame(g)&&mode==='solo')s.solo=true;
 if(isQuizGame(g)&&!s.topic)s.topic=g==='emoji'?EMOJI_TOPIC_SEL:QUIZ_TOPIC_SEL;
 // v17: lembrar de onde a sala foi aberta (página do jogo ou do grupo).
 if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};
 const ref=db.ref('rooms').push();rid=ref.key;
 await ref.set({g,name:nm.slice(0,30),host:me.k,status:status,created:TS,grp:grpEl?grpEl.value||null:null,players,s,private:priv||null,code:code||null});
 SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();
 if(priv)toast('Sala privada criada! Código: '+code,'ok');
 else toast('Sala criada. Bom jogo!','ok')}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<6;i++)c+=A[Math.floor(Math.random()*A.length)];return c}
// v30: entrar numa sala (usado pela lista de salas e pelo link de convite
// ?sala=). Devolve 'ok' | 'cheia' | 'grupo' | 'sumiu'. Os avisos (toasts)
// ficam aqui, para os dois caminhos avisarem do mesmo jeito.
async function joinRoom(id){
 const x=rooms[id];if(!x)return 'sumiu';
 const P=x.players||{};
 if(x.grp&&!G[x.grp]?.members?.[me.k]){toast('Essa sala é de um grupo do qual você não faz parte.','err');return 'grupo'}
 if(!P[me.k]&&x.status!=='done'){
  if(x.s?.ai){rid=id;SEL=new Set();ORGANIZE=false;render();return 'ok'}
  if((x.g==='reverso'||x.g==='desenho')&&Object.keys(P).length>=8){toast('Sala cheia (8 jogadores).','err');return 'cheia'}
  if(x.g==='velha'&&Object.keys(P).length>=2){toast('Sala cheia (2 jogadores).','err');return 'cheia'}
  const u={['players/'+me.k]:me.name};
  if(x.g==='velha')u['s/o']=me.k;
  else if(SEAT_GAMES.includes(x.g)){
   if(x.status==='lobby'){const free=SEATS.slice(0,maxSeats(x.g)).find(y=>!x.s?.[y]);if(!free){toast('Essa sala já está cheia.','err');return 'cheia'}u['s/'+free]=me.k}
   else if(x.s?.hands||x.status==='open'){/* jogo já começou: entra só para assistir */}
   else{const free=SEATS.slice(0,maxSeats(x.g)).find(y=>!x.s?.[y]);if(!free){toast('Essa sala já está cheia.','err');return 'cheia'}u['s/'+free]=me.k}}
  else u['s/pts/'+me.k]=0;
  await db.ref('rooms/'+id).update(u)}
 rid=id;SEL=new Set();ORGANIZE=false;render();return 'ok'}
async function openJoinCode(){
 const v=await inputDlg('Entrar com código','Código da sala',{placeholder:'Ex.: K7M2Q9',ok:'Entrar',max:10});
 if(!v)return;const code=v.toUpperCase().replace(/[^A-Z0-9]/g,'');
 const found=Object.entries(rooms).find(([id,r])=>r.private&&String(r.code||'').toUpperCase()===code);
 if(!found){toast('Código não encontrado. Confira e tente de novo.','err');return}
 const [id,r]=found;
 if(r.grp&&!G[r.grp]?.members?.[me.k]){toast('Essa sala é de um grupo do qual você não faz parte.','err');return}
 if(r.status==='done'){rid=id;render();return}
 if(!r.players?.[me.k]){
  if((r.g==='reverso'||r.g==='desenho')&&Object.keys(r.players||{}).length>=8){toast('Sala cheia (8 jogadores).','err');return}
  const u={['players/'+me.k]:me.name};
  if(r.g==='velha'&&!r.s?.ai)u['s/o']=me.k;
  else if(SEAT_GAMES.includes(r.g)){
   if(r.status==='lobby'){const free=SEATS.slice(0,maxSeats(r.g)).find(x=>!r.s?.[x]);if(!free){toast('Essa sala já está cheia.','err');return}u['s/'+free]=me.k}
   else if(r.s?.hands||r.status==='open'){/* jogo já começou: entra só para assistir */}
   else{const free=SEATS.slice(0,maxSeats(r.g)).find(x=>!r.s?.[x]);if(!free){toast('Essa sala já está cheia.','err');return}u['s/'+free]=me.k}}
  else u['s/pts/'+me.k]=0;
  await db.ref('rooms/'+id).update(u)}
 rid=id;render();toast('Você entrou na sala!','ok')}
// Cria uma sala de um jogo (usado pelos cards e pelos modais).
async function createRoom(g,mode,level){return createFromDlg(g,mode,level)}
// --- Lista de espera (v30): r.queue é a lista de chaves de usuário em
// ordem, no nível da sala (não dentro de s, para sobreviver ao reinício
// da partida). Só vale para jogos com assentos (SEAT_GAMES); no Quiz não
// há assentos limitados no meio da partida, então a fila não se aplica.
// As mudanças usam transaction no caminho da fila (operação pura sobre o
// valor atual), para duas pessoas não se sobrescreverem ao entrar juntas.
function queueOf(r){
 const q=r&&r.queue;
 if(Array.isArray(q))return q.filter(k=>typeof k==='string'&&k);
 if(q&&typeof q==='object')return Object.keys(q).sort((a,b)=>+a-+b).map(k=>q[k]).filter(k=>typeof k==='string'&&k);
 return []}
function queueRef(id){return db.ref('rooms/'+id+'/queue')}
async function queueJoin(){
 if(!rid||!me)return;const r=rooms[rid];
 if(!r||r.s?.ai||!SEAT_GAMES.includes(r.g))return;
 if(roomSeatedKeys(r).includes(me.k))return; // quem já está jogando não entra na fila
 await queueRef(rid).transaction(cur=>{const a=Array.isArray(cur)?cur.filter(k=>typeof k==='string'&&k):[];if(!a.includes(me.k))a.push(me.k);return a});
 toast('Você entrou na fila!','ok')}
async function queueLeave(){
 if(!rid||!me)return;
 await queueRef(rid).transaction(cur=>{const a=Array.isArray(cur)?cur.filter(k=>typeof k==='string'&&k):[];return a.filter(k=>k!==me.k)});
 toast('Você saiu da fila.','ok')}
async function queueMove(key,dir){ // dir -1 sobe, +1 desce — só o anfitrião
 if(!rid||!me)return;const r=rooms[rid];
 if(!r||r.host!==me.k)return;
 await queueRef(rid).transaction(cur=>{const a=Array.isArray(cur)?cur.filter(k=>typeof k==='string'&&k):[];const i=a.indexOf(key);if(i<0)return a;const j=i+dir;if(j<0||j>=a.length)return a;[a[i],a[j]]=[a[j],a[i]];return a})}
async function queuePickNext(key){ // anfitrião põe alguém como próximo da fila (vai para a frente)
 if(!rid||!me)return;const r=rooms[rid];
 if(!r||r.host!==me.k)return;
 await queueRef(rid).transaction(cur=>{const a=Array.isArray(cur)?cur.filter(k=>typeof k==='string'&&k):[];const i=a.indexOf(key);if(i<0)return a;a.splice(i,1);a.unshift(key);return a})}
// Assentos ocupados agora (chaves de usuário): p1..p4 nos jogos com
// assentos; X/O no Jogo da Velha.
function roomSeatedKeys(r){
 const s=r.s||{};
 if(r.g==='velha')return [s.x,s.o].filter(k=>typeof k==='string'&&k);
 if(SEAT_GAMES.includes(r.g))return seatList(s).map(x=>s[x]).filter(k=>typeof k==='string'&&k);
 return []}
// v30: assentos do reinício — primeiro quem já jogava e continua na sala
// (na ordem dos assentos), depois a fila em ordem, depois os demais da
// sala (na ordem em que o Firebase devolve os jogadores), até maxSeats.
// Devolve {seats, queue}: a fila nova já sem quem sentou e sem quem saiu
// da sala. Quem ficou de fora continua na fila para a próxima partida.
function computeRestartSeats(r){
 const P=r.players||{},ms=maxSeats(r.g);
 const seated=roomSeatedKeys(r).filter(k=>P[k]);
 const q=queueOf(r).filter(k=>P[k]&&!seated.includes(k));
 const rest=Object.keys(P).filter(k=>!seated.includes(k)&&!q.includes(k));
 const seats=[...seated,...q,...rest].slice(0,ms);
 const newQueue=q.filter(k=>!seats.includes(k));
 return {seats,queue:newQueue}}
function queueV(r){
 if(!r||r.s?.ai||!SEAT_GAMES.includes(r.g))return '';
 const P=r.players||{};
 const seated=new Set(roomSeatedKeys(r));
 const q=queueOf(r).filter(k=>P[k]);
 const specs=Object.keys(P).filter(k=>!seated.has(k)&&!isAiKey(k));
 if(!q.length&&!specs.length)return '';
 if(r.status==='lobby'&&!q.length)return '';
 const isHost=r.host===me.k;
 const myQ=q.indexOf(me.k);
 const mySeat=seated.has(me.k);
 let h=`<div class="card queue-card"><b>⏳ Lista de espera</b>`;
 if(!mySeat&&r.status!=='lobby'){
  h+=myQ>=0
   ?`<span><button data-a="queue-leave">Sair da fila</button></span><small>⭐ Você é o ${myQ+1}º da fila — quando um lugar vagar no reinício, você entra na partida.</small>`
   :`<span><button data-a="queue-join">Entrar na fila</button></span><small>Quem está assistindo entra na fila; no reinício, os lugares vagos vão para a fila em ordem.</small>`}
 if(q.length){
  h+=q.map((k,i)=>{
   const mine=k===me.k;
   return `<div class="queue-row${mine?' me':''}"><b>${i+1}º ${esc(P[k]||k)}</b>${mine?'<small>⭐ você</small>':''}${isHost?`<span><button class="ghost" data-a="queue-up" data-k="${esc(k)}" ${i===0?'disabled':''}>⬆️ Subir</button> <button class="ghost" data-a="queue-down" data-k="${esc(k)}" ${i===q.length-1?'disabled':''}>⬇️ Descer</button> <button class="gold" data-a="queue-next" data-k="${esc(k)}">▶ Próximo</button></span>`:''}</div>`}).join('');
  if(isHost)h+=`<small class="mut">O anfitrião pode reordenar a fila ou escolher quem é o próximo.</small>`;
 }else h+=`<small class="mut">Fila vazia.</small>`;
 return h+'</div>'}
async function restartRoom(){
 const r=rooms[rid];if(!r)return;
 if(!await confirmDlg('Reiniciar a partida?','Os pontos e o progresso serão zerados e o jogo será reembaralhado.','Reiniciar'))return;
 // v30: os assentos vão primeiro para quem já jogava e continua na sala,
 // depois para a fila em ordem, depois para os demais da sala, até
 // maxSeats — quem estava assistindo entra na próxima partida. A fila
 // nova (sem quem sentou) vai no mesmo update; fila vazia vira null
 // (apaga o nó, como o saved:null). No Jogo da Onça, preserva também o
 // lado escolhido (onça/cachorros).
 const {seats,queue}=computeRestartSeats(r);
 const s=initialState(r.g,r.s?.mode||(r.s?.ai?'ai':'mp'),r.s?.aiLevel||aiLevel(r.g),seats.length?seats:undefined,isQuizGame(r.g)?{topic:r.s?.topic}:r.g==='onca'?{side:r.s?.side}:undefined);
 // v18: o update() do Firebase funde folha a folha — o estado novo NÃO
 // apaga sozinho as chaves que só existiam no estado antigo. A partida
 // anterior deixou s._winner (ex.: 'empate'); sem apagá-lo aqui, o
 // aiCatchUp/scheduleAi vê s._winner e nunca agenda a IA — a partida
 // reiniciada trava com a vez da IA (o bug relatado: o jogo buga depois
 // da primeira partida). O null vira delete de s/_winner no update.
 s._winner=null;
 if(SEAT_GAMES.includes(r.g)&&r.g!=='onca'){s.turn='p1'} // na Onça, a vez é de quem é a onça
 if(r.g==='velha'){s.x=seats[0]||r.host;s.o=seats[1]||''}
 if(isQuizGame(r.g)){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0)}
 if(r.g==='livre'||GAMES[r.g][1]==='placar'){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0)}
 // v52: Áudio Reverso — placar zerado para todos; o modo local continua
 // solo (visível só para o dono) depois do reinício.
 if(r.g==='reverso'){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);if(r.s?.solo)s.solo=true;AR_LOCAL_AUDIO[rid]=null;AR_PENDING=null;AR_DRAFT={secret:'',guess:''}}
 // v53: Adivinha o Desenho — idem: placar zerado, local continua solo,
 // quadro e rascunhos deste aparelho limpos.
 if(r.g==='desenho'){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);if(r.s?.solo)s.solo=true;delete DZ_BOARD[rid];DZ_CUR=null;DZ_DRAFT={secret:'',guess:''}}
 // Mantém os jogadores e o modo; zera o placar do duelo local só se for IA? Não: mantém o histórico do duelo.
 SV.delete(rid);AI_DONE.delete(rid);SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;
 await R().update(stateUpdate({status:'open',winner:null,saved:null,s,queue:queue.length?queue:null}));toast('Partida reiniciada!','ok')}
// v48: saguão de salas abertas no topo do portfólio — reverte a decisão
// da v17 (a lista tinha saído daqui) por pedido do Rafael: ver todas as
// salas abertas de todos os jogos, menos privadas e de grupo, com o nome
// do host, e entrar em qualquer uma. Compacto: no máximo 20 salas, com
// rolagem interna (.open-rooms), para a grade de jogos não pular quando
// salas abrem/fecham (lição da v44). Não se chama "Saguão": esse nome já
// é o saguão DENTRO da sala ("🚪 Saguão — aguardando jogadores").
// Salas contra a IA e Quiz solo de OUTRAS pessoas não entram (v48: elas
// apareciam por engano nas listas). v51: as MINHAS entram — o Rafael
// abria a sala dele contra a IA, voltava e ela sumia de todas as listas,
// sem como retomar a partida. A dele aparece aqui e na página do jogo
// para retomar rápido; a dos outros continua escondida. Placar livre
// também não: não há partida para entrar, só placar.
function isOpenRoom(r){
 return !!r&&r.status!=='done'&&!r.private&&!r.grp&&r.g!=='livre'&&((!r.s?.ai&&!r.s?.solo)||r.host===me?.k)}
function openRooms(){
 return Object.entries(rooms).filter(([,r])=>isOpenRoom(r)).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).slice(0,20)}
// v48: tempo relativo curto ("há 5 min"). O render() só reconstrói quando
// os dados mudam, então o texto atualiza quando alguma sala muda — não é
// um relógio ao vivo, e está tudo bem assim.
function relTime(ts){
 if(!ts)return '';
 const m=Math.max(0,Math.floor((Date.now()-ts)/6e4));
 if(m<1)return 'agora mesmo';
 if(m<60)return 'há '+m+' min';
 const h=Math.floor(m/60);
 if(h<24)return 'há '+h+' h';
 return 'há '+Math.floor(h/24)+' d'}
function lobbyHomeV(){
 const rows=openRooms().map(([id,r])=>{
  const m=GAME_META[r.g]||{emoji:'🎲',nome:r.g};
  const n=Object.keys(r.players||{}).length;
  const host=U[r.host]?.name||r.host||'—';
  const waiting=r.status==='lobby';
  const seated=roomSeatedKeys(r).includes(me.k);
  // v51: minha sala contra a IA / solo (só a minha chega aqui): retomar
  // direto com Entrar — nada de Assistir/fila — e a linha diz o que ela
  // é, sem contagem de vagas que não faz sentido contra a IA.
  const aiSolo=r.s?.ai||r.s?.solo;
  // Quem já está jogando (ou a sala está aguardando) entra direto. Sala
  // em andamento com assentos: o Rafael escolhe na hora de entrar —
  // assistir, ou entrar na fila para jogar na próxima partida. No Quiz
  // não há fila nem assentos: entrar é jogar a partir da próxima pergunta.
  const btns=(waiting||seated||aiSolo)
   ?`<button data-a="go" data-id="${esc(id)}">Entrar</button>`
   :SEAT_GAMES.includes(r.g)
    ?`<button data-a="go" data-id="${esc(id)}">👁️ Assistir</button><button class="ghost" data-a="go-queue" data-id="${esc(id)}">⏳ Entrar na fila</button>`
    :`<button data-a="go" data-id="${esc(id)}">Entrar</button>`;
  const info=aiSolo
   ?`${waiting?'🟢 Aguardando jogadores':'▶️ Em andamento'} · ${r.s?.ai?'🤖 contra a IA':'solo'} · host ${esc(host)}${r.host===me.k?' (você)':''} · aberta ${relTime(r.created)}`
   :`${waiting?'🟢 Aguardando jogadores':'▶️ Em andamento'} · ${n}/${maxSeats(r.g)} jogador(es) · host ${esc(host)}${r.host===me.k?' (você)':''} · aberta ${relTime(r.created)}`;
  return `<div class="card"><b>${m.emoji} ${esc(m.nome)} — ${esc(r.name||'Sala')}</b><span>${btns}${r.host===me.k||me.role==='admin'?` <button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span><small>${info}</small></div>`}).join('');
 return `<h2>🟢 Salas abertas</h2><div class="open-rooms">${rows||'<p class="mut">Nenhuma sala aberta agora. Crie a primeira!</p>'}</div>`}
function homeV(){
 const n=new Date(),y=n.getFullYear(),d=t=>Math.max(0,Math.ceil((t-n)/864e5));
 const cards=Object.entries(GAMES).map(([k,g])=>{const m=GAME_META[k]||{emoji:'🎄',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:g[0],desc:'',tipo:g[1],jog:''};
  return `<article class="game-card" style="background:${m.grad}"><div class="game-emoji" aria-hidden="true">${m.emoji}</div><h3>${esc(m.nome)}</h3><p>${esc(m.desc)}</p><p class="game-tags"><span>${esc(m.tipo)}</span><span>${esc(m.jog)}</span></p><span class="game-actions"><button data-a="game" data-g="${esc(k)}">Jogar</button><button class="ghost" data-a="rules" data-g="${esc(k)}">Regras</button></span></article>`}).join('');
 // v17: a lista de salas saiu daqui — cada jogo tem a sua página, com as
 // salas só dele. O portfólio continua sendo a única entrada.
 // v48: o saguão de salas abertas voltou ao topo do portfólio (pedido do
 // Rafael) — compacto, com rolagem interna, sem recriar a poluição da v17.
 return `<div class="count">🎄 Natal em <b>${d(new Date(y,11,25))}</b> dia(s)<br>🎆 Ano Novo em <b>${d(new Date(y+1,0,1))}</b> dia(s)</div>
 ${lobbyHomeV()}
 <h2>Jogos</h2><div class="games-grid">${cards}</div>
 <div class="card"><b>🔐 Entrar com código</b><span><button class="gold" data-a="join-code">Entrar com código</button></span><small>Tem o código de uma sala privada? Digite o código de 6 letras para entrar.</small></div>`;
}
// --- Página do jogo (v17): uma página por jogo, com as salas só dele ---
// Salas de grupo só aparecem para quem é membro do grupo; salas públicas
// aparecem para todos. Salas privadas nunca aparecem (só com o código).
// v48: salas contra a IA e Quiz solo de OUTRAS pessoas não aparecem aqui
// (o filtro antigo deixava passar: uma sala "Truco contra a IA" ou um
// "Quiz solo" aparecia na lista "Salas abertas" do jogo).
// v51: as MINHAS aparecem — senão, ao abrir a sala contra a IA e voltar,
// ela sumia e não dava para retomar a partida (relato do Rafael). A linha
// diz "🤖 contra a IA"/"solo" e não tem botão de copiar link (convite
// para a sala de IA dos outros não faz sentido). Salas de grupo seguem
// aparecendo para membros e encerradas seguem com "Ver" — o filtro
// estrito do saguão (sem grupo, sem encerrada, sem placar livre) vive
// no isOpenRoom, não aqui.
function gameV(g){
 const m=GAME_META[g];
 if(!m)return homeV();
 const list=Object.entries(rooms).filter(([id,r])=>r.g===g&&!r.private&&((!r.s?.ai&&!r.s?.solo)||r.host===me.k)&&(!r.grp||G[r.grp]?.members?.[me.k])).sort((a,b)=>(b[1].created||0)-(a[1].created||0));
 const rows=list.map(([id,r])=>{
  const aiSolo=r.s?.ai||r.s?.solo; // v51: só a minha chega aqui
  return `<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button>${aiSolo?'':`<button class="ghost" data-a="copy-link" data-id="${esc(id)}">🔗</button>`}${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span>
  <small>${r.status==='done'?'encerrada':'aberta'}, ${aiSolo?(r.s?.ai?'🤖 contra a IA':'solo'):Object.keys(r.players||{}).length+' jogador(es)'}, host ${esc(r.host)}${r.grp&&G[r.grp]?', grupo '+esc(G[r.grp].name):''}</small></div>`}).join('');
 return `<button class="ghost" data-a="back">← Voltar aos jogos</button>
 <article class="game-card" style="background:${m.grad}"><div class="game-emoji" aria-hidden="true">${m.emoji}</div><h3>${esc(m.nome)}</h3><p>${esc(m.desc)}</p><p class="game-tags"><span>${esc(m.tipo)}</span><span>${esc(m.jog)}</span></p></article>
 <p><button class="gold" data-a="play" data-g="${esc(g)}">▶ Iniciar</button> <button class="ghost" data-a="rules" data-g="${esc(g)}">📖 Regras</button></p>
 <h2>Salas abertas — ${esc(m.nome)}</h2>`+(rows||'<p class="mut">Nenhuma sala aberta para este jogo. Crie a primeira!</p>');
}
function meV(){
 const h=Object.values(H).sort((a,b)=>b.at-a.at),w=h.filter(x=>x.win).length;
 return `<h2>${esc(me.name)}</h2><div class="count">${h.length} partida(s) jogada(s), ${w} vitória(s)</div><h2>Histórico</h2>`+
 (h.map(x=>`<div class="card"><b>${esc(x.name)}</b><span>${x.win?'🏆 Venceu':'Jogou'}</span><small>${esc(x.label)} em ${new Date(x.at).toLocaleDateString('pt-BR')}</small></div>`).join('')||'<p class="mut">Você ainda não terminou nenhuma partida.</p>');
}
const MED=['🥇','🥈','🥉'];
function podium(o){const a=Object.values(o||{}).sort((x,y)=>y.w-x.w||x.p-y.p);
 return a.map((v,i)=>`<div class="card"><b>${MED[i]||(i+1)+'º'} ${esc(v.name)}</b><span class="big">${v.w}</span><small>${v.w} vitória(s) em ${v.p} partida(s)</small></div>`).join('')||'<p class="mut">Ninguém terminou uma partida ainda.</p>'}
function rankV(){
 const E=Object.entries(G),mine=E.filter(([i,g])=>g.members?.[me.k]),rest=E.filter(([i,g])=>!g.members?.[me.k]);
 // v17: quem não é membro só pode pedir para participar — entrar direto
 // acabou. Quem é membro abre a página do grupo (ranking, membros e salas).
 return `<h2>🏆 Top geral</h2>${podium(ST)}<h2>👥 Meus grupos</h2>`+(mine.map(([i,g])=>`<div class="card"><b>${esc(g.name)}</b><span><button data-a="gopen" data-id="${esc(i)}">Abrir</button></span><small>${Object.keys(g.members||{}).length} membro(s) · host ${esc(U[g.owner]?.name||g.owner)}${g.owner===me.k?' (você)':''}</small></div>`).join('')||'<p class="mut">Você ainda não está em nenhum grupo.</p>')+
 `<h2>Grupos</h2><p><button data-a="gnew">➕ Criar grupo</button></p>`+rest.map(([i,g])=>{
  const req=g.requests?.[me.k];
  return `<div class="card"><b>${esc(g.name)}</b><span>${req?`<button class="ghost" data-a="greq-cancel" data-id="${esc(i)}">Cancelar pedido</button>`:`<button data-a="greq" data-id="${esc(i)}">Pedir para participar</button>`}</span><small>${Object.keys(g.members||{}).length} membro(s) · host ${esc(U[g.owner]?.name||g.owner)}${req?' · ⏳ Pedido enviado — aguardando o host':''}</small></div>`}).join('')}
// --- Página do grupo (v17): ranking, membros, pedidos e salas do grupo ---
// Só membros entram aqui (a guarda fica no render e no botão Abrir).
function groupV(gid){
 const g=G[gid];
 if(!g)return `<button class="ghost" data-a="back">← Voltar</button><h2>Grupo</h2><p class="mut">Este grupo não existe mais.</p>`;
 if(!g.members?.[me.k])return `<button class="ghost" data-a="back">← Voltar</button><h2>${esc(g.name)}</h2><p class="mut">Você não faz parte deste grupo. Peça para participar na aba Ranking e grupos.</p>`;
 const isHost=g.owner===me.k;
 const members=Object.entries(g.members||{}).sort((a,b)=>(joinAt(a[1])-joinAt(b[1]))||(a[0]<b[0]?-1:1));
 const reqs=Object.entries(g.requests||{});
 const grooms=Object.entries(rooms).filter(([id,r])=>r.grp===gid&&!r.private).sort((a,b)=>(b[1].created||0)-(a[1].created||0));
 const roomRows=grooms.map(([id,r])=>`<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button><button class="ghost" data-a="copy-link" data-id="${esc(id)}">🔗</button>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span><small>${esc(GAME_META[r.g]?.nome||'')} — ${r.status==='done'?'encerrada':'aberta'}, ${Object.keys(r.players||{}).length} jogador(es)</small></div>`).join('');
 let h=`<button class="ghost" data-a="back">← Voltar aos grupos</button><h2>👥 ${esc(g.name)}</h2><p class="mut">Host: ${esc(U[g.owner]?.name||g.owner)}${isHost?' (você)':''} · ${members.length} membro(s)</p>`;
 h+=`<h2>🏆 Ranking do grupo</h2>${podium(GS[gid])}`;
 h+=`<h2>Membros</h2>`+members.map(([k,v])=>`<div class="card"><b>${esc(U[k]?.name||k)}</b><span>${k===g.owner?'👑 Host':''}</span><small>${joinAt(v)?'desde '+new Date(joinAt(v)).toLocaleDateString('pt-BR'):'membro desde antes da v17'}</small></div>`).join('');
 if(isHost&&reqs.length){
  h+=`<h2>⏳ Pedidos para entrar</h2>`+reqs.map(([k,v])=>`<div class="card"><b>${esc(v?.name||U[k]?.name||k)}</b><span><button class="gold" data-a="greq-ok" data-id="${esc(gid)}" data-k="${esc(k)}">Aprovar</button> <button class="ghost" data-a="greq-no" data-id="${esc(gid)}" data-k="${esc(k)}">Negar</button></span><small>pedido em ${v?.at?new Date(v.at).toLocaleDateString('pt-BR'):''}</small></div>`).join('')}
 h+=`<h2>Salas abertas do grupo</h2>`+(roomRows||'<p class="mut">Nenhuma sala aberta neste grupo.</p>');
 h+=`<p><button class="ghost" data-a="gout" data-id="${esc(gid)}">🚪 Sair do grupo</button></p>`;
 return h}
// --- Admin (v39): painel, salas, grupos, detalhe do usuário, apagar conta, editar nome ---
// O admin vê números do app e gerencia salas, grupos e usuários. ST só guarda
// partidas (p) e vitórias (w) por usuário, sem quebra por jogo — por isso o
// "jogo com mais salas" é contado a partir das salas criadas (rooms), não do ST.
let admUser=null;
function admStats(){
 const us=Object.entries(U);
 const rs=Object.values(rooms);
 const perGame={};
 rs.forEach(r=>{if(r.g)perGame[r.g]=(perGame[r.g]||0)+1});
 let topGame=null,topN=0;
 for(const g of Object.keys(perGame))if(perGame[g]>topN){topN=perGame[g];topGame=g}
 let played=0;
 Object.values(ST).forEach(s=>{played+=(s?.p||0)});
 return {users:us.length,blocked:us.filter(([,u])=>u.banned).length,open:rs.filter(r=>r.status!=='done').length,done:rs.filter(r=>r.status==='done').length,played,topGame,topN};
}
function admUserDetail(k){
 const u=U[k];
 if(!u)return '<button class="ghost" data-a="adm-back">← Voltar aos usuários</button><h2>Usuário</h2><p class="mut">Este usuário não existe mais.</p>';
 const st=ST[k];
 const created=u.created?new Date(u.created).toLocaleDateString('pt-BR'):'não registrada';
 const isMe=k===me.k;
 let h=`<button class="ghost" data-a="adm-back">← Voltar aos usuários</button><h2>${esc(u.name)}</h2>`;
 h+=`<div class="card"><b>@${esc(k)}</b><span>${esc(u.role)}${u.banned?' · bloqueado':''}</span><small>Cadastrado em ${esc(created)}</small></div>`;
 h+=`<h2>📊 Estatísticas</h2>`+(st?`<div class="card"><b>${st.p||0} partida(s)</b><span class="big">${st.w||0}</span><small>${st.w||0} vitória(s)${st.p?` · ${Math.round((st.w||0)/(st.p||1)*100)}% de vitórias`:''}</small></div>`:'<p class="mut">Sem partidas registradas.</p>');
 h+=`<p><button class="ghost" data-a="ban" data-k="${esc(k)}">${u.banned?'Desbloquear':'Bloquear'}</button> <button class="ghost" data-a="role" data-k="${esc(k)}">${u.role==='admin'?'Tirar admin':'Tornar admin'}</button> <button class="ghost" data-a="adm-rename" data-k="${esc(k)}">✏️ Editar nome</button></p>`;
 if(isMe)h+='<p class="mut">Você não pode apagar a própria conta.</p>';
 else h+=`<p><button class="ghost" data-a="adm-deluser" data-k="${esc(k)}">🗑️ Apagar conta</button></p>`;
 return h;
}
function admV(){
 if(admUser)return admUserDetail(admUser);
 const st=admStats();
 let h='<h2>🛡️ Painel do admin</h2><div class="adm-stats">';
 h+=`<div class="card"><b>${st.users}</b><small>usuário(s)</small></div>`;
 h+=`<div class="card"><b>${st.blocked}</b><small>bloqueado(s)</small></div>`;
 h+=`<div class="card"><b>${st.open}</b><small>sala(s) aberta(s)</small></div>`;
 h+=`<div class="card"><b>${st.done}</b><small>sala(s) encerrada(s)</small></div>`;
 h+=`<div class="card"><b>${st.played}</b><small>partida(s) jogada(s)</small></div>`;
 h+=`<div class="card"><b>${st.topGame?esc(GAME_META[st.topGame]?.nome||st.topGame):'—'}</b><small>jogo com mais salas${st.topGame?' ('+st.topN+')':''}</small></div>`;
 h+='</div>';
 h+='<h2>Usuários</h2>'+Object.entries(U).map(([k,u])=>`<div class="card"><b>${esc(u.name)}</b><span><button class="ghost" data-a="adm-user" data-k="${esc(k)}">Detalhes</button><button class="ghost" data-a="ban" data-k="${esc(k)}">${u.banned?'Desbloquear':'Bloquear'}</button><button class="ghost" data-a="role" data-k="${esc(k)}">${u.role==='admin'?'Tirar admin':'Tornar admin'}</button></span><small>@${esc(k)}, ${esc(u.role)}${u.banned?', bloqueado':''}</small></div>`).join('');
 h+='<h2>Salas</h2>'+(Object.entries(rooms).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).map(([id,r])=>`<div class="card"><b>${esc(r.name||'Sala')}</b><span><button class="ghost" data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button><button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button></span><small>${esc(GAME_META[r.g]?.nome||r.g||'')} — ${r.status==='done'?'encerrada':'aberta'} · anfitrião ${esc(U[r.host]?.name||r.host||'—')} · ${Object.keys(r.players||{}).length} jogador(es)${r.created?' · '+new Date(r.created).toLocaleDateString('pt-BR'):''}</small></div>`).join('')||'<p class="mut">Nenhuma sala.</p>');
 h+='<h2>Grupos</h2>'+(Object.entries(G).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).map(([id,g])=>`<div class="card"><b>${esc(g.name)}</b><span><button class="ghost" data-a="gdel" data-id="${esc(id)}">Apagar grupo</button></span><small>dono ${esc(U[g.owner]?.name||g.owner||'—')} · ${Object.keys(g.members||{}).length} membro(s)${g.created?' · '+new Date(g.created).toLocaleDateString('pt-BR'):''}</small></div>`).join('')||'<p class="mut">Nenhum grupo.</p>');
 return h;
}
function aiCard(r){
 const s=r.s||{};if(!s.ai)return '';
 const st=aiStats(r.g),lvl=s.aiLevel||aiLevel(r.g),sug=aiSuggestion(r.g);
 // v19: o nível é escolhido UMA vez, no modal de entrada — aqui ele é só
 // texto fixo. Antes havia um <select> vivo que deixava trocar a
 // dificuldade no meio da partida (e gravava s/aiLevel no Firebase).
 return `<div class="card ai-card"><b>🤖 Contra a IA</b><span class="mut">Nível: <b>${esc(AI_LEVELS[lvl]||lvl)}</b></span><small>Você ${st.wins||0} × ${st.losses||0} IA — ${st.draws||0} empate(s)${sug?'<br>💡 '+esc(sug):''}</small></div>`}
// v18: jogadores da sala = assentos do estado + jogadores que ainda não
// têm assento no cache local. A entrada de um jogador pode não ter chegado
// ao cache do anfitrião ainda — o Começar não pode depender só do estado,
// senão o anfitrião vê "espere 2 jogadores" com 2 já dentro.
function lobbyPlayers(r){
 const s=r.s||{},seated=seatList(s).map(x=>s[x]).filter(Boolean);
 const extra=Object.keys(r.players||{}).filter(k=>!seated.includes(k));
 return [...seated,...extra]}
function lobbyV(r){
 const s=r.s||{},ms=maxSeats(r.g);
 // v18: saguão do Quiz — sem assentos: lista os jogadores da sala e o
 // host começa o quiz com o botão; a pergunta só é sorteada ao começar.
 // v45: vale também para o Quiz de Emoji (mesmo motor, kind 'quiz').
 if(isQuizGame(r.g)){
  const P=r.players||{},names=Object.keys(P),n=names.length;
  const chips=names.map(k=>`<div class="opp"><span class="opp-avatar">${esc(((P[k]||'?').replace('🤖 ','')||'?')[0])}</span><span class="opp-info"><b>${esc(P[k])}</b><small>${k===r.host?'Anfitrião':'Jogador'}</small></span></div>`).join('');
  return `<div class="card"><b>🚪 Saguão — aguardando jogadores</b><small>O anfitrião começa o ${r.g==='emoji'?'quiz de emoji':'quiz'} quando todos estiverem dentro. São ${QUIZ_LEN} perguntas por partida. Tópico: ${quizTopicLabel(s)}.</small></div><div class="opponents">${chips}</div><p class="mut">${n} jogador(es) na sala.</p>`+(r.host===me.k?`<p><button data-a="start-game" ${n<2?'disabled':''}>▶️ Começar ${r.g==='emoji'?'quiz de emoji':'quiz'} (${n} jogador${n>1?'es':''})</button></p>`:`<p class="mut">Aguardando o anfitrião começar…</p>`)}
 // v52: saguão do Áudio Reverso — sem assentos, como o Quiz: lista os
 // jogadores e o anfitrião começa (ele é o primeiro gravador).
 if(r.g==='reverso'){
  const P=r.players||{},names=Object.keys(P),n=names.length;
  const chips=names.map(k=>`<div class="opp"><span class="opp-avatar">${esc(((P[k]||'?').replace('🤖 ','')||'?')[0])}</span><span class="opp-info"><b>${esc(P[k])}</b><small>${k===r.host?'Anfitrião · grava primeiro':'Jogador'}</small></span></div>`).join('');
  return `<div class="card"><b>🚪 Saguão — aguardando jogadores</b><small>O anfitrião começa quando todos estiverem dentro (2 a 8 jogadores). A cada rodada um grava a palavra secreta e os outros tentam adivinhar pelo áudio reverso.</small></div><div class="opponents">${chips}</div><p class="mut">${n} jogador(es) na sala.</p>`+(r.host===me.k?`<p><button data-a="start-game" ${n<2?'disabled':''}>▶️ Começar Áudio Reverso (${n} jogador${n>1?'es':''})</button></p>`:`<p class="mut">Aguardando o anfitrião começar…</p>`)}
 // v53: saguão do Adivinha o Desenho — sem assentos, como o Quiz e o
 // Áudio Reverso: lista os jogadores e o anfitrião começa (ele desenha
 // primeiro).
 if(r.g==='desenho'){
  const P=r.players||{},names=Object.keys(P),n=names.length;
  const chips=names.map(k=>`<div class="opp"><span class="opp-avatar">${esc(((P[k]||'?').replace('🤖 ','')||'?')[0])}</span><span class="opp-info"><b>${esc(P[k])}</b><small>${k===r.host?'Anfitrião · desenha primeiro':'Jogador'}</small></span></div>`).join('');
  return `<div class="card"><b>🚪 Saguão — aguardando jogadores</b><small>O anfitrião começa quando todos estiverem dentro (2 a 8 jogadores). A cada rodada um escreve a palavra em segredo e desenha; os outros tentam adivinhar o desenho.</small></div><div class="opponents">${chips}</div><p class="mut">${n} jogador(es) na sala.</p>`+(r.host===me.k?`<p><button data-a="start-game" ${n<2?'disabled':''}>▶️ Começar Adivinha o Desenho (${n} jogador${n>1?'es':''})</button></p>`:`<p class="mut">Aguardando o anfitrião começar…</p>`)}
 const n=lobbyPlayers(r).length;
 const seatedKeys=seatList(s).map(x=>s[x]);
 const waiting=lobbyPlayers(r).filter(k=>!seatedKeys.includes(k));
 const seats=SEATS.slice(0,ms).map(seat=>{const k=s[seat];
  // v18: no Truco/Buraco os assentos 3 e 4 NÃO são obrigatórios — com 2
  // jogadores é 1×1; só com 4 vira duplas. O rótulo antigo ("Dupla B")
  // fazia parecer que 4 jogadores eram exigidos para jogar.
  const role=seat==='p1'?'Anfitrião':(r.g==='truco'||r.g==='buraco')?(seat==='p2'?'Adversário — com 2 jogadores, é 1×1':seat==='p3'?'Parceiro de p1 — só com 4 jogadores (dupla A)':'Parceiro de p2 — só com 4 jogadores (dupla B)'):(r.g==='onca'?'Cachorros 🐕':(r.g==='ludo'?'Jogador':'Jogador'));
  const role1=r.g==='onca'&&seat==='p1'?'Anfitrião — Onça 🐆':role;
  return `<div class="opp${k?'':' empty'}"><span class="opp-avatar">${k?esc((seatName(r,seat).replace('🤖 ','')||'?')[0]):'?'}</span><span class="opp-info"><b>${k?esc(seatName(r,seat)):'Assento livre'}</b><small>${role1}</small></span></div>`}).join('');
 return `<div class="card"><b>🚪 Saguão — aguardando jogadores</b><small>Entre com o código ou pela lista de salas. O anfitrião pode começar com ${ms>2?'2, 3 ou 4':'2'} jogador${ms>2?'es':''}; quem entrar depois do início assiste — e entra na fila para jogar na próxima partida.</small></div><div class="opponents">${seats}</div>${waiting.length?`<p class="mut">⏳ Na sala: ${waiting.map(k=>esc((r.players||{})[k]||k)).join(', ')}</p>`:''}<p class="mut">${n} jogador(es) na sala.${(r.g==='truco'||r.g==='buraco')?' Com 2 jogadores é 1×1; com 4 jogadores é em duplas 2×2: p1+p3 contra p2+p4.':''}${r.g==='onca'?' O anfitrião é a onça 🐆 e o outro jogador é os cachorros 🐕.':''}</p>`+(r.host===me.k?`<p><button data-a="start-game" ${n<2?'disabled':''}>▶️ Começar partida (${n} jogador${n>1?'es':''})</button></p>`:`<p class="mut">Aguardando o anfitrião começar a partida…</p>`)}
function roomV(r){
 if(!r)return '<p class="mut">Sala não encontrada.</p>';
 if(!GAMES[r.g])return `<button class="ghost" data-a="back">Voltar aos jogos</button><h2>${esc(r.name||'Sala')}</h2><div class="card"><b>⚠️ Jogo desconhecido</b><small>Esta sala é de um jogo que não existe mais nesta versão. Apague a sala e crie outra.</small></div><p>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(rid||'')}">Apagar sala</button>`:''}</p>`;
 const P=r.players||{};
 if(r.status!=='lobby'){
  // Sala antiga sem estado (ou com estado irreconhecível): nunca estoura —
  // mostra como reparar (reiniciar com os jogadores atuais) ou apagar.
  const ns=(!r.s||typeof r.s!=='object')?null:normalizeState(r.g,r.s);
  if(!ns)return `<button class="ghost" data-a="back">Voltar aos jogos</button><h2>${esc(r.name||'Sala')}</h2><div class="card"><b>⚠️ Sala antiga sem estado</b><small>Esta sala foi criada numa versão anterior e não tem dados do jogo. Toque em Reiniciar para começar uma partida nova com os jogadores atuais, ou apague a sala.</small></div><p><button class="gold" data-a="restart">↻ Reiniciar partida</button> ${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(rid||'')}">Apagar sala</button>`:''}</p>`;
  r.s=ns}
 const s=r.s||{},kind=GAMES[r.g][1],done=r.status==='done';
 const isHost=r.host===me.k||me.role==='admin';
 // v48: botão de mesa/tabuleiro em tela cheia — só com a partida em
 // andamento e com mesa/tabuleiro (jogos de carta, Dominó, tabuleiro e
 // Velha). No saguão ainda não há mesa; Placar livre e Quiz não têm
 // mesa/tabuleiro para ampliar.
 const showFullBtn=r.status==='open'&&kind!=='placar'&&kind!=='quiz';
 let h=`<div class="room-head"><button class="ghost" data-a="back">Voltar aos jogos</button><h2>${esc(r.name)}</h2>${showFullBtn?`<button class="ghost table-full-btn" data-a="table-full">${TABLE_FULL?'✕ Fechar tela cheia':'⛶ Tela cheia'}</button>`:''}</div>`;
 if(r.private)h+=`<p class="room-extra"><span class="code-chip">🔐 Sala privada · Código: ${esc(r.code||'')} ${isHost?`<button class="ghost" data-a="copy-code" data-code="${esc(r.code||'')}">Copiar código</button>`:''} <button class="ghost" data-a="copy-link" data-id="${esc(rid||'')}">🔗 Copiar link</button></span></p>`;
 else h+=`<p class="invite-line room-extra"><button class="ghost" data-a="copy-link" data-id="${esc(rid||'')}">🔗 Copiar link da sala</button></p>`;
 if(done)h+=`<div class="count">Partida encerrada: ${r.winner==='empate'?'deu empate!':'venceu <b>'+esc(P[r.winner]||r.winner)+'</b> 🏆'}</div>`;
 h+=aiCard(r);
 if(r.status==='lobby')h+=lobbyV(r);
 else if(kind==='placar')h+=placarV(P,s,done);
 else if(kind==='quiz')h+=quizV(r,P,s,done);
 else if(kind==='reverso')h+=reversoV(r,P,s,done);
 else if(kind==='desenho')h+=desenhoV(r,P,s,done);
 else if(kind==='velha')h+=velhaV(P,s,done);
 else if(BOARD.includes(kind))h+=boardGameV(r);
 else h+=cardGameV(r);
 h+=queueV(r);
 h+=voiceV(r);
 h+=`<p class="room-extra"><button class="ghost" data-a="rules" data-g="${r.g==='velha'&&s.ai?'velha-ia':esc(r.g)}">📖 Regras</button>${isHost&&r.status!=='lobby'?` <button class="ghost" data-a="restart">↻ Reiniciar partida</button>`:''}</p>`;
 if(isHost&&r.status!=='lobby'&&SEAT_GAMES.includes(r.g)){const seated=new Set(roomSeatedKeys(r));const waiters=Object.keys(P).filter(k=>!seated.has(k)&&!isAiKey(k));if(waiters.length||queueOf(r).length)h+=`<p class="mut room-extra">↻ No reinício jogam quem já estava na partida + a fila, até ${maxSeats(r.g)}.</p>`}
 if(r.host===me.k&&!done){if(kind==='placar')h+=`<p class="room-extra"><button class="ghost" data-a="addp">Adicionar jogador ou time</button> <button class="ghost" data-a="goal">Mudar meta</button></p>`;if(kind!=='velha'&&!SEAT_GAMES.includes(r.g)&&!((r.g==='reverso'&&s.ar?.local)||(r.g==='desenho'&&s.dz?.local)))h+=`<p class="room-extra"><button data-a="fin">Encerrar partida</button></p>`}
 // v16: tela de fim por cima do jogo — resultado, placar e Sair/Reiniciar,
 // fixos e visíveis sem rolar. "Ver a mesa final" esconde só neste aparelho.
 // v17: com a mesa escondida, um botão flutuante "Ver resultado" reabre a
 // tela de fim — antes não havia como voltar a Sair/Reiniciar.
 if(done&&!END_HIDDEN[rid])h+=endOverlayHTML(r);
 else if(done&&END_HIDDEN[rid])h+=`<button class="end-fab" data-a="end-show">🏆 Ver resultado</button>`;
 return h;
}
function placarV(P,s,done){
 const g=s.goal||0,st=s.st||(!g||g>12?[10,50,100,500]:[1,3,6,9,12]);
 return (g?`<p class="mut">Meta: ${g} pontos</p>`:'')+Object.keys(P).sort((a,b)=>(s.pts?.[b]||0)-(s.pts?.[a]||0)).map(k=>{const v=s.pts?.[k]||0,q=`data-k="${esc(k)}"`;
  return `<div class="card"><b>${esc(P[k])}</b><span class="big">${v}${g&&v>=g?' 🏆':''}</span>${done?'':`<span>${st.map(n=>`<button data-a="pt" ${q} data-d="${n}">+${n}</button>`).join('')}<button class="ghost" data-a="pt" ${q} data-d="-${st[0]}">−${st[0]}</button><button class="ghost" data-a="cu" ${q}>Outro valor</button></span>`}</div>`}).join('');
}
function quizV(r,P,s,done){
 // v18: sem pergunta sorteada ainda (s.qi vazio, ex.: saguão) não há o que
 // mostrar — o placar fica, a pergunta não. (O render do saguão nem chama
 // quizV, mas a guarda evita estourar se o estado chegar sem qi.)
 const q=s.qi==null?null:quizBank(s)[quizCurrentIndex(s)],a=s.ans?.[me.k];
 let h=`<div class="card quiz-area">${Object.keys(P).map(k=>esc(P[k])+': <b>'+(s.pts?.[k]||0)+'</b>').join(' &nbsp; ')}</div><p class="mut">Tópico: ${quizTopicLabel(s)} · banco com ${quizBank(s).length} perguntas</p>`;
 if(done||!q)return h;
 // v31: corrida — o primeiro acerto fecha a pergunta para todo mundo
 // (qClosed) e ela avança sozinha; sem acerto, fecha quando todos
 // responderem ou o tempo esgotar. Não há mais botão "Próxima pergunta".
 const closed=quizClosedInfo(r),show=closed||a!=null;
 // v45: no Quiz de Emoji a pergunta é "Pista: <categoria>\n<emojis>" —
 // a pista vai no título e a sequência de emojis em destaque, grande
 // (classe .quiz-emoji). No Quiz de Natal o enunciado é uma linha só.
 let qHead;
 if(r.g==='emoji'&&q[0].includes('\n')){const nl=q[0].indexOf('\n');qHead=`<h3>Pergunta ${s.q||1} de ${QUIZ_LEN} · ${esc(q[0].slice(0,nl))}</h3><div class="quiz-emoji">${esc(q[0].slice(nl+1))}</div>`}
 else qHead=`<h3>Pergunta ${s.q||1} de ${QUIZ_LEN} · ${q[0]}</h3>`;
 h+=qHead+q[1].map((o,i)=>`<button class="opt ${show?(i===q[2]?'ok':i===a?'no':''):''}" data-a="ans" data-i="${i}" ${a!=null||closed||!P[me.k]?'disabled':''}>${o}</button>`).join('');
 if(closed)h+=closed.by?`<p class="mut">✅ ${esc(P[closed.by]||closed.by)} acertou! A resposta certa é <b>${esc(q[1][q[2]])}</b>. Avançando…</p>`:`<p class="mut">${closed.timeout?'⏱️ Tempo esgotado!':'Ninguém acertou.'} A resposta certa é <b>${esc(q[1][q[2]])}</b>. Avançando…</p>`;
 h+=helpDrawer('quiz',[`<p>Responderam ${Object.keys(s.ans||{}).length} de ${Object.keys(P).length}. Cada acerto vale 10 pontos. Banco com ${quizBank(s).length} perguntas (${quizTopicLabel(s)}) — ${(s.asked||[]).length} já sorteadas nesta partida, sem repetir.</p>`,'<p>Responda antes dos rivais — o primeiro acerto fecha a pergunta para todo mundo e vale 10 pontos. Se ninguém acertar, a pergunta passa quando todos responderem (ou em 60 segundos). A partida tem 20 perguntas e termina com o vencedor e o ranking.</p>']);
 return h;
}
function velhaV(P,s,done){
 const b=s.b||'---------',mine=s.x===me.k?'X':s.o===me.k?'O':'';
 const oLabel=s.ai?aiNameFor(s.aiLevel,'ia'):esc(P[s.o]||'aguardando jogador');
  const turnHint=done?'':(s.t===mine?'▶️ Sua vez.':(s.o?'⏳ Vez de '+esc(s.t)+'…':'⏳ Aguardando o segundo jogador…'));
return `<p class="mut">X: ${esc(P[s.x]||'—')} | O: ${oLabel} | Vez de ${s.t}${mine?` (você é ${mine})`:' (você assiste)'}</p><p class="turn-banner">${esc(turnHint)}</p>${lastPlayHTML({g:'velha',s})}<div class="board">${[...b].map((c,i)=>`<button class="cell${lastCellIs('velha',i)?' last-play':''}" data-a="cell" data-i="${i}" ${c!=='-'||done||!s.o||s.t!==mine?'disabled':''}>${c==='-'?'':c}</button>`).join('')}</div>`+helpDrawer('velha',['<p>Faça 3 em linha (horizontal, vertical ou diagonal) para vencer. Toque numa casa vazia do tabuleiro na sua vez.</p>',s.ai?'<p>Modo solo contra a IA — a IA joga logo após você.</p>':'']);
}
const R=()=>db.ref('rooms/'+rid);
async function finish(){const p=rooms[rid].s.pts||{};
 let winner=Object.keys(p).sort((a,b)=>p[b]-p[a])[0]||'';
 // v18: no Quiz, empate no topo é empate — ninguém "vence" sozinho.
 // v45: vale também para o Quiz de Emoji.
 if((isQuizGame(rooms[rid].g)||rooms[rid].g==='reverso'||rooms[rid].g==='desenho')&&winner){const top=p[winner];if(Object.values(p).filter(v=>v===top).length>1)winner='empate'}
 await R().update({status:'done',winner})}
function finishCard(r,s,winnerSeat){
 // winnerSeat: 'p1'..'p4' | 'empate' — converte para chave de usuário / 'ia*'.
 const w=winnerSeat==='empate'?'empate':seatKey(r,winnerSeat);
 return {status:'done',winner:w,s}}
// Fim de partida (v11): marca phase e _winner no estado — é o que o
// saveCard/applyAndSave usam para encerrar a sala. Sem isso, a vitória da
// IA dentro do aiLoop não era registrada e a partida seguia para sempre
// (a IA acumulava rodadas no Pife/Cacheta sem a sala nunca fechar).
function matchEnd(s,winner){s.phase='over';s._winner=winner;return {over:true,winner}}

// --- Baralhos e jogos de cartas ---
const SUITS=['S','H','D','C'],SUIT_SYM={S:'♠',H:'♥',D:'♦',C:'♣'};
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const RANK_VAL={A:1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:11,Q:12,K:13};
function stdDeck(jokers){const d=[];for(const s of SUITS)for(const r of RANKS)d.push(r+s);if(jokers)d.push('JK','JK');return shuffle(d)}
function cardRank(c){return c.startsWith('10')||c.startsWith('11')||c.startsWith('12')?c.slice(0,2):c[0]}
function cardSuit(c){return c.slice(-1)}
function cardLabel(c){if(c==='JK')return '🃏 Coringa';return cardRank(c)+SUIT_SYM[cardSuit(c)]}
// v24: no Truco brasileiro as cartas são Ás, 2–7, Valete, Dama e Rei —
// mas o baralho interno guarda os valores como NÚMEROS (1,10,11,12) e a
// lógica (manilha, força) depende deles. Só a EXIBIÇÃO mapeia: 1→A,
// 10→J, 11→Q, 12→K. Buraco/Pife NÃO usam isto: lá o '10' é o dez mesmo
// (o baralho padrão tem '10','J','Q','K' como valores distintos), então
// o mapeamento vive só nos caminhos de exibição do Truco — cardRank,
// cardLabel, isMeld e RANK_VAL continuam exatamente como eram.
const TRUCO_FACE={1:'A',10:'J',11:'Q',12:'K'};
function trucoRank(c){const r=cardRank(c);return TRUCO_FACE[r]||r}
function trucoLabel(c){return trucoRank(c)+SUIT_SYM[cardSuit(c)]}
// v25: as quatro manilhas em ordem de força — Paus (Zap) > Copas > Espadas
// (Espadilha) > Ouros (Truco Paulista). Nomes clássicos: a de paus é o Zap;
// 7 de copas é o Sete de Copas; Ás de espadas é a Espadilha.
const TRUCO_MANILHA_SUITS=['C','H','S','D'];
function trucoManilhaRank(vira){return TRUCO_ORDER[(TRUCO_ORDER.indexOf(parseInt(vira))+1)%TRUCO_ORDER.length]}
function trucoManilhaName(rank,suit){
 if(suit==='C')return 'Zap';
 if(suit==='H'&&rank===7)return 'Sete de Copas';
 if(suit==='S'&&rank===1)return 'Espadilha';
 return ''}
function trucoManilhasHTML(manRank){
 return TRUCO_MANILHA_SUITS.map(s=>{const nm=trucoManilhaName(manRank,s);return `<span class="manilha-item">${trucoLabel(manRank+s)}${nm?` <i>${esc(nm)}</i>`:''}</span>`}).join('<span class="manilha-sep">›</span>')}
function cardCls(c){return (cardSuit(c)==='H'||cardSuit(c)==='D')?'red':'black'}
function buracoVal(c){if(c==='JK')return 20;const r=cardRank(c);if(r==='A')return 15;if(['J','Q','K'].includes(r))return 10;return RANK_VAL[r]}
function isMeld(cards){
 if(cards.length<3)return false;const jokers=cards.filter(c=>c==='JK').length,rest=cards.filter(c=>c!=='JK');
 if(!rest.length)return false;
 // Trinca: mesmo valor.
 if(rest.every(c=>cardRank(c)===cardRank(rest[0])))return rest.length+jokers>=3;
 // Sequência: mesmo naipe, valores consecutivos (com 1 coringa preenchendo uma falha).
 if(rest.every(c=>cardSuit(c)===cardSuit(rest[0]))){
  const vals=rest.map(c=>RANK_VAL[cardRank(c)]).sort((a,b)=>a-b);
  if(new Set(vals).size!==vals.length)return false;
  const span=vals[vals.length-1]-vals[0]+1;
  return span<=vals.length+jokers&&span>=3}
 return false}
function canPartition(cards,allowed){
 // cards podem ser divididos em jogos de tamanho em `allowed` (ex.: [3] ou [3,4])?
 const a=[...cards];
 function rec(list){
  if(!list.length)return true;
  for(const n of allowed){if(list.length<n)continue;
   // tenta todas as combinações de n cartas
   const idx=[...Array(list.length).keys()];
   const combos=[];const gen=(start,cur)=>{if(cur.length===n){combos.push([...cur]);return}for(let i=start;i<list.length;i++){cur.push(i);gen(i+1,cur);cur.pop()}};
   gen(0,[]);
   for(const co of combos){const grp=co.map(i=>list[i]);if(isMeld(grp)){const rest=list.filter((_,i)=>!co.includes(i));if(rec(rest))return true}}}
  return false}
 return rec(a)}
function unoDeck(){const d=[];for(const col of ['R','G','B','Y']){d.push(col+'0');for(let n=1;n<=9;n++){d.push(col+n);d.push(col+n)}for(const s of ['S','Rev','+2']){d.push(col+s);d.push(col+s)}}
 for(let i=0;i<4;i++){d.push('W');d.push('W4')}return shuffle(d)}
function unoVal(c){if(c==='W'||c==='W4')return 50;if(c.endsWith('+2')||c.endsWith('S')||c.endsWith('Rev'))return 20;return parseInt(c.slice(1))||0}
function unoColor(c){return c[0]==='W'?null:c[0]}
function unoSym(c){if(c==='W')return '🃏 Coringa';if(c==='W4')return '🃏 +4';return c.slice(1)}
function unoPlayable(c,top,color){if(c==='W'||c==='W4')return true;return c[0]===color||c.slice(1)===top.slice(1)}
// v10: seatsArg = chaves dos assentos ocupados, em ordem (p1..p4). Sem ele:
// contra a IA, jogos livres têm você + 3 IAs; Truco/Buraco, você + 1 IA;
// multiplayer sem lobby (salas antigas), 2 assentos (p2 pode estar vazio).
function initialState(g,mode,level,seatsArg,extra){
 const ai=mode==='ai',lv=level||aiLevel(g);
 if(g==='livre'||GAMES[g][1]==='placar')return {goal:GAMES[g][2]||0,st:GAMES[g][3]||0,pts:{[me.k]:0}};
 if(isQuizGame(g)){const st={q:0,pts:{[me.k]:0},ans:{},asked:[],topic:quizTopicOf(extra)};quizDrawNext(st);return st}
 if(g==='velha')return {b:'---------',t:'X',x:me.k,o:ai?'ia':'',ai:ai||false,aiLevel:ai?lv:''};
 // v52: Áudio Reverso — sem assentos (como o Quiz): jogadores pela chave
 // de usuário e pontos em s.pts. Local = solo neste aparelho (s.solo,
 // visível só para o dono, como o Quiz solo); online nasce em saguão.
 if(g==='reverso'){
  if(mode==='solo')return {mode:'solo',solo:true,pts:{[me.k]:0},ar:{local:true,round:1,phase:'rec1',first:'a',scores:{a:0,b:0},judged:false}};
  return {mode:'mp',pts:{[me.k]:0},ar:{round:1,phase:'record',recorder:me.k,secret:'',guesses:{},scored:false}}}
 // v53: Adivinha o Desenho — mesma estrutura do Áudio Reverso: sem
 // assentos, pontos em s.pts; local = solo neste aparelho (s.solo).
 if(g==='desenho'){
  if(mode==='solo')return {mode:'solo',solo:true,pts:{[me.k]:0},dz:{local:true,round:1,phase:'draw',first:'a',scores:{a:0,b:0},judged:false}};
  return {mode:'mp',pts:{[me.k]:0},dz:{round:1,phase:'secret',drawer:me.k,secret:'',guesses:{},scored:false}}}
 if(BOARD.includes(g))return boardInitialState(g,mode,lv,seatsArg,extra);
 const free4=['uno','pife','cacheta','loveletter','domino'].includes(g);
 let seats=seatsArg;
 if(!seats){if(ai)seats=free4?[me.k,'ia2','ia3','ia4']:[me.k,'ia'];else seats=[me.k,null]}
 seats=[seats[0]||me.k,seats[1]||null,seats[2]||null,seats[3]||null];
 const dealN=Math.max(2,seatsArg?seatsArg.length:(ai?(free4?4:2):2)); // ao menos 2: sala antiga aguardando p2 já distribui a mão dele
 const dealSeats=SEATS.slice(0,dealN);
 const base={mode,ai:ai||false,aiLevel:ai?lv:'',turn:'p1',p1:seats[0]||'',p2:seats[1]||'',p3:seats[2]||'',p4:seats[3]||'',phase:'play',pts:{},log:'',dir:1,handNo:1}; // v36: número da mão — as últimas cartas locais só valem na mão atual
 dealSeats.forEach(x=>{base.pts[x]=0});
 const hands={};dealSeats.forEach(x=>{hands[x]=[]});
 if(g==='uno'){const d=unoDeck();dealSeats.forEach(x=>{hands[x]=d.splice(0,7)});let top=d.pop();while(top==='W'||top==='W4'){d.unshift(top);top=d.pop()}
  return {...base,deck:d,hands,top,color:top[0]}}
 if(g==='truco'){const ranks=[1,2,3,4,5,6,7,10,11,12],d=shuffle(ranks.flatMap(r=>SUITS.map(s=>r+s)));
  dealSeats.forEach(x=>{hands[x]=d.splice(0,3)});const vira=d.pop();
  const table={},roundWins={};dealSeats.forEach(x=>{table[x]='';roundWins[x]=0});
  return {...base,deck:d,hands,vira,table,roundWins,roundNo:1,stake:1,lastRaiseTeam:'',first:'p1',lastTable:{},trickWins:{}}}
 if(g==='buraco'){const d=stdDeck(true);dealSeats.forEach(x=>{hands[x]=d.splice(0,11)});
  const melds={};dealSeats.forEach(x=>{melds[x]=[]});
  return {...base,deck:d,discard:[d.pop()],hands,melds,drawn:false,reshuffles:0}}
 if(g==='pife'){const d=stdDeck(false);dealSeats.forEach(x=>{hands[x]=d.splice(0,9)});
  return {...base,deck:d,discard:[d.pop()],hands,drawn:false,reshuffles:0}}
 if(g==='cacheta'){const d=stdDeck(false);dealSeats.forEach(x=>{hands[x]=d.splice(0,11)});
  return {...base,deck:d,discard:[d.pop()],hands,drawn:false,reshuffles:0}}
 if(g==='loveletter'){const d=shuffle(['G','G','G','G','G','P','P','B','B','H','H','Pr','Pr','K','C','Prs']);
  const hidden=d.pop(); // regra padrão: 1 carta oculta fora do jogo
  dealSeats.forEach(x=>{hands[x]=[d.pop()]});hands.p1.push(d.pop()); // p1 já compra para começar
  const discards={},prot={},alive={};dealSeats.forEach(x=>{discards[x]=[];prot[x]=false;alive[x]=true});
  return {...base,deck:d,hidden,hands,discards,prot,alive}}
 if(g==='domino'){const tiles=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)tiles.push(a+'-'+b);const d=shuffle(tiles);
  dealSeats.forEach(x=>{hands[x]=d.splice(0,7)});
  return {...base,deck:d,hands,board:[],ends:{l:-1,r:-1},passes:0,domV:2}}
 return base}
// --- Jogos de tabuleiro (v11) ---
function boardInitialState(g,mode,lv,seatsArg,extra){
 const ai=mode==='ai';
 let seats=seatsArg;
 if(!seats){if(ai)seats=g==='ludo'?[me.k,'ia2','ia3','ia4']:[me.k,'ia'];else seats=[me.k,null]}
 seats=[seats[0]||me.k,seats[1]||null,seats[2]||null,seats[3]||null];
 const occupied=seats.filter(Boolean);
 const base={mode,ai:ai||false,aiLevel:ai?lv:'',turn:'p1',p1:seats[0]||'',p2:seats[1]||'',p3:seats[2]||'',p4:seats[3]||'',phase:'play',pts:{},log:'',dir:1};
 occupied.forEach(x=>{base.pts[x]=0});
 if(g==='damas'){const board=Array(64).fill('-');
  for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2===1)board[r*8+c]='b';
  for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2===1)board[r*8+c]='w';
  return {...base,board,caps:{p1:0,p2:0},hist:[board.join('')],quiet:0}}
 if(g==='onca'){const board=Array(31).fill('-');board[12]='J'; // v18: tabuleiro tradicional — a onça começa no CENTRO da grade 5×5 (12), e não mais presa na toca.
  // Cachorros: duas primeiras fileiras (10) + 4 pontos externos da terceira (4) = 14.
  [0,1,2,3,4,5,6,7,8,9,10,11,13,14].forEach(i=>{board[i]='D'});
  // v18: extra.side pode ser a string do lado de p1 ('onca'/'dog', como em
  // createAiRoom) OU o mapeamento completo {p1,p2} (como restartRoom passa
  // a partir de r.s.side). Antes, o mapeamento caía no ramo da string e
  // p1 virava um OBJETO — depois do Reiniciar, a onça se movia como
  // cachorro e a interface mostrava o lado errado.
  const side=extra&&extra.side
   ? (typeof extra.side==='string'
    ? {p1:extra.side,p2:extra.side==='onca'?'dog':'onca'}
    : {p1:extra.side.p1==='dog'?'dog':'onca',p2:extra.side.p2==='dog'?'dog':'onca'})
   : {p1:'onca',p2:'dog'};
  const turn=Object.keys(side).find(k=>side[k]==='onca');
  return {...base,board,side,captured:0,turn,hist:[board.join('')],quiet:0}}
 if(g==='ludo'){const n=occupied.length,cols=n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3];
  const pawns={},colors={};
  // As chaves são os assentos (p1..p4), como nas mãos dos jogos de cartas.
  SEATS.slice(0,n).forEach((x,i)=>{pawns[x]=[-1,-1,-1,-1];colors[x]=cols[i]});
  return {...base,pawns,colors,ludoPhase:'roll',sixStreak:0}}
 if(g==='lig4')return {...base,board:Array(42).fill('-')};
 if(g==='reversi'){
  // 4 discos iniciais no centro, 2 de cada cor na diagonal. Pretas (p1) começam.
  const board=Array(64).fill('-');
  board[27]='W';board[28]='B';board[35]='B';board[36]='W';
  return {...base,board}}
 // v37: Jogo dos Pontinhos — grade 5×5 de pontos (16 quadrados, 40
 // linhas). h: 20 linhas horizontais (5 fileiras × 4), v: 20 verticais
 // (4 × 5); boxes: 16 quadrados, '' ou o assento de quem fechou. Os
 // pontos (s.pts) SÃO os quadrados fechados — por isso o placar nasce com
 // as chaves de assento (p1/p2) zeradas, e não com as chaves de usuário
 // do base (o placar é lido por assento em todo lugar).
 if(g==='pontinhos')return {...base,pts:{p1:0,p2:0},h:Array(20).fill(''),v:Array(20).fill(''),boxes:Array(16).fill('')};
 // v37: Trilha — tabuleiro de 24 pontos ('-' vazio, 'p1'/'p2'), 9 peças
 // na mão de cada um; phase 'place' (colocar) e depois 'play' (andar/
 // voar); mill é o assento que formou um moinho e precisa remover uma
 // peça do rival ('' = ninguém removendo).
 if(g==='trilha')return {...base,board:Array(24).fill('-'),inHand:{p1:9,p2:9},phase:'place',mill:''};
 // v38: Xadrez Relâmpago — tabuleiro 6×6 com a posição inicial do
 // Rafael (pretas GIRADAS 180°, não espelhadas). moves: lances feitos
 // por cada lado (limite de 30 por jogador); hist: chaves de posição
 // para a repetição tripla; lastChance: as brancas correram e as pretas
 // têm um lance de resposta.
 if(g==='xrelampago'){const board=xrInitialBoard();return {...base,board,moves:{p1:0,p2:0},hist:[xrKey(board,'p1')],lastChance:false}}
 if(g==='naval'){const ships={},placed={},shots={};
  SEATS.slice(0,occupied.length).forEach((x,i)=>{ships[x]=navalRandomShips();placed[x]=isAiKey(seats[i]);shots[x]={}});
  return {...base,ships,placed,shots,phase:'place'}}
 return base}
// --- Damas (8x8, casas escuras; 'w'/'W' = p1, 'b'/'B' = p2) ---
const DAMAS_DIRS=[[-1,-1],[-1,1],[1,-1],[1,1]];
function damasPieceSeat(p){return p==='w'||p==='W'?'p1':(p==='b'||p==='B'?'p2':null)}
function damasIsKing(p){return p==='W'||p==='B'}
function damasOwnerPieces(board,seat){const want=seat==='p1'?['w','W']:['b','B'];const out=[];for(let i=0;i<64;i++)if(want.includes(board[i]))out.push(i);return out}
function damasStepsFrom(board,pos){
 const p=board[pos];if(!p||p==='-')return [];
 const r=Math.floor(pos/8),c=pos%8,king=damasIsKing(p),fwd=p==='w'?-1:1;
 const inB=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8;
 const moves=[];
 if(king){
  for(const [dr,dc] of DAMAS_DIRS){
   let rr=r+dr,cc=c+dc,seen=null;
   while(inB(rr,cc)){
    const q=board[rr*8+cc];
    if(q==='-')moves.push({from:pos,to:rr*8+cc,caps:seen?[seen]:[]});
    else if(damasPieceSeat(q)===damasPieceSeat(p))break;
    else if(!seen)seen=rr*8+cc;
    else break;
    rr+=dr;cc+=dc}}}
 else{
  for(const [dr,dc] of DAMAS_DIRS){
   const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;
   if(!inB(r1,c1))continue;
   const q=board[r1*8+c1];
   if(q==='-'&&dr===fwd)moves.push({from:pos,to:r1*8+c1,caps:[]});
   else if(q!=='-'&&damasPieceSeat(q)!==damasPieceSeat(p)&&inB(r2,c2)&&board[r2*8+c2]==='-')moves.push({from:pos,to:r2*8+c2,caps:[r1*8+c1]})}}
 return moves}
// Lances de 1 passo; se houver captura, só capturas (captura obrigatória).
function damasMoves(board,seat,onlyPos){
 const positions=onlyPos!=null?[onlyPos]:damasOwnerPieces(board,seat);
 let all=[];for(const pos of positions)all.push(...damasStepsFrom(board,pos));
 const caps=all.filter(m=>m.caps.length);
 return caps.length?caps:all}
// Empate por repetição e por falta de progresso (v14): a mesma posição
// pela 3ª vez ou 60 lances sem captura = empate. Sem isso, peças que só
// andam para frente e para trás (ex.: duas damas) fazem a partida durar
// para sempre. Chamado sempre que a vez passa para o outro jogador.
// v20: material insuficiente — só damas e 1×1 ou 2×2 damas = empate
// imediato. Com uma ou duas damas de cada lado e nenhum peão, ganhar é
// quase impossível e a partida se arrastaria até a repetição/60 lances.
// NÃO empata: 2 damas contra 1 (dois reis encurralam um só) nem dama
// contra peão (o peão pode ser capturado ou coroado).
function damasDrawCheck(s){
 const wk=s.board.filter(p=>p==='W').length, bk=s.board.filter(p=>p==='B').length;
 if(!s.board.includes('w')&&!s.board.includes('b')&&((wk===1&&bk===1)||(wk===2&&bk===2)))return matchEnd(s,'empate');
 if(!Array.isArray(s.hist))s.hist=[];
 const key=s.board.join('');
 s.hist.push(key);if(s.hist.length>60)s.hist=s.hist.slice(-60);
 if(s.hist.filter(h=>h===key).length>=3)return matchEnd(s,'empate');
 if((s.quiet||0)>=60)return matchEnd(s,'empate');
 return null}
function damasApplyStep(s,seat,from,to){
 const board=s.board,p=board[from];
 const mv=damasStepsFrom(board,from).find(m=>m.to===to);
 if(!mv)return {over:false,err:'Lance inválido.'};
 const legal=damasMoves(board,seat);
 if(!legal.some(m=>m.from===from&&m.to===to))return {over:false,err:'Captura obrigatória: você precisa capturar.'};
 board[to]=p;board[from]='-';
 // v14: registra a jogada para a animação de deslize (só neste aparelho).
 noteMoveAnim({game:'damas',path:[from,to],caps:mv.caps.slice(),piece:p});
 mv.caps.forEach(c=>{board[c]='-';s.caps[seat]=(s.caps[seat]||0)+1});
 if(mv.caps.length)s.quiet=0;else s.quiet=(s.quiet||0)+1;
 const r=Math.floor(to/8);let promoted=false;
 if(p==='w'&&r===0){board[to]='W';promoted=true}
 if(p==='b'&&r===7){board[to]='B';promoted=true}
 // Captura em sequência: a mesma peça continua se puder capturar de novo.
 if(mv.caps.length&&!promoted){
  const more=damasStepsFrom(board,to).filter(m=>m.caps.length);
  if(more.length){s.mid={seat,pos:to};return {over:false,chain:true}}}
 delete s.mid;
 const opp=seat==='p1'?'p2':'p1';
 if(!damasOwnerPieces(board,opp).length||!damasMoves(board,opp).length){return matchEnd(s,seat)}
 s.turn=opp;
 const draw=damasDrawCheck(s);
 if(draw)return draw;
 return {over:false}}
// Cadeias completas de captura (para a IA): cada lance é {path:[...],caps:[...]}.
function damasChains(board,seat){
 const chains=[];
 function explore(b,pos,path,caps){
  const steps=damasStepsFrom(b,pos).filter(m=>m.caps.length);
  if(!steps.length){if(caps.length)chains.push({path:[...path],caps:[...caps]});return}
  for(const st of steps){
   const nb=[...b],p=nb[pos];nb[st.to]=p;nb[pos]='-';st.caps.forEach(c=>{nb[c]='-'});
   const r=Math.floor(st.to/8);
   if((p==='w'&&r===0)||(p==='b'&&r===7)){chains.push({path:[...path,st.to],caps:[...caps,...st.caps]});continue}
   explore(nb,st.to,[...path,st.to],[...caps,...st.caps])}}
 for(const pos of damasOwnerPieces(board,seat))explore(board,pos,[pos],[]);
 if(chains.length)return chains;
 const quiet=[];
 for(const pos of damasOwnerPieces(board,seat))for(const m of damasStepsFrom(board,pos))if(!m.caps.length)quiet.push({path:[pos,m.to],caps:[]});
 return quiet}
function damasAiAction(s,seat,level){
 const moves=damasChains(s.board,seat);
 if(!moves.length)return null;
 if(level==='facil')return rnd(moves);
 function score(mv){
  let sc=mv.caps.length*10;
  const last=mv.path[mv.path.length-1],piece=s.board[mv.path[0]],r=Math.floor(last/8),r0=Math.floor(mv.path[0]/8);
  if((piece==='w'&&r===0)||(piece==='b'&&r===7))sc+=6; // promoção
  sc+=seat==='p1'?(r0-r)*0.5:(r-r0)*0.5; // avanço
  if(level==='dificil'){ // não deixe a peça na mira do rival logo depois
   const nb=[...s.board],p=nb[mv.path[0]];nb[mv.path[0]]='-';nb[last]=p;mv.caps.forEach(c=>{nb[c]='-'});
   const opp=seat==='p1'?'p2':'p1';
   if(damasChains(nb,opp).some(m=>m.caps.length))sc-=8}
  return sc}
 const scored=moves.map(m=>({m,sc:score(m)})).sort((a,b)=>b.sc-a.sc);
 if(level==='medio'&&scored.length>1&&Math.random()<0.15)return rnd(moves);
 return scored[0].m}
function damasApplyFull(s,seat,mv){
 for(let i=1;i<mv.path.length;i++){
  const res=damasApplyStep(s,seat,mv.path[i-1],mv.path[i]);
  if(res.err)return res;
  if(res.over)return res;
  if(res.chain&&i===mv.path.length-1){ // cadeia acabou antes do previsto: encerra a vez
   delete s.mid;const opp=seat==='p1'?'p2':'p1';
   if(!damasOwnerPieces(s.board,opp).length){return matchEnd(s,seat)}
   s.turn=opp;
   const draw=damasDrawCheck(s);
   if(draw)return draw;
   return {over:false}}}
 return {over:false}}
// Monte vazio: reembaralha o descarte mantendo a carta do topo (Pife/Cacheta/Buraco).
function reshuffleDiscard(s){if(s.deck.length||!s.discard||s.discard.length<=1)return;const top=s.discard.pop();s.deck=shuffle(s.discard);s.discard=[top];s.reshuffles=(s.reshuffles||0)+1}
// Monte vazio no UNO: baralho novo sem as cartas das mãos nem a da mesa.
function unoReshuffle(s){if(s.deck.length)return;const used=[...Object.values(s.hands).flat(),s.top];const d=unoDeck();for(const c of used){const i=d.indexOf(c);if(i>=0)d.splice(i,1)}s.deck=shuffle(d)}
function drawUno(s,seat,n){for(let i=0;i<(n||1);i++){if(!s.deck.length)unoReshuffle(s);if(s.deck.length)s.hands[seat].push(s.deck.pop())}}
// --- Jogo da Onça (31 pontos: grade 5x5 + triângulo no topo) ---
// Coordenadas: grade (r,c) r=0..4, c=0..4; triângulo: 25 ápice (-3,2),
// 26 (-2,1), 27 (-2,3), 28 (-1,0), 29 (-1,2), 30 (-1,4).
const ONCA_COORD=[];
for(let i=0;i<25;i++)ONCA_COORD.push([Math.floor(i/5),i%5]);
// v18: tabuleiro tradicional — o triângulo (toca) fica na borda de BAIXO:
// ápice em [7,2] e base ligada à fileira 4 da grade (20-24).
ONCA_COORD.push([7,2],[6,1],[6,3],[5,0],[5,2],[5,4]);
const ONCA_ADJ=(()=>{
 const adj={};for(let i=0;i<31;i++)adj[i]=[];
 const add=(a,b)=>{if(!adj[a].includes(b))adj[a].push(b);if(!adj[b].includes(a))adj[b].push(a)};
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){const i=r*5+c;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
   if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;
   if(rr>=0&&rr<5&&cc>=0&&cc<5)add(i,rr*5+cc)}}
 add(25,26);add(25,27);add(26,27);
 add(26,28);add(26,29);add(27,29);add(27,30);
 add(28,29);add(29,30);
 // v18: a base do triângulo (28,29,30) liga-se à fileira 4 (20-24), não mais à fileira 0.
 add(28,20);add(28,21);add(29,21);add(29,22);add(29,23);add(30,23);add(30,24);
 return adj})();
function oncaNodeAt(r,c){for(let i=0;i<31;i++){const [rr,cc]=ONCA_COORD[i];if(rr===r&&cc===c)return i}return -1}
function oncaSteps(board,pos,side){
 const moves=[];
 const [r,c]=ONCA_COORD[pos];
 for(const nb of ONCA_ADJ[pos])if(board[nb]==='-')moves.push({from:pos,to:nb,caps:[]});
 if(side==='onca'){
  for(const nb of ONCA_ADJ[pos]){
   if(board[nb]==='D'){
    const [br,bc]=ONCA_COORD[nb],dr=br-r,dc=bc-c;
    const land=oncaNodeAt(br+dr,bc+dc);
    if(land>=0&&board[land]==='-')moves.push({from:pos,to:land,caps:[nb]})}}}
 return moves}
function oncaMoves(board,side,onlyPos){
 const want=side==='onca'?'J':'D';
 const positions=onlyPos!=null?[onlyPos]:board.map((v,i)=>v===want?i:-1).filter(i=>i>=0);
 let all=[];for(const pos of positions)all.push(...oncaSteps(board,pos,side));
 return all}
function oncaApply(s,seat,from,to){
 const side=s.side[seat];
 const mv=oncaSteps(s.board,from,side).find(m=>m.to===to);
 if(!mv)return {over:false,err:'Lance inválido.'};
 if(s.mid&&s.mid.pos!==from)return {over:false,err:'Continue capturando com a onça!'};
 const piece=s.board[from];
 s.board[to]=piece;s.board[from]='-';
 // v14: registra a jogada para a animação de deslize (só neste aparelho).
 // v15: o caminho inclui a casa do cachorro capturado ([origem, capturado,
 // destino]) para o fantasma passar POR CIMA dele, e não em linha reta
 // pulando a casa — numa cadeia, as casas intermediárias entram em ordem.
 noteMoveAnim({game:'onca',path:[from,...mv.caps,to],caps:mv.caps.slice(),piece});
 mv.caps.forEach(c=>{s.board[c]='-';s.captured=(s.captured||0)+1});
 if(side==='onca'&&s.captured>=5){return matchEnd(s,seat)}
 if(mv.caps.length){
  const more=oncaSteps(s.board,to,'onca').filter(m=>m.caps.length);
  if(more.length){s.mid={seat,pos:to};return {over:false,chain:true}}}
 delete s.mid;
 if(side==='dog'){ // só depois do lance do cachorro se verifica se a onça ficou sem lance
  const jagSeat=Object.keys(s.side).find(k=>s.side[k]==='onca');
  const jagPos=s.board.indexOf('J');
  if(!oncaMoves(s.board,'onca',jagPos).length){return matchEnd(s,seat)}}
 // Repetição: a mesma posição pela 3ª vez = empate. Sem isso, onça e
 // cachorros podem oscilar para frente e para trás para sempre e o jogo
 // nunca termina (travamento relatado na v11).
 // v14: sem captura em 60 lances também empata (regra dos 50 lances do
 // xadrez) — a repetição sozinha demorava milhares de lances com jogo
 // aleatório, porque o tabuleiro da onça tem muitas posições diferentes.
 if(mv.caps.length)s.quiet=0;else s.quiet=(s.quiet||0)+1;
 if(!Array.isArray(s.hist))s.hist=arrFrom(s.hist);
 const _key=s.board.join('');
 s.hist.push(_key);if(s.hist.length>60)s.hist=s.hist.slice(-60);
 if(s.hist.filter(h=>h===_key).length>=3)return matchEnd(s,'empate');
 if(s.quiet>=60)return matchEnd(s,'empate');
 s.turn=nextSeat(s,seat);
 return {over:false}}
function oncaJaguarChains(board,pos){
 const chains=[];
 function explore(b,p,path,caps){
  const steps=oncaSteps(b,p,'onca').filter(m=>m.caps.length);
  if(!steps.length){if(caps.length)chains.push({path:[...path],caps:[...caps]});return}
  for(const st of steps){
   const nb=[...b];nb[st.to]='J';nb[p]='-';st.caps.forEach(c=>{nb[c]='-'});
   explore(nb,st.to,[...path,st.to],[...caps,...st.caps])}}
 explore(board,pos,[pos],[]);
 return chains}
function oncaAiAction(s,seat,level){
 const side=s.side[seat];
 if(side==='onca'){
  const pos=s.board.indexOf('J');
  const chains=oncaJaguarChains(s.board,pos);
  if(chains.length){
   chains.sort((a,b)=>b.caps.length-a.caps.length);
   if(level==='facil'&&Math.random()<0.3)return {path:rnd(chains).path};
   return {path:chains[0].path}}
  const moves=oncaMoves(s.board,'onca',pos).filter(m=>!m.caps.length);
  if(!moves.length)return null;
  if(level==='facil'){const m=rnd(moves);return {path:[pos,m.to]}}
  const scored=moves.map(m=>{
   const nb=[...s.board];nb[m.to]='J';nb[pos]='-';
   let sc=0,minD=99;
   nb.forEach((v,i)=>{if(v==='D'){const [r1,c1]=ONCA_COORD[m.to],[r2,c2]=ONCA_COORD[i];minD=Math.min(minD,Math.abs(r1-r2)+Math.abs(c1-c2))}});
   sc-=minD; // aproxima-se dos cachorros
   sc+=oncaMoves(nb,'onca',m.to).length*0.5; // mantém saídas
   sc-=ONCA_ADJ[m.to].filter(n=>nb[n]==='D').length*0.3; // evita cercar-se
   return {m,sc}}).sort((a,b)=>b.sc-a.sc);
  return {path:[pos,scored[0].m.to]}}
 // Cachorros: fecham as saídas da onça.
 const moves=oncaMoves(s.board,'dog');
 if(!moves.length)return null;
 if(level==='facil'){const m=rnd(moves);return {path:[m.from,m.to]}}
 const scored=moves.map(m=>{
  const nb=[...s.board];nb[m.to]='D';nb[m.from]='-';
  const jagPos=nb.indexOf('J');
  const jagMoves=oncaMoves(nb,'onca',jagPos);
  const jagCaps=oncaJaguarChains(nb,jagPos).reduce((a,c)=>Math.max(a,c.caps.length),0);
  let sc=0;
  if(level==='dificil')sc-=jagCaps*10+jagMoves.length*2;
  else sc-=jagMoves.length*3;
  sc+=ONCA_ADJ[jagPos].filter(n=>nb[n]==='D').length*0.5; // cachorros junto à onça
  return {m,sc}}).sort((a,b)=>b.sc-a.sc);
 return {path:[scored[0].m.from,scored[0].m.to]}}
function oncaApplyFull(s,seat,path){
 for(let i=1;i<path.length;i++){
  const res=oncaApply(s,seat,path[i-1],path[i]);
  if(res.err)return res;
  if(res.over)return res;
  if(res.chain&&i===path.length-1){
   delete s.mid;s.turn=nextSeat(s,seat);return {over:false}}}
 return {over:false}}
// --- Visão genérica dos jogos de cartas ---
// --- v47: mesa de feltro com cantos (referência TrucoON) ---
// Cada jogador senta num canto da mesa, com o avatar no canto, o leque de
// versos ao lado (adversários) e a contagem de cartas num selinho no avatar.
// O meu assento fica sempre embaixo à esquerda; os demais seguem a ordem
// de vez (direita → topo → esquerda). 2 jogadores: só topo e embaixo.
const SEAT_COLORS={p1:'#e5484d',p2:'#2b6cb0',p3:'#1f9d55',p4:'#f2c14e'};
const SEAT_POS=['bl','br','tr','tl']; // rel 0..3 a partir de mim
const FELT_GAMES=['truco','buraco','pife','cacheta','uno','loveletter','domino'];
// Verso padrão de carta comum (estilo do .uno-back): azul-royal com
// círculos concêntricos. O leque dos adversários e o monte usam ele.
function cardBackHTML(cls){return `<span class="pcard std-back ${cls||''}" aria-hidden="true"><span class="std-back-rings"></span></span>`}
function cornerSeatsHTML(r){
 const s=r.s,my=seatOf(r);if(!my)return '';
 const seats=seatList(s);if(seats.length<2)return '';
 const mi=seats.indexOf(my);
 const teamGame=(r.g==='truco'||r.g==='buraco')&&seats.length>2;
 return `<div class="corner-seats">${seats.map(x=>{
  const rel=(seats.indexOf(x)-mi+seats.length)%seats.length;
  // v47: com 2 jogadores, o oponente fica no topo (frente a mim), não
  // embaixo à direita — a mesa fica com os dois lados ocupados.
  const pos=seats.length===2&&rel===1?'tr':(SEAT_POS[rel]||'tl');
  const side=pos[1]==='l'?'l':'r';
  const isTurn=s.turn===x;
  const name=seatName(r,x);
  const firstTok=(name.split(' ')[0]||'?');
  const av=/^[A-Za-zÀ-ú]/.test(firstTok)?firstTok[0]:firstTok;
  const hand=s.hands?.[x]?.length??0;
  const ring=teamGame?(teamOf(x)==='A'?'#e5484d':'#2b6cb0'):SEAT_COLORS[x];
  const dead=s.alive?.[x]===false;
  const prot=s.prot?.[x];
  const isMe=x===my;
  // O balão da IA ocupa o lugar do leque enquanto aparece (é passageiro);
  // o leque volta quando o balão some. A minha mão fica aberta embaixo da
  // mesa, então o meu assento não tem leque.
  const fan=!isMe?`<span class="seat-fan">${'<i class="mini-back"></i>'.repeat(Math.min(3,Math.max(1,hand)))}</span>`:'';
  const bubble=!isMe?aiBubble(r,x):'';
  return `<div class="seat seat-${pos} seat-${side}${isTurn?' seat-turn':''}${dead?' dead':''}" data-seat="${esc(x)}"><span class="seat-avatar" style="--ring:${ring}">${esc(av)}<b class="seat-badge">${hand}</b>${isTurn?'<i class="seat-turn-dot">●</i>':''}</span>${bubble||fan}<span class="seat-name">${esc(shortSeatName(r,x))}${prot?' 🛡️':''}${dead?' · fora':''}</span></div>`}).join('')}</div>`}
// Pílula de vez SOBRE a mesa (v47): o mesmo texto do turnBanner, mas
// absoluta dentro do feltro — a altura do layout nunca muda quando o texto
// troca (lição da v44). O flash de evento (v27) usa a mesma pílula.
function turnInfo(r){const s=r.s,my=seatOf(r);
 if(r.status==='done')return {t:'',flash:false};
 if(seatList(s).length<2&&!s.ai)return {t:'⏳ Aguardando mais jogadores entrarem na sala…',flash:false};
 if(!my)return {t:'👀 Você está assistindo esta partida.',flash:false};
 // v27: o flash SÓ toma o lugar da faixa de vez — nunca da faixa de espera
 // nem da de espectador (o teste C da v27 prova isso).
 if(flashActive())return {t:FLASH.text,flash:true};
 if(r.g==='truco'&&s.trucoPending)return {t:`📣 ${seatName(r,s.trucoPending.by)} pediu ${trucoCallName(s.trucoPending.value)}! Vale ${s.trucoPending.value} pontos.`,flash:false};
 return {t:s.turn===my?'▶️ Sua vez':'⏳ Vez de '+seatName(r,s.turn)+'…',flash:false}}
function turnText(r){return turnInfo(r).t}
function turnPillHTML(r){const i=turnInfo(r);if(!i.t)return '';return `<div class="turn-pill${i.flash?' flash':''}">${esc(i.t)}</div>`}
// Animação de distribuição (v47): no início da mão, as cartas voam do
// monte central até cada assento (versos para os adversários, a primeira
// carta aberta para você). Só local: um mapa por rid com o fim da animação.
let DEAL_UNTIL={},LAST_HAND_NO={};
function noteDealAnim(r){
 if(!r||!r.s||!r.s.hands)return;
 if(!FELT_GAMES.includes(r.g))return;
 const hn=r.s.handNo||1;
 if(LAST_HAND_NO[rid]!=null&&LAST_HAND_NO[rid]!==hn){
  DEAL_UNTIL[rid]=Date.now()+1200;
  const myRid=rid;
  setTimeout(()=>{if(rid===myRid&&rooms[myRid]){delete DEAL_UNTIL[myRid];render()}},1300);
 }
 LAST_HAND_NO[rid]=hn}
function dealFaceHTML(r,seat){
 const s=r.s,hand=s.hands?.[seat]||[],c=hand[0];
 if(!c)return cardBackHTML('mini');
 if(r.g==='uno')return `<span class="pcard uno-card uno-${c[0]==='W'?'W':c[0]} mini">${unoCardHTML(c)}</span>`;
 if(r.g==='domino')return `<span class="domino deal-face">${domTileHTML(c)}</span>`;
 return `<span class="pcard std-card ${cardCls(c)} mini">${stdCardHTML(c,r.g==='truco'?trucoRank:undefined)}</span>`}
function dealGhostsHTML(r){
 const until=DEAL_UNTIL[rid];if(!until||Date.now()>=until)return '';
 const s=r.s,my=seatOf(r);if(!my)return '';
 const seats=seatList(s);const mi=seats.indexOf(my);
 return `<div class="deal-ghosts">${seats.map(x=>{
  const rel=(seats.indexOf(x)-mi+seats.length)%seats.length;
  const pos=seats.length===2&&rel===1?'tr':(SEAT_POS[rel]||'tl');
  return `<span class="deal-ghost to-${pos}">${x===my?dealFaceHTML(r,x):'<i class="mini-back"></i>'}</span>`}).join('')}</div>`}
// Voo da carta jogada (v47): um fantasma da carta vai da mão (ou do avatar
// do assento, no lance da IA) até o lugar dela na mesa, no padrão anim-ghost
// dos tabuleiros. Só local, sem estado no Firebase. Em jsdom não há layout
// (retângulos zerados) e a função só retorna false, sem quebrar o render.
let FLIGHT_FROM=null,LAST_FLIGHT_KEY='';
function maybeCardFlight(r){
 if(typeof document==='undefined')return false;
 if(!r||!r.s||!FELT_GAMES.includes(r.g))return false;
 const lp=LAST_PLAY;
 if(!lp||lp.rid!==rid||lp.g!==r.g||lp.kind!=='play')return false;
 if(Date.now()-lp.ts>700)return false;
 const key=lp.key+':'+lp.ts;
 if(LAST_FLIGHT_KEY===key)return false;
 const destSel=r.g==='truco'?'.truco-mesa .last-card:last-child .pcard'
  :r.g==='uno'?'.uno-top'
  :r.g==='domino'?'.dom-train .dom-train-tile:last-child .domino'
  :'.last-cards .pcard:last-child';
 const toEl=document.querySelector('#view '+destSel);
 if(!toEl||typeof toEl.getBoundingClientRect!=='function')return false;
 const to=toEl.getBoundingClientRect();
 if(!to||to.width<=0||to.height<=0)return false;
 let from=null;
 if(FLIGHT_FROM&&Date.now()-FLIGHT_FROM.ts<1000)from=FLIGHT_FROM;
 else if(lp.seat){
  const av=document.querySelector('#view .seat[data-seat="'+lp.seat+'"] .seat-avatar');
  if(av&&typeof av.getBoundingClientRect==='function'){const rc=av.getBoundingClientRect();if(rc&&rc.width>0)from={x:rc.left,y:rc.top,w:rc.width,h:rc.height,ts:lp.ts}}
 }
 FLIGHT_FROM=null;
 if(!from)return false;
 const ghost=document.createElement('div');
 ghost.className='card-flight-ghost';
 ghost.innerHTML=toEl.outerHTML;
 ghost.style.cssText=`left:${from.x}px;top:${from.y}px;width:${from.w}px;height:${from.h}px`;
 document.body.appendChild(ghost);
 LAST_FLIGHT_KEY=key;
 if(typeof ghost.animate==='function'){
  ghost.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${to.left-from.x}px,${to.top-from.y}px) rotate(6deg)`,opacity:.9}],{duration:350,easing:'ease-out'}).onfinish=()=>ghost.remove();
  setTimeout(()=>{if(ghost.isConnected)ghost.remove()},500);
 }else ghost.remove();
 return true}
// Trem do Dominó (v47): rola sozinho até a última pedra jogada (só quando
// a jogada acabou de acontecer, para não lutar com a rolagem do usuário).
let LAST_DOM_SCROLL=0;
function maybeDomScroll(r){
 if(!r||r.g!=='domino')return false;
 const lp=LAST_PLAY;
 if(!lp||lp.rid!==rid||lp.key!=='dom-last')return false;
 if(Date.now()-lp.ts>1000||LAST_DOM_SCROLL===lp.ts)return false;
 const tile=document.querySelector('#view .dom-train .dom-train-tile:last-child');
 if(!tile||typeof tile.scrollIntoView!=='function')return false;
 LAST_DOM_SCROLL=lp.ts;
 try{tile.scrollIntoView({block:'nearest',inline:'end'})}catch(e){}
 return true}
function scoreLine(r){const s=r.s,n=seatList(s).length;
 // v35: no Truco, o placar é o das vazas (quem levou a 1ª/2ª/3ª) e, ao
 // lado e pequeno, o placar de quem faz 12 (com o valor da mão).
 // v47: os 3 slots viram CÍRCULOS como na referência (TrucoON) — o círculo
 // preenchido com a cor do time vencedor marca a vaza; o nome do vencedor
 // fica no title e num span acessível (o texto continua no DOM: o teste
 // da v35 prova "Empate" no placar).
 if(r.g==='truco'){
  const teamGame=n>2,tw=s.trickWins||{};
  const slot=k=>{const w=tw[k];
   if(!w)return `<span class="tb-slot">${k}ª</span>`;
   if(w==='tie')return `<span class="tb-slot tie" title="Empate">${k}ª<span class="tb-who"> Empate</span></span>`;
   const col=teamGame?(teamOf(w)==='A'?'#e5484d':'#2b6cb0'):SEAT_COLORS[w];
   const who=teamGame?(teamOf(w)==='A'?'Dupla A':'Dupla B'):shortSeatName(r,w);
   return `<span class="tb-slot won" style="--tc:${col}" title="${esc(who)}">${k}ª<span class="tb-who"> ${esc(who)}</span></span>`};
  const pts=teamGame?`Dupla A ${teamPts(s,'A')} × ${teamPts(s,'B')} Dupla B`:seatList(s).map(x=>`${esc(shortSeatName(r,x))} ${s.pts?.[x]||0}`).join(' × ');
  const onze=isMaoDeOnze(s)?' · ⚠️ Mão de onze!':'';
  return `<div class="score-line truco-scores"><div class="trick-board"><span class="tb-title">Vazas</span>${slot(1)}${slot(2)}${slot(3)}</div><div class="points-board"><b>${pts}</b><small>Rodada ${s.handNo||1} · Vale ${s.stake} · Meta 12${onze}</small></div></div>`}
 // v47: placar em grade compacta (referência TrucoON) — linhas por time ou
 // por jogador, com bolinha da cor, e colunas RODADA + PONTOS (o Dominó
 // ganha ainda a coluna de pedras na mão). A meta fica na linha de baixo.
 const teamGame=r.g==='buraco'&&n>2;
 const isDom=r.g==='domino';
 const metaTxt=`Meta: ${GAMES[r.g][2]} · ${s.ai?('Contra a IA · '+AI_LEVELS[s.aiLevel||'medio']+(n>2?' · você + '+(n-1)+' IAs':'')):'Sala com '+n+' jogador(es)'}`;
 const rows=teamGame
  ?[['A','Dupla A',teamPts(s,'A')],['B','Dupla B',teamPts(s,'B')]].map(([t,nm,pt])=>`<div class="sb-row"><span class="sb-who"><i class="sb-dot" style="--c:${t==='A'?'#e5484d':'#2b6cb0'}"></i>${nm}</span><span>${s.handNo||1}</span><span>${pt}</span></div>`).join('')
  :seatList(s).map(x=>`<div class="sb-row${isDom?' sb-4':''}"><span class="sb-who"><i class="sb-dot" style="--c:${SEAT_COLORS[x]}"></i>${esc(shortSeatName(r,x))}</span><span>${s.handNo||1}</span><span>${s.pts?.[x]||0}</span>${isDom?`<span>${(s.hands[x]||[]).length}</span>`:''}</div>`).join('');
 return `<div class="score-line score-board"><div class="sb-row sb-head${isDom?' sb-4':''}"><span>${teamGame?'Dupla':'Jogador'}</span><span>Rodada</span><span>Pontos</span>${isDom?'<span>Pedras</span>':''}</div>${rows}<div class="sb-meta mut">${metaTxt}</div></div>`}
function opponentsHTML(r,my){
 const s=r.s,others=seatList(s).filter(x=>x!==my);
 if(!others.length)return '';
 return `<div class="opponents">${others.map(seat=>{const hand=s.hands?.[seat]?.length??0;const isTurn=s.turn===seat;const name=seatName(r,seat);const prot=s.prot?.[seat];const dead=s.alive?.[seat]===false;
  // v35: o avatar é o emoji do nome da IA ("🦊 Raposa" -> 🦊) ou a
  // inicial do humano; no Truco, a IA reage num balãozinho.
  const firstTok=(name.split(' ')[0]||'?');
  const av=/^[A-Za-zÀ-ú]/.test(firstTok)?firstTok[0]:firstTok;
  // v36: o balão fica AO LADO da IA (depois do nome), não mais por cima
  // do avatar — antes ele era absoluto e cortava no topo do cartão.
  const bubble=aiBubble(r,seat);
  return `<div class="opp${isTurn?' turn':''}${dead?' dead':''}"><span class="opp-avatar">${esc(av)}</span><span class="opp-info"><b>${esc(name)}</b><small>🃏 ${hand} carta(s)${prot?' · 🛡️ protegida':''}${dead?' · eliminado':''}${r.g==='domino'?' pedra(s)':''}</small></span>${bubble}${isTurn?'<span class="opp-turn">● vez</span>':''}</div>`}).join('')}</div>`}
// v47: provocações da IA ao pedir truco (referência TrucoON: os bots
// provocam em português). Uma por assento, fixa — ver trucoAiBubble.
const TRUCO_TAUNTS_CALL=['📣 Truco! 😏','📣 Truco safado! 😏','📣 Truco! Corre! 🏃'];
// --- v35: balãozinho de reação da IA no Truco — quando ela pede truco,
// aceita, corre, ou está pensando no pedido do humano. O balão vive
// enquanto o evento for o último (o log muda a cada vaza e apaga a reação).
function trucoAiBubble(r,seat){
 const s=r.s;
 if(!isAiSeat(s,seat))return '';
 if(s.trucoPending){
  // v47: a provocação varia por assento (determinística — o render não
  // pode sortear, senão o balão mudaria a cada render).
  if(s.trucoPending.by===seat)return '<span class="opp-bubble">'+TRUCO_TAUNTS_CALL[(seat.charCodeAt(1)||0)%TRUCO_TAUNTS_CALL.length]+'</span>';
  const resp=seatList(s).find(x=>isAiSeat(s,x)&&teamOf(x)!==teamOf(s.trucoPending.by));
  if(resp===seat)return '<span class="opp-bubble">🤔 Hmm…</span>';
  return ''}
 const log=s.log||'';
 if(log.includes('aceitou o truco'))return '<span class="opp-bubble">Aceito! 💪</span>';
 if(log.includes('correu do truco'))return '<span class="opp-bubble">Corri! 😅</span>';
 return ''}
// --- v36: balão de reação da IA nos outros jogos de carta — "Jogou!"
// quando ela acabou de jogar uma carta, "Comprou" quando comprou do
// monte. Só vale por 10s e só para a IA que jogou (LAST_PLAY.seat);
// humanos e jogos de tabuleiro não têm balão. No Truco vale o trucoAiBubble.
function aiBubble(r,seat){
 const s=r.s;
 if(!isAiSeat(s,seat))return '';
 if(r.g==='truco')return trucoAiBubble(r,seat);
 if(!CARD_GAMES.includes(r.g))return '';
 const lp=LAST_PLAY;
 if(!lp||lp.rid!==rid||lp.g!==r.g||lp.seat!==seat)return '';
 if(Date.now()-lp.ts>10000)return '';
 if(lp.kind==='draw')return '<span class="opp-bubble">🃏 Comprou</span>';
 return '<span class="opp-bubble">🃏 Jogou!</span>'}
function hintFor(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 if(r.status==='done')return '';
 if(seatList(s).length<2&&!s.ai)return 'Aguardando mais jogadores entrarem na sala…';
 if(!my)return 'Você está assistindo esta partida.';
 // Batalha Naval: o posicionamento não é por vez — cada um posiciona a frota.
 if(r.g==='naval'&&s.phase==='place')return s.placed?.[my]?'Você já posicionou. Aguardando o outro jogador…':'Posicione sua frota: toque em Embaralhar, ou toque num navio e depois numa casa para movê-lo. Depois toque em Pronto.';
 if(!isTurn)return 'Vez de '+seatName(r,s.turn)+'… aguarde.';
 const g=r.g;
 if(g==='damas'){
  if(s.mid)return 'Continue capturando com a mesma peça! Toque numa casa com brilho.';
  const mv=damasMoves(s.board,my),caps=mv.filter(m=>m.caps.length).length;
  return caps?('⚠️ Captura obrigatória! Você tem '+mv.length+' lance(s) — '+caps+' captura(s) obrigatória(s). Toque numa peça com anel e depois na casa verde ●.'):'Sua vez: você tem '+mv.length+' lance(s). Toque numa peça com anel dourado e depois na casa verde ●.'}
 if(g==='onca'){
  if(s.mid)return 'A onça continua capturando! Toque numa casa com brilho.';
  const mv=oncaMoves(s.board,s.side[my]);
  return 'Sua vez: você tem '+mv.length+' lance(s) possível(is). '+(s.side[my]==='onca'?'Toque na onça e depois num ponto verde ● — ou pule um cachorro para capturá-lo.':'Toque num cachorro e depois num ponto verde ●.')}
 if(g==='ludo'){
  if(s.ludoPhase==='roll')return 'Sua vez: toque em 🎲 Rolar o dado.';
  const mv=ludoLegalMoves(s,my);
  return 'Você tirou '+s.dice+': '+mv.length+' peão(ões) pode(m) andar. Toque num peão destacado para mover.'}
 if(g==='lig4')return 'Sua vez: toque numa coluna (▼) para soltar o disco.';
 if(g==='reversi'){const moves=revMoves(s.board,revColor(my));
  if(!moves.length)return 'Você não tem nenhuma jogada — toque em “Passar a vez”.';
  return 'Sua vez: toque num ponto ● para colocar seu disco e virar os discos do rival. Você tem '+moves.length+' jogada(s) possível(is).'}
 if(g==='pontinhos'){
  const legal=pontLegalEdges(s);
  const closes=legal.filter(e=>pontCompletes(s,e.kind,e.i)>0).length;
  return closes?('Sua vez: toque num traço para desenhar a linha. Dá para fechar '+closes+' quadrado(s) — fechou, jogou de novo!'):('Sua vez: toque num traço entre dois pontinhos para desenhar a linha. Restam '+legal.length+' linhas. Cuidado com o terceiro lado!')}
 if(g==='trilha'){
  if(s.mill===my){const rem=trilhaRemovable(s.board,my==='p1'?'p2':'p1');return 'Moinho! 🎉 Toque numa peça do rival com anel vermelho para removê-la. ('+rem.length+' peça(s) removível(is))'}
  if(s.phase==='place')return 'Sua vez: toque num ponto vazio para colocar uma peça. Você ainda tem '+s.inHand[my]+' peça(s) na mão.';
  const mv=trilhaMoves(s.board,s.inHand,'play',my);
  const flying=s.board.filter(p=>p===my).length===3;
  return 'Sua vez: '+(flying?'você tem 3 peças e pode VOAR para qualquer ponto vazio!':'toque numa peça sua e depois num ponto vizinho vazio.')+' Você tem '+mv.length+' lance(s) possível(is).'}
 if(g==='xrelampago'){
  const moves=xrMoves(s.board,my);
  const check=xrInCheck(s.board,my);
  const left=XR_LIMIT-(s.moves?.[my]||0);
  return (check?'⚠️ Você está em XEQUE! ':'')+'Sua vez: você tem '+moves.length+' lance(s) possível(is). Toque numa peça com anel dourado e depois num ponto verde ●. Restam '+left+' lances para você.'}
 if(g==='naval')return 'Sua vez: toque numa casa do tabuleiro inimigo para atirar.';
 if(g==='uno'){if(s.drew){const dc=s.drewCard;return dc&&unoPlayable(dc,s.top,s.color)?'Você comprou '+esc(unoSym(dc))+' — toque nela para jogar, ou passe a vez.':'A carta comprada não é jogável — toque em Passar a vez.'}const playable=(s.hands[my]||[]).some(c=>unoPlayable(c,s.top,s.color));return playable?'Sua vez: toque numa carta levantada para jogar.':'Sem carta jogável — toque em Comprar carta.'}
 if(g==='truco')return s.trucoPending?'Truco pedido! Aguarde a resposta.':'Sua vez: toque numa carta para jogar.';
 if(g==='buraco')return !s.drawn?'Passo 1 de 3: compre do monte, do descarte ou do descarte todo (se a mão travar).':'Passo 2 de 3: selecione cartas e toque em Baixar jogo — ou selecione 1 carta e toque num jogo seu na mesa para aumentá-lo. Passo 3 de 3: toque numa carta e em Descartar.';
 if(g==='pife'||g==='cacheta')return !s.drawn?'Passo 1 de 3: compre do monte ou do descarte.':'Passo 2 de 3: toque numa carta e em Descartar. Se a mão fechar os jogos, você bate na hora!';
 if(g==='loveletter')return 'Sua vez: toque numa carta para ver a ação dela e jogar.';
 if(g==='domino'){const playable=(s.hands[my]||[]).some(t=>domFits(s,t));return playable?'Sua vez: toque numa pedra que encaixe nas pontas.':'Sem pedra para jogar — toque em Passar a vez.'}
 if(g==='velha')return 'Sua vez: toque numa casa vazia do tabuleiro.';
 return 'Sua vez!'}
// --- v27: faixa de vez com mensagem passageira (flash) ---
// Quando s.log muda (um evento do jogo — palpite errado, rodada fechada,
// mão vencida...), a mensagem aparece NO LUGAR da faixa de vez por 3s e
// depois some sozinha, e a faixa volta ao texto de vez. Estado só local:
// nunca vai ao Firebase nem dispara escritas — é só exibição. O último
// log visto é guardado por sala, para re-renders sem mudança não
// reiniciarem nem cancelarem o flash.
let FLASH={rid:'',text:'',until:0,timer:null,serial:0};
let LAST_LOG_SEEN={}; // rid -> último s.log já visto
// v49: flash mais longo (3s -> 4s) e ritmo da IA mais devagar (ver
// aiPaceFor) — o Rafael não conseguia ler o que as IAs diziam nem ver as
// jogadas no Love Letter. A mensagem fica legível até a próxima jogada.
const FLASH_MS=4000;
function flashActive(){return !!FLASH.text&&FLASH.rid===rid&&Date.now()<FLASH.until}
function flashMsg(text,ms){
 if(!text)return;
 if(FLASH.timer){clearTimeout(FLASH.timer);FLASH.timer=null}
 FLASH.text=text;FLASH.rid=rid;FLASH.until=Date.now()+(ms||FLASH_MS);
 const serial=++FLASH.serial;
 FLASH.timer=setTimeout(()=>{if(FLASH.serial!==serial)return;FLASH.text='';FLASH.timer=null;render()},ms||FLASH_MS);
}
function detectLogFlash(r){
 try{
  if(!r||!r.s||r.status==='lobby'||r.status==='done')return;
  if(r.g==='livre'||isQuizGame(r.g))return; // placar e quiz não têm s.log de evento
  const log=r.s.log||'';
  if(!(rid in LAST_LOG_SEEN)){LAST_LOG_SEEN[rid]=log;return} // primeira visão: não é novidade
  if(log===LAST_LOG_SEEN[rid])return; // sem mudança: não reinicia nem cancela
  LAST_LOG_SEEN[rid]=log;
  if(log)flashMsg(log);
 }catch(e){}
}
function turnBanner(r){
 // v47: o texto de vez vive em turnInfo (a pílula da mesa de cartas usa o
 // mesmo texto); o Truco não usa mais a .turn-line (v35) — a vez dele é a
 // pílula sobre a mesa. Os jogos de tabuleiro continuam com a faixa.
 const i=turnInfo(r);if(!i.t)return '';
 return `<div class="turn-banner${i.flash?' flash':''}">${esc(i.t)}</div>`}
// --- v22: gavetas de ajuda ("💡 Como jogar") e do próprio tabuleiro (Naval) ---
// Os textos de instrução/dica/legenda não ocupam mais a tela: vivem numa
// gaveta recolhível por jogo, FECHADA por padrão, e o estado aberto/fechado
// é lembrado em localStorage e reaplicado a cada render — o DOM é recriado
// por innerHTML, então o `open` tem que vir do estado guardado (o bug da
// v21 no Naval era exatamente este: o <details> nascia fechado a cada jogada).
let HELP_OPEN={};
try{HELP_OPEN=JSON.parse(localStorage.getItem('nz-help')||'{}')||{}}catch(e){HELP_OPEN={}}
function helpOpen(g){return !!HELP_OPEN[g]}
function helpSet(g,open){HELP_OPEN[g]=!!open;try{localStorage.setItem('nz-help',JSON.stringify(HELP_OPEN))}catch(e){}}
// --- v23: painelzinho lateral de placar/status (\"📊\") — mesmo padrão de
// gaveta da v22: fechado por padrão, estado lembrado por jogo em
// localStorage, reaplicado a cada render. A mesa fica limpa; quem quer o
// placar, abre o painelzinho.
let SCORE_OPEN={};
try{SCORE_OPEN=JSON.parse(localStorage.getItem('nz-score')||'{}')||{}}catch(e){SCORE_OPEN={}}
function scoreOpen(g){return !!SCORE_OPEN[g]}
function scoreSet(g,open){SCORE_OPEN[g]=!!open;try{localStorage.setItem('nz-score',JSON.stringify(SCORE_OPEN))}catch(e){}}
function scorePanel(g,summary,body){
 return `<details class="score-panel" data-score="${esc(g)}"${scoreOpen(g)?' open':''}><summary>${summary}</summary><div class="score-body">${body}</div></details>`}
function helpDrawer(g,inner){
 const body=[inner].flat().filter(Boolean).join('');
 return `<details class="help-drawer" data-help="${esc(g)}"${helpOpen(g)?' open':''}><summary>💡 Como jogar</summary><div class="help-body">${body}</div></details>`}
let NAVAL_OWN_OPEN=false;
try{NAVAL_OWN_OPEN=localStorage.getItem('nz-naval-own')==='1'}catch(e){}
function navalOwnSet(open){NAVAL_OWN_OPEN=!!open;try{localStorage.setItem('nz-naval-own',NAVAL_OWN_OPEN?'1':'0')}catch(e){}}
// v48: mesa/tabuleiro em tela cheia — estado SÓ local (como NAVAL_OWN_OPEN),
// nunca vai para o Firebase. A classe vive no #view: o render não recria
// o #view, então ela sobrevive aos renders do Firebase; entrar/sair NÃO
// chama render(), então a compensação de rolagem da v44 não dispara — e,
// com a tela cheia ligada, o render pula a compensação, porque o tabuleiro
// vive dentro do overlay fixo e a janela atrás não rola.
let TABLE_FULL=false;
function tableFullSet(on){
 TABLE_FULL=!!on;
 const v=document.querySelector('#view');
 if(v)v.classList.toggle('table-full',TABLE_FULL);
 const b=document.querySelector('#view .table-full-btn');
 if(b)b.textContent=TABLE_FULL?'✕ Fechar tela cheia':'⛶ Tela cheia'}
// --- Cartas com cara de carta de verdade ---
const UNO_SYM={S:'⊘',Rev:'↺','+2':'+2'};
const UNO_COLOR_NAME={R:'Vermelho',G:'Verde',B:'Azul',Y:'Amarelo'};
function unoSymText(c){if(c==='W')return '★';if(c==='W4')return '+4';const s=c.slice(1);return UNO_SYM[s]||s}
function unoCardHTML(c){
 if(c==='W')return `<span class="uno-corner">★</span><span class="uno-oval wild"><i></i><i></i><i></i><i></i></span><span class="uno-corner b">★</span>`;
 if(c==='W4')return `<span class="uno-corner">+4</span><span class="uno-oval wild"><i></i><i></i><i></i><i></i></span><span class="uno-corner b">+4</span>`;
 const sym=unoSymText(c);
 return `<span class="uno-corner">${esc(sym)}</span><span class="uno-oval">${esc(sym)}</span><span class="uno-corner b">${esc(sym)}</span>`}
// v48: figuras J/Q/K redesenhadas (o print do Rafael na v47 mostrava um
// borrão escuro: manto #123524 quase preto dominando a carta, rosto pequeno
// escondido atrás do cabelo e da coroa, canto Q enorme por cima). Só
// exibição — o mapeamento J/Q/K/A continua só no Truco e a ordem Valete >
// Dama não muda. Retrato em SVG (viewBox 0 0 40 56, mesmas medidas do CSS):
// rosto GRANDE e claro no centro, cabelo ATRÁS do rosto (nunca por cima),
// coroa dourada acima do cabelo, manto VIVO (vermelho nos naipes vermelhos,
// azul-royal nos pretos — nada de quase-preto), barba branca do Rei ABAIXO
// da boca, e o naipe num medalhão branco no peito, legível. J jovem (faixa
// dourada, cabelo curto), Q dama (cabelo longo nas laterais, coroa de 3
// pontas), K rei (barba branca, coroa alta com joia).
function stdFigureHTML(rank,suit){
 const red=suit==='H'||suit==='D';
 const mantle=red?'#b3243b':'#2b6cb0';
 const suitCol=red?'#b3243b':'#222';
 const hairCol=rank==='K'?'#cfcfcf':rank==='Q'?'#8a5a2b':'#6b4a2b';
 const sym=SUIT_SYM[suit]||'';
 // Cabelo de fundo: capa atrás do rosto — aparece no topo e nas laterais,
 // o rosto cobre o meio (nunca esconde os olhos nem a boca).
 const hairBack=`<path d="M8 22 Q7 5 20 4 Q33 5 32 22 Q30 11 20 10 Q10 11 8 22 Z" fill="${hairCol}"/>`;
 // Q: mechas longas nas laterais, fora do rosto (o rosto vai de x≈9 a 31).
 const locks=rank==='Q'
  ?'<path d="M4 13 Q3 30 6.5 38 Q9.5 33 9.5 15 Z" fill="#8a5a2b"/><path d="M36 13 Q37 30 33.5 38 Q30.5 33 30.5 15 Z" fill="#8a5a2b"/>':'';
 // K: tufos cinzentos nas laterais + barba branca abaixo da boca (a boca
 // fica em y≈26 e a barba começa em y≈26 nas laterais, com o topo em y≈33
 // no meio — a boca continua visível).
 const sideTufts=rank==='K'
  ?'<path d="M8.5 13 Q7 22 9 27 Q11.5 22 11 14 Z" fill="#cfcfcf"/><path d="M31.5 13 Q33 22 31 27 Q28.5 22 29 14 Z" fill="#cfcfcf"/>':'';
 const beard=rank==='K'
  ?'<path d="M13 26 Q13 43 20 45 Q27 43 27 26 Q25 33 20 33 Q15 33 13 26 Z" fill="#f5f5f5" stroke="#d9d9d9" stroke-width=".7"/>':'';
 const crown=rank==='J'
  ?'<path d="M10 11 L20 3.5 L30 11 L28 12.5 L12 12.5 Z" fill="#f2c14e" stroke="#d9a62e" stroke-width=".8"/>'
  :rank==='Q'
  ?'<path d="M11 9 L13 1 L17 6 L20 0.5 L23 6 L27 1 L29 9 Z" fill="#f2c14e" stroke="#d9a62e" stroke-width=".8"/><circle cx="20" cy="5.5" r="1.1" fill="#b3243b"/>'
  :'<path d="M10 9 L13 0.5 L17.5 6 L20 0 L22.5 6 L27 0.5 L30 9 Z" fill="#f2c14e" stroke="#d9a62e" stroke-width=".8"/><circle cx="20" cy="5" r="1.2" fill="#b3243b"/>';
 const smile=rank==='K'?'':'<path d="M17 26.5 Q20 28.5 23 26.5" stroke="#7a4a21" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
 return `<svg class="std-figure" viewBox="0 0 40 56" aria-hidden="true"><path d="M5 56 L9 38 Q20 31 31 38 L35 56 Z" fill="${mantle}"/><path d="M13 38 Q20 33.5 27 38" stroke="#f2c14e" stroke-width="1" fill="none" opacity=".8"/>${hairBack}<circle cx="20" cy="21" r="11" fill="#f6c89f"/><circle cx="14.5" cy="25" r="1.3" fill="#e8907c" opacity=".55"/><circle cx="25.5" cy="25" r="1.3" fill="#e8907c" opacity=".55"/>${locks}${sideTufts}${beard}${crown}<circle cx="16" cy="20" r="1.4" fill="#222"/><circle cx="24" cy="20" r="1.4" fill="#222"/>${smile}<circle cx="20" cy="48" r="6.5" fill="#fff" stroke="rgba(0,0,0,.14)" stroke-width=".5"/><text x="20" y="52" text-anchor="middle" font-size="11" fill="${suitCol}">${sym}</text></svg>`}
function stdCardHTML(c,rankFn){
 if(c==='JK')return `<span class="std-corner">🃏</span><span class="std-center">🃏</span><span class="std-corner b">🃏</span>`;
 const r=rankFn?rankFn(c):cardRank(c),sym=SUIT_SYM[cardSuit(c)];
 const center=(r==='J'||r==='Q'||r==='K')?stdFigureHTML(r,cardSuit(c)):sym;
 return `<span class="std-corner">${esc(r)}<i>${sym}</i></span><span class="std-center">${center}</span><span class="std-corner b">${esc(r)}<i>${sym}</i></span>`}
const PIP_CELLS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function pipsHTML(n){return `<span class="pips">${[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${(PIP_CELLS[n]||[]).includes(i)?'on':''}"></i>`).join('')}</span>`}
function domTileHTML(t){const [a,b]=t.split('-').map(Number);
 return `<span class="dom-half">${pipsHTML(a)}</span><span class="dom-mid"></span><span class="dom-half">${pipsHTML(b)}</span>`}
const LL_EFFECT={G:'Adivinhe a carta do rival',P:'Veja a mão do rival',B:'Compare as cartas',H:'Proteção até sua vez',Pr:'Rival descarta e compra',K:'Troque as mãos',C:'Sem efeito',Prs:'Se descartar, você perde'};
// Efeito completo de cada carta (mostrado ao tocar na carta — "ver ação").
const LL_DETAIL={
 G:{e:'Adivinhe a carta do rival',d:'Escolha um jogador vivo e diga uma carta (não vale Guarda). Se acertar, ele é eliminado da rodada.'},
 P:{e:'Veja a mão do rival',d:'Espie a carta que o jogador que você escolher tem na mão. Só você vê o resultado.'},
 B:{e:'Compare as cartas',d:'Você e o jogador que você escolher revelam as mãos em segredo. Quem tiver a carta de menor valor é eliminado.'},
 H:{e:'Proteção até sua vez',d:'Você fica protegido pela Aia: ninguém pode usar efeitos contra você até a sua próxima vez.'},
 Pr:{e:'Rival descarta e compra',d:'O jogador que você escolher descarta a carta dele (sem aplicar o efeito) e compra outra do monte. Se descartar a Princesa, ele é eliminado.'},
 K:{e:'Troque as mãos',d:'Troque a sua mão com a do jogador que você escolher. Cuidado: você pode acabar com uma carta ruim.'},
 C:{e:'Sem efeito',d:'A Condessa não tem efeito — mas você é obrigado a jogá-la se tiver o Rei ou o Príncipe na mão.'},
 Prs:{e:'Se descartar, você perde',d:'A Princesa vale 8, a maior carta do jogo. Mas se você jogá-la ou for obrigado a descartá-la, está eliminado da rodada.'}};
function loveCardHTML(c){const m=LL[c]||{n:c,v:'?'};
 const det=LL_DETAIL[c]||{e:''};
 return `<span class="love-num">${m.v}</span><span class="love-name">${esc(m.n)}</span><span class="love-eff">${esc(det.e)}</span>`}
function handHTML(r,seat,opts){
 opts=opts||{};const s=r.s,my=seatOf(r),hand=s.hands?.[seat]||[];
 if(seat!==my)return `<p class="mut">🃏 ${esc(seatName(r,seat))} tem ${hand.length} carta(s).</p>`;
 // Jogo feito (v11): grupos adjacentes que formam jogo, passados pelo jogo
 // de meld; carta comprada nesta vez (v11): só enquanto for a minha vez.
 const groups=opts.meldGroups||null;
 const fresh=(DRAWN&&DRAWN.rid===rid&&seat===my&&s.turn===my)?freshIdxs(hand):new Set();
 return `<div class="hand">${hand.map((c,i)=>{
  const sel=SEL.has(i)?' sel':'';
  const org=ORGANIZE&&!opts.love;
  if(org&&opts.uno)return `<button class="pcard uno-card uno-${c[0]==='W'?'W':c[0]}${sel}" data-a="sel-card" data-i="${i}" aria-label="Carta ${esc(unoSymText(c))} ${esc(UNO_COLOR_NAME[c[0]]||'coringa')}">${unoCardHTML(c)}</button>`;
  if(org&&opts.domino)return `<button class="domino${sel}" data-a="sel-card" data-i="${i}" aria-label="Pedra ${esc(c)}">${domTileHTML(c)}</button>`;
  if(opts.uno){const drewIdx=opts.drawnIdx!=null?opts.drawnIdx:-1;
   const playable=!opts.disabled&&unoPlayable(c,s.top,s.color)&&(drewIdx<0||i===drewIdx);
   return `<button class="pcard uno-card uno-${c[0]==='W'?'W':c[0]}${playable?' playable':''}${!playable&&!opts.disabled?' dim':''}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Carta ${esc(unoSymText(c))} ${esc(UNO_COLOR_NAME[c[0]]||'coringa')}">${unoCardHTML(c)}</button>`}
  if(opts.domino){const fits=!opts.disabled&&domFits(s,c);
   return `<button class="domino${fits?' playable':''}${!fits&&!opts.disabled?' dim':''}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Pedra ${esc(c)}">${domTileHTML(c)}</button>`}
  if(opts.love)return `<button class="pcard love-card lv${(LL[c]||{}).v||''}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Carta ${esc(llLabel(c))} — ${esc(LL_DETAIL[c]?.e||'')}">${loveCardHTML(c)}</button>`;
  const inMeld=groups&&groups.idxs.has(i)?' in-meld':'';
  const isFresh=fresh.has(i)?' fresh':'';
  // v24: o selo "✓ Jogo" NÃO pode cobrir a carta — a parte visível de
  // cada carta é estreita (sobreposição de 14px) e o selo (44px) tapava o
  // valor da carta seguinte. Agora ele vive numa pílula ABAIXO da carta
  // (dentro da célula da mão), e o selo "Nova" continua dentro da carta,
  // embaixo no centro — zonas diferentes, sem colisão entre eles.
  const freshBadge=fresh.has(i)?'<span class="fresh-badge">Nova</span>':'';
  const meldTag=(groups&&groups.starts.has(i))?'<span class="meld-tag">✓ Jogo</span>':'';
  // v25: no Truco, a manilha ganha anel dourado e selo abaixo da carta
  // (ZAP na de paus, ★ Manilha nas outras). A vira não muda durante a mão,
  // então o destaque é estável nos turnos da IA e o patch da v24 mantém
  // os nós da mão. O selo vive na célula, fora do botão — nunca por cima
  // do valor da carta (lição da v24).
  const isManilha=opts.truco&&parseInt(c)===trucoManilhaRank(s.vira);
  const manCls=isManilha?' manilha'+(cardSuit(c)==='C'?' zap':''):'';
  const manTag=isManilha?(cardSuit(c)==='C'?'<span class="manilha-tag zap-tag">ZAP</span>':'<span class="manilha-tag">★ Manilha</span>'):'';
  const manAria=isManilha?(cardSuit(c)==='C'?' — manilha Zap':' — manilha'):'';
  // v24: no Truco a carta mostra a figura (Q/K/J/A); nos outros jogos de
  // baralho padrão, o valor como é ('10' é o dez, não o Valete).
  const label=opts.truco?trucoLabel(c):cardLabel(c);
  return `<span class="hand-cell"><button class="pcard std-card ${cardCls(c)}${sel}${inMeld}${isFresh}${manCls}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Carta ${esc(label)}${manAria}">${freshBadge}${stdCardHTML(c,opts.truco?trucoRank:null)}</button>${meldTag}${manTag}</span>`}).join('')}</div>`}
function cardGameV(r){
 const s=r.s||{};if(!s.hands)return '<p class="mut">Preparando o jogo…</p>';
 const parts=r.g==='uno'?unoV(r):r.g==='truco'?trucoV(r):(r.g==='buraco'||r.g==='pife'||r.g==='cacheta')?meldGameV(r):r.g==='loveletter'?loveV(r):dominoV(r);
 // v47: a vez e os oponentes vivem DENTRO da mesa — a pílula de vez sobre
 // o feltro e os assentos nos cantos (ver cornerSeatsHTML/turnPillHTML).
 // A coluna 1 é placar → (última jogada, exceto Truco) → mesa; a faixa de
 // vez (.turn-banner) e a lista de oponentes (.opponents) continuam só nos
 // jogos de tabuleiro (boardGameV).
 // v49 (regra do Rafael): NADA entre a mesa e a mão — a mão encosta na
 // mesa e mesa + mão aparecem juntas sem rolar. Rótulo de instrução, dica
 // de jogo formado e espiada vivem ABAIXO da mão; barra de ação também
 // abaixo; "Como jogar" embaixo de tudo.
 let h=`<div class="game-layout"><div class="game-col">${scoreLine(r)+(r.g==='truco'?'':lastPlayHTML(r))+parts.table}</div><div class="game-col">${parts.hand}</div></div>`;
 // v21: barra de ação (parts.bar) DEPOIS do layout — filha direta da sala,
 // para o sticky bottom funcionar (ver boardGameV).
 if(parts.bar)h+=parts.bar;
 if(s.log)h+=`<p class="mut room-log">📝 ${esc(s.log)}</p>`;
 // v35: no Truco, o "Como jogar" fica embaixo de tudo (depois do log),
 // numa gaveta ocultável — antes vivia no meio da mão.
 if(r.g==='truco')h+=helpDrawer('truco',trucoHelp(r));
 return h}
// --- UNO ---
function unoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 // Depois de comprar (s.drew), só a carta comprada pode ser jogada — regra
 // do UNO: você pode jogar a carta que acabou de comprar, se for jogável.
 const drawnIdx=s.drew?(s.hands[my]||[]).lastIndexOf(s.drewCard):-1;
 const playable=isTurn?s.hands[my].map((c,i)=>unoPlayable(c,s.top,s.color)&&(drawnIdx<0||i===drawnIdx)):[];
 const unoColorName={R:'🔴 Vermelho',G:'🟢 Verde',B:'🔵 Azul',Y:'🟡 Amarelo'}[s.color]||'—';
 const table=`<div class="table-area card-table uno-table">${cornerSeatsHTML(r)}<div class="felt">${turnPillHTML(r)}${dealGhostsHTML(r)}<div class="uno-pile"><button class="pcard uno-card uno-back" data-a="uno-draw" ${isTurn&&!s.drew?'':'disabled'} aria-label="Monte — comprar carta"><span class="uno-back-logo">UNO</span></button><span class="pcard uno-card uno-${s.top[0]==='W'?'W':s.top[0]} uno-top${LAST_PLAY&&LAST_PLAY.rid===rid&&LAST_PLAY.key==='uno-top'?' last-play':''}" aria-label="Carta da mesa">${unoCardHTML(s.top)}</span></div>${scorePanel('uno',`🎨 ${unoColorName.split(' ')[0]} · Monte ${s.deck.length}`,`<p><b>Cor atual:</b> ${unoColorName}</p><p><b>Monte:</b> ${s.deck.length} cartas</p>`)}${
  // v36: a faixa "Últimas cartas" vive DENTRO da mesa (como no Truco) —
  // antes ficava solta acima dos oponentes.
  lastCardsHTML(r)}</div></div>`;
 const hand=handHTML(r,my,{uno:true,disabled:!isTurn,drawnIdx})+`<p class="hand-label">Suas cartas — as levantadas podem ser jogadas. <button class="ghost organize-mini" data-a="organize">${ORGANIZE?'✓ Concluir organização':'↔️ Organizar mão'}</button></p>`+moveBarHTML(r)+helpDrawer('uno',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'','<p>Jogue uma carta da mesma cor, número ou símbolo da mesa — ou um coringa. Sem carta jogável, compre 1 do monte. Quem esvaziar a mão primeiro vence a rodada.</p>']);
 // v21: Comprar/Passar na barra de ação (grudada na base da tela) — antes
 // ficavam no fim da página, abaixo da mão, e sumiam quando a mão era alta.
 const bar=isTurn?`<div class="action-bar">${s.drew?'<button class="gold" data-a="uno-pass">⏭️ Passar a vez</button>':(playable.some(Boolean)?'':'<span class="mut">Sem carta jogável — compre uma carta.</span> ')+'<button data-a="uno-draw">🃏 Comprar carta</button>'}</div>`:'';
 return {table,hand,bar}}
function unoApply(s,seat,idx,color){
 const hand=s.hands[seat],card=hand[idx];if(!card)return false;
 s.drew=false;delete s.drewCard; // jogou (inclusive a carta comprada): limpa o destaque
 hand.splice(idx,1);s.top=card;s.color=color||unoColor(card)||s.color;
 if(!hand.length){ // venceu a rodada: soma as cartas de TODOS os adversários
  const pts=seatList(s).filter(x=>x!==seat).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,c)=>a+unoVal(c),0),0);s.pts[seat]=(s.pts[seat]||0)+pts;s.log='Rodada fechada! +'+pts+' pontos.';
  if(s.pts[seat]>=500){return matchEnd(s,seat)}
  Object.assign(s,nextRoundState('uno',s));s.log='Nova rodada!';return {over:false}}
 const nxt=nextSeat(s,seat);
 if(card.endsWith('+2')){drawUno(s,nxt,2);s.turn=nextSeat(s,nxt)}
 else if(card==='W4'){drawUno(s,nxt,4);s.turn=nextSeat(s,nxt)}
 else if(card.endsWith('S')){s.turn=nextSeat(s,nxt)}
 else if(card.endsWith('Rev')){s.dir=(s.dir===-1?1:-1);s.turn=seatList(s).length<=2?seat:nextSeat(s,seat)} // com 2 jogadores, inverter = jogar de novo
 else s.turn=nxt;
 return {over:false}}
function unoAiAction(s,seat,level){
 const hand=s.hands[seat],playable=hand.map((c,i)=>unoPlayable(c,s.top,s.color)?i:-1).filter(i=>i>=0);
 if(!playable.length)return {type:'draw'};
 let idx;
 if(level==='facil')idx=rnd(playable);
 else if(level==='medio'){
  const oppHand=s.hands[nextSeat(s,seat)].length;
  const scored=playable.map(i=>{let sc=unoVal(hand[i]);if(oppHand<=2&&/\+2|S|Rev/.test(hand[i]))sc+=30;if(hand[i]==='W'||hand[i]==='W4')sc-=25;return {i,sc}});
  idx=scored.sort((a,b)=>b.sc-a.sc)[0].i}
 else{const scored=playable.map(i=>{let sc=unoVal(hand[i]);if(hand[i]==='W'||hand[i]==='W4')sc-=40;if(/\+2/.test(hand[i]))sc+=20;return {i,sc}});
  idx=scored.sort((a,b)=>b.sc-a.sc)[0].i}
 const card=hand[idx];let color=null;
 if(card==='W'||card==='W4'){const counts={};hand.forEach(c=>{if(c[0]!=='W')counts[c[0]]=(counts[c[0]]||0)+1});color=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]||'R'}
 return {type:'play',idx,color}}
// --- Truco ---
// Truco Paulista — ordem das cartas comuns, da mais fraca para a mais
// forte: 4, 5, 6, 7, Q (Dama), J (Valete), K (Rei), A, 2, 3. O VALETE
// ganha da Dama (por isso 11 vem antes de 10 na lista: os valores
// internos são 11=Dama, 10=Valete). A manilha é o próximo valor da lista
// depois da vira: vira 7 → manilha Dama; vira Dama → manilha Valete;
// vira Valete → manilha Rei; vira Rei → manilha Ás.
const TRUCO_ORDER=[4,5,6,7,11,10,12,1,2,3];
function trucoStrength(card,vira){
 const r=parseInt(card),vr=parseInt(vira),man=TRUCO_ORDER[(TRUCO_ORDER.indexOf(vr)+1)%TRUCO_ORDER.length];
 // v25: desempate da manilha pelo naipe — Truco Paulista: Paus (Zap) >
 // Copas > Espadas (Espadilha) > Ouros. ANTES estava invertido (Espadas
 // era a mais forte) e a v23/v24 chegaram a fixar a ordem errada nos
 // testes (G5/D12) — corrigido aqui e lá. Sem essa correção, mostrar
 // "K♣ Zap" na mesa seria mentira: o Zap perderia para a manilha de
 // espadas. A ordem Dama/Valete em TRUCO_ORDER também foi corrigida
 // (Valete ganha da Dama — ver o comentário de TRUCO_ORDER).
 const suitV={C:4,H:3,S:2,D:1}[card.slice(-1)]||0;
 if(r===man)return 100+suitV;
 return TRUCO_ORDER.indexOf(r)+1}
function trucoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const n=seatList(s).length,teamGame=n>2;
 // v24: a manilha também é exibida com o nome da figura (Q/K/J/A), não o número interno.
 const manilha=TRUCO_ORDER[(TRUCO_ORDER.indexOf(parseInt(s.vira))+1)%TRUCO_ORDER.length];
 // v35: vira pequena acima da mesa, só para informar; a mesa é única no
 // centro — cartas na mesa + últimas jogadas são a mesma coisa.
 // v47: a mesa é o feltro com os cantos (cornerSeatsHTML) e a pílula de vez
 // (turnPillHTML); o pedido de truco aparece na pílula, não mais numa faixa
 // solta — e o botão "Responder" abre o modal com placar, tempo e mesa.
 const table=`<div class="table-area card-table truco-table">${cornerSeatsHTML(r)}<div class="felt">${turnPillHTML(r)}${dealGhostsHTML(r)}<p class="vira-mini">🃏 Vira: <span class="pcard std-card ${cardCls(s.vira)} mini">${stdCardHTML(s.vira,trucoRank)}</span> <small>Manilha: ${TRUCO_FACE[manilha]||manilha}</small></p><div class="truco-mesa">${trucoMesaHTML(r)}</div></div></div>`;
 // v35: Pedir/Aceitar/Correr num botão pequeno à direita da mão (não mais
 // na barra grudada embaixo). Na mão de onze (11 a 11, vale 3) não há pedido.
 // v47: o botão continua pequeno (.truco-mini) mas VERDE, cor da mesa; o
 // "Responder" abre o modal de truco com o contexto da rodada (placar,
 // tempo e cartas já jogadas) e a opção de pedir SEIS.
 // v50: os pedidos alternam — se a MINHA dupla fez o último pedido, o
 // botão some: quem pode levantar é quem aceitou, não quem pediu.
 const next=trucoNextStake(s.stake);
 const callName=trucoCallName(next).charAt(0)+trucoCallName(next).slice(1).toLowerCase();
 const callBtn=(isTurn&&!s.trucoPending&&s.stake<12&&!isMaoDeOnze(s)&&s.lastRaiseTeam!==teamOf(my))?`<button class="truco-mini" data-a="truco-call">📣 ${callName} · vale ${next}</button>`:'';
 const respBtns=(s.trucoPending&&my&&teamOf(my)!==teamOf(s.trucoPending.by))?`<button class="truco-mini" data-a="truco-respond">📣 Responder</button><button class="truco-mini" data-a="truco-accept">Aceitar</button><button class="truco-mini ghost" data-a="truco-decline">Correr</button>`:'';
 const hand=`<div class="hand-row">${handHTML(r,my,{disabled:!isTurn||!!s.trucoPending,truco:true})}<span class="hand-side">${callBtn}${respBtns}</span></div>`;
 return {table,hand,bar:''}}
// --- v35: mesa única do Truco — as cartas na mesa agora + as últimas
// jogadas, sem duplicar, em ordem cronológica, no centro da tela. Antes,
// a mesa (só a vaza atual) e a faixa "Últimas cartas" eram duas coisas
// separadas; agora são uma só. As cartas da mesa vêm do estado (sempre
// visíveis, mesmo ao entrar no meio da mão); as antigas vêm do LAST_CARDS
// local (60s, como a faixa da v33).
function trucoMesaHTML(r){
 const s=r.s,now=Date.now();
 const onTable=Object.keys(s.table||{}).filter(x=>s.table[x]).map(x=>({who:x,card:s.table[x],kind:'std'}));
 // v36: só as cartas DA MÃO ATUAL (ver lastCardsHTML) — a mesa da mão
 // nova não abre com as cartas da mão anterior.
 const recent=(LAST_CARDS||[]).filter(e=>e.rid===rid&&e.g===r.g&&now-e.ts<60000&&(e.hand==null||e.hand===(s.handNo||1))&&!onTable.some(t=>t.who===e.who&&t.card===e.card));
 const list=[...recent,...onTable].slice(-4);
 if(!list.length)return '<p class="mut">Mesa vazia — jogue uma carta.</p>';
 return list.map(e=>{
  const nm=esc(shortSeatName(r,e.who)||'—');
  return `<span class="last-card"><span class="pcard std-card ${cardCls(e.card)} mini">${stdCardHTML(e.card,trucoRank)}</span><small>${nm}</small></span>`}).join('')}
// --- v35: conteúdo do "Como jogar" do Truco (agora embaixo de tudo, no
// fim da sala — ver cardGameV; antes vivia no meio da mão).
function trucoHelp(r){
 const s=r.s,teamGame=seatList(s).length>2;
 return [hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',teamGame?'<p>Duplas: p1+p3 (A) contra p2+p4 (B) — a vaza é da dupla.</p>':'','<p>Jogue a carta mais forte para levar a vaza. Leve 2 vazas para levar a mão. A manilha é a carta acima da vira.</p>','<p><b>Força das cartas:</b> manilhas (Zap ♣ > ♥ > ♠ > ♦) > 3 > 2 > A > K > J > Q > 7 > 6 > 5 > 4 — sem o valor da manilha nessa mão.</p>']}
function trucoResolveRound(s,nameOf){
 const playedSeats=Object.keys(s.table||{});
 if(playedSeats.some(x=>!s.table[x]))return; // ainda faltam cartas na vaza
 let best=null,bestStr=-1,tie=false;
 for(const seat of playedSeats){const st=trucoStrength(s.table[seat],s.vira);if(st>bestStr){bestStr=st;best=seat;tie=false}else if(st===bestStr)tie=true}
 const w=tie?null:best;
 if(w){s.roundWins[w]=(s.roundWins[w]||0)+1;s.first=w}
 // v34: mensagem da vaza — quem ganhou, com qual carta, e qual vaza
 // (1ª/2ª/3ª). O flash mostra por 3s e o log fica no rodapé da mesa.
 // nameOf é opcional (testes chamam sem ele): sem nome, usa a chave do assento.
 const label=seat=>{try{const n=nameOf&&nameOf(seat);if(n)return n}catch(e){} const k=s[seat]||seat;return isAiKey(k)?'IA':String(k).charAt(0).toUpperCase()+String(k).slice(1)};
 const n=s.roundNo||1,ord=n===1?'1ª':n===2?'2ª':'3ª';
 let trickMsg;
 if(tie)trickMsg=ord+' vaza empatada — ninguém levou.';
 else{const opp=playedSeats.filter(x=>teamOf(x)!==teamOf(best)).map(x=>s.table[x]).filter(Boolean).sort((a,b)=>trucoStrength(b,s.vira)-trucoStrength(a,s.vira))[0];
  trickMsg=ord+' vaza de '+label(best)+'! '+trucoLabel(s.table[best])+' ganhou de '+(opp?trucoLabel(opp):'—')+'.'}
 s.log=trickMsg;
 // v35: registra quem levou a vaza (1ª/2ª/3ª) para o placar de vazas.
 if(!s.trickWins||typeof s.trickWins!=='object')s.trickWins={};
 s.trickWins[n]=w||'tie';
 // v33: guarda a vaza resolvida antes de limpar a mesa — a carta que
 // fechou a vaza (muitas vezes a da IA) não pode sumir sem ser vista.
 s.lastTable={...s.table};
 s.table={};playedSeats.forEach(x=>{s.table[x]=''});s.roundNo=(s.roundNo||1)+1;
 const teamWins=t=>teamSeats(s,t).reduce((a,x)=>a+(s.roundWins[x]||0),0);
 const wA=teamWins('A'),wB=teamWins('B');
 if(wA>=2||wB>=2||s.roundNo>3){
  const winSeat=wA===wB?s.first:(wA>wB?teamSeats(s,'A')[0]:teamSeats(s,'B')[0]);
  addPts(s,winSeat,s.stake,'truco');
  // v34: a mensagem da vaza que fechou a mão não se perde — ela abre o
  // resumo da mão vencida (antes, "Nova mão!" apagava o resultado da vaza).
  // O stake é capturado antes do Object.assign: a próxima mão nasce com
  // stake 1 e leria "+1 ponto(s)" no lugar do valor real da mão.
  const stake=s.stake;
  if(teamPts(s,teamOf(winSeat))>=12){s.phase='over';s._winner=winSeat;s.log=trickMsg+' — Mão vencida! +'+stake+' ponto(s).';return}
  Object.assign(s,nextRoundState('truco',s));s.log=trickMsg+' — Mão vencida! +'+stake+' ponto(s). Nova mão!';return}
 s.turn=w||s.first}
function trucoAiAction(s,seat,level){
 const hand=s.hands[seat];
 if(level==='facil')return {type:'play',idx:Math.floor(Math.random()*hand.length)};
 const scored=hand.map((c,i)=>({i,sc:trucoStrength(c,s.vira)}));
 if(level==='medio')return {type:'play',idx:scored.sort((a,b)=>b.sc-a.sc)[0].i};
 // difícil: joga a menor carta que ganha da mesa, ou a menor carta se não der
 const played=Object.entries(s.table||{}).filter(([x,c])=>c&&teamOf(x)!==teamOf(seat)).map(([,c])=>c);
 const opp=played.length?played.sort((a,b)=>trucoStrength(b,s.vira)-trucoStrength(a,s.vira))[0]:null;
 if(opp){const os=trucoStrength(opp,s.vira);const win=scored.filter(x=>x.sc>os).sort((a,b)=>a.sc-b.sc);if(win.length)return {type:'play',idx:win[0].i}}
 return {type:'play',idx:scored.sort((a,b)=>a.sc-b.sc)[0].i}}

// --- Buraco / Pife / Cacheta (jogos de comprar, baixar e descartar) ---
function meldGameV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const g=r.g;
 const steps=g==='buraco'
  ?`<div class="steps"><span class="step${!s.drawn?' on':''}">1 · Comprar</span><span class="step${s.drawn?' on':''}">2 · Baixar jogo</span><span class="step${s.drawn?' on':''}">3 · Descartar</span></div>`
  :`<div class="steps"><span class="step${!s.drawn?' on':''}">1 · Comprar</span><span class="step${s.drawn?' on':''}">2 · Descartar</span><span class="step${s.drawn?' on':''}">3 · Bater (automático)</span></div>`;
 // v47: o monte vira uma pilha de versos NA mesa (não só texto no painel).
 const deckStack=`<span class="deck-stack" title="Monte — ${s.deck.length} cartas">${cardBackHTML('mini')}${cardBackHTML('mini')}${cardBackHTML('mini')}<b>${s.deck.length}</b></span>`;
 const table=`<div class="table-area card-table">${cornerSeatsHTML(r)}<div class="felt">${turnPillHTML(r)}${dealGhostsHTML(r)}<div class="felt-top">${deckStack}${scorePanel(g,`🃏 Monte ${s.deck.length}`,`<p><b>Monte:</b> ${s.deck.length} cartas</p><p><b>Descarte:</b> ${s.discard.length} carta(s)</p>`)}</div>${steps}<p><b>Descarte:</b> ${s.discard.length?`<span class="pcard std-card ${cardCls(s.discard[s.discard.length-1])} mini${LAST_PLAY&&LAST_PLAY.key==='discard'?' last-play':''}">${stdCardHTML(s.discard[s.discard.length-1])}</span>`:'—'}</p>`+
 (g==='buraco'?seatList(s).map(x=>{const ms=s.melds?.[x]||[];const mine=x===my&&isTurn&&s.drawn;
  const body=ms.length?ms.map((m,i)=>mine?`<button class="meld-chip" data-a="meld-add" data-m="${i}">${m.map(cardLabel).join(' ')}</button>`:`<span class="meld-chip">${m.map(cardLabel).join(' ')}</span>`).join(' '):'nenhum';
  return `<p class="melds"><b>Jogos na mesa — ${esc(seatName(r,x))}:</b> ${body}</p>`}).join(''):'')+
 // v36: a faixa "Últimas cartas" vive DENTRO da mesa (como no Truco) —
 // antes ficava solta acima dos oponentes.
 `${lastCardsHTML(r)}</div></div>`;
 const groups=meldGroups(s.hands[my]||[],g);
 const meldNote=groups.starts.size?`<p class="meld-note">✨ Você já tem ${groups.starts.size} jogo(s) formado(s) na mão${g==='buraco'?' — selecione as cartas e toque em Baixar jogo.':' — descarte uma carta para bater!'}</p>`:'';
 const hand=handHTML(r,my,{act:'sel-card',disabled:false,meldGroups:groups})+`<p class="hand-label">${!s.drawn?'Toque numa carta do monte ou do descarte para comprar.':'Toque nas cartas para selecionar.'}</p>`+`${meldNote}`+moveBarHTML(r)+helpDrawer(g,[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>💡 Toque numa carta para selecionar; <b>segure e arraste</b> uma carta para movê-la (ou use ← → com 1 carta selecionada). A ordem fica guardada.</p>`,(isTurn&&s.drawn)?`<p>${g==='buraco'?'Baixe jogos com 3 ou mais cartas (trinca ou sequência do mesmo naipe). Se sua mão esvaziar, você bate.':`Para bater, descarte uma carta e deixe a mão formando ${g==='pife'?'3 jogos de 3 cartas':'jogos de 3 ou 4 cartas'} — a batida acontece na hora.`}</p>`:'',g==='buraco'?'<p>Para aumentar um jogo seu: selecione 1 carta na mão e toque no jogo na mesa.</p>':'']);
 // v21: Comprar / Baixar / Descartar na barra de ação (sempre visível).
 // As duas fileiras são excludentes (antes ou depois de comprar), então só
 // existe uma barra por vez.
 const bar=!isTurn?'':!s.drawn?`<div class="action-bar"><button data-a="meld-draw" data-src="deck">🃏 Comprar do monte</button><button data-a="meld-draw" data-src="discard">Comprar do descarte</button>${g==='buraco'&&s.discard.length>=2?`<button data-a="meld-draw" data-src="pile">🗑️ Descarte todo (${s.discard.length})</button>`:''}</div>`:`<div class="action-bar">${g==='buraco'?`<button data-a="meld-down">Baixar jogo selecionado</button>`:''}<button data-a="meld-discard">Descartar selecionada</button></div>`;
 return {table,hand,bar}}
// Quão útil é a carta idx para formar jogos futuros (trinca ou sequência).
function meldUsefulness(hand,idx){
 const c=hand[idx];
 if(c==='JK')return 99; // coringa serve em qualquer jogo: quase nunca descarte
 const r=cardRank(c),s=cardSuit(c),v=RANK_VAL[r];let u=0;
 hand.forEach((o,j)=>{if(j===idx)return;
  if(o==='JK'){u+=2;return}
  if(cardRank(o)===r)u+=3;
  else if(cardSuit(o)===s&&Math.abs(RANK_VAL[cardRank(o)]-v)<=2)u+=2;});
 return u}
// Descarta a carta menos útil para os jogos (desempate: a de maior valor).
function meldBestDiscard(hand){let best=0,bu=99,bv=-1;hand.forEach((c,i)=>{const u=meldUsefulness(hand,i),v=buracoVal(c);if(u<bu||(u===bu&&v>bv)){bu=u;bv=v;best=i}});return best}
// A carta completa algum jogo com 2 cartas da mão?
function meldCompletesWith(hand,card){for(let i=0;i<hand.length;i++)for(let j=i+1;j<hand.length;j++){if(isMeld([hand[i],hand[j],card]))return true}return false}
function meldAiAction(s,seat,level,g){
 // Retorna ação da IA: {type:'draw',src} | {type:'meld',idxs} | {type:'discard',idx} | {type:'knock'}
 if(!s.drawn){
  if(g==='buraco'){
   const top=s.discard[s.discard.length-1];
   if(top&&meldCompletesWith(s.hands[seat],top))return {type:'draw',src:'discard'};
   // Travou sem jogo: comprar o descarte todo injeta cartas novas e destrava.
   if(s.discard.length>=5&&level!=='facil')return {type:'draw',src:'pile'};
   if(s.discard.length>=3&&level==='facil'&&Math.random()<0.25)return {type:'draw',src:'pile'};
  }
  // Pife/Cacheta (v11): médio/difícil pega o descarte quando ele completa
  // um jogo com 2 cartas da mão; senão, compra do monte. Fácil é aleatório.
  if((g==='pife'||g==='cacheta')&&level!=='facil'){
   const top=s.discard[s.discard.length-1];
   if(top&&meldCompletesWith(s.hands[seat],top))return {type:'draw',src:'discard'};
   return {type:'draw',src:'deck'}}
  return {type:'draw',src:Math.random()<0.7?'deck':'discard'}}
 const hand=s.hands[seat];
 if(g==='buraco'){
  // Baixa o primeiro jogo válido que encontrar (médio/difícil: o maior, até 6 cartas).
  for(let n=Math.min(hand.length,6);n>=3;n--){const idx=[...Array(hand.length).keys()];
   const gen=(st,cur)=>{if(cur.length===n){if(isMeld(cur.map(i=>hand[i])))return cur;return null}for(let i=st;i<hand.length;i++){const r=gen(i+1,[...cur,i]);if(r)return r}return null};
   const found=gen(0,[]);if(found)return {type:'meld',idxs:found}}
  // Aumentar jogo na mesa: carta que estende um jogo próprio sai da mão.
  for(let i=0;i<hand.length;i++)for(let m=0;m<(s.melds[seat]||[]).length;m++)
   if(isMeld([...s.melds[seat][m],hand[i]]))return {type:'add',idx:i,meldIdx:m};
  if(!hand.length)return {type:'knock'};
  let idx=0;if(level!=='facil'){idx=meldBestDiscard(hand)}
  return {type:'discard',idx}}
 if(g==='pife'||g==='cacheta'){
  const allowed=g==='pife'?[3]:[3,4];
  // A batida acontece no descarte (v9): com a mão cheia é impossível fechar
  // os jogos. A IA procura um descarte que deixe a mão fechando os jogos.
  if(level!=='facil'){for(let i=0;i<hand.length;i++){const rest=hand.filter((_,j)=>j!==i);if(canPartition(rest,allowed))return {type:'discard',idx:i}}}
  else if(Math.random()<0.3){for(let i=0;i<hand.length;i++){const rest=hand.filter((_,j)=>j!==i);if(canPartition(rest,allowed))return {type:'discard',idx:i}}}
  // Descartar a carta menos útil para os jogos (v11): descartar a de menor
  // valor destruía sequências e a IA nunca fechava a mão — o monte
  // reembaralhava para sempre sem ninguém bater.
  let idx=0;if(level!=='facil'){idx=meldBestDiscard(hand)}
  return {type:'discard',idx}}
 return {type:'discard',idx:0}}
// Limite de reembaralhamentos do monte no Buraco (segurança contra rodada infinita):
// 3 com 2 jogadores, 8 com 4 (o monte é menor e gira mais rápido).
function buracoReshuffleCap(s){return seatList(s).length>2?8:3}
function buracoDeckEnd(s){ // monte esgotado sem batida: contam-se os jogos menos as cartas na mão
 const net=t=>{const ms=teamSeats(s,t).reduce((a,x)=>(s.melds[x]||[]).flat().reduce((b,c)=>b+buracoVal(c),0),0);
  const hs=teamSeats(s,t).reduce((a,x)=>(s.hands[x]||[]).reduce((b,c)=>b+buracoVal(c),0),0);return ms-hs};
 const nA=net('A'),nB=net('B');
 if(nA>0)addPts(s,teamSeats(s,'A')[0],nA,'buraco');
 if(nB>0)addPts(s,teamSeats(s,'B')[0],nB,'buraco');
 s.log='Monte esgotado sem batida: contam-se os jogos baixados menos as cartas na mão.';
 if(teamPts(s,'A')>=500||teamPts(s,'B')>=500)return matchEnd(s,teamPts(s,'A')>=teamPts(s,'B')?teamSeats(s,'A')[0]:teamSeats(s,'B')[0]);
 Object.assign(s,nextRoundState('buraco',s));return {over:false}}
// Monte esgotado sem batida no Pife/Cacheta (v11): a rodada termina sem
// pontos e começa outra — segurança contra rodada infinita.
function meldDeckEnd(s,g){
 s.log='Monte esgotado sem batida — rodada sem pontos.';
 Object.assign(s,nextRoundState(g,s));s.reshuffles=0;return {over:false}}
function meldApply(s,seat,act,g){
 const hand=s.hands[seat];
 const oppTeamSum=()=>seatList(s).filter(x=>teamOf(x)!==teamOf(seat)).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,c)=>a+buracoVal(c),0),0);
 if(act.type==='draw'){
  // Buraco: comprar o lixo todo (regra autêntica) — destrava a mão sem jogo.
  if(act.src==='pile'&&g==='buraco'&&s.discard.length){hand.push(...s.discard.splice(0));s.drawn=true;return {over:false}}
  reshuffleDiscard(s);
  // Segurança: monte reembaralhado demais sem batida — a rodada termina contando os jogos.
  if(g==='buraco'&&(s.reshuffles||0)>=buracoReshuffleCap(s))return buracoDeckEnd(s);
  // Pife/Cacheta (v11): mesmo teto — sem ele, uma rodada sem batida
  // reembaralhava o monte para sempre.
  if((g==='pife'||g==='cacheta')&&(s.reshuffles||0)>=buracoReshuffleCap(s))return meldDeckEnd(s,g);
  if(act.src==='discard'&&s.discard.length)hand.push(s.discard.pop());
  else if(s.deck.length)hand.push(s.deck.pop());
  else if(g==='buraco'&&s.discard.length<=1)return buracoDeckEnd(s); // nada para comprar
  s.drawn=true;return {over:false}}
 if(act.type==='meld'){
  if(g!=='buraco')return {over:false,err:'Neste jogo não se baixa jogo na mesa — forme a mão e descarte para bater.'};
  if(!s.melds)s.melds={};seatList(s).forEach(x=>{if(!s.melds[x])s.melds[x]=[]});
  const cards=act.idxs.map(i=>hand[i]);if(!isMeld(cards))return {over:false,err:'Esse não é um jogo válido.'};
  s.melds[seat].push(cards);s.hands[seat]=hand.filter((_,i)=>!act.idxs.includes(i));
  if(!s.hands[seat].length){ // bateu
   const pts=100+oppTeamSum();addPts(s,seat,pts,'buraco');s.log='Bateu! +'+pts+' pontos.';
   if(teamPts(s,teamOf(seat))>=500)return matchEnd(s,seat);
   Object.assign(s,nextRoundState('buraco',s));return {over:false}}
  return {over:false}}
 if(act.type==='add'){
  // Buraco: aumentar um jogo já baixado na mesa (regra autêntica).
  if(g!=='buraco')return {over:false,err:'Só no Buraco se aumenta jogo na mesa.'};
  const meld=s.melds?.[seat]?.[act.meldIdx];if(!meld)return {over:false,err:'Jogo inválido.'};
  const card=hand[act.idx];if(!card)return {over:false,err:'Carta inválida.'};
  if(!isMeld([...meld,card]))return {over:false,err:'Essa carta não aumenta esse jogo.'};
  meld.push(card);s.hands[seat]=hand.filter((_,i)=>i!==act.idx);
  if(!s.hands[seat].length){ // bateu ao esvaziar a mão aumentando o jogo
   const pts=100+oppTeamSum();addPts(s,seat,pts,'buraco');s.log='Bateu! +'+pts+' pontos.';
   if(teamPts(s,teamOf(seat))>=500)return matchEnd(s,seat);
   Object.assign(s,nextRoundState('buraco',s));return {over:false}}
  return {over:false}}
 if(act.type==='discard'){
  const card=hand.splice(act.idx,1)[0];if(!card)return {over:false};
  s.discard.push(card);s.drawn=false;
  if(g==='pife'||g==='cacheta'){
   const allowed=g==='pife'?[3]:[3,4];
   if(canPartition(hand,allowed)){
    s.pts[seat]=(s.pts[seat]||0)+1;s.log='Bateu! A mão fechou os jogos. +1 rodada.';
    if(s.pts[seat]>=3)return matchEnd(s,seat);
    Object.assign(s,nextRoundState(g,s));return {over:false}}}
  if(!hand.length&&g==='buraco'){const pts=100+oppTeamSum();addPts(s,seat,pts,'buraco');
   if(teamPts(s,teamOf(seat))>=500)return matchEnd(s,seat);
   Object.assign(s,nextRoundState('buraco',s));return {over:false}}
  s.turn=nextSeat(s,seat);return {over:false}}
 if(act.type==='knock'){
  const allowed=g==='pife'?[3]:[3,4];
  if(!canPartition(hand,allowed))return {over:false,err:'Sua mão ainda não forma os jogos para bater.'};
  s.pts[seat]=(s.pts[seat]||0)+1;s.log='Bateu! +1 rodada.';
  if(s.pts[seat]>=3)return matchEnd(s,seat);
  Object.assign(s,nextRoundState(g,s));return {over:false}}
 return {over:false}}
// --- Love Letter ---
const LL={G:{n:'Guarda',v:1},P:{n:'Padre',v:2},B:{n:'Barão',v:3},H:{n:'Aia',v:4},Pr:{n:'Príncipe',v:5},K:{n:'Rei',v:6},C:{n:'Condessa',v:7},Prs:{n:'Princesa',v:8}};
function llName(c){return LL[c]?.n||c}
function llLabel(c){return LL[c]?LL[c].v+' '+LL[c].n:c}
function loveV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 // v48: os descartes são cartas DE VERDADE na mesa (antes eram etiquetas
 // de texto "ll-chip"). Cada pilha fica na linha do jogador que jogou, com
 // o nome e as marcas dele (vez, Aia, eliminado, carta na mão). A carta
 // ENCOLHE conforme a pilha cresce (3 faixas: até 3, até 6, 7+) e o leque
 // sobrepõe as cartas, para a pilha caber na mesa sem cobrir nada — a
 // carta mais recente fica sempre por cima e visível, e o total aparece
 // no selo ×N. Tocar na pilha (ou no botão "Ver descartes") abre a tela
 // cheia com as cartas grandes.
 const rows=seatList(s).map(x=>{
  const alive=s.alive?.[x]!==false;
  const cards=s.discards?.[x]||[];
  const tier=cards.length<=3?1:cards.length<=6?2:3;
  const pile=cards.length?`<span class="ll-pile ll-pile-t${tier}" data-a="love-discards" title="Toque para ver os descartes em tela cheia">${cards.map((c,ci)=>`<span class="pcard love-card lv${(LL[c]||{}).v||''}${LAST_PLAY&&LAST_PLAY.key==='love:'+x&&ci===cards.length-1?' last-play':''}">${loveCardHTML(c)}</span>`).join('')}</span>`:'<span class="mut">—</span>';
  return `<div class="ll-row${alive?'':' ll-dead'}${x===s.turn?' ll-turn-row':''}"><span class="ll-who"><b>${esc(seatName(r,x))}</b>${x===s.turn?'<span class="ll-turn">● vez</span>':''}${s.prot?.[x]?'<span class="ll-prot">🛡️ Aia</span>':''}${alive?'':'<span class="ll-dead-tag">eliminado</span>'}${alive?'<span class="ll-hand">🃏 1 carta</span>':''}${cards.length?`<span class="ll-count">×${cards.length}</span>`:''}</span>${pile}</div>`}).join('');
 // v36: a faixa "Últimas cartas" vive DENTRO da mesa (como no Truco).
 // v47: o monte também aparece como pilha de versos na mesa.
 const deckStack=`<span class="deck-stack" title="Monte — ${s.deck.length} cartas">${cardBackHTML('mini')}${cardBackHTML('mini')}${cardBackHTML('mini')}<b>${s.deck.length}</b></span>`;
 const table=`<div class="table-area card-table">${cornerSeatsHTML(r)}<div class="felt">${turnPillHTML(r)}${dealGhostsHTML(r)}<div class="felt-top">${deckStack}${scorePanel('loveletter',`🃏 Monte ${s.deck.length}`,`<p><b>Monte:</b> ${s.deck.length} carta(s)</p><p><b>Oculta:</b> 1 carta fora do jogo</p>`)}</div><p class="mut">Descartes de cada jogador: <button class="ghost" data-a="love-discards">🔍 Ver descartes</button></p>${rows}${lastCardsHTML(r)}</div></div>`;
 const peek=(s.peek&&s.peek.by===my)?`<p class="peek-banner">🔍 Você espiou com o Padre: <b>${esc(llLabel(s.peek.card))}</b> na mão de ${esc(seatName(r,s.peek.target))}.</p>`:'';
 const hand=handHTML(r,my,{love:true,act:'love-preview',disabled:false})+`<p class="hand-label">${isTurn?'Sua vez — toque numa carta para ver a ação dela e jogar.':'Aguarde sua vez — toque numa carta para ver a ação dela.'}</p>`+peek+helpDrawer('loveletter',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'','<p>Na sua vez, compre 1 e jogue 1 seguindo o efeito. Você escolhe o alvo entre os jogadores vivos — quem está protegido pela Aia não pode ser alvo. Toque numa carta para ver a ação dela antes de jogar.</p>']);
 return {table,hand}}
// v48: corpo do modal de descartes em tela cheia — todas as cartas jogadas,
// por jogador, GRANDES (tamanho da mão: 88×128, com número, nome e efeito),
// na ordem em que foram jogadas. Só leitura: não joga nem muda nada.
function loveDiscardsDlgHTML(r){
 const s=r.s||{};
 const secs=seatList(s).map(x=>{
  const cards=s.discards?.[x]||[];
  const alive=s.alive?.[x]!==false;
  const head=`<h3>${esc(seatName(r,x))}${x===s.turn?' ● vez':''}${s.prot?.[x]?' 🛡️ Aia':''}${alive?'':' (eliminado)'}</h3>`;
  const body=cards.length
   ?`<div class="love-full-grid">${cards.map(c=>{const m=LL[c]||{n:c,v:'?'};return `<span class="pcard love-card lv${m.v}">${loveCardHTML(c)}</span>`}).join('')}</div>`
   :'<p class="mut">Nenhuma carta jogada ainda.</p>';
  return head+body}).join('');
 return `<div class="love-discards-full">${secs||'<p class="mut">Nenhum descarte ainda.</p>'}</div>`}
function loveEndRound(s,winnerSeat,reason){
 s.pts[winnerSeat]=(s.pts[winnerSeat]||0)+1;s.log=reason;
 if(s.pts[winnerSeat]>=4)return matchEnd(s,winnerSeat);
 Object.assign(s,nextRoundState('loveletter',s));return {over:false}}
function loveEndTie(s,reason){ // empate na carta maior: rodada sem pontos
 s.log=reason;Object.assign(s,nextRoundState('loveletter',s));return {over:false}}
function loveCompareEnd(s){ // monte acabou: maior carta entre os vivos vence
 const alive=aliveList(s).filter(x=>(s.hands[x]||[]).length);
 if(!alive.length)return loveEndTie(s,'Monte acabou e ninguém tem carta — rodada sem pontos.');
 let best=0;alive.forEach(x=>{best=Math.max(best,LL[s.hands[x][0]]?.v||0)});
 const winners=alive.filter(x=>(LL[s.hands[x][0]]?.v||0)===best);
 if(winners.length!==1)return loveEndTie(s,'Monte acabou e empatou na carta maior — rodada sem pontos.');
 return loveEndRound(s,winners[0],'Monte acabou: carta maior venceu a rodada.')}
function lovePlay(s,seat,idx,guess,target){
 const hand=s.hands[seat],card=hand[idx];if(!card)return {over:false,err:'Carta inválida.'};
 // v22: o alvo é escolhido por quem joga (modal na UI, heurística na IA).
 // Sem alvo informado (compat.: chamadas antigas), usa o próximo jogador
 // vivo; alvo morto, protegido ou a si mesmo também recai no próximo vivo
 // — a proteção da Aia continua valendo no efeito.
 const opp=(target&&target!==seat&&aliveList(s).includes(target))?target:nextAliveSeat(s,seat);
 if((card==='K'||card==='Pr')&&hand.includes('C'))return {over:false,err:'Com a Condessa na mão, você é obrigado a jogá-la.'};
 hand.splice(idx,1);s.discards[seat].push(card);
 if(card==='Prs'){s.alive[seat]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'A Princesa foi descartada e só resta 1 jogador vivo!');s.turn=nextAliveSeat(s,seat);if(!s.deck.length)return loveCompareEnd(s);s.hands[s.turn].push(s.deck.pop());return {over:false}}
 if(s.prot[opp]&&['G','P','B','Pr','K'].includes(card)){s.log='O jogador está protegido pela Aia. Efeito sem alvo.'}
 else if(card==='G'){if(guess&&s.hands[opp][0]===guess){s.alive[opp]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'A Guarda adivinhou a carta e eliminou o último rival!');s.log='A Guarda adivinhou a carta do rival!'}
  else s.log='A Guarda errou o palpite.'}
 else if(card==='P'){const seen=s.hands[opp][0];if(seen){s.peek={by:seat,card:seen,target:opp};s.log='O Padre espiou a mão do rival (só quem jogou vê a carta).'}else s.log='O Padre espiou, mas o rival não tem carta.'}
 else if(card==='B'){const a=LL[s.hands[seat][0]].v,b=LL[s.hands[opp][0]].v;
  if(a>b){s.alive[opp]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'O Barão comparou: sua carta é maior e só resta você!');s.log='O Barão comparou: sua carta é maior!'}
  else if(b>a){s.alive[seat]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'O Barão comparou: a carta do rival é maior!');s.log='O Barão comparou: a carta do rival é maior.'}
  else s.log='O Barão comparou e empatou.'}
 else if(card==='H'){s.prot[seat]=true;s.log='Aia: você está protegido até sua próxima vez.'}
 else if(card==='Pr'){const dc=s.hands[opp].splice(0,1)[0];if(dc)s.discards[opp].push(dc);
  if(dc==='Prs'){s.alive[opp]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'O Príncipe fez o rival descartar a Princesa!');s.log='O Príncipe fez o rival descartar a Princesa!'}
  else if(s.deck.length){s.hands[opp].push(s.deck.pop());s.log='O Príncipe fez o rival trocar de carta.'}
  else if(!s.hands[opp].length){s.alive[opp]=false;const alive=aliveList(s);if(alive.length===1)return loveEndRound(s,alive[0],'O Príncipe fez o rival descartar e não há mais cartas no monte.');s.log='O Príncipe fez o rival descartar e o monte acabou.'}
  else s.log='O Príncipe fez o rival trocar de carta.'}
 else if(card==='K'){const tmp=s.hands[seat];s.hands[seat]=s.hands[opp];s.hands[opp]=tmp;s.log='O Rei trocou as mãos.'}
 s.prot[seat]=card==='H'?true:false;
 s.turn=nextAliveSeat(s,seat);
 if(aliveList(s).length<=1)return loveEndRound(s,aliveList(s)[0],'Só resta 1 jogador vivo!');
 if(!s.deck.length)return loveCompareEnd(s);
 s.hands[s.turn].push(s.deck.pop());
 return {over:false}}
function loveAiAction(s,seat,level){
 const hand=s.hands[seat];
 // Nunca joga a Princesa se tiver outra carta; Condessa obrigatória com Rei/Príncipe.
 let choices=hand.map((c,i)=>i).filter(i=>hand[i]!=='Prs');
 if(!choices.length)choices=[0];
 // v22: a IA também escolhe o alvo — prefere o líder em fichas, ou o alvo
 // cuja mão ela espiou com o Padre, quando a carta depende de saber a mão.
 const targets=aliveList(s).filter(x=>x!==seat&&!s.prot?.[x]);
 function pickTarget(preferKnown){
  if(!targets.length)return nextAliveSeat(s,seat);
  if(preferKnown&&s.peek?.by===seat&&targets.includes(s.peek.target))return s.peek.target;
  const byPts=[...targets].sort((a,b)=>(s.pts?.[b]||0)-(s.pts?.[a]||0));
  return level==='facil'?rnd(targets):byPts[0]}
 if(hand.includes('C')&&(hand.includes('K')||hand.includes('Pr')))return {type:'play',idx:hand.indexOf('C'),target:pickTarget(false)};
 if(level==='facil')return {type:'play',idx:rnd(choices),target:pickTarget(false)};
 // Médio/difícil: Barão se a outra carta for alta, Guarda com palpite provável, Príncipe se o rival pode ter Princesa.
 const other=hand.find(c=>c!=='B');
 if(hand.includes('B')&&other&&LL[other].v>=5)return {type:'play',idx:hand.indexOf('B'),target:pickTarget(true)}
 if(hand.includes('G')){const t=pickTarget(true);const guess=(s.peek?.by===seat&&s.peek.target===t)?s.peek.card:(level==='dificil'?'Prs':rnd(['P','B','H','Pr','K']));return {type:'play',idx:hand.indexOf('G'),guess,target:t}}
 if(hand.includes('Pr'))return {type:'play',idx:hand.indexOf('Pr'),target:pickTarget(false)};
 if(hand.includes('K')&&LL[hand.find(c=>c!=='K')||'G'].v<4)return {type:'play',idx:hand.indexOf('K'),target:pickTarget(false)};
 const sorted=choices.map(i=>({i,v:LL[hand[i]].v})).sort((a,b)=>level==='dificil'?a.v-b.v:b.v-a.v);
 return {type:'play',idx:sorted[0].i,target:pickTarget(false)}}
// --- Dominó ---
function domPips(t){const [a,b]=t.split('-').map(Number);return a+b}
function domFits(s,tile){if(!s.board.length)return true;const [a,b]=tile.split('-').map(Number);return a===s.ends.l||b===s.ends.l||a===s.ends.r||b===s.ends.r}
// Regra clássica (v14): o trem fica guardado em ORDEM ESPACIAL, cada pedra
// orientada "esquerda-direita" (a = valor da esquerda, b = valor da
// direita). Jogar na esquerda usa unshift, na direita push — antes, tudo
// ia para o fim do array (ordem de jogo) e o trem na mesa não era o trem
// de verdade. As pontas abertas são os valores externos do trem.
function domPlay(s,seat,tile,side){
 const hand=s.hands[seat],idx=hand.indexOf(tile);if(idx<0)return {over:false,err:'Pedra inválida.'};
 const [a,b]=tile.split('-').map(Number);
 if(!s.board.length){s.board.push(tile);s.ends={l:a,r:b}}
 else if(side==='l'){
  if(a!==s.ends.l&&b!==s.ends.l)return {over:false,err:'Essa pedra não encaixa na esquerda.'};
  // A pedra entra com o valor que encaixa virado para dentro (direita).
  if(a===s.ends.l){s.board.unshift(b+'-'+a);s.ends.l=b}
  else{s.board.unshift(a+'-'+b);s.ends.l=a}
 }else{
  if(a!==s.ends.r&&b!==s.ends.r)return {over:false,err:'Essa pedra não encaixa na direita.'};
  // A pedra entra com o valor que encaixa virado para dentro (esquerda).
  if(a===s.ends.r){s.board.push(a+'-'+b);s.ends.r=b}
  else{s.board.push(b+'-'+a);s.ends.r=a}
 }
 hand.splice(idx,1);s.passes=0;
 if(!hand.length){const pts=seatList(s).filter(x=>x!==seat).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,y)=>a+domPips(y),0),0);s.pts[seat]=(s.pts[seat]||0)+pts;s.log='Bateu! +'+pts+' pontos.';
  if(s.pts[seat]>=100)return matchEnd(s,seat);
  Object.assign(s,nextRoundState('domino',s));return {over:false}}
 s.turn=nextSeat(s,seat);return {over:false}}
function domPass(s,seat){
 s.passes=(s.passes||0)+1;
 if(s.passes>=seatList(s).length){ // todos passaram em sequência: mesa fechada
  const totals=seatList(s).map(x=>({seat:x,pts:(s.hands[x]||[]).reduce((t,y)=>t+domPips(y),0)}));
  const min=Math.min(...totals.map(t=>t.pts));
  const winners=totals.filter(t=>t.pts===min);
  if(winners.length!==1){s.log='Jogo fechado e empatado — ninguém pontua. Nova rodada.';
   Object.assign(s,nextRoundState('domino',s));return {over:false}}
  const winner=winners[0].seat;
  const pts=totals.filter(t=>t.seat!==winner).reduce((a,t)=>a+t.pts,0)-winners[0].pts; // diferença: total dos demais menos o seu
  s.pts[winner]=(s.pts[winner]||0)+pts;s.log='Jogo fechado! Menos pontos venceu: +'+pts+'.';
  if(s.pts[winner]>=100)return matchEnd(s,winner);
  Object.assign(s,nextRoundState('domino',s));return {over:false}}
 s.turn=nextSeat(s,seat);return {over:false}}
// Reconstrói o trem (ordem espacial, orientado esq→dir) a partir de pedras
// em ordem de jogo e das pontas conhecidas — é o que as salas antigas
// precisam, porque antes o trem era guardado na ordem em que as pedras
// foram jogadas. Busca em profundidade: tenta cada pedra que contém a
// ponta esquerda como primeira e estende para a direita, sempre com o
// valor que encaixa virado para dentro. Devolve null se não fechar.
function domChain(tiles,l,r){
 if(!tiles.length)return [];
 const vals=tiles.map(t=>t.split('-').map(Number));
 const used=new Array(tiles.length).fill(false);
 function dfs(chain,leftEnd,rightEnd){
  if(chain.length===tiles.length)return rightEnd===r?chain:null;
  for(let i=0;i<tiles.length;i++){
   if(used[i])continue;
   const [a,b]=vals[i];
   if(a===rightEnd){used[i]=true;const res=dfs([...chain,a+'-'+b],leftEnd,b);used[i]=false;if(res)return res}
   else if(b===rightEnd){used[i]=true;const res=dfs([...chain,b+'-'+a],leftEnd,a);used[i]=false;if(res)return res}
  }
  return null;
 }
 for(let i=0;i<tiles.length;i++){
  const [a,b]=vals[i];
  if(a===l||b===l){
   used[i]=true;
   const first=a===l?a+'-'+b:b+'-'+a;
   const res=dfs([first],l,a===l?b:a);
   used[i]=false;
   if(res)return res;
  }
 }
 return null;
}
// O trem montado visualmente (v14): pedras na horizontal, ligadas em
// sequência, com as duas pontas abertas marcadas. A carroça (pedra dupla)
// fica atravessada, como no dominó de verdade.
function domTrainHTML(board,ends){
 if(!board.length)return '';
 const tiles=board.map((t,i)=>{
  const [a,b]=t.split('-').map(Number);
  const isDouble=a===b;
  const badge=i===0?'<span class="dom-end-badge">◀ ponta '+ends.l+'</span>':i===board.length-1?'<span class="dom-end-badge">ponta '+ends.r+' ▶</span>':'';
  const inner='<span class="dom-half">'+pipsHTML(a)+'</span><span class="dom-mid"></span><span class="dom-half">'+pipsHTML(b)+'</span>';
  return '<span class="dom-train-tile">'+badge+'<span class="domino train'+(isDouble?' cross':'')+(i===board.length-1&&LAST_PLAY&&LAST_PLAY.key==='dom-last'?' last-play':'')+'">'+inner+'</span></span>';
 }).join('<span class="dom-link"></span>');
 return '<div class="dom-train">'+tiles+'</div>';
}
function dominoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const playable=isTurn?s.hands[my].filter(t=>domFits(s,t)):[];
 const counts=seatList(s).map(x=>esc(seatName(r,x))+': <b>'+(s.hands[x]||[]).length+'</b> pedra(s)').join(' · ');
 // v47: as pontas abertas saem do painel recolhível e viram faixa fixa na
 // mesa (sempre visíveis); o painel fica só com contagens/monte/passes.
 const endsStrip=`<div class="dom-ends"><span class="dom-end-chip">◀ ${s.ends.l<0?'—':s.ends.l}</span><span class="dom-ends-mid">pontas abertas</span><span class="dom-end-chip">${s.ends.r<0?'—':s.ends.r} ▶</span></div>`;
 const table=`<div class="table-area card-table">${cornerSeatsHTML(r)}<div class="felt">${turnPillHTML(r)}${dealGhostsHTML(r)}${endsStrip}${scorePanel('domino',`🀄 Monte ${s.deck.length}`,`<p>${counts} · <b>Monte:</b> ${s.deck.length} pedras · <b>Passes seguidos:</b> ${s.passes||0} de ${seatList(s).length}</p>`)}<p><b>Mesa — o trem de pedras:</b></p>${s.board.length?domTrainHTML(s.board,s.ends):'<span class="mut">Mesa vazia — jogue qualquer pedra para começar o trem.</span>'}</div></div>`;
 const hand=handHTML(r,my,{domino:true,disabled:!isTurn})+`<p class="hand-label">Suas pedras — toque numa pedra que encaixe nas pontas. <button class="ghost organize-mini" data-a="organize">${ORGANIZE?'✓ Concluir organização':'↔️ Organizar mão'}</button></p>`+moveBarHTML(r)+helpDrawer('domino',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',(s.board.length?`<p>Na mesa, só valem pedras com ${s.ends.l} ou ${s.ends.r} (as pontas do trem).</p>`:'') ,(isTurn&&playable.length)?`<p>${playable.length} pedra(s) jogável(is) — as levantadas encaixam.</p>`:'','<p>Jogue uma pedra que encaixe numa ponta do trem; sem pedra, passe a vez. Quem esvaziar a mão vence; mesa fechada, vence quem tem menos pontos.</p>']);
 // v21: Passar a vez na barra de ação (sempre visível); quando há pedra
 // jogável, não há botão — só o texto, que fica na mão.
 const bar=(isTurn&&!playable.length)?`<div class="action-bar"><span class="mut">Sem pedra para jogar.</span><button data-a="dom-pass">Passar a vez</button></div>`:'';
 return {table,hand,bar}}
function domAiAction(s,seat,level){
 const hand=s.hands[seat],play=hand.filter(t=>domFits(s,t));
 if(!play.length)return {type:'pass'};
 let tile;
 if(level==='facil')tile=rnd(play);
 else tile=play.map(t=>({t,v:domPips(t)})).sort((a,b)=>b.v-a.v)[0].t;
 // Lado: prefere a ponta com mais pedras iguais na mão (difícil) ou a primeira que encaixa.
 const [a,b]=tile.split('-').map(Number);
 let side='r';if(!s.board.length)side='r';
 else if(a===s.ends.l||b===s.ends.l)side='l';else side='r';
 return {type:'play',tile,side}}
// --- Ludo (tabuleiro 15x15; caminho de 52 casas + reta final de 5) ---
// Caminho no sentido horário, começando na saída do vermelho (6,1).
const LUDO_TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LUDO_SAFE=new Set([0,8,13,21,26,34,39,47]);
const LUDO_START=[0,13,26,39];
const LUDO_COLORS=['#e23b3b','#1f9d55','#f2c14e','#2b6cb0'];
const LUDO_COLOR_NAMES=['Vermelho','Verde','Amarelo','Azul'];
const LUDO_HOME_COL={0:[[7,1],[7,2],[7,3],[7,4],[7,5]],1:[[1,7],[2,7],[3,7],[4,7],[5,7]],2:[[7,13],[7,12],[7,11],[7,10],[7,9]],3:[[13,7],[12,7],[11,7],[10,7],[9,7]]};
const LUDO_BASE={0:[0,5,0,5],1:[0,5,9,14],2:[9,14,0,5],3:[9,14,9,14]};
const LUDO_BASE_SLOTS={0:[[1,1],[1,4],[4,1],[4,4]],1:[[1,10],[1,13],[4,10],[4,13]],2:[[10,1],[10,4],[13,1],[13,4]],3:[[10,10],[10,13],[13,10],[13,13]]};
// Passos do peão: -1 na base, 0..50 no caminho, 51..55 na reta final, 56 em casa.
function ludoPawnCell(s,seat,idx){
 const steps=s.pawns[seat][idx];if(steps<0)return null;if(steps===56)return 'home';
 const col=s.colors[seat];
 if(steps<=50)return LUDO_TRACK[(LUDO_START[col]+steps)%52];
 return LUDO_HOME_COL[col][steps-51]}
function ludoCellInfo(r,c){
 for(const col of [0,1,2,3]){const [r0,r1,c0,c1]=LUDO_BASE[col];
  if(r>=r0&&r<=r1&&c>=c0&&c<=c1)return {type:'base',color:col}}
 if(r>=6&&r<=8&&c>=6&&c<=8)return {type:'center'};
 const ti=LUDO_TRACK.findIndex(([rr,cc])=>rr===r&&cc===c);
 if(ti>=0)return {type:'track',trackIdx:ti};
 for(const col of [0,1,2,3]){const hi=LUDO_HOME_COL[col].findIndex(([rr,cc])=>rr===r&&cc===c);
  if(hi>=0)return {type:'home',color:col,homeIdx:hi}}
 return {type:'empty'}}
function ludoLegalMoves(s,seat){
 const dice=s.dice;if(!dice)return [];
 const out=[],col=s.colors[seat];
 s.pawns[seat].forEach((steps,pi)=>{
  if(steps===-1){if(dice===6)out.push({pawn:pi,from:-1,to:0,capture:false,home:false});return}
  if(steps===56)return;
  const ns=steps+dice;if(ns>56)return;
  let capture=false;
  if(ns<=50){const ti=(LUDO_START[col]+ns)%52;
   if(!LUDO_SAFE.has(ti))for(const x of seatList(s)){if(x===seat)continue;
    s.pawns[x].forEach(os=>{if(os>=0&&os<=50&&(LUDO_START[s.colors[x]]+os)%52===ti)capture=true})}}
  out.push({pawn:pi,from:steps,to:ns,capture,home:ns===56})});
 return out}
function ludoRoll(s,seat){
 const dice=1+Math.floor(Math.random()*6);
 s.dice=dice;
 if(dice===6){s.sixStreak=(s.sixStreak||0)+1;
  if(s.sixStreak>=3){s.sixStreak=0;delete s.dice;s.ludoPhase='roll';s.turn=nextSeat(s,seat);s.log='🎲 Três 6 seguidos! A vez passa.';return {threeSix:true,dice}}}
 else s.sixStreak=0;
 s.ludoPhase='move';
 return {threeSix:false,dice}}
// Casa do tabuleiro para um número de passos de um peão (v14): -1 é a base,
// 56 é o centro, 0..50 o caminho e 51..55 a reta final. Usado pela animação
// de deslize (o caminho casa a casa) e pelo destaque de destino.
function ludoCellForSteps(s,seat,steps,pi){
 if(steps==null)return null;
 if(steps<0)return LUDO_BASE_SLOTS[s.colors[seat]][pi];
 if(steps===56)return [7,7];
 const col=s.colors[seat];
 if(steps<=50)return LUDO_TRACK[(LUDO_START[col]+steps)%52];
 return LUDO_HOME_COL[col][steps-51]}
function ludoApplyMove(s,seat,pawn){
 const mv=ludoLegalMoves(s,seat).find(m=>m.pawn===pawn);
 if(!mv)return {over:false,err:'Esse peão não pode andar com o dado.'};
 const col=s.colors[seat];
 // v14: caminho do peão, casa a casa, para a animação de deslize (só local).
 {const path=[ludoCellForSteps(s,seat,mv.from,pawn)];
  for(let st=mv.from+1;st<=mv.to;st++)path.push(ludoCellForSteps(s,seat,st,pawn));
  noteMoveAnim({game:'ludo',path,caps:[],piece:seat,pi:pawn})}
 s.pawns[seat][pawn]=mv.to;
 let extra=false;
 if(mv.capture){
  const ti=(LUDO_START[col]+mv.to)%52;
  for(const x of seatList(s)){if(x===seat)continue;
   s.pawns[x]=s.pawns[x].map(os=>(os>=0&&os<=50&&(LUDO_START[s.colors[x]]+os)%52===ti)?-1:os)}
  s.log='Captura! O peão rival voltou para a base.';extra=true}
 if(mv.home){s.log='Peão chegou em casa!';extra=true}
 if(s.pawns[seat].every(v=>v===56)){return matchEnd(s,seat)}
 if(s.dice===6)extra=true; // 6 dá outra jogada
 if(extra){delete s.dice;s.ludoPhase='roll'}
 else{delete s.dice;s.ludoPhase='roll';s.turn=nextSeat(s,seat)}
 return {over:false}}
function ludoBestMove(s,seat,moves,level){
 function score(m){
  let sc=0;
  if(m.capture)sc+=50;
  if(m.home)sc+=40;
  if(m.from===-1)sc+=30;
  if(m.to<=50){const col=s.colors[seat],ti=(LUDO_START[col]+m.to)%52;
   if(LUDO_SAFE.has(ti))sc+=15;
   else for(const x of seatList(s)){if(x===seat)continue;const oc=s.colors[x];
    s.pawns[x].forEach(os=>{if(os>=0&&os<=50){const d=(ti-(LUDO_START[oc]+os)%52+52)%52;if(d>=1&&d<=6)sc-=12}})}}
  sc+=m.to*0.2;
  if(level==='dificil')sc+=Math.random()*2;
  return sc}
 const scored=moves.map(m=>({m,sc:score(m)})).sort((a,b)=>b.sc-a.sc);
 return scored[0].m}
function ludoAiTurn(s,seat,level){
 let guard=0;
 while(guard++<20){
  const roll=ludoRoll(s,seat);
  if(roll.threeSix)return {over:false};
  const moves=ludoLegalMoves(s,seat);
  if(!moves.length){delete s.dice;s.ludoPhase='roll';s.sixStreak=0;s.turn=nextSeat(s,seat);s.log='🎲 Sem lance possível com o dado. Vez passada.';return {over:false}}
  const mv=level==='facil'?rnd(moves):ludoBestMove(s,seat,moves,level);
  const res=ludoApplyMove(s,seat,mv.pawn);
  if(res.over)return res;
  if(s.turn!==seat)return {over:false}}
 // Segurança: se a vez não passou, passa à força.
 delete s.dice;s.ludoPhase='roll';s.turn=nextSeat(s,seat);
 return {over:false}}
// --- Lig 4 (6 linhas x 7 colunas) ---
const LIG4_WINS=[];
for(let r=0;r<6;r++)for(let c=0;c<7;c++){
 if(c+3<7)LIG4_WINS.push([r*7+c,r*7+c+1,r*7+c+2,r*7+c+3]);
 if(r+3<6)LIG4_WINS.push([r*7+c,(r+1)*7+c,(r+2)*7+c,(r+3)*7+c]);
 if(r+3<6&&c+3<7)LIG4_WINS.push([r*7+c,(r+1)*7+c+1,(r+2)*7+c+2,(r+3)*7+c+3]);
 if(r+3<6&&c-3>=0)LIG4_WINS.push([r*7+c,(r+1)*7+c-1,(r+2)*7+c-2,(r+3)*7+c-3])}
function lig4Drop(board,col){for(let r=5;r>=0;r--)if(board[r*7+col]==='-')return r*7+col;return -1}
function lig4WinLine(board){for(const line of LIG4_WINS){const v=board[line[0]];if(v&&v!=='-'&&line.every(i=>board[i]===v))return line}return null}
function lig4Winner(board){const l=lig4WinLine(board);return l?board[l[0]]:null}
function lig4Apply(s,seat,col){
 const idx=lig4Drop(s.board,col);if(idx<0)return {over:false,err:'Coluna cheia.'};
 // v14: o disco cai do alto da coluna — registra para a animação (só local).
 noteMoveAnim({game:'lig4',path:[{col,above:true},idx],piece:seat,col});
 s.board[idx]=seat;
 if(lig4Winner(s.board)){return matchEnd(s,seat)}
 if(!s.board.includes('-')){return matchEnd(s,'empate')}
 s.turn=seat==='p1'?'p2':'p1';
 return {over:false}}
function lig4Eval(board,me,opp){
 let sc=0;
 sc+=[3,10,17,24,31,38].filter(i=>board[i]===me).length*3;
 for(const line of LIG4_WINS){
  const cells=line.map(i=>board[i]);
  const mine=cells.filter(v=>v===me).length,theirs=cells.filter(v=>v===opp).length;
  if(mine>0&&theirs===0){if(mine===3)sc+=50;else if(mine===2)sc+=10;else sc+=1}
  else if(theirs>0&&mine===0){if(theirs===3)sc-=50;else if(theirs===2)sc-=10;else sc-=1}}
 return sc}
function lig4Minimax(board,depth,maximizing,me,opp){
 const w=lig4Winner(board);
 if(w===me)return 1000+depth;if(w===opp)return -1000-depth;
 if(depth===0||!board.includes('-'))return lig4Eval(board,me,opp);
 const cols=[0,1,2,3,4,5,6].filter(c=>lig4Drop(board,c)>=0);
 if(maximizing){let best=-1e9;for(const c of cols){const b=[...board];b[lig4Drop(b,c)]=me;best=Math.max(best,lig4Minimax(b,depth-1,false,me,opp))}return best}
 let best=1e9;for(const c of cols){const b=[...board];b[lig4Drop(b,c)]=opp;best=Math.min(best,lig4Minimax(b,depth-1,true,me,opp))}return best}
function lig4AiAction(s,seat,level){
 const cols=[0,1,2,3,4,5,6].filter(c=>lig4Drop(s.board,c)>=0);
 if(!cols.length)return -1;
 if(level==='facil')return rnd(cols);
 const opp=seat==='p1'?'p2':'p1';
 for(const c of cols){const b=[...s.board];b[lig4Drop(b,c)]=seat;if(lig4Winner(b)===seat)return c}
 for(const c of cols){const b=[...s.board];b[lig4Drop(b,c)]=opp;if(lig4Winner(b)===opp)return c}
 if(level==='medio'){const pref=[3,2,4,1,5,0,6];return pref.find(c=>cols.includes(c))}
 let best=-1e9,bestCol=cols[0];
 for(const c of cols){const b=[...s.board];b[lig4Drop(b,c)]=seat;const sc=lig4Minimax(b,4,false,seat,opp);if(sc>best){best=sc;bestCol=c}}
 return bestCol}
// --- Reversi / Othello (v13) — tabuleiro 8x8; 'B' = pretas (p1), 'W' = brancas (p2), '-' = vazia ---
// O tabuleiro nunca usa null (o Firebase apaga nulls): só 'B', 'W' e '-'.
const REV_DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function revColor(seat){return seat==='p1'?'B':'W'}
// Discos que viram se `color` jogar em idx (vazio se a jogada for inválida).
function revFlips(board,idx,color){
 if(!board||board[idx]!=='-')return [];
 const opp=color==='B'?'W':'B',r=Math.floor(idx/8),c=idx%8,flips=[];
 for(const [dr,dc] of REV_DIRS){
  const line=[];let rr=r+dr,cc=c+dc;
  while(rr>=0&&rr<8&&cc>=0&&cc<8){
   const v=board[rr*8+cc];
   if(v===opp)line.push(rr*8+cc);
   else if(v===color){flips.push(...line);break}
   else break;
   rr+=dr;cc+=dc}}
 return flips}
function revMoves(board,color){
 const out=[];
 for(let i=0;i<64;i++){const f=revFlips(board,i,color);if(f.length)out.push({to:i,flips:f})}
 return out}
function revCounts(board){
 let B=0,W=0;for(const v of (board||[])){if(v==='B')B++;else if(v==='W')W++}
 return {B,W}}
function revEnd(s){
 const {B,W}=revCounts(s.board);
 s.log='Fim de jogo! Pretas '+B+' × '+W+' Brancas.';
 if(B===W)return matchEnd(s,'empate');
 return matchEnd(s,B>W?'p1':'p2')}
// Aplica a jogada: coloca o disco, vira os sanduichados e passa a vez.
// Se o rival não tiver jogada, ele passa e a vez volta (com aviso no log);
// se ninguém tiver jogada, a partida termina.
function revApply(s,seat,idx){
 const color=revColor(seat);
 const flips=revFlips(s.board,idx,color);
 if(!flips.length)return {over:false,err:'Essa casa não vira nenhuma peça do rival.'};
 s.board[idx]=color;
 flips.forEach(i=>{s.board[i]=color});
 const opp=seat==='p1'?'p2':'p1',oppColor=revColor(opp);
 if(revMoves(s.board,oppColor).length){s.turn=opp;return {over:false}}
 if(revMoves(s.board,color).length){s.log='O rival não tem jogada e passa a vez — você joga de novo!';s.turn=seat;return {over:false}}
 return revEnd(s)}
// Pesos posicionais (v13): cantos valem muito, casas vizinhas aos cantos
// valem pouco (ajudam o rival a tomar o canto), bordas valem um pouco.
const REV_W=[
 120,-20, 20,  5,  5, 20,-20,120,
 -20,-40, -5, -5, -5, -5,-40,-20,
  20, -5, 15,  3,  3, 15, -5, 20,
   5, -5,  3,  3,  3,  3, -5,  5,
   5, -5,  3,  3,  3,  3, -5,  5,
  20, -5, 15,  3,  3, 15, -5, 20,
 -20,-40, -5, -5, -5, -5,-40,-20,
 120,-20, 20,  5,  5, 20,-20,120];
function revPosScore(board,color){
 const opp=color==='B'?'W':'B';let sc=0;
 for(let i=0;i<64;i++){if(board[i]===color)sc+=REV_W[i];else if(board[i]===opp)sc-=REV_W[i]}
 return sc}
function revAiAction(s,seat,level){
 const color=revColor(seat),moves=revMoves(s.board,color);
 if(!moves.length)return null;
 if(level==='facil')return rnd(moves);
 const isCorner=i=>[0,7,56,63].includes(i);
 const isEdge=i=>{const r=Math.floor(i/8),c=i%8;return r===0||r===7||c===0||c===7};
 if(level==='medio'){
  const scored=moves.map(m=>{let sc=m.flips.length*2;
   if(isCorner(m.to))sc+=30;else if(isEdge(m.to))sc+=6;
   return {m,sc}}).sort((a,b)=>b.sc-a.sc);
  // Desempate entre os melhores: um pouco de variedade sem perder o nível.
  const best=scored[0].sc,tied=scored.filter(x=>x.sc>=best-2);
  return rnd(tied).m}
 // Difícil: valor posicional + 1 lance à frente — para cada jogada minha,
 // o rival responde com a melhor dele (a que mais tira meus pontos); fico
 // com a jogada cujo pior desfecho é o melhor para mim.
 let bestMove=moves[0],bestVal=-1e9;
 for(const m of moves){
  const nb=[...s.board];nb[m.to]=color;m.flips.forEach(i=>{nb[i]=color});
  const oppColor=color==='B'?'W':'B',oppMoves=revMoves(nb,oppColor);
  let val;
  if(!oppMoves.length)val=revPosScore(nb,color); // o rival passa: fico com a posição
  else{val=1e9;
   for(const om of oppMoves){
    const nb2=[...nb];nb2[om.to]=oppColor;om.flips.forEach(i=>{nb2[i]=oppColor});
    val=Math.min(val,revPosScore(nb2,color))}}
  if(val>bestVal){bestVal=val;bestMove=m}}
 return bestMove}
// --- Jogo dos Pontinhos (v37) — grade 5×5 de pontos, 16 quadrados, 40 linhas ---
// h: 20 linhas horizontais — h[r*4+c] liga o ponto (r,c) ao (r,c+1),
// r 0..4, c 0..3. v: 20 linhas verticais — v[r*5+c] liga o ponto (r,c)
// ao (r+1,c), r 0..3, c 0..4. boxes: 16 quadrados — boxes[r*4+c] é o
// quadrado com canto superior esquerdo no ponto (r,c), '' ou o assento
// de quem fechou. Valores: '' vazio ou 'p1'/'p2' (nunca null — o Firebase
// apaga nulls). s.pts é o placar: quadrados fechados por cada assento.
// Quadrados da linha (kind,i): 1 ou 2 vizinhos (borda tem 1 só).
function pontEdgeBoxes(kind,i){
 if(kind==='h'){const r=Math.floor(i/4),c=i%4;const out=[];if(r>0)out.push([r-1,c]);if(r<4)out.push([r,c]);return out}
 const r=Math.floor(i/5),c=i%5;const out=[];if(c>0)out.push([r,c-1]);if(c<4)out.push([r,c]);return out}
// Lados já desenhados ao redor do quadrado (r,c): 0..4.
function pontBoxSides(st,r,c){
 let n=0;
 if(st.h[r*4+c])n++;if(st.h[(r+1)*4+c])n++;if(st.v[r*5+c])n++;if(st.v[r*5+c+1])n++;
 return n}
// Quantos quadrados a linha (kind,i) fecharia se fosse desenhada agora.
function pontCompletes(st,kind,i){
 let n=0;
 for(const [r,c] of pontEdgeBoxes(kind,i))if(pontBoxSides(st,r,c)===3)n++;
 return n}
// A linha seria o TERCEIRO lado de algum quadrado vizinho? Jogá-la dá o
// quadrado de presente para o rival na vez dele.
function pontIsThirdSide(st,kind,i){
 for(const [r,c] of pontEdgeBoxes(kind,i))if(pontBoxSides(st,r,c)===2)return true;
 return false}
// Todas as linhas ainda vazias: {kind:'h'|'v', i}.
function pontLegalEdges(st){
 const out=[];
 for(let i=0;i<20;i++)if(!st.h[i])out.push({kind:'h',i});
 for(let i=0;i<20;i++)if(!st.v[i])out.push({kind:'v',i});
 return out}
// Simula a tomada gananciosa de uma cadeia: enquanto houver linha que
// fecha quadrado, pega a que fecha mais e continua (a vez extra é da
// cadeia). Devolve {taken, h, v, boxes} — o estado depois da cadeia.
// Usado pela IA difícil para medir o tamanho da cadeia que cada lance
// entrega (minha ou do rival).
function pontSimChain(st,seat){
 const h=[...st.h],v=[...st.v],boxes=[...st.boxes];let taken=0;
 for(;;){
  let best=null,bestN=0;
  for(let i=0;i<20;i++)if(!h[i]){const n=pontCompletes({h,v,boxes},'h',i);if(n>bestN){bestN=n;best={kind:'h',i}}}
  for(let i=0;i<20;i++)if(!v[i]){const n=pontCompletes({h,v,boxes},'v',i);if(n>bestN){bestN=n;best={kind:'v',i}}}
  if(!best)break;
  if(best.kind==='h')h[best.i]=seat;else v[best.i]=seat;
  for(const [r,c] of pontEdgeBoxes(best.kind,best.i))
   if(pontBoxSides({h,v,boxes},r,c)===4&&!boxes[r*4+c]){boxes[r*4+c]=seat;taken++}}
 return {taken,h,v,boxes}}
// Aplica a jogada: desenha a linha, fecha os quadrados vizinhos (a vez
// extra é de quem fechou) e encerra quando as 40 linhas acabam.
function pontApply(s,seat,kind,i){
 if(kind!=='h'&&kind!=='v')return {over:false,err:'Linha inválida.'};
 const arr=kind==='h'?s.h:s.v;
 if(i<0||i>=20||arr[i])return {over:false,err:'Essa linha já foi desenhada.'};
 arr[i]=seat;
 let claimed=0;
 for(const [r,c] of pontEdgeBoxes(kind,i))
  if(pontBoxSides(s,r,c)===4&&!s.boxes[r*4+c]){s.boxes[r*4+c]=seat;s.pts[seat]=(s.pts[seat]||0)+1;claimed++}
 const total=(s.h.filter(Boolean).length)+(s.v.filter(Boolean).length);
 if(total>=40){
  const a=(s.boxes||[]).filter(b=>b==='p1').length,b=(s.boxes||[]).filter(b=>b==='p2').length;
  s.log='Fim de jogo! '+a+' × '+b+' quadrados.';
  if(a===b)return matchEnd(s,'empate');
  return matchEnd(s,a>b?'p1':'p2')}
 if(claimed)s.log='Fechou '+claimed+' quadrado'+(claimed>1?'s':'')+'! Jogue de novo.';
 else s.turn=seat==='p1'?'p2':'p1';
 return {over:false}}
// IA dos Pontinhos. Fácil: aleatória. Médio: fecha quadrado quando dá e
// evita o terceiro lado. Difícil: mede cadeias — para cada lance, simula
// a minha cadeia inteira menos a cadeia que o rival pega depois; fica com
// o melhor saldo (e nunca entrega o terceiro lado de graça quando há
// lance seguro).
function pontAiAction(s,seat,level){
 const legal=pontLegalEdges(s);
 if(!legal.length)return null;
 if(level==='facil')return rnd(legal);
 const opp=seat==='p1'?'p2':'p1';
 if(level==='medio'){
  let best=null,bestN=0;
  for(const e of legal){const n=pontCompletes(s,e.kind,e.i);if(n>bestN){bestN=n;best=e}}
  if(best)return best;
  const safe=legal.filter(e=>!pontIsThirdSide(s,e.kind,e.i));
  return safe.length?rnd(safe):rnd(legal)}
 let bestEdge=legal[0],bestScore=-1e9;
 for(const e of legal){
  const h=[...s.h],v=[...s.v],boxes=[...s.boxes];
  if(e.kind==='h')h[e.i]=seat;else v[e.i]=seat;
  let myChain=0;
  for(const [r,c] of pontEdgeBoxes(e.kind,e.i))
   if(pontBoxSides({h,v,boxes},r,c)===4&&!boxes[r*4+c]){boxes[r*4+c]=seat;myChain++}
  let score;
  if(myChain>0){
   const afterMe=pontSimChain({h,v,boxes},seat);
   const oppChain=pontSimChain(afterMe,opp).taken;
   score=(myChain+afterMe.taken)-oppChain;
  }else{
   score=-pontSimChain({h,v,boxes},opp).taken;
   if(pontIsThirdSide(s,e.kind,e.i))score-=0.5}
  if(score>bestScore){bestScore=score;bestEdge=e}}
 return bestEdge}
// --- Trilha / Nine Men's Morris (v37) — 24 pontos, 9 peças por jogador ---
// Coordenadas do ponto i numa grade 7×7 (trilhaPos): 0:[0,0], 1:[0,3],
// 2:[0,6], 3:[1,1], 4:[1,3], 5:[1,5], 6:[2,2], 7:[2,3], 8:[2,4],
// 9:[3,0], 10:[3,1], 11:[3,2], 12:[3,4], 13:[3,5], 14:[3,6],
// 15:[4,2], 16:[4,3], 17:[4,4], 18:[5,1], 19:[5,3], 20:[5,5],
// 21:[6,0], 22:[6,3], 23:[6,6].
// Linhas de moinho (16): 4 lados de cada quadrado + as 4 de cruzamento
// (meio vertical/horizontal). Verificadas contra o tabuleiro clássico:
// cada linha é 3 pontos colineares nas coordenadas TRILHA_POS abaixo.
// Externo: topo [0,1,2], direita [2,14,23], base [21,22,23], esquerda
// [0,9,21]. Meio: [3,4,5], [5,13,20], [18,19,20], [3,10,18]. Interno:
// [6,7,8], [8,12,17], [15,16,17], [6,11,15]. Cruzamento: [1,4,7],
// [9,10,11], [12,13,14], [16,19,22].
const TRILHA_LINES=[[0,1,2],[2,14,23],[21,22,23],[0,9,21],[3,4,5],[5,13,20],[18,19,20],[3,10,18],[6,7,8],[8,12,17],[15,16,17],[6,11,15],[1,4,7],[9,10,11],[12,13,14],[16,19,22]].map(l=>[...l]);
// Adjacências: vizinhos de cada ponto ao longo das linhas. (Construído
// a partir das 16 linhas — qualquer erro aqui quebra o jogo, por isso a
// tabela é derivada, não escrita à mão.)
const TRILHA_ADJ=(()=>{const a=Array.from({length:24},()=>[]);for(const l of TRILHA_LINES)for(let k=0;k<3;k++)for(const d of [-1,1]){const j=k+d;if(j>=0&&j<3&&!a[l[k]].includes(l[j]))a[l[k]].push(l[j])}return a})();
// Coordenadas [linha,col] do ponto i na grade 7×7 (render + animação).
const TRILHA_POS=[[0,0],[0,3],[0,6],[1,1],[1,3],[1,5],[2,2],[2,3],[2,4],[3,0],[3,1],[3,2],[3,4],[3,5],[3,6],[4,2],[4,3],[4,4],[5,1],[5,3],[5,5],[6,0],[6,3],[6,6]];
// Moinhos formados pelo assento no tabuleiro: as linhas de 3 peças dele.
function trilhaMills(board,seat){
 return TRILHA_LINES.filter(l=>l.every(p=>board[p]===seat))}
// Um ponto está num moinho do assento? (Proteção da remoção.)
function trilhaInMill(board,seat,i){
 return TRILHA_LINES.some(l=>l.includes(i)&&l.every(p=>board[p]===seat))}
// Colocar/mover em 'to' faria moinho para o assento?
function trilhaFormsMill(board,seat,to){
 const b=[...board];b[to]=seat;
 return TRILHA_LINES.some(l=>l.includes(to)&&l.every(p=>b[p]===seat))}
// Peças do rival que podem ser removidas: as que NÃO estão em moinho;
// se todas estiverem em moinho, todas valem.
function trilhaRemovable(board,opp){
 const all=[];for(let i=0;i<24;i++)if(board[i]===opp)all.push(i);
 const free=all.filter(i=>!trilhaInMill(board,opp,i));
 return free.length?free:all}
// Lance legal: {from:-1 (colocar), to} — ou {from, to}. Colocação só
// em ponto vazio, com peça na mão; movimento só para vizinho vazio;
// voo (3 peças no tabuleiro, fase 'play') para QUALQUER ponto vazio.
function trilhaMoves(board,inHand,phase,seat){
 const out=[];
 if(phase==='place'&&inHand[seat]>0){for(let i=0;i<24;i++)if(board[i]==='-')out.push({from:-1,to:i});return out}
 const pieces=[];for(let i=0;i<24;i++)if(board[i]===seat)pieces.push(i);
 const fly=pieces.length===3;
 for(const f of pieces)
  if(fly){for(let i=0;i<24;i++)if(board[i]==='-')out.push({from:f,to:i})}
  else for(const t of TRILHA_ADJ[f])if(board[t]==='-')out.push({from:f,to:t});
 return out}
// Movimento puro (sem checagem de vez): devolve {board, inHand, mill}
// ou {err}. O moinho é detectado no destino: mill='p1'/'p2' ou ''.
function trilhaDoMove(board,inHand,phase,seat,from,to){
 if(from<0){
  if(phase!=='place')return {err:'Você já colocou todas as peças.'};
  if(inHand[seat]<=0)return {err:'Você não tem mais peças para colocar.'};
  if(board[to]!=='-')return {err:'Esse ponto já está ocupado.'};
  const b=[...board];b[to]=seat;
  const ih={...inHand};ih[seat]--;
  const mill=trilhaFormsMill(b,seat,to)?seat:'';
  return {board:b,inHand:ih,mill}}
 if(board[from]!==seat)return {err:'Essa peça não é sua.'};
 if(board[to]!=='-')return {err:'Esse ponto já está ocupado.'};
 const pieces=board.filter(p=>p===seat).length;
 const fly=pieces===3;
 if(!fly&&!TRILHA_ADJ[from].includes(to))return {err:'As peças só andam pelas linhas.'};
 const b=[...board];b[from]='-';b[to]=seat;
 const mill=trilhaFormsMill(b,seat,to)?seat:'';
 return {board:b,inHand,mill}}
// Remoção pura (sem checagem de vez): devolve {board} ou {err}.
function trilhaDoRemove(board,opp,at){
 if(board[at]!==opp)return {err:'Não há peça do rival aí.'};
 if(!trilhaRemovable(board,opp).includes(at))return {err:'Peça protegida num moinho.'};
 const b=[...board];b[at]='-';
 return {board:b}}
// Checa fim de jogo DEPOIS de uma jogada do assento: rival com 2 ou
// menos peças, ou sem lance legal. Só vale na fase 'play' — durante a
// colocação o rival ainda tem peças na mão para colocar, então ter menos
// de 3 peças NO TABULEIRO não é derrota (bug real pego pelo teste B4: a
// primeira colocação já "vencia" porque o rival tinha 0 peças no tabuleiro).
// Devolve {over:true, win:seat|'empate'} ou {over:false}.
function trilhaWinCheck(board,inHand,phase,seat){
 if(phase!=='play')return {over:false};
 const opp=seat==='p1'?'p2':'p1';
 const oppPieces=board.filter(p=>p===opp).length;
 if(oppPieces<=2)return {over:true,win:seat};
 if(!trilhaMoves(board,inHand,'play',opp).length)return {over:true,win:seat};
 return {over:false}}
// Aplica a jogada do assento no estado da sala (mutação + turno).
function trilhaApply(s,seat,from,to){
 const r=trilhaDoMove(s.board,s.inHand,s.phase,seat,from,to);
 if(r.err)return {over:false,err:r.err};
 s.board=r.board;s.inHand=r.inHand;
 // Fase de colocação termina quando os dois acabaram as peças na mão.
 if(s.phase==='place'&&s.inHand.p1===0&&s.inHand.p2===0)s.phase='play';
 if(r.mill){s.mill=seat;s.log='Moinho! Toque numa peça do rival para remover.';return {over:false}}
 s.turn=seat==='p1'?'p2':'p1';
 const w=trilhaWinCheck(s.board,s.inHand,s.phase,seat);
 if(w.over){s.log='Fim de jogo!';return matchEnd(s,w.win)}
 s.log='';
 return {over:false}}
// Aplica a remoção do moinho e passa a vez (com checagem de fim).
function trilhaRemove(s,seat,at){
 const opp=seat==='p1'?'p2':'p1';
 const r=trilhaDoRemove(s.board,opp,at);
 if(r.err)return {over:false,err:r.err};
 s.board=r.board;s.mill='';s.turn=opp;
 const w=trilhaWinCheck(s.board,s.inHand,s.phase,seat);
 if(w.over){s.log='Fim de jogo!';return matchEnd(s,w.win)}
 s.log='';
 return {over:false}}
// Próxima fase depois de uma jogada: 'place' vira 'play' quando os dois
// acabaram as peças na mão; nos outros casos a fase não muda.
function trilhaNextPhase(inHand,phase){
 return (phase==='place'&&inHand.p1===0&&inHand.p2===0)?'play':phase}
// ameaças de moinho (2 em linha + ponto vazio) e mobilidade.
function trilhaEval(board,inHand,phase,seat){
 const opp=seat==='p1'?'p2':'p1';
 const mine=board.filter(p=>p===seat).length, theirs=board.filter(p=>p===opp).length;
 let sc=(mine-theirs)*100;
 sc+=trilhaMills(board,seat).length*30-trilhaMills(board,opp).length*30;
 for(const l of TRILHA_LINES){
  const m=l.filter(p=>board[p]===seat).length,o=l.filter(p=>board[p]===opp).length,e=l.filter(p=>board[p]==='-').length;
  if(m===2&&e===1)sc+=10;if(o===2&&e===1)sc-=10}
 sc+=trilhaMoves(board,inHand,phase,seat).length-trilhaMoves(board,inHand,phase,opp).length;
 return sc}
// Minimax alfa-beta com o moinho aproximado: ao formar um moinho, a
// remoção usa trilhaBestRemoval (o que um bom jogador faria). O teto de
// 25.000 nós protege o celular — a ramificação no começo é alta (24
// pontos) e o minimax fica pesado se não cortar cedo.
let TRILHA_NODES=0;
function trilhaMinimax(board,inHand,phase,seat,depth,alpha,beta,maxSeat){
 TRILHA_NODES++;
 if(TRILHA_NODES>25000||depth===0)return trilhaEval(board,inHand,phase,maxSeat);
 const moves=trilhaMoves(board,inHand,phase,seat);
 if(!moves.length)return seat===maxSeat?-1000:1000;
 if(seat===maxSeat){
  let best=-1e9;
  for(const m of moves){
   const r=trilhaDoMove(board,inHand,phase,seat,m.from,m.to);
   if(r.err)continue;
   let b=r.board;
   if(r.mill){
    const opp=seat==='p1'?'p2':'p1';
    const rem=trilhaBestRemoval(b,seat);
    if(rem!=null)b=trilhaDoRemove(b,opp,rem).board}
   const np=trilhaNextPhase(r.inHand,phase);
   const w=trilhaWinCheck(b,r.inHand,np,seat);
   const val=w.over?1000:trilhaMinimax(b,r.inHand,np,seat==='p1'?'p2':'p1',depth-1,alpha,beta,maxSeat);
   if(val>best)best=val;if(best>alpha)alpha=best;if(beta<=alpha)break}
  return best}
 let best=1e9;
 for(const m of moves){
  const r=trilhaDoMove(board,inHand,phase,seat,m.from,m.to);
  if(r.err)continue;
  let b=r.board;
  if(r.mill){
   const opp=seat==='p1'?'p2':'p1';
   const rem=trilhaBestRemoval(b,seat);
   if(rem!=null)b=trilhaDoRemove(b,opp,rem).board}
  const np=trilhaNextPhase(r.inHand,phase);
  const w=trilhaWinCheck(b,r.inHand,np,seat);
  const val=w.over?-1000:trilhaMinimax(b,r.inHand,np,seat==='p1'?'p2':'p1',depth-1,alpha,beta,maxSeat);
  if(val<best)best=val;if(best<beta)beta=best;if(beta<=alpha)break}
 return best}
// Qual peça do rival remover após um moinho: prefere a que está a um
// ponto de formar moinho (bloqueia a ameaça) ou a mais móvel.
function trilhaBestRemoval(board,seat){
 const opp=seat==='p1'?'p2':'p1';
 const rem=trilhaRemovable(board,opp);
 if(!rem.length)return null;
 let best=rem[0],bestSc=-1e9;
 for(const at of rem){
  const b=[...board];b[at]='-';
  let sc=0;
  for(const l of TRILHA_LINES){
   const o=l.filter(p=>b[p]===opp).length,e=l.filter(p=>b[p]==='-').length;
   if(o===2&&e===1)sc-=10}
  sc+=TRILHA_ADJ[at].filter(p=>board[p]==='-').length;
  if(sc>bestSc){bestSc=sc;best=at}}
 return best}
// IA da Trilha. Fácil: aleatória. Médio: faz moinho, bloqueia ameaça de
// moinho do rival, evita entregar moinho. Difícil: minimax profundidade
// 3 (2 quando a ramificação passa de 25 — voo ou início da colocação).
function trilhaAiAction(s,seat,level){
 const moves=trilhaMoves(s.board,s.inHand,s.phase,seat);
 if(!moves.length)return null;
 const opp=seat==='p1'?'p2':'p1';
 if(level==='facil')return rnd(moves);
 if(level==='medio'){
  for(const m of moves){
   const r=trilhaDoMove(s.board,s.inHand,s.phase,seat,m.from,m.to);
   if(!r.err&&r.mill)return m}
  for(const m of moves)if(trilhaFormsMill(s.board,opp,m.to))return m;
  const safe=moves.filter(m=>{
   const r=trilhaDoMove(s.board,s.inHand,s.phase,seat,m.from,m.to);
   if(r.err)return false;
   return !trilhaFormsMill(r.board,opp,m.to)});
  return safe.length?rnd(safe):rnd(moves)}
 const depth=moves.length>25?2:3;
 TRILHA_NODES=0;
 let best=moves[0],bestVal=-1e9;
 for(const m of moves){
  const r=trilhaDoMove(s.board,s.inHand,s.phase,seat,m.from,m.to);
  if(r.err)continue;
  let b=r.board;
  if(r.mill){
   const rem=trilhaBestRemoval(b,seat);
   if(rem!=null)b=trilhaDoRemove(b,opp,rem).board}
  const np=trilhaNextPhase(r.inHand,s.phase);
  const w=trilhaWinCheck(b,r.inHand,np,seat);
  const val=w.over?1000:trilhaMinimax(b,r.inHand,np,opp,depth-1,-1e9,1e9,seat);
  if(val>bestVal){bestVal=val;best=m}}
 return best}
// --- Xadrez Relâmpago (v38) — jogo criado pelo Rafael: xadrez sem
// peões num 6×6, 5 peças por lado. Xeque-mate OU corrida do rei até a
// última fileira do rival. Regras v1.0 testadas por ele com ~400 mil
// partidas simuladas (minimax 1–4): ~45% brancas / 44% pretas / 11%
// empates. Tabuleiro: array de 36, índice = fileira*6 + coluna (fileira
// 0 = rank 1, das brancas; fileira 5 = rank 6, das pretas). Peças: 'K',
// 'Q','R','B','N' brancas (p1), minúsculas pretas (p2). Posição inicial
// (pretas GIRADAS 180°, não espelhadas — é essa simetria que equilibra o
// jogo, não "corrigir"): fileira 1: - K B N R Q · fileira 6: q r n b k -.
const XR_GLYPH={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞'};
const XR_VAL={Q:9,R:5,B:3,N:3,K:0};
const XR_LIMIT=30; // lances por jogador
function xrPieceSeat(p){if(!p||p==='-')return null;return p===p.toUpperCase()?'p1':'p2'}
function xrPieceName(p){return {K:'o rei',Q:'a rainha',R:'a torre',B:'o bispo',N:'o cavalo',k:'o rei',q:'a rainha',r:'a torre',b:'o bispo',n:'o cavalo'}[p]||'a peça'}
function xrCellName(i){return 'abcdefgh'[i%6]+(Math.floor(i/6)+1)}
function xrKingSquare(board,seat){const k=seat==='p1'?'K':'k';return board.indexOf(k)}
function xrInitialBoard(){const b=Array(36).fill('-');b[1]='K';b[2]='B';b[3]='N';b[4]='R';b[5]='Q';b[30]='q';b[31]='r';b[32]='n';b[33]='b';b[34]='k';return b}
// Casas atacadas pelo assento: bispo/torre/rainha deslizam e param na
// primeira peça; rei e cavalo atacam as casas ao redor/os saltos.
function xrAttackSquares(board,seat){
 const set=new Set();
 for(let i=0;i<36;i++){
  const p=board[i];if(!p||p==='-'||xrPieceSeat(p)!==seat)continue;
  const r=Math.floor(i/6),c=i%6,t=p.toUpperCase();
  if(t==='N'){for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<6&&cc>=0&&cc<6)set.add(rr*6+cc)}continue}
  if(t==='K'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<6&&cc>=0&&cc<6)set.add(rr*6+cc)}continue}
  const dirs=t==='R'?[[1,0],[-1,0],[0,1],[0,-1]]:t==='B'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<6&&cc>=0&&cc<6){const j=rr*6+cc;set.add(j);if(board[j]!=='-')break;rr+=dr;cc+=dc}}}
 return set}
function xrInCheck(board,seat){const k=xrKingSquare(board,seat);if(k<0)return false;return xrAttackSquares(board,seat==='p1'?'p2':'p1').has(k)}
// Lances pseudo-legais (sem filtrar o xeque próprio) — {from,to}.
function xrPseudoMoves(board,seat){
 const out=[];
 for(let i=0;i<36;i++){
  const p=board[i];if(!p||p==='-'||xrPieceSeat(p)!==seat)continue;
  const r=Math.floor(i/6),c=i%6,t=p.toUpperCase();
  const add=(rr,cc)=>{if(rr<0||rr>5||cc<0||cc>5)return false;const j=rr*6+cc,q=board[j];
   // O rei nunca pode ser capturado (o jogo termina no xeque-mate antes):
   // uma casa com o rei rival não é destino, nem se passa por ela.
   if(q==='-'){out.push({from:i,to:j});return true}
   if(xrPieceSeat(q)!==seat){if(q.toUpperCase()==='K')return false;out.push({from:i,to:j})}
   return false};
  if(t==='N'){for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])add(r+dr,c+dc);continue}
  if(t==='K'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(dr||dc)add(r+dr,c+dc)}continue}
  const dirs=t==='R'?[[1,0],[-1,0],[0,1],[0,-1]]:t==='B'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(add(rr,cc)){rr+=dr;cc+=dc}}}
 return out}
// Lances legais: o pseudo-lance não pode deixar o próprio rei em xeque.
function xrMoves(board,seat){
 return xrPseudoMoves(board,seat).filter(m=>{
  const nb=[...board];nb[m.to]=nb[m.from];nb[m.from]='-';
  return !xrInCheck(nb,seat)})}
function xrMaterial(board,seat){let s=0;for(const p of board)if(p!=='-'&&xrPieceSeat(p)===seat)s+=XR_VAL[p.toUpperCase()]||0;return s}
// Peças que o assento CAPTUROU (peças do rival que faltam no tabuleiro):
// cada lado começa com 1 rainha, 1 torre, 1 bispo e 1 cavalo.
function xrCaptured(board,seat){
 const opp=seat==='p1'?'p2':'p1';
 const have={Q:0,R:0,B:0,N:0};
 for(const p of board)if(p!=='-'&&xrPieceSeat(p)===opp)have[p.toUpperCase()]++;
 const out=[];for(const k of ['Q','R','B','N']){const n=1-(have[k]||0);for(let i=0;i<n;i++)out.push(opp==='p1'?XR_GLYPH[k]:XR_GLYPH[k.toLowerCase()])}
 return out}
// O rei do assento chegou à última fileira do rival?
function xrKingRace(board,seat){const k=xrKingSquare(board,seat);if(k<0)return false;return seat==='p1'?k>=30:k<6}
// Chave da posição para a repetição tripla: tabuleiro + lado a mover.
function xrKey(board,turn){return board.join('')+turn}
// Diferença entre dois tabuleiros: 1 lance (com ou sem captura).
// null se não for exatamente 1 lance — reinício ou bagunça.
function xrMoveDiff(prev,next){
 if(!Array.isArray(prev)||!Array.isArray(next)||prev.length!==next.length)return null;
 const emptied=[],filled=[],changed=[];
 for(let i=0;i<36;i++){const a=prev[i],b=next[i];if(a===b)continue;
  if(a!=='-'&&b==='-')emptied.push(i);
  else if(a==='-'&&b!=='-')filled.push(i);
  else if(a!=='-'&&b!=='-'&&a!==b)changed.push(i);
  else return null}
 if(emptied.length!==1)return null;
 if(filled.length===1&&!changed.length)return {moves:[{from:emptied[0],to:filled[0]}],removed:[]};
 if(changed.length===1&&!filled.length&&xrPieceSeat(prev[emptied[0]])===xrPieceSeat(next[changed[0]]))return {moves:[{from:emptied[0],to:changed[0]}],removed:[changed[0]]};
 return null}
// Aplica o lance do assento no estado da sala (mutação + turno).
// Ordem dos fins: corrida do rei (com a última chance) → xeque-mate /
// afogamento → limite de 30 lances (material) → repetição tripla.
function xrApply(s,seat,from,to){
 const legal=xrMoves(s.board,seat);
 const mv=legal.find(m=>m.from===from&&m.to===to);
 if(!mv)return {over:false,err:'Lance inválido.'};
 const piece=s.board[from],captured=s.board[to];
 const nb=[...s.board];nb[to]=piece;nb[from]='-';
 noteMoveAnim({game:'xrelampago',path:[from,to],caps:captured!=='-'?[to]:[]});
 s.board=nb;
 s.moves[seat]=(s.moves[seat]||0)+1;
 const opp=seat==='p1'?'p2':'p1';
 // 1. Corrida do rei.
 if(xrKingRace(nb,seat)){
  if(seat==='p1'){
   s.lastChance=true;s.turn='p2';s.hist.push(xrKey(nb,'p2'));
   s.log='🏁 Rei branco chegou à fileira 6! As pretas têm uma última chance.';
   if(!xrMoves(nb,'p2').length){s.lastChance=false;s.log='As pretas não têm lance — o rei branco venceu a corrida!';return matchEnd(s,'p1')}
   return {over:false}}
  if(s.lastChance){s.lastChance=false;s.log='Empate! Os dois reis chegaram à última fileira.';return matchEnd(s,'empate')}
  s.log='🏁 O rei preto chegou à fileira 1!';return matchEnd(s,'p2')}
 // Última chance: as pretas jogaram sem chegar — o rei branco vence.
 if(s.lastChance&&seat==='p2'){s.lastChance=false;s.log='O rei branco venceu a corrida!';return matchEnd(s,'p1')}
 // 2. Xeque-mate / afogamento do rival.
 const oppMoves=xrMoves(nb,opp);
 if(!oppMoves.length){
  if(xrInCheck(nb,opp)){s.log='Xeque-mate! '+xrPieceName(piece)+' deu o mate.';return matchEnd(s,seat)}
  s.log='Afogamento — ninguém tem lance. Empate.';return matchEnd(s,'empate')}
 // 3. Limite de 30 lances por jogador: mais material vence.
 if((s.moves.p1||0)>=XR_LIMIT&&(s.moves.p2||0)>=XR_LIMIT){
  const a=xrMaterial(nb,'p1'),b=xrMaterial(nb,'p2');
  if(a>b){s.log='Limite de 30 lances — mais material vence!';return matchEnd(s,'p1')}
  if(b>a){s.log='Limite de 30 lances — mais material vence!';return matchEnd(s,'p2')}
  s.log='Limite de 30 lances — material igual. Empate.';return matchEnd(s,'empate')}
 // 4. Repetição tripla (v38: melhoria aprovada — a v1.0 não tinha).
 s.turn=opp;
 const key=xrKey(nb,opp);
 s.hist.push(key);
 if(s.hist.filter(h=>h===key).length>=3){s.log='Posição repetida 3 vezes — empate.';return matchEnd(s,'empate')}
 s.log='';
 return {over:false}}
// Avaliação (do ponto de vista de maxSeat): material (Q9 R5 B3 N3) +
// progresso do rei na corrida — cada fileira avançada vale 30 pontos,
// porque a corrida decide metade das partidas no nível 3 do Rafael.
function xrEval(board,maxSeat){
 const opp=maxSeat==='p1'?'p2':'p1';
 let sc=(xrMaterial(board,maxSeat)-xrMaterial(board,opp))*100;
 const wk=xrKingSquare(board,'p1'),bk=xrKingSquare(board,'p2');
 const wAdv=wk>=0?Math.floor(wk/6):0, bAdv=bk>=0?5-Math.floor(bk/6):0;
 sc+=(maxSeat==='p1'?wAdv-bAdv:bAdv-wAdv)*30;
 return sc}
// Aplicação de lance dentro da busca (estado leve, sem hist): devolve
// {b,m,lc,over,win}. Mate/afogamento NÃO são testados aqui — o nó filho
// do minimax os detecta ao gerar lances (testar em todo lance custaria
// uma geração completa por filho). A repetição não entra na busca (rara,
// e o jogo real a pega); o limite de 30 lances e a última chance entram.
function xrSearchApply(st,seat,mv){
 const nb=[...st.b];nb[mv.to]=nb[mv.from];nb[mv.from]='-';
 const m={p1:st.m.p1,p2:st.m.p2};m[seat]++;
 const opp=seat==='p1'?'p2':'p1';
 let lc=st.lc;
 if(xrKingRace(nb,seat)){
  if(seat==='p1')return {b:nb,m,lc:true,over:false,win:null};
  if(lc)return {b:nb,m,lc:false,over:true,win:'empate'};
  return {b:nb,m,lc:false,over:true,win:'p2'}}
 if(lc&&seat==='p2')return {b:nb,m,lc:false,over:true,win:'p1'};
 if(m.p1>=XR_LIMIT&&m.p2>=XR_LIMIT){const a=xrMaterial(nb,'p1'),c=xrMaterial(nb,'p2');return {b:nb,m,lc:false,over:true,win:a>c?'p1':c>a?'p2':'empate'}}
 return {b:nb,m,lc,over:false,win:null}}
let XR_NODES=0;
const XR_NODE_CAP=20000;
function xrMinimax(st,seat,depth,alpha,beta,maxSeat){
 XR_NODES++;
 if(XR_NODES>XR_NODE_CAP||depth===0)return xrEval(st.b,maxSeat);
 const moves=xrMoves(st.b,seat);
 if(!moves.length){
  // Sem lance: se as brancas já correram, as pretas não responderam —
  // o rei branco vence; senão, mate (em xeque) ou afogamento.
  if(st.lc)return maxSeat==='p1'?10000:-10000;
  if(xrInCheck(st.b,seat))return seat===maxSeat?-10000:10000;
  return 0}
 if(seat===maxSeat){
  let best=-1e9;
  for(const mv of moves){
   const r=xrSearchApply(st,seat,mv);
   const val=r.over?(r.win==='empate'?0:r.win===maxSeat?10000+depth:-10000-depth):xrMinimax(r,seat==='p1'?'p2':'p1',depth-1,alpha,beta,maxSeat);
   if(val>best)best=val;if(best>alpha)alpha=best;if(beta<=alpha)break}
  return best}
 let best=1e9;
 for(const mv of moves){
  const r=xrSearchApply(st,seat,mv);
  const val=r.over?(r.win==='empate'?0:r.win===maxSeat?10000+depth:-10000-depth):xrMinimax(r,seat==='p1'?'p2':'p1',depth-1,alpha,beta,maxSeat);
  if(val<best)best=val;if(best<beta)beta=best;if(beta<=alpha)break}
 return best}
// IA nos níveis do Rafael: Fácil = profundidade 1 com 30% de aleatório;
// Médio = profundidade 2; Difícil = profundidade 3 com teto de 20 mil
// nós (profundidade 4 foi descartada: no POCO ela passaria de 1s por
// lance e travaria o ritmo do jogo; no nível 3 do Rafael, ~7 em 10
// partidas já terminam por corrida).
function xrAiAction(s,seat,level){
 const moves=xrMoves(s.board,seat);
 if(!moves.length)return null;
 if(level==='facil'){
  if(Math.random()<0.3)return rnd(moves);
  const st={b:s.board,m:{p1:s.moves.p1||0,p2:s.moves.p2||0},lc:!!s.lastChance};
  const scored=moves.map(m=>{const r=xrSearchApply(st,seat,m);return {m,v:r.over?(r.win==='empate'?0:r.win===seat?10000:-10000):xrEval(r.b,seat)}});
  const best=Math.max(...scored.map(x=>x.v));
  const top=scored.filter(x=>x.v===best);
  return rnd(top).m}
 const depth=level==='dificil'?3:2;
 XR_NODES=0;
 const st={b:s.board,m:{p1:s.moves.p1||0,p2:s.moves.p2||0},lc:!!s.lastChance};
 let best=moves[0],bestVal=-1e9;
 for(const m of moves){
  const r=xrSearchApply(st,seat,m);
  const val=r.over?(r.win==='empate'?0:r.win===seat?10000+depth:-10000-depth):xrMinimax(r,seat==='p1'?'p2':'p1',depth-1,-1e9,1e9,seat);
  if(val>bestVal){bestVal=val;best=m}}
 return best}

// --- Batalha Naval (10x10; navios 5, 4, 3, 3 e 2) ---
const NAVAL_SHIPS=[{n:'Porta-aviões',len:5},{n:'Encouraçado',len:4},{n:'Cruzador',len:3},{n:'Submarino',len:3},{n:'Contratorpedeiro',len:2}];
function navalShipCells(anchor,len,horizontal){
 const cells=[],r=Math.floor(anchor/10),c=anchor%10;
 for(let k=0;k<len;k++){const rr=horizontal?r:r+k,cc=horizontal?c+k:c;if(rr>9||cc>9)return null;cells.push(rr*10+cc)}
 return cells}
function navalCanPlace(ships,selfIdx,cells){
 if(!cells)return false;
 return !ships.some((s,i)=>i!==selfIdx&&s.cells.some(x=>cells.includes(x)))}
function navalRandomShips(){
 const ships=[];
 for(const sh of NAVAL_SHIPS){
  let placed=false,guard=0;
  while(!placed&&guard++<500){
   const horizontal=Math.random()<0.5,r=Math.floor(Math.random()*10),c=Math.floor(Math.random()*10);
   const cells=navalShipCells(r*10+c,sh.len,horizontal);
   if(!navalCanPlace(ships,-1,cells))continue;
   ships.push({name:sh.n,len:sh.len,cells,horizontal});placed=true}
  if(!placed)return navalRandomShips()}
 return ships}
function navalShipAt(ships,idx){return ships.findIndex(s=>s.cells.includes(idx))}
function navalAfloat(s,seat){
 const opp=seat==='p1'?'p2':'p1',shots=s.shots[opp]||{};
 return (s.ships[seat]||[]).filter(sh=>!sh.cells.every(c=>shots[c]==='hit'||shots[c]==='sunk')).length}
function navalApplyShot(s,seat,idx){
 const opp=seat==='p1'?'p2':'p1';
 if(s.shots[seat][idx])return {over:false,err:'Você já atirou aí.'};
 const si=navalShipAt(s.ships[opp],idx);
 if(si<0){s.shots[seat][idx]='miss';s.log='💧 Água!'}
 else{
  const ship=s.ships[opp][si];
  s.shots[seat][idx]='hit';
  if(ship.cells.every(c=>s.shots[seat][c]==='hit'||s.shots[seat][c]==='sunk')){
   ship.cells.forEach(c=>{s.shots[seat][c]='sunk'});
   s.log='💥 Afundou o '+ship.name+' do rival!'}
  else s.log='🎯 Acertou um navio!';
  if((s.ships[opp]||[]).every(sh=>sh.cells.every(c=>s.shots[seat][c]==='hit'||s.shots[seat][c]==='sunk'))){return matchEnd(s,seat)}}
 s.turn=opp;
 return {over:false}}
function navalAiAction(s,seat){
 const shots=s.shots[seat],level=s.aiLevel||'medio';
 const unresolved=Object.keys(shots).filter(k=>shots[k]==='hit').map(Number);
 const targets=[];
 for(const h of unresolved){
  const r=Math.floor(h/10),c=h%10;
  [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([rr,cc])=>{
   if(rr>=0&&rr<10&&cc>=0&&cc<10){const idx=rr*10+cc;if(!shots[idx]&&!targets.includes(idx))targets.push(idx)}})}
 if(targets.length&&(level!=='facil'||Math.random()<0.5))return rnd(targets);
 const free=[];for(let i=0;i<100;i++)if(!shots[i])free.push(i);
 return rnd(free)}
// --- Loop da IA (v10): roda a vez de cada IA em sequência até voltar a vez
// de um humano. Guarda de iterações contra loop infinito.
// --- Motor da IA: ritmo humano, passo a passo (v16) ---
// Um passo da IA (v16): UMA ação — comprar OU jogar, rolar OU mover.
// O aiLoop antigo fazia tudo de uma vez e salvava uma única vez: a jogada
// do humano e a resposta da IA apareciam juntas na tela, do nada. Agora
// cada passo é um save separado, com um intervalo entre eles (ver
// scheduleAi), então dá para acompanhar jogada por jogada.
function aiStep(r,s){
 const seat=s.turn,level=s.aiLevel||'medio',g=r.g;let res={over:false};
 if(g==='velha')return {over:false}; // a Velha tem passo próprio (velhaAiStepSave)
 if(g==='uno'){
  // Se a IA acabou de comprar (passo anterior), agora ela decide: joga a
  // carta comprada se for jogável, senão passa a vez.
  if(s.drew){const drawn=s.drewCard;
   const di=drawn!=null?s.hands[seat].indexOf(drawn):-1;
   if(di>=0&&unoPlayable(drawn,s.top,s.color)){let color=null;
    if(drawn==='W'||drawn==='W4'){const counts={};s.hands[seat].forEach(c=>{if(c[0]!=='W')counts[c[0]]=(counts[c[0]]||0)+1});color=(Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]||['R'])[0]}
    res=unoApply(s,seat,di,color)}
   else{s.drew=false;delete s.drewCard;s.turn=nextSeat(s,seat)}
   return res}
  const act=unoAiAction(s,seat,level);
  if(act.type==='draw'){const before=(s.hands[seat]||[]).length;drawUno(s,seat,1);
   const after=(s.hands[seat]||[]).length;
   if(after>before){s.drew=true;s.drewCard=s.hands[seat][after-1]} // fica para o próximo passo: jogar ou passar
   else s.turn=nextSeat(s,seat);
   return {over:false}}
  res=unoApply(s,seat,act.idx,act.color);return res}
 if(g==='truco'){
  // v35: a IA também pede truco — antes, só respondia ao pedido do humano.
  // O pedido salva o trucoPending e NÃO joga carta: a vez fica com o
  // humano (aceitar/correr), e a IA joga no passo seguinte.
  if(trucoAiWantsCall(s,seat)){const next=trucoNextStake(s.stake);s.trucoPending={by:seat,value:next};s.lastRaiseTeam=teamOf(seat);s.log=aiNameFor(level,seat)+' pediu '+trucoCallName(next)+'! Vale '+next+'.';return res}
  const act=trucoAiAction(s,seat,level);
  const card=s.hands[seat].splice(act.idx,1)[0];s.table[seat]=card;s.turn=nextSeat(s,seat);trucoResolveRound(s,seat=>seatName(r,seat));
  if(s.phase==='over')return {over:true,winner:s._winner};
  return res}
 if(g==='buraco'||g==='pife'||g==='cacheta'){const act=meldAiAction(s,seat,level,g);return meldApply(s,seat,act,g)}
 if(g==='loveletter'){const act=loveAiAction(s,seat,level);return lovePlay(s,seat,act.idx,act.guess,act.target)}
 if(g==='domino'){const act=domAiAction(s,seat,level);
  if(act.type==='pass')return domPass(s,seat);
  return domPlay(s,seat,act.tile,act.side)}
 if(g==='damas'){const mv=damasAiAction(s,seat,level);
  if(!mv)return matchEnd(s,seat==='p1'?'p2':'p1');
  return damasApplyFull(s,seat,mv)}
 if(g==='onca'){const act=oncaAiAction(s,seat,level);
  if(!act)return matchEnd(s,seat==='p1'?'p2':'p1');
  return oncaApplyFull(s,seat,act.path)}
 if(g==='ludo'){
  // O turno da IA no Ludo era rolar+mover (e rolar de novo com 6) tudo num
  // save só: o peão aparecia do nada na casa final. Agora rolar é um
  // passo e mover é outro — o dado aparece antes do peão andar.
  if(s.ludoPhase==='roll'){
   const roll=ludoRoll(s,seat);
   if(roll.threeSix)return {over:false};
   const moves=ludoLegalMoves(s,seat);
   if(!moves.length){delete s.dice;s.ludoPhase='roll';s.sixStreak=0;s.turn=nextSeat(s,seat);s.log='🎲 Sem lance possível com o dado. Vez passada.'}
   return {over:false}}
  const moves=ludoLegalMoves(s,seat);
  if(!moves.length){delete s.dice;s.ludoPhase='roll';s.turn=nextSeat(s,seat);return {over:false}}
  const mv=level==='facil'?rnd(moves):ludoBestMove(s,seat,moves,level);
  return ludoApplyMove(s,seat,mv.pawn)}
 if(g==='lig4'){const col=lig4AiAction(s,seat,level);
  if(col<0)return matchEnd(s,'empate');
  return lig4Apply(s,seat,col)}
 if(g==='reversi'){const mv=revAiAction(s,seat,level);
  if(!mv){ // a IA não tem jogada: passa a vez; se o rival também não tiver, fim
   const opp=seat==='p1'?'p2':'p1';
   if(revMoves(s.board,revColor(opp)).length){s.log='A IA não tem jogada e passa a vez.';s.turn=opp;return {over:false}}
   return revEnd(s)}
  return revApply(s,seat,mv.to)}
 // v37: Jogo dos Pontinhos — a IA desenha uma linha; fechar quadrado dá
 // vez extra, então o ramo pode jogar várias vezes seguidas até passar
 // a vez ou fechar a partida (o aiLoop continua enquanto for a vez dela).
 if(g==='pontinhos'){
  const e=pontAiAction(s,seat,level);
  if(!e){return matchEnd(s,'empate')}
  return pontApply(s,seat,e.kind,e.i)}
 // v37: Trilha — se há um moinho pendente da IA, ela remove uma peça do
 // rival (s.mill é o assento que formou o moinho; s.turn ainda é dele).
 // Senão a IA faz a jogada dela.
 if(g==='trilha'){
  if(s.mill===seat){
   const rem=trilhaBestRemoval(s.board,seat);
   if(rem==null){s.mill='';return {over:false}}
   return trilhaRemove(s,seat,rem)}
  const mv=trilhaAiAction(s,seat,level);
  if(!mv){s.log='IA sem lance!';return matchEnd(s,seat==='p1'?'p2':'p1')}
  return trilhaApply(s,seat,mv.from,mv.to)}
 // v38: Xadrez Relâmpago — a IA joga um lance (minimax por nível).
 if(g==='xrelampago'){
  const mv=xrAiAction(s,seat,level);
  if(!mv){
   // Sem lance legal: se a última chance estava pendente, o rei branco
   // venceu a corrida; senão, xeque-mate (em xeque) ou afogamento.
   if(s.lastChance)return matchEnd(s,'p1');
   return xrInCheck(s.board,seat)?matchEnd(s,seat==='p1'?'p2':'p1'):matchEnd(s,'empate')}
  return xrApply(s,seat,mv.from,mv.to)}
 if(g==='naval'){const idx=navalAiAction(s,seat);return navalApplyShot(s,seat,idx)}
 return {over:false,noop:true}}
function aiLoop(r,s){
 let guard=0;
 while(s.ai&&isAiSeat(s,s.turn)&&s.phase!=='over'&&!s._winner&&guard++<1000){
  const res=aiStep(r,s);
  if(res.noop)break;
  if(res.over)break;
  if(s.phase==='over')break}
 return s}
// Ritmo humano da IA (v16): cada passo é um save separado, com um
// intervalo entre eles, para a jogada aparecer uma por vez e dar para
// acompanhar. O agendamento é por estado (AI_CATCH): o mesmo estado nunca
// agenda duas vezes, e a cadeia continua sozinha a cada save/render.
let AI_PACE_MS=800;
let AI_PACE_TIMER=null;
function setAiPace(ms){AI_PACE_MS=Math.max(0,+ms||0)}
function getAiPace(){return AI_PACE_MS}
// v33: jogos de carta jogam mais devagar que os de tabuleiro — dá tempo de
// ver a carta que a IA jogou na mesa antes da próxima jogada. O teste que
// congela a IA (setAiPace alto) continua congelado: o múltiplo de um valor
// alto segue alto, e setAiPace(0) zera tudo.
// v49 (feedback do Rafael): "todos jogos de cartas a ia está jogando MT
// rápido" — com 3 IAs as jogadas encadeavam a cada 1,6s e ele não lia as
// mensagens nem via as jogadas. TODOS os jogos de carta vão a ~3,2s por
// passo da IA (voo da carta + destaque da última jogada + flash de 4s
// legível antes da próxima IA jogar); tabuleiro e Dominó ficam nos 800ms
// (sem arrastar).
function aiPaceFor(g){return CARD_GAMES.includes(g)?AI_PACE_MS*4:AI_PACE_MS}
function stableStr(v){
 if(v===null||typeof v!=='object')return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(stableStr).join(',')+']';
 return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stableStr(v[k])).join(',')+'}'}
// Assinatura do estado sem os nulls transitórios: o stateUpdate escreve
// nulls dentro de `s` (para apagar filhos no Firebase) e o banco os remove
// na leitura — sem limpar, o estado local (com nulls) e o estado lido do
// banco (sem eles) teriam assinaturas diferentes e o mesmo estado seria
// agendado duas vezes, com o segundo agendamento limpando o timer do
// primeiro e deixando a vez da IA presa.
function cleanNulls(v){
 if(Array.isArray(v))return v.map(cleanNulls);
 if(v&&typeof v==='object'){const o={};for(const [k,x] of Object.entries(v))if(x!==null&&x!==undefined)o[k]=cleanNulls(x);return o}
 return v}
function scheduleAi(r,sOverride){
 try{
  const s=sOverride||(r&&r.s);
  if(!s||!s.ai||s.phase==='over'||s._winner||(r&&r.status==='done'))return;
  // A vez pode ser da IA (passo de jogo) ou estar pendente de resposta ao
  // truco (a vez continua do humano, mas a IA precisa responder). A Velha
  // não tem assento em s.turn: a vez dela é s.t ('X' humano, 'O' IA).
  const pendingTruco=s.trucoPending&&s.ai;
  const aiTurn=r.g==='velha'?(s.t==='O'):isAiSeat(s,s.turn);
  if(!pendingTruco&&!aiTurn)return;
  const sig=rid+'|'+stableStr(cleanNulls(s));
  if(sig===AI_CATCH)return; // já agendado para este estado
  AI_CATCH=sig;
  if(AI_PACE_TIMER)clearTimeout(AI_PACE_TIMER);
  // Guarda o rid do agendamento: o listener de salas substitui o objeto
  // `rooms` a cada save, então comparar o objeto da sala (cur!==r) não
  // funciona — o que vale é não ter saído da sala (rid mudou).
  const myRid=rid;
  AI_PACE_TIMER=setTimeout(()=>{AI_PACE_TIMER=null;runAiStep(r,myRid)},aiPaceFor(r.g));
 }catch(e){}}
async function runAiStep(r,myRid){
 try{
  if(myRid!==undefined&&myRid!==rid){AI_CATCH='';return} // saiu da sala: cancela a cadeia
  const cur=rooms[rid];
  if(!cur){AI_CATCH='';return}
  const s=clone(cur.s);
  if(!s||!s.ai||s.phase==='over'||s._winner||cur.status==='done'){AI_CATCH='';return}
  AI_CATCH='';
  if(s.trucoPending){
   // v35: a IA só responde ao pedido do HUMANO. Quando o pedido é dela,
   // a vez fica com o humano (aceitar/correr) — resolver aqui faria a IA
   // responder ao próprio pedido.
   if(!isAiSeat(s,s.trucoPending.by)){trucoAiResolve(s);await R().update(stateUpdate(finishCardOrState(cur,s)));}
   return}
  if(cur.g==='velha'){await velhaAiStepSave(cur,s);return}
  if(!isAiSeat(s,s.turn))return;
  const seat=s.turn,before=JSON.stringify(s);
  aiStep(cur,s);
  if(JSON.stringify(s)===before){ // nada mudou: não deixa a vez presa
   if(isAiSeat(s,s.turn))s.turn=nextSeat(s,seat)}
  await R().update(stateUpdate(finishCardOrState(cur,s)));
 }catch(e){}}
// finishCardOrState: se a IA fechou a partida, monta o cartão de fim
// (status done + winner); senão, salva só o estado.
function finishCardOrState(r,s){
 if(s._winner)return finishCard(r,s,s._winner);
 return {s}}
// Resposta da IA ao truco (v16): aceita ou corre. Antes, a resposta vinha
// no mesmo save do pedido e aparecia do nada; agora o pedido é salvo
// primeiro e a resposta chega num passo separado, no ritmo humano.
// (Corrige também um resto antigo: ao aceitar, o trucoPending ficava
// para sempre no estado e o banner "pediu TRUCO" nunca sumia.)
// --- v49: IA do Truco como jogador mediano, com blefe (pedido do Rafael:
// antes ela SEMPRE corria sem carta forte e quase nunca pedia — jogo
// chato). A decisão usa a força da mão + a situação (vazas vencidas,
// placar, valor do pedido) e uma pitada de aleatoriedade: pede com mão
// forte, às vezes com mão média, blefa de vez em quando com mão fraca
// (principalmente ganhando a vaza), aceita às vezes sem carta forte
// (paga o blefe), corre com mão ruim de verdade e, com mão muito forte,
// às vezes aumenta (SEIS/NOVE/DOZE) em vez de só aceitar. No 2x2 quem
// responde é o TIME: a mão do parceiro conta. Regras intactas: mão de
// onze sem pedido, escada 1→3→6→9→12 alternando entre as duplas (v50),
// correr entrega o valor anterior ao pedinte.
function trucoCardValue(card,vira){const st=trucoStrength(card,vira);return st>=100?11+(st-100):st}
function trucoHandScore(hand,vira){return (hand||[]).reduce((a,c)=>a+trucoCardValue(c,vira),0)}
function trucoTricks(s,team){return teamSeats(s,team).reduce((a,x)=>a+(s.roundWins?.[x]||0),0)}
function trucoPosition(s,seat){
 const team=teamOf(seat),opp=team==='A'?'B':'A';
 return trucoHandScore(s.hands[seat],s.vira)+6*(trucoTricks(s,team)-trucoTricks(s,opp))+(3-(s.hands[seat]||[]).length)*2}
function trucoAiResolve(s){
 const p=s.trucoPending;if(!p)return;
 const aiSeat=seatList(s).find(x=>isAiSeat(s,x));
 const team=teamOf(aiSeat),opp=team==='A'?'B':'A',lv=s.aiLevel||'medio';
 // O time responde: melhor mão cheia + 40% da mão do parceiro.
 const scores=teamSeats(s,team).map(x=>trucoHandScore(s.hands[x],s.vira)).sort((a,b)=>b-a);
 let pos=scores[0]+(scores[1]?scores[1]*0.4:0)+6*(trucoTricks(s,team)-trucoTricks(s,opp));
 // Pressão do placar: correr entrega o valor anterior (s.stake) — se isso
 // fecha a partida para o adversário, aceita quase sempre; pedido caro
 // pede cautela.
 if(teamPts(s,opp)+s.stake>=12)pos+=8;
 if(teamPts(s,team)+p.value>=12)pos+=3;
 pos-=Math.max(0,p.value-3)*0.7;
 let acceptP,raiseP=0;
 if(pos>=27){acceptP=1;raiseP=lv==='facil'?0.08:lv==='dificil'?0.55:0.4}
 else if(pos>=22){acceptP=lv==='facil'?0.75:0.92;raiseP=lv==='dificil'?0.18:lv==='medio'?0.1:0}
 else if(pos>=18)acceptP=lv==='facil'?0.6:lv==='dificil'?0.78:0.72;
 else if(pos>=14)acceptP=lv==='facil'?0.5:lv==='dificil'?0.5:0.55;
 else if(pos>=10)acceptP=lv==='facil'?0.42:lv==='dificil'?0.28:0.36;
 else acceptP=lv==='facil'?0.35:lv==='dificil'?0.12:0.2;
 if(p.value>=12)raiseP=0;
 const roll=Math.random();
 if(roll<raiseP){
  // Aumenta como o humano no modal SEIS: aceita o valor pedido e levanta
  // para o próximo degrau — a vez de responder passa para o humano.
  // v50: responder levantando continua legal (é a alternância) e marca
  // a dupla da IA como a do último pedido.
  const next=trucoNextStake(p.value);
  s.stake=p.value;s.trucoPending={by:aiSeat,value:next};s.lastRaiseTeam=team;
  s.log=aiNameFor(lv,aiSeat)+' pediu '+trucoCallName(next)+'! Vale '+next+'.';
  return}
 if(roll<raiseP+(1-raiseP)*acceptP){s.stake=p.value;delete s.trucoPending;s.log=aiNameFor(lv,aiSeat)+' aceitou o truco! Vale '+p.value+'.';return}
 // v50: correr entrega o valor ANTERIOR ao pedido (s.stake): correu do
 // truco = 1, do seis = 3, do nove = 6, do doze = 9.
 addPts(s,p.by,s.stake,'truco');s.log=aiNameFor(lv,aiSeat)+' correu do truco! +'+s.stake+' ponto(s) para você.';
 if(teamPts(s,teamOf(p.by))>=12){s.phase='over';s._winner=p.by;delete s.trucoPending;return}
 Object.assign(s,nextRoundState('truco',s));
 delete s.trucoPending}
// --- v49: quando a IA pede truco — em qualquer vaza (não só no começo da
// mão), por força da posição: mão forte pede muito, média às vezes, fraca
// blefa de vez em quando. Na mão de onze (11 a 11) não há pedido.
function trucoAiWantsCall(s,seat){
 if(s.trucoPending||s.stake>=12||isMaoDeOnze(s))return false;
 // v50: os pedidos alternam — se a dupla da IA fez o último pedido, ela
 // NÃO levanta de novo: quem pode pedir é quem aceitou. (Antes ela pedia
 // truco, seis, nove e doze sozinha — o erro que o Rafael viu.)
 if(s.lastRaiseTeam===teamOf(seat))return false;
 const hand=s.hands[seat]||[];if(!hand.length)return false;
 const lv=s.aiLevel||'medio',pos=trucoPosition(s,seat);
 // Depois de um aceite, não levanta de novo sem mão de verdade.
 if(s.stake>=6&&pos<23)return false;
 let p;
 if(pos>=28)p=lv==='facil'?0.55:1;
 else if(pos>=23)p=lv==='facil'?0.3:lv==='dificil'?0.72:0.58;
 else if(pos>=19)p=lv==='facil'?0.16:lv==='dificil'?0.5:0.4;
 else if(pos>=15)p=lv==='facil'?0.07:lv==='dificil'?0.3:0.22;
 else if(pos>=11)p=lv==='facil'?0.03:lv==='dificil'?0.2:0.16; // blefe
 else p=lv==='facil'?0.015:lv==='dificil'?0.12:0.09; // blefe
 const next=trucoNextStake(s.stake);
 if(next>=12)p*=0.5;else if(next===9)p*=0.65;else if(next===6)p*=0.8; // blefar caro é mais raro
 if(seatList(s).length>2)p*=0.72; // dupla: os dois não pedem toda hora
 if(teamPts(s,teamOf(seat))+next>=12&&pos>=17)p=Math.min(1,p+0.15); // fechar a partida
 return Math.random()<p}
// Passo da IA no Jogo da Velha (v16): um lance por save, no ritmo humano.
// A jogada do humano salva só o X (vez 'O'); a IA responde depois, num
// save separado — antes, os dois lances iam no mesmo update e o O aparecia
// do nada junto com o X.
async function velhaAiStepSave(r,s){
 const b=[...s.b];
 const ai=aiMove(b.join(''),s.aiLevel||aiLevel('velha'));
 if(ai>=0)b[ai]='O';
 const winFor=(bd,tt)=>WIN_LINES.some(l=>l.every(j=>bd[j]===tt));
 if(winFor(b,'O'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'ia'});
 if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'empate'});
 return R().update({'s/b':b.join(''),'s/t':'X'});
}
// O update() do Firebase só escreve as chaves presentes no objeto: uma chave
// transitória apagada no estado local (delete s.mid, s.dice, s.drewCard,
// s.peek, s.trucoPending) continuaria viva no banco e voltaria na próxima
// leitura. Foi assim que as Damas travaram: o mid da cadeia terminada ficava
// no banco apontando para uma casa vazia, e quando a vez voltava para o mesmo
// jogador o jogo não achava lance. Ao salvar o estado completo, apagamos
// explicitamente as transitórias ausentes.
// HOTFIX v13: a exclusão TEM que ir DENTRO do objeto do estado (s[k]=null),
// nunca como chave 's/'+k separada no mesmo update. O update() do Firebase
// rejeita qualquer objeto em que um caminho é ancestral de outro — 's' é
// ancestral de 's/dice' — e o save INTEIRO falha com "update failed: values
// argument contains a path /s that is ancestor of another path /s/dice".
// Foi esse erro que travou todos os jogos na v12: quase todo save passa por
// aqui. Com um único caminho 's', o SDK aceita o update e o null aninhado
// apaga o filho no servidor, exatamente como uma exclusão 's/dice': null.
function stateUpdate(u){
 const s=u&&u.s;
 if(s&&typeof s==='object'){
  for(const k of ['mid','drewCard','peek','dice','trucoPending'])
   if(s[k]==null)s[k]=null}
 return u}
function applyAndSave(r,s){
 // Aplica o loop da IA e salva o estado, encerrando a partida se houver vencedor.
 if(s.phase==='over'&&s._winner){const fin=finishCard(r,s,s._winner);return R().update(stateUpdate(fin))}
 if(s._winner){const fin=finishCard(r,s,s._winner);return R().update(stateUpdate(fin))}
 return R().update(stateUpdate({s}))}
function cardWinnerUpdate(r,s,res){
 if(res&&res.over){const fin=finishCard(r,s,res.winner);return R().update(stateUpdate(fin))}
 return R().update(stateUpdate({s}))}

// --- Salvar estado de jogo de cartas (com loop da IA e fim de partida) ---
async function saveCard(r,s,res){
 if(res&&res.over){await R().update(stateUpdate(finishCard(r,s,res.winner)));return}
 if(s.phase==='over'&&s._winner){await R().update(stateUpdate(finishCard(r,s,s._winner)));return}
 await R().update(stateUpdate({s}))}
async function afterHumanCard(r,s,res){
 if(res&&res.over){await saveCard(r,s,res);return}
 if(s.phase==='over'){await saveCard(r,s);return}
 // v16: salva SÓ a jogada do humano e agenda a resposta da IA. Antes, o
 // aiLoop rodava aqui dentro e a jogada do humano + a resposta da IA iam
 // no mesmo save — as duas apareciam juntas na tela, do nada.
 if(s.ai&&(isAiSeat(s,s.turn)||s.trucoPending)){await saveCard(r,s);scheduleAi(r,s);return}
 await R().update(stateUpdate({s}))}
// --- Animação de movimento nos tabuleiros (v14) ---
// O app redesenha o tabuleiro inteiro a cada render (innerHTML), então uma
// transição CSS na peça não funcionaria: a peça é um elemento novo a cada
// vez. A animação usa um "fantasma": um elemento clonado que desliza da
// casa de origem até a de destino sobre o tabuleiro já renderizado, e some.
// A origem e o destino são descobertos por DIFERENÇA entre o tabuleiro
// anterior (guardado só neste aparelho, em PREV_ANIM, fora do Firebase) e
// o atual — funciona para jogada sua, da IA e do adversário em sala, sem
// tocar no fluxo de save. Quando a jogada foi aplicada aqui (o caminho
// exato é conhecido, ex.: saltos em cadeia de Damas ou o caminho do peão
// no Ludo), o registro da fila MOVE_QUEUE dá o caminho casa a casa; senão
// o fantasma desliza em linha reta da origem ao destino. As peças
// capturadas somem com um fade na casa onde estavam. Reversi já tem o
// "pop" de virada e Naval é tiro, não peça — os dois ficam de fora.
// Posição dos 31 pontos da Onça no grid 8×5 (também usada pelo render).
const ONCA_POS=(()=>{const p={};for(let i=0;i<25;i++)p[i]=[3+Math.floor(i/5),i%5];p[25]=[10,2];p[26]=[9,1];p[27]=[9,3];p[28]=[8,0];p[29]=[8,2];p[30]=[8,4];return p})(); // v18: o triângulo (toca) fica ABAIXO da grade (linhas 8-10); a grade 5×5 continua nas linhas 3-7.
let PREV_ANIM=null; // {rid,g,board,pawns,colors} — só local, nunca vai ao Firebase
function noteMoveAnim(rec){
 const now=Date.now();
 // Limpa registros velhos (a animação já tocou ou a sala mudou).
 MOVE_QUEUE=MOVE_QUEUE.filter(q=>now-q.ts<10000);
 const last=MOVE_QUEUE[MOVE_QUEUE.length-1];
 // Cadeia de capturas (Damas/Onça): o mesmo lance continua na casa onde o
 // anterior terminou — emenda o caminho em vez de criar outro registro.
 // v15: emenda TODO o resto do caminho (não só o destino), para o fantasma
 // passar pelas casas intermediárias na ordem (ex.: a casa do cachorro
 // capturado no meio do pulo da onça).
 if(last&&last.game===rec.game&&(rec.game==='damas'||rec.game==='onca')
    &&last.path[last.path.length-1]===rec.path[0]&&now-last.ts<8000){
  last.path.push(...rec.path.slice(1));last.caps.push(...(rec.caps||[]));last.ts=now;return}
 MOVE_QUEUE.push({...rec,ts:now});
 if(MOVE_QUEUE.length>12)MOVE_QUEUE=MOVE_QUEUE.slice(-12)}
// Diferença entre dois tabuleiros (arrays do mesmo tamanho): devolve os
// lances {from,to} e as casas que esvaziaram sem virar destino (capturas).
// null quando não dá para animar: muitas mudanças de uma vez (nova rodada)
// ou peças que trocaram no lugar (viradas do Reversi). eq compara o valor
// da peça que saiu com o da que chegou — em Damas, 'w' e 'W' são a mesma
// peça promovida no caminho, então o teste usa o lado da peça.
function boardMoveDiff(prev,next,eq){
 eq=eq||((a,b)=>a===b);
 if(!Array.isArray(prev)||!Array.isArray(next)||prev.length!==next.length)return null;
 const emptied=[],filled=[];
 for(let i=0;i<prev.length;i++){
  const a=prev[i],b=next[i];
  if(a===b)continue;
  if(a!=='-'&&b==='-')emptied.push({i,v:a});
  else if(a==='-'&&b!=='-')filled.push({i,v:b});
  else return null;
 }
 if(!filled.length||filled.length>2)return null;
 const used=new Set(),moves=[];
 for(const f of filled){
  const e=emptied.find(x=>!used.has(x.i)&&eq(x.v,f.v));
  if(e){used.add(e.i);moves.push({from:e.i,to:f.i})}
  else moves.push({from:null,to:f.i}); // sem origem (ex.: disco do Lig 4 caindo)
 }
 const removed=emptied.filter(x=>!used.has(x.i)).map(x=>x.i);
 return {moves,removed}}
// Diferença entre os peões do Ludo (passos por assento): devolve os peões
// que andaram {seat,pi,from,to} (casas [r,c]) e as casas de peões
// capturados (voltaram para a base). null sem o estado anterior.
function ludoMoveDiff(prevPawns,nextPawns,colors){
 if(!prevPawns||!nextPawns||!colors)return null;
 const moves=[],removed=[];
 const cellOf=(pawns,seat,pi)=>{
  const st=pawns[seat]&&pawns[seat][pi];
  if(st==null)return null;
  if(st<0)return {base:true,seat,pi};
  if(st===56)return [7,7];
  const col=colors[seat];
  if(st<=50)return LUDO_TRACK[(LUDO_START[col]+st)%52];
  return LUDO_HOME_COL[col][st-51]};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const seat of Object.keys(nextPawns)){
  for(let pi=0;pi<4;pi++){
   const a=cellOf(prevPawns,seat,pi),b=cellOf(nextPawns,seat,pi);
   if(same(a,b))continue;
   if(a&&b&&!a.base&&!b.base)moves.push({seat,pi,from:a,to:b});
   else if(a&&a.base&&b&&!b.base)moves.push({seat,pi,from:LUDO_BASE_SLOTS[colors[seat]][pi],to:b});
   else if(a&&!a.base&&b&&b.base)removed.push(a); // capturado: voltou para a base
   else if(a&&!a.base&&!b)removed.push(a);
   else if(!a&&b)moves.push({seat,pi,from:null,to:b});
  }}
 return {moves,removed}}
function animSnap(r){
 return {rid,g:r.g,
  board:Array.isArray(r.s.board)?[...r.s.board]:null,
  pawns:r.s.pawns?clone(r.s.pawns):null,
  colors:r.s.colors?{...r.s.colors}:null}}
function animReduced(){try{return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function animCellEl(boardEl,g,cell){
 if(!boardEl||!boardEl.children||cell==null)return null;
 if(g==='ludo'){const c=cell;return boardEl.children[c[0]*15+c[1]]||null}
 if(g==='onca'){const pos=ONCA_POS[cell];if(!pos)return null;return boardEl.children[pos[0]*5+pos[1]]||null}
 if(g==='trilha'){const pos=TRILHA_POS[cell];if(!pos)return null;return boardEl.children[pos[0]*7+pos[1]]||null}
 if(g==='xrelampago'){const r0=5-Math.floor(cell/6),c0=cell%6;return boardEl.children[r0*6+c0]||null}
 return boardEl.children[cell]||null}
function animRect(boardEl,el){
 const br=boardEl.getBoundingClientRect(),r=el.getBoundingClientRect();
 return {left:r.left-br.left,top:r.top-br.top,width:r.width,height:r.height}}
function animPlace(boardEl,pieceHTML,rect,extraCls){
 const g=document.createElement('div');
 g.className='anim-ghost'+(extraCls?' '+extraCls:'');
 g.innerHTML=pieceHTML;
 g.style.left=rect.left+'px';g.style.top=rect.top+'px';
 g.style.width=rect.width+'px';g.style.height=rect.height+'px';
 boardEl.appendChild(g);
 return g}
// Desliza o fantasma pelas casas do caminho (uma por vez) e some no fim.
function animSlide(boardEl,pieceHTML,rects,stepMs,done){
 if(!rects.length){done&&done();return}
 const g=animPlace(boardEl,pieceHTML,rects[0]);
 let i=0;
 const step=()=>{
  i++;
  if(i>=rects.length){setTimeout(()=>{try{g.remove()}catch(e){}done&&done()},80);return}
  g.style.transition=`left ${stepMs}ms ease, top ${stepMs}ms ease`;
  g.style.left=rects[i].left+'px';g.style.top=rects[i].top+'px';
  setTimeout(step,stepMs+40)};
 setTimeout(step,40)}
function animFadeOut(boardEl,pieceHTML,rect){
 const g=animPlace(boardEl,pieceHTML,rect,'anim-cap');
 setTimeout(()=>{try{g.remove()}catch(e){}},620)}
function animPieceHTML(g,s,mv,prevBoard){
 if(g==='damas'){
  const v=(s.board&&s.board[mv.to])||(prevBoard&&prevBoard[mv.from])||'w';
  const seat=damasPieceSeat(v)||'p1';
  return `<span class="dm-piece ${seat==='p1'?'w':'b'}">${damasIsKing(v)?'👑':''}</span>`}
 if(g==='onca'){
  const v=(s.board&&s.board[mv.to])||(prevBoard&&prevBoard[mv.from])||'J';
  return `<span class="onca-piece">${v==='J'?'🐆':'🐕'}</span>`}
 if(g==='ludo'){
  const col=s.colors[mv.seat];
  return `<span class="ld-pawn" style="background:${LUDO_COLORS[col]}">${mv.pi+1}</span>`}
 if(g==='lig4'){
  const seat=s.board&&s.board[mv.to];
  return `<span class="lig4-disc ${seat==='p1'?'red':'yellow'}"></span>`}
 if(g==='trilha'){
  const v=(s.board&&s.board[mv.to])||(prevBoard&&prevBoard[mv.from])||'p1';
  return `<span class="tr-piece ${v==='p1'?'p1':'p2'}"></span>`}
 if(g==='xrelampago'){
  const v=(s.board&&s.board[mv.to])||(prevBoard&&prevBoard[mv.from])||'K';
  return `<span class="xr-piece ${xrPieceSeat(v)==='p1'?'w':'b'}">${XR_GLYPH[v]||''}</span>`}
 return ''}
// Diferença entre dois tabuleiros da Trilha: como boardMoveDiff, mas
// também cobre a remoção pura do moinho (1 ponto esvazia sem preencher
// nenhum — o genérico devolve null aí, sem 'filled'). Mais de 1 ponto
// esvaziado sem preencher é reinício — não anima.
function trilhaMoveDiff(prev,next){
 if(!Array.isArray(prev)||!Array.isArray(next)||prev.length!==next.length)return null;
 const d=boardMoveDiff(prev,next);
 if(d)return d;
 const removed=[];
 for(let i=0;i<prev.length;i++)if(prev[i]!=='-'&&next[i]==='-')removed.push(i);
 if(removed.length!==1)return null;
 return {moves:[],removed}}
// Toca a animação da jogada nova depois de um render: compara o tabuleiro
// anterior com o atual, desliza cada peça que andou (primeiro a sua, depois
// a da IA, quando as duas vieram no mesmo save) e some com as capturadas.
// Nunca quebra o render: qualquer problema aqui é engolido em silêncio.
function playBoardAnim(r){
 try{
  if(!r||!r.s||!BOARD.includes(r.g))return;
  if(r.g==='reversi'||r.g==='naval'||r.g==='pontinhos')return;
  if(typeof document==='undefined')return;
  const cur=animSnap(r),prev=PREV_ANIM;PREV_ANIM=cur;
  if(!prev||prev.rid!==rid||prev.g!==r.g)return; // primeira vez ou outra sala
  if(animReduced())return;
  let diff=null;
  if(r.g==='ludo')diff=ludoMoveDiff(prev.pawns,cur.pawns,cur.colors);
  else if(r.g==='trilha')diff=trilhaMoveDiff(prev.board,cur.board);
  else if(r.g==='xrelampago')diff=xrMoveDiff(prev.board,cur.board);
  else{
   const eq=r.g==='damas'?(a,b)=>a===b||damasPieceSeat(a)===damasPieceSeat(b):(a,b)=>a===b;
   diff=boardMoveDiff(prev.board,cur.board,eq);
  }
  if(!diff||(!diff.moves.length&&!diff.removed.length))return;
  const boardEl=document.querySelector('.damas-board, .onca-board, .ludo-board, .lig4-board, .trilha-board, .xr-board');
  if(!boardEl||typeof boardEl.getBoundingClientRect!=='function'||!boardEl.children||!boardEl.children.length)return;
  const now=Date.now();
  MOVE_QUEUE=MOVE_QUEUE.filter(q=>now-q.ts<10000);
  // Casas capturadas: a peça some com fade onde estava.
  for(const cell of diff.removed){
   const el=animCellEl(boardEl,r.g,cell);
   if(!el)continue;
   const v=prev.board?prev.board[cell]:null;
   const html=r.g==='onca'?`<span class="onca-piece">${v==='J'?'🐆':'🐕'}</span>`
    :r.g==='trilha'?`<span class="tr-piece ${v==='p1'?'p1':'p2'}"></span>`
    :r.g==='xrelampago'?`<span class="xr-piece ${xrPieceSeat(v)==='p1'?'w':'b'}">${XR_GLYPH[v]||''}</span>`
    :`<span class="dm-piece ${damasPieceSeat(v)==='p1'?'w':'b'}">${damasIsKing(v)?'👑':''}</span>`;
   animFadeOut(boardEl,html,animRect(boardEl,el));
  }
  // Jogadas, uma depois da outra: a sua e depois a da IA.
  const jobs=diff.moves.map(mv=>{
   let q=null;
   if(r.g==='ludo')q=MOVE_QUEUE.find(x=>x.game==='ludo'&&x.seat===mv.seat&&x.pi===mv.pi);
   else q=MOVE_QUEUE.find(x=>x.game===r.g&&x.path&&x.path.length>=2&&x.path[0]===mv.from&&x.path[x.path.length-1]===mv.to);
   if(q)MOVE_QUEUE.splice(MOVE_QUEUE.indexOf(q),1);
   return {mv,q};
  });
  let chain=Promise.resolve();
  for(const {mv,q} of jobs){
   chain=chain.then(()=>new Promise(res=>{
    try{
     const pieceHTML=animPieceHTML(r.g,r.s,mv,prev.board);
     if(!pieceHTML){res();return}
     const rects=[];
     if(r.g==='lig4'){
      // O disco cai do alto da coluna até a casa.
      const col=mv.to%7,topEl=boardEl.children[col];
      const landEl=animCellEl(boardEl,r.g,mv.to);
      if(!landEl){res();return}
      const land=animRect(boardEl,landEl);
      const top=topEl?animRect(boardEl,topEl):land;
      rects.push({left:land.left,top:-land.height-6,width:land.width,height:land.height});
      rects.push(land);
      animSlide(boardEl,pieceHTML,rects,380,res);return;
     }
     let cells=null;
     if(q&&q.path&&q.path.length>=2)cells=q.path;
     else if(mv.from!=null)cells=[mv.from,mv.to];
     else cells=[mv.to];
     for(const cell of cells){
      const el=animCellEl(boardEl,r.g,cell);
      if(!el){rects.length=0;break}
      rects.push(animRect(boardEl,el));
     }
     if(rects.length<2){res();return}
     animSlide(boardEl,pieceHTML,rects,cells.length>2?260:420,res);
    }catch(e){res()}
   }));
  }
 }catch(e){}
}
// --- Última jogada sinalizada + sons (v16) ---
// O que mudou desde o último render, num resumo estável: é o que detecta
// a última jogada (de quem quer que seja: você, IA ou adversário) e os
// sons. Tudo só local: nada disso entra no estado salvo nem no Firebase.
// O resumo ignora o placar (s.pts) e o log — eles mudam junto com a jogada
// e não dizem o que foi jogado. Nova rodada/reinício (muitas coisas
// mudando de uma vez, ou mãos reembaralhadas) não vira "jogada".
let PREV_ROOM_SIG=null; // {rid, sig, obj} — o resumo do render anterior
let LAST_PLAY=null; // {rid,g,who,seat,label,key,kind,ts} — a última jogada, para o chip e o anel (v36: seat é o assento que jogou, para o balão da IA)
let LAST_CARDS=[]; // v33: últimas cartas jogadas [{rid,g,who,card,kind,ts,hand}] — faixa na mesa, só neste aparelho (v36: hand é o nº da mão)
let LAST_CELL=null; // {rid,g,cell,scope,ts} — a casa/pedra da última jogada, para o anel
let END_HIDDEN={}; // rid -> true quando o jogador espiou a mesa final (só neste aparelho)
function unoLabel(c){if(c==='W')return 'Coringa';if(c==='W4')return 'Coringa +4';return unoSymText(c)+' '+(UNO_COLOR_NAME[c[0]]||'')}
function roomSigObj(r){
 const s=r.s||{},o={turn:s.turn,phase:s.phase,done:r.status==='done'};
 if(s.top!=null)o.top=s.top;
 if(s.color!=null)o.color=s.color;
 if(s.drew)o.drew=true;
 if(s.deck)o.deck=s.deck.length;
 if(s.table)o.table=s.table;
 if(s.lastTable)o.lastT=s.lastTable;
 if(s.discard)o.disc=s.discard.slice(-1)[0];
 if(s.discards)o.dl=Object.fromEntries(Object.entries(s.discards).map(([k,v])=>[k,v.length]));
 if(s.melds)o.melds=Object.fromEntries(Object.entries(s.melds).map(([k,v])=>[k,(v||[]).flat().length]));
 if(s.stake!=null)o.stake=s.stake;
 o.tp=!!s.trucoPending;
 if(r.g==='domino'){o.chain=(s.board||[]).length;o.passes=s.passes||0}
 if(BOARD.includes(r.g))o.board=s.board;
 if(r.g==='pontinhos')o.pt={h:s.h,v:s.v,boxes:s.boxes};
 if(s.pawns)o.pawns=s.pawns;
 if(s.dice!=null)o.dice=s.dice;
 if(r.g==='velha')o.b=s.b;
 if(s.shots)o.shots=s.shots;
 if(s.hands)o.hl=Object.fromEntries(Object.entries(s.hands).map(([k,v])=>[k,v.length]));
 if(s.pts)o.pts=s.pts;
 return o}
function diffEvents(r,p,cur){
 const evs=[],s=r.s;
 const groups=['top','table','lastT','disc','dl','chain','board','pawns','dice','b','shots','melds','pt'];
 const changed=groups.filter(k=>stableStr(p[k])!==stableStr(cur[k]));
 const hlChanged=cur.hl&&p.hl?Object.keys(cur.hl).filter(k=>cur.hl[k]!==p.hl[k]).length:0;
 if(changed.length>=3||hlChanged>=2)return evs; // nova rodada / reinício: não é uma jogada
 if(r.g==='damas'||r.g==='onca'){
  const eq=r.g==='damas'?(a,b)=>a===b||damasPieceSeat(a)===damasPieceSeat(b):(a,b)=>a===b;
  const diff=boardMoveDiff(p.board,cur.board,eq);
  if(diff&&diff.moves.length){
   const mv=diff.moves[diff.moves.length-1];
   const piece=p.board[mv.from];
   const caps=diff.removed.length;
   const label=r.g==='damas'
    ?`moveu da casa ${mv.from+1} para a casa ${mv.to+1}${caps?` e capturou ${caps} peça${caps>1?'s':''}`:''}`
    :`${piece==='J'?'a onça':'um cachorro'} foi do ponto ${mv.from+1} para o ponto ${mv.to+1}${caps?` e capturou ${caps} cachorro${caps>1?'s':''}`:''}`;
   evs.push({label,key:r.g+':'+mv.to,cell:mv.to,kind:caps?'capture':'play'})}
  return evs}
 if(r.g==='ludo'){
  const diff=ludoMoveDiff(p.pawns,cur.pawns,s.colors);
  if(diff&&diff.moves.length){
   const mv=diff.moves[diff.moves.length-1];
   const caps=diff.removed.length;
   evs.push({label:`moveu o peão ${mv.pi+1}${caps?' e capturou um peão rival':''}`,key:'ludo:'+mv.pi,cell:Array.isArray(mv.to)?mv.to.join(','):null,kind:caps?'capture':'play'})}
  else if(cur.dice!=null&&cur.dice!==p.dice&&cur.phase==='move')evs.push({label:`rolou o dado: ${cur.dice}`,key:'ludo-dice',kind:'dice'});
  return evs}
 if(r.g==='lig4'&&p.board&&cur.board){
  const placed=cur.board.findIndex((v,i)=>p.board[i]==='-'&&v!=='-');
  if(placed>=0)evs.push({label:`soltou o disco na coluna ${placed%7+1}`,key:'lig4:'+placed,cell:placed,kind:'play'});
  return evs}
 if(r.g==='reversi'&&p.board&&cur.board){
  const placed=cur.board.findIndex((v,i)=>p.board[i]==='-'&&v!=='-');
  if(placed>=0)evs.push({label:`colocou um disco na casa ${placed+1}`,key:'reversi:'+placed,cell:placed,kind:'play'});
  return evs}
 // v37: Pontinhos — acha a linha nova e os quadrados fechados. A célula
 // é 'h3'/'v12' (a linha desenhada), para o highlight dourado cair nela.
 if(r.g==='pontinhos'&&p.pt&&cur.pt){
  let edge=null;
  for(let i=0;i<20;i++)if(!p.pt.h[i]&&cur.pt.h[i])edge={kind:'h',i};
  for(let i=0;i<20;i++)if(!p.pt.v[i]&&cur.pt.v[i])edge={kind:'v',i};
  if(edge){
   const closed=[];
   for(let i=0;i<16;i++)if(!p.pt.boxes[i]&&cur.pt.boxes[i])closed.push(i);
   evs.push({label:`desenhou uma linha${closed.length?` e fechou ${closed.length} quadrado${closed.length>1?'s':''}`:''}`,key:'pontinhos:'+edge.kind+edge.i,cell:edge.kind+edge.i,kind:closed.length?'capture':'play'})}
  return evs}
 // v37: Trilha — compara os tabuleiros: 1 peça a mais = colocação; 1
 // ponto trocado de dono + 1 ponto liberado = movimento; 1 peça a menos
 // sem movimento = remoção de moinho.
 if(r.g==='trilha'&&p.board&&cur.board){
  const pCount=p.board.filter(v=>v!=='-').length,cCount=cur.board.filter(v=>v!=='-').length;
  if(cCount===pCount+1){const placed=cur.board.findIndex((v,i)=>p.board[i]==='-'&&v!=='-');if(placed>=0)evs.push({label:`colocou uma peça no ponto ${placed+1}`,key:'trilha:'+placed,cell:placed,kind:'play'})}
  else if(cCount===pCount){const from=p.board.findIndex((v,i)=>v!=='-'&&cur.board[i]==='-');const to=cur.board.findIndex((v,i)=>p.board[i]==='-'&&v!=='-');if(from>=0&&to>=0)evs.push({label:`moveu a peça do ponto ${from+1} para o ponto ${to+1}`,key:'trilha:'+to,cell:to,kind:'play'})}
  else if(cCount===pCount-1){const gone=p.board.findIndex((v,i)=>v!=='-'&&cur.board[i]==='-');if(gone>=0)evs.push({label:`removeu uma peça do ponto ${gone+1}`,key:'trilha-rem:'+gone,cell:gone,kind:'capture'})}
  return evs}
 // v38: Xadrez Relâmpago — um lance (com ou sem captura), pela diferença
 // dos tabuleiros; a célula é o destino, para o anel dourado cair nele.
 if(r.g==='xrelampago'&&p.board&&cur.board){
  const d=xrMoveDiff(p.board,cur.board);
  if(d&&d.moves.length){const mv=d.moves[d.moves.length-1];const piece=p.board[mv.from];const caps=d.removed.length;
   evs.push({label:`moveu ${xrPieceName(piece)} de ${xrCellName(mv.from)} para ${xrCellName(mv.to)}${caps?` e capturou ${xrPieceName(p.board[d.removed[0]])}`:''}`,key:'xrelampago:'+mv.to,cell:mv.to,kind:caps?'capture':'play'})}
  return evs}
 if(r.g==='velha'&&p.b&&cur.b){
  const idx=cur.b.split('').findIndex((c,i)=>p.b[i]==='-'&&c!=='-');
  if(idx>=0){const mark=cur.b[idx];
   const whoSeat=mark==='X'?s.x:s.o;
   evs.push({label:`marcou ${mark} na casa ${idx+1}`,key:'velha:'+idx,cell:idx,kind:'play',whoSeat})}
  return evs}
 if(r.g==='naval'&&p.shots&&cur.shots){
  for(const seat of Object.keys(cur.shots)){for(const idx of Object.keys(cur.shots[seat])){if(!p.shots[seat]||p.shots[seat][idx]===undefined){const mk=cur.shots[seat][idx];
   evs.push({label:`atirou na casa ${+idx+1} — ${mk==='miss'?'água 💧':mk==='hit'?'acerto 🎯':'afundou 💥'}`,key:'naval:'+idx,cell:+idx,scope:seat===seatOf(r)?'enemy':'own',kind:mk==='miss'?'play':'capture'})}}}
  return evs}
 // Cartas.
 if(cur.top!==p.top&&cur.top)evs.push({label:`jogou ${unoLabel(cur.top)}`,key:'uno-top',kind:'play'});
 else if(cur.drew&&!p.drew)evs.push({label:'comprou uma carta',key:'uno-draw',kind:'draw'});
 // v33: a carta que fechou a vaza vive em lastT — sem ela, a carta da IA
 // (que resolve a vaza no mesmo save) nunca apareceria em lugar nenhum.
 // Ela entra como PRIMEIRO evento: é a carta a ser vista.
 if(cur.lastT&&p.lastT&&stableStr(cur.lastT)!==stableStr(p.lastT)){
  const seat=Object.keys(cur.lastT).find(k=>cur.lastT[k]&&!(p.table&&p.table[k]));
  if(seat)evs.push({label:`jogou ${r.g==='truco'?trucoLabel(cur.lastT[seat]):cardLabel(cur.lastT[seat])}`,key:'truco-last:'+seat,kind:'play'})}
 if(cur.table&&p.table){
  const changed=Object.keys(cur.table).find(k=>cur.table[k]&&cur.table[k]!==p.table[k]);
  if(changed)evs.push({label:`jogou ${r.g==='truco'?trucoLabel(cur.table[changed]):cardLabel(cur.table[changed])}`,key:'truco:'+changed,kind:'play'});
  else if(Object.values(cur.table).every(v=>!v)&&Object.values(p.table).some(v=>v))evs.push({label:'a vaza foi resolvida',key:'truco-vaza',kind:'play'})}
 if(cur.disc!==p.disc&&cur.disc)evs.push({label:`descartou ${cardLabel(cur.disc)}`,key:'discard',kind:'play'});
 if(cur.dl&&p.dl){
  const mover=p.turn;
  const changed=(mover&&cur.dl[mover]!==(p.dl[mover]||0))?mover:Object.keys(cur.dl).find(k=>cur.dl[k]!==(p.dl[k]||0));
  if(changed){const cards=s.discards[changed]||[];const last=cards[cards.length-1];evs.push({label:`jogou ${last?llLabel(last):'uma carta'}`,key:'love:'+changed,kind:'play'})}}
 if(cur.melds&&p.melds){
  const changed=Object.keys(cur.melds).find(k=>cur.melds[k]!==(p.melds[k]||0));
  if(changed)evs.push({label:cur.melds[changed]>p.melds[changed]?'baixou um jogo na mesa':'aumentou um jogo na mesa',key:'meld:'+changed,kind:'play'})}
 if(r.g==='domino'&&cur.chain!==p.chain){
  if(cur.chain>p.chain){const last=(s.board||[])[(s.board||[]).length-1];evs.push({label:`jogou a pedra ${last}`,key:'dom-last',kind:'play'})}
  else if(cur.passes>p.passes)evs.push({label:'passou a vez',key:'dom-pass',kind:'play'})}
 if(p.tp&&!cur.tp)evs.push({label:cur.stake>p.stake?`aceitou o truco — vale ${cur.stake}!`:'correu do truco',key:'truco-ans',kind:'play'});
 if(!evs.length&&cur.hl&&p.hl){
  const grew=Object.keys(cur.hl).find(k=>cur.hl[k]>(p.hl[k]||0));
  if(grew)evs.push({label:'comprou uma carta',key:'draw:'+grew,kind:'draw'})}
 return evs}
function detectRoomChange(r){
 try{
  if(!r||!r.s||r.status==='lobby')return;
  if(r.g==='livre'||isQuizGame(r.g)||r.g==='reverso'||r.g==='desenho')return; // placar, quiz, áudio reverso e desenho não têm vez nem jogadas marcáveis
  const cur=roomSigObj(r);
  const prev=PREV_ROOM_SIG;
  PREV_ROOM_SIG={rid,sig:stableStr(cur),obj:cur};
  if(!prev||prev.rid!==rid){LAST_CARDS=LAST_CARDS.filter(e=>e.rid===rid);return}
  if(prev.sig===stableStr(cur))return;
  const p=prev.obj;
  // Fim de partida: som de vitória/derrota/empate (uma vez, na transição).
  if(cur.done&&!p.done){
   const res=endResult(r);
   sfx(res.won===true?'win':res.won===false?'lose':'turn');
   return}
  const evs=diffEvents(r,p,cur);
  if(!evs.length)return;
  const ev=evs[0];
  const mover=r.g==='velha'?ev.whoSeat:p.turn;
  const who=mover?(mover===seatOf(r)?'Você':seatName(r,mover)):'';
  LAST_PLAY={rid,g:r.g,who,seat:mover,label:ev.label,key:ev.key,kind:ev.kind,ts:Date.now()};
  // v33: guarda a carta jogada para a faixa "Últimas cartas" na mesa.
  const lc=lastCardOfEvent(r,cur,ev);
  if(lc)pushLastCard(r.g,mover,lc,r.s.handNo);
  if(ev.cell!=null)LAST_CELL={rid,g:r.g,cell:ev.cell,scope:ev.scope||'',ts:Date.now()};
  // Sons: a vez voltou para mim (aviso) ou a jogada (jogada/captura/compra/dado).
  const my=seatOf(r);
  if(cur.turn===my&&p.turn!==my&&r.g!=='velha')sfx('turn');
  else sfx(ev.kind==='capture'?'capture':ev.kind==='draw'?'draw':ev.kind==='dice'?'dice':'play');
 }catch(e){}}
function lastPlayHTML(r){
 const lp=LAST_PLAY;
 if(!lp||lp.rid!==rid||lp.g!==r.g||Date.now()-lp.ts>30000)return '';
 const who=lp.who?`<b>${esc(lp.who)}</b> `:'' ;
 return `<div class="last-play-chip">⭐ <span>Última jogada:</span> ${who}${esc(lp.label)}</div>`}
// --- Últimas cartas na mesa (v33) ---
// A carta jogada (sua, da IA ou do adversário) fica visível na mesa como
// carta de verdade, com quem jogou — igual jogo de verdade. Só local: nada
// disso entra no estado salvo nem no Firebase. Jogos baixados na mesa
// (melds do Buraco) já ficam visíveis por si, então não entram na faixa.
function lastCardOfEvent(r,cur,ev){
 if(!ev||!ev.key)return null;
 if(ev.key==='uno-top'&&cur.top)return {card:cur.top,kind:'uno'};
 if(ev.key.indexOf('truco-last:')===0){const seat=ev.key.slice(11);const c=cur.lastT&&cur.lastT[seat];return c?{card:c,kind:'std'}:null}
 if(ev.key.indexOf('truco:')===0){const seat=ev.key.slice(6);const c=cur.table&&cur.table[seat];return c?{card:c,kind:'std'}:null}
 if(ev.key==='discard'&&cur.disc)return {card:cur.disc,kind:'std'};
 if(ev.key.indexOf('love:')===0){const seat=ev.key.slice(5);const cs=(r.s.discards||{})[seat]||[];const c=cs[cs.length-1];return c?{card:c,kind:'love'}:null}
 return null}
function pushLastCard(g,whoSeat,ck,hand){
 if(!ck||!ck.card)return;
 const now=Date.now();
 LAST_CARDS=LAST_CARDS.filter(e=>e.rid===rid&&now-e.ts<60000);
 // v36: hand é o número da mão atual — cartas da mão anterior não vazam
 // para a mesa nova (entradas antigas sem hand valem para qualquer mão).
 LAST_CARDS.push({rid,g,who:whoSeat,card:ck.card,kind:ck.kind,ts:now,hand:hand==null?null:hand});
 if(LAST_CARDS.length>4)LAST_CARDS=LAST_CARDS.slice(-4)}
function lastCardsHTML(r){
 const now=Date.now();
 const s=r.s||{};
 // v36: só as cartas DA MÃO ATUAL — sem isso, a mesa da mão nova abria
 // com as cartas da mão anterior (o print do Rafael: placar zerado com
 // 4 cartas velhas na mesa). Entradas sem hand (antigas) continuam valendo.
 const list=(LAST_CARDS||[]).filter(e=>e.rid===rid&&e.g===r.g&&now-e.ts<60000&&(e.hand==null||e.hand===(s.handNo||1)));
 if(!list.length)return '';
 const items=list.map(e=>{
  const nm=esc(seatName(r,e.who)||'—');
  let vis='';
  if(e.kind==='uno'){const c=e.card;vis=`<span class="pcard uno-card uno-${c[0]==='W'?'W':c[0]} mini">${unoCardHTML(c)}</span>`}
  else if(e.kind==='love'){vis=`<span class="pcard love-card lv${(LL[e.card]||{}).v||''} mini">${loveCardHTML(e.card)}</span>`}
  else{vis=`<span class="pcard std-card ${cardCls(e.card)} mini">${stdCardHTML(e.card,r.g==='truco'?trucoRank:undefined)}</span>`}
  return `<span class="last-card">${vis}<small>${nm}</small></span>`}).join('');
 return `<div class="last-cards"><b>🃏 Últimas cartas:</b>${items}</div>`}
function lastCellIs(g,cell){
 return LAST_CELL&&LAST_CELL.rid===rid&&LAST_CELL.g===g&&String(LAST_CELL.cell)===String(cell)&&Date.now()-LAST_CELL.ts<30000}
// --- Tela de fim de partida (v16) ---
// Overlay fixo por cima do jogo: resultado, placar e os botões Sair e
// Reiniciar — sem precisar rolar. O Reiniciar só aparece para o anfitrião
// (quem não é anfitrião vê o botão desativado). "Ver a mesa" esconde o
// overlay só neste aparelho, para espiar o tabuleiro final.
function endResult(r){
 const s=r.s||{},my=seatOf(r),w=r.winner;
 if(w==='empate')return {emoji:'🤝',title:'Empate!',cls:'draw',won:null};
 // v18: no Quiz solo não há rival — o fim é a pontuação final, não vitória.
 if(isQuizGame(r.g)&&s.solo)return {emoji:r.g==='emoji'?'😀':'🎄',title:r.g==='emoji'?'Quiz de Emoji concluído!':'Quiz concluído!',cls:'win',won:true};
 let won=false;
 if(w===me.k)won=true;
 else{const ws=SEATS.find(x=>seatKey(r,x)===w);
  if(ws&&my&&(ws===my||teamOf(ws)===teamOf(my)))won=true}
 return won?{emoji:'🏆',title:'Você venceu!',cls:'win',won:true}:{emoji:'😢',title:'Você perdeu',cls:'lose',won:false}}
function endScoreText(r){
 const s=r.s||{},P=r.players||{};
 if(r.g==='velha')return `X: ${esc(P[s.x]||'—')} · O: ${esc(P[s.o]||'—')}`;
 const pts=s.pts||{};
 // v18: ranking do Quiz — TODOS os jogadores, ordenados por pontos.
 // v45: vale também para o Quiz de Emoji.
 if(isQuizGame(r.g)){
  const rows=Object.keys(pts).map(k=>({n:P[k]||k,v:pts[k]||0})).sort((a,b)=>b.v-a.v);
  if(rows.length)return rows.map((x,i)=>`${i+1}º ${esc(x.n)}: ${x.v}`).join(' · ')}
 const rows=Object.keys(pts).map(k=>({n:seatName(r,k)||P[k]||k,v:pts[k]||0})).sort((a,b)=>b.v-a.v);
 // v37: Pontinhos — o placar SÃO os quadrados (s.pts), mas com o rótulo
 // de quadrados; Trilha — s.pts é 0×0, então o placar é o nº de peças.
 if(r.g==='pontinhos'&&rows.length)return rows.slice(0,2).map(x=>`${esc(x.n)}: ${x.v} quadrado${x.v===1?'':'s'}`).join(' · ');
 if(r.g==='trilha')return seatList(s).map(x=>`${esc(seatName(r,x))}: ${s.board.filter(p=>p===x).length} peça(s)`).join(' · ');
 // v38: Xadrez Relâmpago — o placar é o material (rainha 9, torre 5,
 // bispo 3, cavalo 3) e os lances feitos, pois é isso que decide o
 // limite de 30 lances.
 if(r.g==='xrelampago')return `⚡ Material — ${esc(seatName(r,'p1'))}: ${xrMaterial(s.board,'p1')} × ${esc(seatName(r,'p2'))}: ${xrMaterial(s.board,'p2')} · Lances: ${s.moves?.p1||0}/30 × ${s.moves?.p2||0}/30`;
 if(rows.length)return rows.slice(0,4).map(x=>`${esc(x.n)}: ${x.v}`).join(' · ');
 if(r.g==='damas'){const my=seatOf(r),opp=my==='p1'?'p2':'p1';
  return `Peças — você: ${damasOwnerPieces(s.board,my).length} · rival: ${damasOwnerPieces(s.board,opp).length} · Capturas: ${s.caps?.[my]||0} × ${s.caps?.[opp]||0}`}
 if(r.g==='onca')return `Onça capturou ${s.captured||0} de 5 cachorros · Cachorros restantes: ${14-(s.captured||0)}`;
 if(r.g==='reversi'){const c=revCounts(s.board||[]);return `⚫ ${c.B} disco(s) · ⚪ ${c.W} disco(s)`}
 if(r.g==='ludo')return seatList(s).map(x=>`${esc(seatName(r,x))}: ${(s.pawns[x]||[]).filter(v=>v===56).length}/4 em casa`).join(' · ');
 if(r.g==='lig4'){const c=(s.board||[]).filter(v=>v==='p1').length,d=(s.board||[]).filter(v=>v==='p2').length;return `🔴 ${c} disco(s) · 🟡 ${d} disco(s)`}
 if(r.g==='naval')return seatList(s).map(x=>`${esc(seatName(r,x))}: ${navalAfloat(s,x)} navio(s)`).join(' · ');
 return ''}
function endOverlayHTML(r){
 const res=endResult(r),isHost=r.host===me.k||me.role==='admin';
 const score=endScoreText(r);
 return `<div class="end-overlay" role="dialog" aria-label="Fim de partida"><div class="end-card end-${res.cls}">
  <div class="end-emoji">${res.emoji}</div><h2>${res.title}</h2>
  <p class="end-game">${esc(GAME_META[r.g]?.nome||'')}</p>
  ${score?`<p class="end-score">${score}</p>`:''}
  <p class="mut">${r.winner==='empate'?'Ninguém levou desta vez.':res.won?'Parabéns! 🎉':'Na próxima você ganha! 💪'}</p>
  <div class="end-btns"><button class="gold" data-a="back">🚪 Sair</button><button data-a="restart" ${isHost?'':'disabled'}>↻ Reiniciar</button></div>
  ${isQuizGame(r.g)&&isHost?`<p><button class="gold" data-a="quiz-again">${r.s?.solo?'🔄 Jogar novamente':'▶️ Iniciar novo quiz'}</button></p>`:''}
  ${isHost?'':'<p class="mut">Só o anfitrião pode reiniciar a partida.</p>'}
  <p><button class="ghost end-peek" data-a="end-peek">👀 Ver a mesa final</button></p>
 </div></div>`}
// --- Visão dos jogos de tabuleiro (v11) ---
function boardScoreLine(r){
 const s=r.s,n=seatList(s).length;
 const chips=seatList(s).map(x=>{
  let info='';
  if(r.g==='damas')info=`${damasOwnerPieces(s.board,x).length} peças · ${s.caps?.[x]||0} capturas`;
  else if(r.g==='onca')info=s.side[x]==='onca'?`🐆 Onça · capturou ${s.captured||0}/5`:`🐕 ${14-(s.captured||0)} cachorros`;
  else if(r.g==='ludo')info=`${(s.pawns[x]||[]).filter(v=>v===56).length}/4 em casa`;
  else if(r.g==='lig4')info=`${(s.board||[]).filter(v=>v===x).length} discos`;
  else if(r.g==='reversi'){const c=revCounts(s.board||[]);info=x==='p1'?`⚫ ${c.B} disco(s)`: `⚪ ${c.W} disco(s)`}
  else if(r.g==='naval')info=`${navalAfloat(s,x)} navios`;
  else if(r.g==='pontinhos')info=`${s.pts?.[x]||0} quadrado(s)`;
  else if(r.g==='trilha')info=`${(s.board||[]).filter(v=>v===x).length} peças${s.inHand?.[x]?` (+${s.inHand[x]} na mão)`:''}`;
  else if(r.g==='xrelampago')info=`⚡ ${xrMaterial(s.board,x)} pts · ${XR_LIMIT-(s.moves?.[x]||0)} lances`;
  return `<b>${esc(seatName(r,x))}: ${info}</b>`}).join('');
 return `<div class="score-line">${chips}<span class="mut">${s.ai?('Contra a IA · '+AI_LEVELS[s.aiLevel||'medio']+(n>2?' · você + '+(n-1)+' IAs':'')):'Sala com '+n+' jogador(es)'}</span></div>`}
function boardOpponents(r){
 const s=r.s,my=seatOf(r),others=seatList(s).filter(x=>x!==my);
 if(!others.length)return '';
 return `<div class="opponents">${others.map(seat=>{const isTurn=s.turn===seat;const name=seatName(r,seat);
  let info='';
  if(r.g==='damas')info=`${damasOwnerPieces(s.board,seat).length} peças`;
  else if(r.g==='onca')info=s.side[seat]==='onca'?'🐆 Onça':'🐕 Cachorros';
  else if(r.g==='ludo')info=`${(s.pawns[seat]||[]).filter(v=>v===56).length}/4 em casa`;
  else if(r.g==='lig4')info=`${(s.board||[]).filter(v=>v===seat).length} discos`;
  else if(r.g==='reversi'){const c=revCounts(s.board||[]);info=seat==='p1'?`⚫ ${c.B} disco(s)`: `⚪ ${c.W} disco(s)`}
  else if(r.g==='naval')info=`${navalAfloat(s,seat)} navios`;
  else if(r.g==='pontinhos')info=`${s.pts?.[seat]||0} quadrado(s)`;
  else if(r.g==='trilha')info=`${(s.board||[]).filter(v=>v===seat).length} peças${s.inHand?.[seat]?` (+${s.inHand[seat]} na mão)`:''}`;
  else if(r.g==='xrelampago')info=`⚡ ${xrMaterial(s.board,seat)} pts · ${XR_LIMIT-(s.moves?.[seat]||0)} lances`;
  return `<div class="opp${isTurn?' turn':''}"><span class="opp-avatar">${esc((name.replace('🤖 ','')||'?')[0])}</span><span class="opp-info"><b>${esc(name)}</b><small>${info}</small></span>${isTurn?'<span class="opp-turn">● vez</span>':''}</div>`}).join('')}</div>`}
function boardGameV(r){
 const s=r.s||{};
 const parts=r.g==='damas'?damasV(r):r.g==='onca'?oncaV(r):r.g==='ludo'?ludoV(r):r.g==='lig4'?lig4V(r):r.g==='reversi'?reversiV(r):r.g==='pontinhos'?pontinhosV(r):r.g==='trilha'?trilhaV(r):r.g==='xrelampago'?xrelampagoV(r):navalV(r);
 let h=`<div class="game-layout"><div class="game-col">${boardScoreLine(r)+turnBanner(r)+lastPlayHTML(r)+boardOpponents(r)+parts.table}</div><div class="game-col">${parts.hand}</div></div>`;
 // v27: a gaveta "Como jogar" vive ABAIXO do tabuleiro — antes ela ficava
 // na coluna da mão, ao lado do tabuleiro nas telas largas.
 if(parts.help)h+=parts.help;
 // v21: barra de ação (parts.bar) DEPOIS do layout — filha direta da sala,
 // para o sticky bottom funcionar: a barra gruda na base da tela e o botão
 // principal da vez nunca some, mesmo com mesa/mão altas.
 if(parts.bar)h+=parts.bar;
 if(s.log)h+=`<p class="mut room-log">📝 ${esc(s.log)}</p>`;
 return h}
function damasV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 // v14: quando uma peça está selecionada, só os destinos DELA brilham —
 // antes, os destinos de todas as peças brilhavam juntos e ninguém sabia
 // para onde a peça escolhida podia ir.
 const allMoves=isTurn?damasMoves(s.board,my,s.mid?s.mid.pos:undefined):[];
 const legal=isTurn&&BSEL!=null&&!s.mid?damasMoves(s.board,my,BSEL):allMoves;
 const dests=new Set(legal.map(m=>m.to)),froms=new Set(legal.map(m=>m.from));
 const nCaps=allMoves.filter(m=>m.caps.length).length;
 const oppSeat=my==='p1'?'p2':'p1';
 const table=`<div class="table-area"><div class="board-grid damas-board">${s.board.map((p,i)=>{
  const rr=Math.floor(i/8),cc=i%8,dark=(rr+cc)%2===1;
  const isDest=dests.has(i);
  const cls=['dm-cell',dark?'dark':'light',BSEL===i?'sel':'',isDest?'dest':'',froms.has(i)?'can':'',lastCellIs('damas',i)?'last-play':''].filter(Boolean).join(' ');
  // v14: o bug que deixava o tabuleiro "esquisito" — `p?` é verdadeiro
  // para '-' (casa vazia), então TODAS as casas mostravam uma peça preta
  // e não dava para saber o que era vazio, peça ou destino. Agora só há
  // peça quando a casa tem peça de verdade.
  const piece=p&&p!=='-'?`<span class="dm-piece ${p==='w'||p==='W'?'w':'b'}">${(p==='W'||p==='B')?'👑':''}</span>`:'';
  const dot=isDest&&(!p||p==='-')?'<span class="dm-dot"></span>':'';
  return `<button class="${cls}" data-a="damas-cell" data-i="${i}" ${(!isTurn||!dark)?'disabled':''} aria-label="Casa ${rr+1},${cc+1}${isDest?' — destino possível':p&&p!=='-'?' — peça':''}">${piece}${dot}</button>`}).join('')}</div></div>`;
 const hand=`<p class="hand-label">${s.mid?'Continue capturando com a mesma peça!':(isTurn?'Sua vez.':'Aguarde sua vez.')}</p>`;
 const help=helpDrawer('damas',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p class="board-legend"><span class="lg-dot"></span> casa verde = para onde você pode ir &nbsp;·&nbsp; <span class="lg-ring"></span> anel dourado = peça que pode mover &nbsp;·&nbsp; casa sem marca = vazia</p>`,`<p>Suas peças: ${my?damasOwnerPieces(s.board,my).length:'—'} · Peças do rival: ${my?damasOwnerPieces(s.board,oppSeat).length:'—'} · Capturas: você ${s.caps?.[my]||0} × ${s.caps?.[oppSeat]||0} rival</p>`,`<p>Captura é obrigatória — para frente e para trás. Capturas em sequência continuam no mesmo lance. Ao chegar na última fileira, a peça vira dama 👑 e anda qualquer distância na diagonal. Você joga com as peças claras (embaixo); o rival, com as escuras.</p>`]);
 return {table,hand,help}}
function oncaV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const side=my?s.side[my]:null;
 // v14: como nas Damas, com uma peça selecionada só os destinos dela
 // brilham — e todo destino vazio ganha um ponto verde bem visível.
 const allMoves=isTurn?oncaMoves(s.board,side,s.mid?s.mid.pos:undefined):[];
 const legal=isTurn&&BSEL!=null&&!s.mid?oncaMoves(s.board,side,BSEL):allMoves;
 const dests=new Set(legal.map(m=>m.to)),froms=new Set(legal.map(m=>m.from));
 const posOf=ONCA_POS;
 const grid=Array(55).fill(null); // v18: 11 linhas × 5 colunas (grade 5×5 + triângulo embaixo)
 for(const [node,[rr,cc]] of Object.entries(posOf))grid[rr*5+cc]=+node;
 const table=`<div class="table-area"><div class="board-grid onca-board">${grid.map(node=>{
  if(node===null)return '<span class="onca-empty"></span>';
  const p=s.board[node];
  const isDest=dests.has(node);
  const cls=['onca-cell',BSEL===node?'sel':'',isDest?'dest':'',froms.has(node)?'can':'',lastCellIs('onca',node)?'last-play':''].filter(Boolean).join(' ');
  const piece=p==='J'?'<span class="onca-piece jag">🐆</span>':p==='D'?'<span class="onca-piece dog">🐕</span>':'';
  const dot=isDest&&!piece?'<span class="dm-dot"></span>':'';
  return `<button class="${cls}" data-a="onca-cell" data-i="${node}" ${!isTurn?'disabled':''} aria-label="Ponto ${node+1}${isDest?' — destino possível':piece?' — peça':''}">${piece}${dot}</button>`}).join('')}</div></div>`;
 const hand=`<p class="hand-label">${s.mid?'A onça continua capturando!':(isTurn?'Sua vez.':'Aguarde sua vez.')}</p>`;
 const help=helpDrawer('onca',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p class="board-legend"><span class="lg-dot"></span> ponto verde = para onde você pode ir &nbsp;·&nbsp; <span class="lg-ring"></span> anel dourado = peça que pode mover &nbsp;·&nbsp; ponto sem marca = vazio</p>`,`<p>Onça capturou ${s.captured||0} de 5 cachorros · Cachorros restantes: ${14-(s.captured||0)} · ${side==='onca'?'Você é a onça 🐆':side==='dog'?'Você é os cachorros 🐕':''}</p>`,`<p>A onça anda 1 ponto e captura pulando sobre um cachorro para um ponto vazio logo atrás — pode encadear capturas. Os cachorros andam 1 ponto e não capturam: o objetivo é cercar a onça até ela não ter lance.</p>`]);
 return {table,hand,help}}
function ludoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const moves=isTurn&&s.ludoPhase==='move'?ludoLegalMoves(s,my):[];
 const movable=new Set(moves.map(m=>m.pawn));
 // v14: as casas para onde o peão pode ir ganham destaque verde com ponto —
 // antes, só o peão tinha anel e não dava para ver onde ele ia parar.
 const destKeys=new Set(moves.map(m=>{const c=ludoCellForSteps(s,my,m.to,m.pawn);return c?c.join(','):null}).filter(Boolean));
 const pawnsAt={},baseSlotOf={};
 for(const x of seatList(s)){
  (s.pawns[x]||[]).forEach((steps,pi)=>{
   if(steps===-1){const slot=LUDO_BASE_SLOTS[s.colors[x]][pi];baseSlotOf[slot.join(',')]={seat:x,pi}}
   else if(steps!==56){const cell=ludoPawnCell(s,x,pi);if(cell)(pawnsAt[cell.join(',')]=pawnsAt[cell.join(',')]||[]).push({seat:x,pi})}})}
 const homeCount={};seatList(s).forEach(x=>{homeCount[x]=(s.pawns[x]||[]).filter(v=>v===56).length});
 let cellsHtml='';
 for(let rr=0;rr<15;rr++)for(let cc=0;cc<15;cc++){
  const info=ludoCellInfo(rr,cc),key=rr+','+cc;
  if(info.type==='base'){
   const slot=baseSlotOf[key];
   const inner=slot?`<span class="ld-pawn" style="background:${LUDO_COLORS[s.colors[slot.seat]]}">${slot.pi+1}</span>`:'';
   cellsHtml+=`<span class="ld-cell ld-base ld-c${info.color}">${inner}</span>`;
  }else if(info.type==='center'){
   const inner=Object.entries(homeCount).map(([x,n])=>n?`<span class="ld-pawn sm" style="background:${LUDO_COLORS[s.colors[x]]}">${n}</span>`:'').join('');
   cellsHtml+=`<span class="ld-cell ld-center">${inner||'🏠'}</span>`;
  }else if(info.type==='track'){
   const ps=pawnsAt[key]||[],safe=LUDO_SAFE.has(info.trackIdx);
   const inner=ps.map(p=>`<span class="ld-pawn${movable.has(p.pi)&&p.seat===my?' mv':''}" style="background:${LUDO_COLORS[s.colors[p.seat]]}">${p.pi+1}</span>`).join('');
   cellsHtml+=`<button class="ld-cell ld-track${safe?' safe':''}${destKeys.has(key)?' ld-dest':''}${lastCellIs('ludo',key)?' last-play':''}" data-a="ludo-cell" data-r="${rr}" data-c="${cc}" ${(!isTurn||s.ludoPhase!=='move')?'disabled':''}>${safe&&!ps.length?'⭐':''}${destKeys.has(key)&&!ps.length?'<span class="ld-dot"></span>':''}${inner}</button>`;
  }else if(info.type==='home'){
   const ps=pawnsAt[key]||[];
   const inner=ps.map(p=>`<span class="ld-pawn${movable.has(p.pi)&&p.seat===my?' mv':''}" style="background:${LUDO_COLORS[s.colors[p.seat]]}">${p.pi+1}</span>`).join('');
   cellsHtml+=`<button class="ld-cell ld-home ld-c${info.color}${destKeys.has(key)?' ld-dest':''}${lastCellIs('ludo',key)?' last-play':''}" data-a="ludo-cell" data-r="${rr}" data-c="${cc}" ${(!isTurn||s.ludoPhase!=='move')?'disabled':''}>${destKeys.has(key)&&!ps.length?'<span class="ld-dot"></span>':''}${inner}</button>`;
  }else cellsHtml+=`<span class="ld-cell ld-empty"></span>`}
 const diceFace=['','⚀','⚁','⚂','⚃','⚄','⚅'];
 const pawnBtns=my?(s.pawns[my]||[]).map((steps,pi)=>{
  const can=movable.has(pi);
  const label=steps===-1?`P${pi+1} · base`:steps===56?`P${pi+1} · em casa ✓`:steps<=50?`P${pi+1} · casa ${steps}`:`P${pi+1} · reta final`;
  return `<button data-a="ludo-pawn" data-p="${pi}" ${can?'':'disabled'}>${label}</button>`}).join(''):'';
 // v21: dado + peões ACIMA do tabuleiro (logo abaixo da faixa de vez) —
 // antes o botão do dado ficava no fim da página, abaixo da dobra, e o
 // jogador lia "toque em Rolar o dado" sem ver o dado. A linha "Dado: — ·
 // Peões em casa: ..." sumiu: o dado está aqui e os peões em casa estão
 // nos chips dos oponentes e no placar.
 const table=`<div class="table-area">
 <div class="ludo-controls"><button class="gold" data-a="ludo-roll" ${isTurn&&s.ludoPhase==='roll'?'':'disabled'}>🎲 Rolar o dado</button><span class="dice-face" aria-label="Dado">${s.dice?diceFace[s.dice]:'🎲'}</span></div>
 <div class="pawn-btns">${pawnBtns}</div>
 <div class="board-grid ludo-board">${cellsHtml}</div></div>`;
 const hand=`<p class="hand-label">${isTurn?(s.ludoPhase==='roll'?'Sua vez: role o dado.':`Você tirou ${s.dice}.`):'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('ludo',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>Precisa de 6 para sair da base. Cair na casa do rival (fora das ⭐) manda o peão dele de volta. 6, captura ou chegada em casa dão outra jogada. Três 6 seguidos passam a vez.</p>`]);
 return {table,hand,help}}
function lig4V(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const winLine=lig4WinLine(s.board),winSet=new Set(winLine||[]);
 // v14: a casa mais baixa livre de cada coluna ganha um ponto verde — é
 // onde o disco vai parar quando você tocar na coluna.
 const nextCells=isTurn?new Set([0,1,2,3,4,5,6].map(c=>lig4Drop(s.board,c)).filter(i=>i>=0)) : new Set();
 // v28: botões ▼ e tabuleiro dentro de .lig4-wrap (uma só largura) — antes
 // a fileira de botões não acompanhava o padding nem os tetos do tabuleiro
 // e o 7º botão ficava cortado na borda do celular.
 const table=`<div class="table-area"><div class="lig4-wrap"><div class="lig4-cols">${[0,1,2,3,4,5,6].map(c=>`<button class="lig4-colbtn" data-a="lig4-col" data-c="${c}" ${isTurn?'':'disabled'}>▼</button>`).join('')}</div>
 <div class="board-grid lig4-board">${s.board.map((v,i)=>{
  // v14: o mesmo bug das Damas — `v?` é verdadeiro para '-' (casa vazia),
  // então TODAS as casas mostravam um disco amarelo. Agora só há disco
  // quando a casa tem disco de verdade.
  const has=v&&v!=='-';
  const cls=has?`lig4-disc ${v==='p1'?'red':'yellow'}${winSet.has(i)?' win':''}${lastCellIs('lig4',i)?' last-play':''}`:'lig4-disc empty'+(nextCells.has(i)?' next':'');
  const dot=!has&&nextCells.has(i)?'<span class="lig4-nextdot"></span>':'';
  return `<span class="${cls}">${dot}</span>`}).join('')}</div></div></div>`;
 const hand=`<p class="hand-label">${isTurn?'Sua vez.':'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('lig4',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p class="board-legend"><span class="lg-dot"></span> ponto verde = onde o disco vai cair na coluna</p>`,`<p>${esc(seatName(r,'p1'))} 🔴 × 🟡 ${esc(seatName(r,'p2'))}</p>`,`<p>Vence quem alinhar 4 discos — na horizontal, na vertical ou na diagonal. Os discos caem na casa mais baixa livre da coluna.</p>`]);
 return {table,hand,help}}
function reversiV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const color=my?revColor(my):null;
 const moves=isTurn?revMoves(s.board,color):[];
 const playable=new Set(moves.map(m=>m.to));
 const c=revCounts(s.board||[]);
 const table=`<div class="table-area"><div class="board-grid reversi-board">${(s.board||[]).map((v,i)=>{
  const disc=v==='B'?'<span class="rv-disc b"></span>':v==='W'?'<span class="rv-disc w"></span>':'';
  const dot=!disc&&playable.has(i)?'<span class="rv-dot"></span>':'';
  const cls=['rv-cell',playable.has(i)?'playable':'',lastCellIs('reversi',i)?'last-play':''].filter(Boolean).join(' ');
  return `<button class="${cls}" data-a="reversi-cell" data-i="${i}" ${isTurn&&playable.has(i)?'':'disabled'} aria-label="Casa ${Math.floor(i/8)+1},${i%8+1}${v==='B'?' — disco preto':v==='W'?' — disco branco':playable.has(i)?' — jogada possível':''}">${disc||dot}</button>`}).join('')}</div>
 <p class="mut">⚫ ${esc(seatName(r,'p1'))}: <b>${c.B}</b> disco(s) · ⚪ ${esc(seatName(r,'p2'))}: <b>${c.W}</b> disco(s) · Casas vazias: ${64-c.B-c.W}</p></div>`;
 const hand=`<p class="hand-label">${isTurn?(moves.length?'Sua vez.':'Você não tem jogada — passe a vez.'):'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('reversi',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>Você joga com as ${my==='p1'?'pretas ⚫':'brancas ⚪'} — o disco colocado precisa “sanduichar” discos do rival em linha (horizontal, vertical ou diagonal) para virá-los. Os pontos ● marcam as casas jogáveis. Dica: os cantos nunca mais viram — valem ouro; as casas vizinhas aos cantos são perigosas.</p>`]);
 // v21: Passar a vez na barra de ação (sempre visível).
 const bar=(isTurn&&!moves.length)?`<div class="action-bar"><button class="gold" data-a="reversi-pass">⏭️ Passar a vez (sem jogada)</button></div>`:'';
 return {table,hand,bar,help}}
function pontinhosV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const totalDrawn=(s.h||[]).filter(Boolean).length+(s.v||[]).filter(Boolean).length;
 // Grade 9×9: pontos nas células pares/pares, linhas h nas pares/ímpares,
 // linhas v nas ímpares/pares, quadrados nas ímpares/ímpares.
 const cells=[];
 for(let gr=0;gr<9;gr++)for(let gc=0;gc<9;gc++){
  if(gr%2===0&&gc%2===0){cells.push('<span class="pt-dot"></span>');continue}
  if(gr%2===0){const i=(gr/2)*4+(gc-1)/2,owner=s.h[i];
   const cls=['pt-edge','h',owner?'taken '+owner:'',lastCellIs('pontinhos','h'+i)?'last-play':''].filter(Boolean).join(' ');
   cells.push(`<button class="${cls}" data-a="pontinhos-edge" data-k="h" data-i="${i}" ${isTurn&&!owner?'':'disabled'} aria-label="Linha horizontal ${gr/2+1},${(gc-1)/2+1}"></button>`);continue}
  if(gc%2===0){const i=((gr-1)/2)*5+gc/2,owner=s.v[i];
   const cls=['pt-edge','v',owner?'taken '+owner:'',lastCellIs('pontinhos','v'+i)?'last-play':''].filter(Boolean).join(' ');
   cells.push(`<button class="${cls}" data-a="pontinhos-edge" data-k="v" data-i="${i}" ${isTurn&&!owner?'':'disabled'} aria-label="Linha vertical ${(gr-1)/2+1},${gc/2+1}"></button>`);continue}
  const owner=s.boxes[((gr-1)/2)*4+(gc-1)/2];
  cells.push(`<span class="pt-box${owner?' '+owner:''}"></span>`)}
 const table=`<div class="table-area"><div class="board-grid pontinhos-board">${cells.join('')}</div>
 <p class="mut">🔴 ${esc(seatName(r,'p1'))}: <b>${s.pts?.p1||0}</b> quadrado(s) · 🟡 ${esc(seatName(r,'p2'))}: <b>${s.pts?.p2||0}</b> · Linhas: ${totalDrawn}/40</p></div>`;
 const hand=`<p class="hand-label">${isTurn?'Sua vez: toque num traço para desenhar a linha. Fechou quadrado, jogou de novo!':'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('pontinhos',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>Toque num traço entre dois pontinhos para desenhar a linha. Quem fecha um quadrado marca na sua cor e joga de novo. Cuidado: deixar um quadrado com 3 lados é dar o quadrado de presente ao rival!</p>`]);
 return {table,hand,help}}
function trilhaV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const opp=my==='p1'?'p2':'p1';
 const removing=isTurn&&s.mill===my;
 const removable=removing?trilhaRemovable(s.board,opp):[];
 // Destinos possíveis: na colocação, todos os pontos vazios; no movimento,
 // os vizinhos vazios da peça selecionada (ou qualquer ponto vazio no voo).
 let dests=new Set();
 if(isTurn&&!removing){
  if(s.phase==='place'){for(let i=0;i<24;i++)if(s.board[i]==='-')dests.add(i)}
  else if(BSEL!=null&&s.board[BSEL]===my){for(const m of trilhaMoves(s.board,s.inHand,'play',my))if(m.from===BSEL)dests.add(m.to)}}
 // Linhas do tabuleiro: segmentos entre pontos consecutivos de cada linha
 // de moinho — no tabuleiro clássico todos são horizontais ou verticais.
 const segs=[];
 for(const l of TRILHA_LINES)for(let k=0;k<2;k++){
  const a=TRILHA_POS[l[k]],b=TRILHA_POS[l[k+1]];
  const st=a[0]===b[0]
   ?`left:${(a[1]+0.5)/7*100}%;top:calc(${(a[0]+0.5)/7*100}% - 1px);width:${(b[1]-a[1])/7*100}%;height:2px`
   :`left:calc(${(a[1]+0.5)/7*100}% - 1px);top:${(a[0]+0.5)/7*100}%;width:2px;height:${(b[0]-a[0])/7*100}%`;
  segs.push(`<span class="tr-line" style="${st}"></span>`)}
 const pointAt={};TRILHA_POS.forEach((p,i)=>{pointAt[p[0]*7+p[1]]=i});
 const cells=[];
 for(let ci=0;ci<49;ci++){
  const i=pointAt[ci];
  if(i==null){cells.push('<span class="tr-empty"></span>');continue}
  const v=s.board[i];
  const cls=['tr-cell',v!=='-'?'has-piece':'',v==='p1'?'p1':v==='p2'?'p2':'',BSEL===i?'sel':'',dests.has(i)?'dest':'',removable.includes(i)?'removable':'',lastCellIs('trilha',i)?'last-play':''].filter(Boolean).join(' ');
  const canClick=isTurn&&(removing?removable.includes(i):(s.phase==='place'?v==='-':(BSEL!=null?dests.has(i):v===my)));
  cells.push(`<button class="${cls}" data-a="trilha-cell" data-i="${i}" ${canClick?'':'disabled'} aria-label="Ponto ${i+1}${v==='-'?' — vazio':v==='p1'?' — peça vermelha':' — peça amarela'}">${v!=='-'?`<span class="tr-piece ${v}"></span>`:dests.has(i)?'<span class="tr-dot"></span>':''}</button>`)}
 const table=`<div class="table-area"><div class="trilha-wrap"><div class="tr-lines">${segs.join('')}</div><div class="board-grid trilha-board">${cells.join('')}</div></div>
 <p class="mut">${s.phase==='place'?'📍 Fase de colocar':s.board.filter(p=>p===my).length===3?'🕊️ Você tem 3 peças — pode VOAR!':'🚶 Fase de andar'} · ${esc(seatName(r,'p1'))}: <b>${s.board.filter(p=>p==='p1').length}</b> peça(s)${s.inHand?.p1?` (+${s.inHand.p1} na mão)`:''} · ${esc(seatName(r,'p2'))}: <b>${s.board.filter(p=>p==='p2').length}</b> peça(s)${s.inHand?.p2?` (+${s.inHand.p2} na mão)`:''}</p></div>`;
 const hand=`<p class="hand-label">${removing?'Moinho! 🎉 Toque numa peça do rival com anel vermelho para removê-la.':isTurn?(s.phase==='place'?'Sua vez: toque num ponto vazio para colocar uma peça.':BSEL!=null?'Toque num ponto verde para mover a peça selecionada.':'Sua vez: toque numa peça sua para mover.'):'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('trilha',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>1º coloque as 9 peças em pontos vazios; depois deslize pelas linhas até um ponto vizinho vazio. Com 3 peças, você pode voar para qualquer ponto vazio. 3 em linha é moinho — e você remove 1 peça do rival.</p>`]);
 return {table,hand,help}}
// --- v38: Xadrez Relâmpago — 6×6, fileira 6 em cima, fileira 1
// embaixo. O rei em xeque ganha anel vermelho pulsante (.check); as
// casas de destino têm ponto verde e as peças que podem mover, anel
// dourado. Embaixo do tabuleiro: material, peças capturadas e lances
// restantes de cada lado (o que decide o limite de 30 lances).
function xrelampagoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const opp=my==='p1'?'p2':'p1';
 const moves=isTurn?xrMoves(s.board,my):[];
 const dests=new Set(),froms=new Set();
 if(isTurn&&BSEL!=null){for(const m of moves)if(m.from===BSEL)dests.add(m.to)}
 for(const m of moves)froms.add(m.from);
 const checkSq=my&&xrInCheck(s.board,my)?xrKingSquare(s.board,my):-1;
 const oppCheck=opp&&xrInCheck(s.board,opp)?xrKingSquare(s.board,opp):-1;
 const cells=[];
 for(let gr=0;gr<6;gr++)for(let gc=0;gc<6;gc++){
  const i=(5-gr)*6+gc; // fileira 6 em cima, fileira 1 embaixo
  const p=s.board[i],dark=(gr+gc)%2===1;
  const isDest=dests.has(i);
  const cls=['xr-cell',dark?'dark':'light',BSEL===i?'sel':'',isDest?'dest':'',froms.has(i)?'can':'',(i===checkSq||i===oppCheck)?'check':'',lastCellIs('xrelampago',i)?'last-play':''].filter(Boolean).join(' ');
  const piece=p&&p!=='-'?`<span class="xr-piece ${xrPieceSeat(p)==='p1'?'w':'b'}">${XR_GLYPH[p]}</span>`:'';
  const dot=isDest&&(!p||p==='-')?'<span class="dm-dot"></span>':'';
  cells.push(`<button class="${cls}" data-a="xrelampago-cell" data-i="${i}" ${isTurn?'':'disabled'} aria-label="Casa ${xrCellName(i)}${isDest?' — destino possível':p&&p!=='-'?' — '+xrPieceName(p):''}">${piece}${dot}</button>`)}
 const capW=xrCaptured(s.board,'p1'),capB=xrCaptured(s.board,'p2');
 const matW=xrMaterial(s.board,'p1'),matB=xrMaterial(s.board,'p2');
 const table=`<div class="table-area"><div class="board-grid xr-board">${cells.join('')}</div>
 <p class="mut">⚪ ${esc(seatName(r,'p1'))}: <b>${matW}</b> pts · capturas ${capW.join(' ')||'—'} · <b>${XR_LIMIT-(s.moves?.p1||0)}</b> lances restantes</p>
 <p class="mut">⚫ ${esc(seatName(r,'p2'))}: <b>${matB}</b> pts · capturas ${capB.join(' ')||'—'} · <b>${XR_LIMIT-(s.moves?.p2||0)}</b> lances restantes</p></div>`;
 const hand=`<p class="hand-label">${isTurn?(xrInCheck(s.board,my)?'⚠️ Você está em xeque! ':'')+'Sua vez.':s.lastChance&&my==='p2'?'🏁 Última chance: leve seu rei à fileira 1 para empatar!':'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('xrelampago',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p class="board-legend"><span class="lg-dot"></span> ponto verde = para onde a peça pode ir &nbsp;·&nbsp; <span class="lg-ring"></span> anel dourado = peça que pode mover &nbsp;·&nbsp; anel vermelho = rei em xeque</p>`,`<p>Xeque-mate ou corrida do rei até a última fileira do rival — quem chegar primeiro vence (se as brancas chegarem primeiro, as pretas têm uma última chance). 30 lances por jogador: no limite, mais material vence. Posição repetida 3 vezes é empate.</p>`]);
 return {table,hand,help}}
function navalV(r){
 const s=r.s,my=seatOf(r);
 const opp=my?seatList(s).find(x=>x!==my):null;
 if(s.phase==='place'){
  const myShips=my?s.ships[my]:[];
  const table=`<div class="table-area"><p><b>Seu tabuleiro — posicione a frota</b></p><div class="board-grid naval-board">${Array.from({length:100},(_,i)=>{
   const si=my?navalShipAt(myShips,i):-1;
   const cls=['nv-cell',si>=0?'ship':'',NAVSEL===si&&si>=0?'sel':''].filter(Boolean).join(' ');
   return `<button class="${cls}" data-a="naval-own" data-i="${i}" ${my?'':'disabled'}>${si>=0?'🚢':''}</button>`}).join('')}</div></div>`;
  const hand=`<p class="hand-label">${s.placed?.[my]?'Você já posicionou. Aguardando o outro jogador…':'Posicione seus navios.'}</p>`;
 const help=helpDrawer('naval',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>Toque em Embaralhar, ou toque num navio e depois numa casa vazia para movê-lo. Navios: Porta-aviões (5), Encouraçado (4), Cruzador (3), Submarino (3), Contratorpedeiro (2).</p>`,`<p>${seatList(s).map(x=>esc(seatName(r,x))+': '+(s.placed[x]?'pronto ✅':'posicionando…')).join(' · ')}</p>`,`<p>${myShips.map(sh=>`${sh.name} (${sh.len})`).join(' · ')}</p>`]);
  // v21: Embaralhar/Girar/Pronto na barra de ação (sempre visível).
  const bar=`<div class="action-bar"><button data-a="naval-shuffle" ${my&&!s.placed[my]?'':'disabled'}>🔀 Embaralhar</button><button data-a="naval-rotate" ${my&&!s.placed[my]&&NAVSEL!=null?'':'disabled'}>↻ Girar</button><button class="gold" data-a="naval-ready" ${my&&!s.placed[my]?'':'disabled'}>✅ Pronto</button></div>`;
  return {table,hand,bar,help}}
 const myShots=my?s.shots[my]:{};
 const oppShots=opp?s.shots[opp]:{};
 const enemyBoard=`<div class="table-area"><p><b>🎯 Tabuleiro inimigo — toque para atirar</b> <span class="mut">Navios do rival: ${opp!=null?navalAfloat(s,opp):'—'} restantes</span></p><div class="board-grid naval-board">${Array.from({length:100},(_,i)=>{
  const mk=myShots[i];
  const cls=['nv-cell',mk==='miss'?'miss':mk==='hit'?'hit':mk==='sunk'?'sunk':'',LAST_CELL&&LAST_CELL.g==='naval'&&LAST_CELL.cell===i&&LAST_CELL.scope==='enemy'&&Date.now()-LAST_CELL.ts<30000?'last-play':''].filter(Boolean).join(' ');
  const mark=mk==='miss'?'💧':mk==='hit'?'🎯':mk==='sunk'?'💥':'';
  return `<button class="${cls}" data-a="naval-cell" data-i="${i}" ${my&&s.turn===my&&r.status!=='done'&&!mk?'':'disabled'}>${mark}</button>`}).join('')}</div></div>`;
 const ownBoard=`<details class="naval-own"${NAVAL_OWN_OPEN?' open':''}><summary>🚢 Seu tabuleiro — ${my!=null?navalAfloat(s,my):'—'} navio(s) restantes</summary><div class="table-area"><p><b>🚢 Seu tabuleiro</b> <span class="mut">Seus navios: ${my!=null?navalAfloat(s,my):'—'} restantes</span></p><div class="board-grid naval-board">${Array.from({length:100},(_,i)=>{
  const si=my?navalShipAt(s.ships[my],i):-1;
  const mk=oppShots[i];
  const cls=['nv-cell',si>=0?'ship':'',mk==='miss'?'miss':mk==='hit'?'hit':mk==='sunk'?'sunk':'',LAST_CELL&&LAST_CELL.g==='naval'&&LAST_CELL.cell===i&&LAST_CELL.scope==='own'&&Date.now()-LAST_CELL.ts<30000?'last-play':''].filter(Boolean).join(' ');
  const mark=mk==='miss'?'💧':mk==='hit'?'🎯':mk==='sunk'?'💥':(si>=0?'🚢':'');
  return `<span class="${cls}">${mark}</span>`}).join('')}</div></div></details>`;
 const hand=`<p class="hand-label">${my&&s.turn===my?'Sua vez.':'Aguarde sua vez.'}</p>`;
 const help=helpDrawer('naval',[hintFor(r)?`<p>${esc(hintFor(r))}</p>`:'',`<p>💧 água · 🎯 acerto · 💥 navio afundado. Depois de um acerto, a IA procura ao redor do acerto — proteja seus navios!</p>`]);
 return {table:enemyBoard+ownBoard,hand,help}}
// Joga uma carta do Love Letter: palpite da Guarda (se for o caso), aplica o
// efeito e passa a vez (com o loop da IA). Usado pelo play-card e pelo
// love-preview (após confirmar no modal de ação). Devolve false se cancelado.
async function playLoveCard(r,s,my,i){
 const card=s.hands[my][i];if(!card)return false;
 let target=null;
 // v22: cartas com alvo (Guarda, Padre, Barão, Príncipe, Rei) pedem para
 // ESCOLHER o jogador alvo entre os oponentes vivos. Aia protege: quem
 // está protegido não aparece como opção; se todos estiverem protegidos,
 // a carta é jogada e o efeito falha, como antes.
 if(['G','P','B','Pr','K'].includes(card)){
  const valid=aliveList(s).filter(x=>x!==my&&!s.prot?.[x]);
  if(valid.length>=2){
   const t=await showDlg('Escolha o alvo','<p>Em quem você quer usar <b>'+esc(llName(card))+'</b>?</p>',valid.map(x=>({v:x,label:esc(seatName(r,x))+' — '+(s.pts?.[x]||0)+' ficha(s)'})).concat([{v:'cancel',label:'Cancelar',cls:'ghost'}]));
   if(!t||t==='cancel')return false;target=t}
  else if(valid.length===1)target=valid[0]}
 let guess=null;
 if(card==='G'&&target){
  const g2=await showDlg('Guarda — adivinhe a carta','<p>Qual carta '+esc(seatName(r,target))+' tem na mão? (não vale Guarda)</p>',[{v:'P',label:'Padre (2)'},{v:'B',label:'Barão (3)'},{v:'H',label:'Aia (4)'},{v:'Pr',label:'Príncipe (5)'},{v:'K',label:'Rei (6)'},{v:'C',label:'Condessa (7)'},{v:'Prs',label:'Princesa (8)'},{v:'cancel',label:'Cancelar',cls:'ghost'}]);
  if(!g2||g2==='cancel')return false;guess=g2}
 const res=lovePlay(s,my,i,guess,target);
 if(res.err){toast(res.err,'err');return false}
 await afterHumanCard(r,s,res);return true}
// --- v52: Áudio Reverso (desafio do áudio invertido, ideia do Rafael) ---
// Um grava a palavra certa; o app inverte o áudio; o outro escuta o
// reverso, imita o som estranho e o app inverte a imitação — se imitou
// bem, sai a palavra certa. Dois modos: 📱 mesmo celular (solo neste
// aparelho, s.solo — visível só para o dono, como o Quiz solo; o áudio
// fica SÓ na memória do aparelho) e 🌐 online (sala com código; o áudio
// curto vai em base64 no estado da rodada e é apagado ao avançar, para
// não inchar o RTDB gratuito).
// Inversão sempre no aparelho (WebAudio): decodifica, inverte as
// amostras de cada canal e toca. Guardamos o áudio ORIGINAL e invertemos
// ao tocar — assim o mesmo arquivo serve para ouvir certo e reverso, em
// qualquer navegador que decodifique o formato gravado (opus/webm no
// Chrome/Android; mp4/aac no Safari). Limitação conhecida, igual à das
// outras salas: quem lê a árvore rooms/ com um cliente modificado vê o
// texto secreto antes da revelação — a interface nunca o mostra.
const AR_MAX_MS=4000; // gravação curta: palavra ou nome
let AR_PENDING=null; // {rid,role,audio:{d,m}} gravação aguardando envio/passo
let AR_LOCAL_AUDIO={}; // rid -> {orig:{d,m},try:{d,m}} (só memória)
let AR_DRAFT={secret:'',guess:''}; // textos digitados (sobrevivem ao render)
let AR_DRAFT_KEY='';
let AR_REC=null; // gravação em andamento {rid,role,rec,stream,chunks,t0,tick,stopTimer,discard}
let AR_PLAY=null; // reprodução em andamento {src,timer}
// Cache de áudio (v54, bug reportado pelo Rafael: "não está colocando
// reverso, todos os áudios fica o último lá"). A chave TEM que identificar
// o conteúdo inteiro: gravações webm/opus têm o cabeçalho idêntico e
// durações/tamanhos frequentemente iguais, então chave por tamanho +
// começo do base64 (decodificado) ou por duração + primeira amostra
// (invertido) fazia áudios diferentes caírem no mesmo buffer — todos os
// botões tocavam o mesmo áudio. Decodificado: Map pela string base64
// inteira (com teto de entradas); invertido: WeakMap pela identidade do
// buffer decodificado.
let AR_BUF=new Map(); // base64 inteiro -> AudioBuffer decodificado
let AR_REV_BUF=new WeakMap(); // AudioBuffer -> AudioBuffer invertido
function arNormText(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/\s+/g,' ')}
function arGuessOk(secret,guess){const a=arNormText(secret),b=arNormText(guess);return !!a&&a===b}
// Inversão pura das amostras (testável sem WebAudio): recebe os canais
// (arrays de amostras) e devolve cópias invertidas, sem tocar nos originais.
function arReverseSamples(channels){return channels.map(ch=>{const out=new Float32Array(ch.length);for(let i=0;i<ch.length;i++)out[i]=ch[ch.length-1-i];return out})}
function arSetPending(p){AR_PENDING=p}
function arMime(){try{if(typeof MediaRecorder!=='undefined'&&MediaRecorder.isTypeSupported){for(const m of ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/aac','audio/ogg;codecs=opus'])if(MediaRecorder.isTypeSupported(m))return m}}catch(e){}return ''}
function arBlobToAudio(blob,mime){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const s=String(fr.result||'');res({d:s.slice(s.indexOf(',')+1),m:mime||blob.type||'audio/webm'})};fr.onerror=rej;fr.readAsDataURL(blob)})}
async function arMicDenied(){await showDlg('🎙️ Microfone não liberado','<p>Para gravar, o NatalZou! precisa da permissão do microfone.</p><p>Toque no cadeado ou no ícone de configurações ao lado do endereço do site, libere o <b>Microfone</b> e tente gravar de novo. No app instalado, libere nas configurações do aparelho, em Apps &gt; NatalZou!/navegador &gt; Permissões.</p>',[{v:'ok',label:'Entendi',cls:'gold'}])}
async function arStartRec(role){
 if(AR_REC||!rid)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){
  await showDlg('🎙️ Gravação não suportada','<p>Este navegador/aparelho não suporta gravar áudio aqui. Tente no Chrome do Android ou num navegador atualizado.</p>',[{v:'ok',label:'Entendi',cls:'gold'}]);return}
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
 catch(e){await arMicDenied();return}
 const mime=arMime();
 let rec;
 try{rec=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}
 catch(e){try{rec=new MediaRecorder(stream)}catch(e2){stream.getTracks().forEach(t=>t.stop());await arMicDenied();return}}
 const myRid=rid;
 AR_REC={rid:myRid,role,rec,stream,chunks:[],t0:Date.now(),discard:false,tick:null,stopTimer:null};
 rec.ondataavailable=e=>{if(e.data&&e.data.size)AR_REC&&AR_REC.chunks.push(e.data)};
 rec.onstop=async()=>{
  const cur=AR_REC;AR_REC=null;
  if(cur){clearInterval(cur.tick);clearTimeout(cur.stopTimer);cur.stream.getTracks().forEach(t=>t.stop())}
  if(!cur||cur.discard){render();return}
  try{
   const blob=new Blob(cur.chunks,{type:rec.mimeType||mime||'audio/webm'});
   const audio=await arBlobToAudio(blob,rec.mimeType||mime);
   if(audio.d.length>600000){toast('Gravação muito longa. Fale só a palavra, curtinho.','err');render();return}
   AR_PENDING={rid:cur.rid,role:cur.role,audio};
   if(cur.role==='local1'||cur.role==='local2'){
    const la=AR_LOCAL_AUDIO[cur.rid]||(AR_LOCAL_AUDIO[cur.rid]={});
    if(cur.role==='local1')la.orig=audio;else la.try=audio}
  }catch(e){toast('Não consegui guardar a gravação. Tente de novo.','err')}
  render()};
 try{rec.start()}catch(e){AR_REC=null;stream.getTracks().forEach(t=>t.stop());toast('Não consegui começar a gravar. Tente de novo.','err');return}
 // Contador e barra direto no DOM (sem render, para não brigar com o patch).
 AR_REC.tick=setInterval(()=>{
  const el=document.querySelector('#arRecTime'),bar=document.querySelector('#arRecBar');
  const left=Math.max(0,AR_MAX_MS-(Date.now()-AR_REC.t0));
  if(el)el.textContent=(left/1000).toFixed(1).replace('.',',')+'s';
  if(bar)bar.style.width=Math.min(100,(Date.now()-AR_REC.t0)/AR_MAX_MS*100)+'%';
 },100);
 AR_REC.stopTimer=setTimeout(()=>arStopRec(),AR_MAX_MS);
 render()}
function arStopRec(){if(AR_REC&&AR_REC.rec.state!=='inactive'){try{AR_REC.rec.stop()}catch(e){}}}
function arCancelRec(){if(AR_REC){AR_REC.discard=true;arStopRec()}}
function arStopPlay(){if(AR_PLAY){clearInterval(AR_PLAY.timer);try{AR_PLAY.src.stop()}catch(e){}AR_PLAY=null;
 document.querySelectorAll('[data-ar-prog]').forEach(el=>{el.style.width='0%'})}}
async function arDecode(audio){
 const ctx=audioCtx();if(!ctx)throw new Error('sem-audio');
 if(AR_BUF.has(audio.d))return AR_BUF.get(audio.d);
 const bin=atob(audio.d),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 const buf=await ctx.decodeAudioData(bytes.buffer.slice(0));
 AR_BUF.set(audio.d,buf);
 while(AR_BUF.size>8)AR_BUF.delete(AR_BUF.keys().next().value); // teto: só a rodada atual importa
 return buf}
function arReversedBuffer(ctx,buf){
 const cached=AR_REV_BUF.get(buf);
 if(cached)return cached;
 const chans=[];for(let c=0;c<buf.numberOfChannels;c++)chans.push(buf.getChannelData(c));
 const rev=arReverseSamples(chans);
 const out=ctx.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
 rev.forEach((data,c)=>out.getChannelData(c).set(data));
 AR_REV_BUF.set(buf,out);return out}
async function arPlay(audio,reverse,progKey){
 if(!audio||!audio.d){toast('Áudio não encontrado.','err');return}
 const ctx=audioCtx();if(!ctx){toast('Áudio não suportado neste navegador.','err');return}
 arStopPlay();
 let buf;
 try{buf=await arDecode(audio)}catch(e){toast('Não consegui tocar este áudio neste aparelho.','err');return}
 if(reverse)buf=arReversedBuffer(ctx,buf);
 const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
 const t0=ctx.currentTime,dur=buf.duration||1;
 const timer=setInterval(()=>{
  const el=document.querySelector('[data-ar-prog="'+progKey+'"]');
  if(el)el.style.width=Math.min(100,(ctx.currentTime-t0)/dur*100)+'%';
 },80);
 AR_PLAY={src,timer};
 src.onended=()=>{if(AR_PLAY&&AR_PLAY.src===src)arStopPlay()};
 try{src.start()}catch(e){arStopPlay()}}
// Qual áudio tocar, conforme o botão (data-which) e a fase.
function arAudioFor(r,which,k){
 const s=r.s||{},ar=s.ar||{},la=AR_LOCAL_AUDIO[rid]||{};
 switch(which){
  case 'secret':return ar.audio||null; // online: palavra do gravador
  case 'pending':return AR_PENDING&&AR_PENDING.rid===rid?AR_PENDING.audio:null;
  case 'try':return (ar.guesses&&ar.guesses[k]&&ar.guesses[k].a)||null;
  case 'local-orig':return la.orig||null;
  case 'local-try':return la.try||null;
  default:return null}}
function arPlayBtn(which,reverse,label,k,cls){
 const pk=which+(k?'-'+k:'')+(reverse?'-rev':'');
 return `<span class="ar-playwrap"><button type="button" class="${cls||'soft'}" data-a="ar-play" data-which="${esc(which)}" data-rev="${reverse?1:0}"${k?` data-k="${esc(k)}"`:''}>${label}</button><span class="ar-prog"><i data-ar-prog="${esc(pk)}"></i></span></span>`}
function arRecUI(role,label){
 if(AR_REC&&AR_REC.rid===rid&&AR_REC.role===role){
  return `<div class="ar-recording"><button type="button" class="ar-rec-btn recording" data-a="ar-stop" aria-label="Parar gravação">⏹️</button><div class="ar-rec-info"><b>Gravando… fale agora!</b><span class="ar-prog big"><i id="arRecBar"></i></span><small>Para sozinho em <b id="arRecTime">4,0s</b> · <button type="button" class="ghost ar-mini" data-a="ar-cancel-rec">Cancelar</button></small></div></div>`}
 return `<div class="ar-recrow"><button type="button" class="ar-rec-btn" data-a="ar-rec" data-role="${esc(role)}" aria-label="${esc(label)}">🎙️</button><b>${esc(label)}</b><small class="mut">Até 4 segundos — só a palavra ou o nome.</small></div>`}
function arPendingUI(role,playWhich){
 if(!AR_PENDING||AR_PENDING.rid!==rid||AR_PENDING.role!==role)return '';
 return `<div class="ar-pending"><b>✅ Gravação pronta!</b><span>${arPlayBtn(playWhich,false,'▶️ Ouvir certo')}${arPlayBtn(playWhich,true,'🔄 Ouvir reverso')}<button type="button" class="ghost" data-a="ar-rerecord">↻ Regravar</button></span></div>`}
function arScoreLineOnline(r,P,s){
 const rows=Object.keys(P).map(k=>({k,n:P[k],v:s.pts?.[k]||0})).sort((a,b)=>b.v-a.v);
 return `<div class="card quiz-area ar-score">${rows.map(x=>esc(x.n)+': <b>'+x.v+'</b>').join(' &nbsp; ')}</div>`}
function arHelpHTML(){
 return helpDrawer('reverso',[
  '<p><b>📱 Mesmo celular:</b> um grava a palavra certa, passa o celular, o outro escuta o reverso e grava imitando. O app inverte a imitação e os dois áudios ficam um embaixo do outro para comparar. “Acertou!” dá 1 ponto para quem imitou; na rodada seguinte troca quem grava primeiro.</p>',
  '<p><b>🌐 Online:</b> o gravador da rodada grava e escreve a palavra em segredo. Os outros escutam o reverso, gravam a tentativa e escrevem o palpite. Na revelação, quem escreveu igual à palavra secreta (acento e maiúscula não importam) ganha 1 ponto. O gravador roda a cada rodada; o anfitrião encerra a partida quando quiser.</p>',
  '<p>Gravações de até 4 segundos. O navegador pede permissão do microfone na hora de gravar.</p>'])}
function reversoV(r,P,s,done){
 const ar=s.ar||{};
 // Rascunhos de texto são por sala+rodada+fase: rodada nova limpa.
 const dk=(rid||'')+'|'+(ar.round||0)+'|'+(ar.phase||'');
 if(AR_DRAFT_KEY!==dk){AR_DRAFT_KEY=dk;AR_DRAFT={secret:'',guess:''}}
 let main='',side='';
 if(ar.local){const v=arLocalV(r,P,s,ar,done);main=v.main;side=v.side}
 else{const v=arOnlineV(r,P,s,ar,done);main=v.main;side=v.side}
 return `<div class="game-layout"><div class="game-col">${main}</div><div class="game-col">${side}${arHelpHTML()}</div></div>`}
function arLocalV(r,P,s,ar,done){
 const la=AR_LOCAL_AUDIO[rid]||{};
 const first=ar.first==='b'?'b':'a',other=first==='a'?'b':'a';
 const name=x=>x==='a'?'Jogador 1':'Jogador 2';
 // Sem o áudio na memória (recarregou a página no meio), volta para o
 // passo de gravar — o estado salvo sozinho não tem o som.
 let phase=ar.phase||'rec1';
 if(phase!=='rec1'&&!la.orig)phase='rec1';
 if(phase==='compare'&&!la.try)phase='rec2';
 const score=`<div class="card quiz-area ar-score">🏆 ${name('a')}: <b>${ar.scores?.a||0}</b> &nbsp; ${name('b')}: <b>${ar.scores?.b||0}</b></div>`;
 let main=`<p class="turn-banner">📱 Mesmo celular · Rodada ${ar.round||1} — ${name(first)} grava primeiro</p>${score}`;
 if(done){main+=`<p class="mut">Partida encerrada. Reinicie para jogar de novo.</p>`;return {main,side:''}}
 if(phase==='rec1'){
  main+=`<div class="table-area ar-area"><h3>🎙️ ${name(first)}, grave a palavra certa</h3>
  <p class="mut">Fale uma palavra ou um nome, bem clarinho. O app vai inverter o áudio para ${name(other)} tentar adivinhar imitando.</p>
  ${arRecUI('local1','Gravar a palavra')}
  ${arPendingUI('local1','local-orig')}
  ${la.orig?`<p><button class="gold" data-a="ar-local-pass">📱 Passar o celular para ${name(other)} →</button></p>`:''}
  </div>`}
 else if(phase==='rec2'){
  main+=`<div class="table-area ar-area"><h3>🔄 ${name(other)}, escute o reverso e imite!</h3>
  <p class="mut">Ouça o áudio invertido quantas vezes quiser. Depois grave imitando aquele som estranho — ao inverter a sua imitação, tem que sair a palavra certa.</p>
  <p>${arPlayBtn('local-orig',true,'🔄 Ouvir o reverso','','gold')}</p>
  ${arRecUI('local2','Gravar a imitação')}
  ${arPendingUI('local2','local-try')}
  ${la.try?`<p><button class="gold" data-a="ar-local-compare">🎧 Comparar os áudios</button></p>`:''}
  </div>`}
 else{ // compare: os dois áudios um embaixo do outro
  main+=`<div class="table-area ar-area"><h3>🎧 Comparando… saiu a palavra certa?</h3>
  <div class="ar-audiorow"><b>1 · Palavra original (certo)</b>${arPlayBtn('local-orig',false,'▶️ Ouvir')}</div>
  <div class="ar-audiorow"><b>2 · Imitação de ${name(other)} invertida</b>${arPlayBtn('local-try',true,'▶️ Ouvir')}</div>
  ${ar.judged?`<p class="mut">Ponto marcado! Próxima rodada: ${name(other)} grava primeiro.</p><p><button class="gold" data-a="ar-local-next">▶️ Próxima rodada</button></p>`
   :`<p class="mut">Vocês julgam: a imitação virou a palavra certa?</p><p><button class="gold" data-a="ar-judge" data-v="1">✅ Acertou! (+1 para ${name(other)})</button> <button data-a="ar-judge" data-v="0">❌ Errou</button></p>`}
  </div>`}
 const side=`<div class="card"><b>🏆 Placar</b><small>${name('a')}: ${ar.scores?.a||0} ponto(s)<br>${name('b')}: ${ar.scores?.b||0} ponto(s)<br>Rodada ${ar.round||1} · quem imita e acerta ganha 1 ponto.</small></div>`;
 return {main,side}}
function arOnlineV(r,P,s,ar,done){
 const recorder=ar.recorder||r.host;
 const recName=P[recorder]||recorder;
 const isRec=me.k===recorder,isHost=r.host===me.k;
 const guesses=ar.guesses||{};
 const others=Object.keys(P).filter(k=>k!==recorder);
 const sent=others.filter(k=>guesses[k]);
 let main=`<p class="turn-banner">🌐 Online · Rodada ${ar.round||1} — 🎙️ ${esc(recName)} ${ar.phase==='record'?'grava a palavra secreta':ar.phase==='guess'?'gravou! Adivinhem pelo reverso':'· revelação'}</p>${arScoreLineOnline(r,P,s)}`;
 if(done){main+=`<p class="mut">Partida encerrada. Reinicie para jogar de novo.</p>`;return {main,side:''}}
 if(ar.phase==='record'){
  if(isRec){
   main+=`<div class="table-area ar-area"><h3>🎙️ Sua vez de gravar a palavra secreta</h3>
   <p class="mut">Grave falando certo e escreva em segredo o que você falou. Os outros só vão ouvir o áudio <b>reverso</b>.</p>
   ${arRecUI('secret','Gravar a palavra')}
   ${arPendingUI('secret','pending')}
   <div class="dlg-field"><label for="arSecret">✍️ O que você falou (segredo!)</label><input id="arSecret" type="text" maxlength="40" placeholder="Ex.: banana" value="${esc(AR_DRAFT.secret)}" autocomplete="off"></div>
   <p><button class="gold" data-a="ar-send-secret">🔄 Enviar o reverso para a sala</button></p>
   </div>`}
  else main+=`<div class="table-area ar-area"><h3>⏳ ${esc(recName)} está gravando…</h3><p class="mut">Prepare o ouvido: já já chega o áudio reverso para você imitar e adivinhar.</p></div>`}
 else if(ar.phase==='guess'){
  if(isRec){
   main+=`<div class="table-area ar-area"><h3>🔄 Reverso enviado!</h3>
   <p class="mut">Sua palavra secreta está guardada. Aguardando os palpites: <b>${sent.length} de ${others.length}</b> enviaram.</p>
   ${others.map(k=>`<div class="ar-audiorow"><b>${esc(P[k]||k)}</b><span>${guesses[k]?'✅ palpite enviado':'⏳ pensando…'}</span></div>`).join('')}
   <p><button class="gold" data-a="ar-reveal">🎉 Revelar agora</button></p>
   <p class="mut">A revelação também acontece sozinha quando todos enviarem.</p></div>`}
  else if(guesses[me.k]){
   main+=`<div class="table-area ar-area"><h3>✅ Palpite enviado!</h3>
   <p class="mut">Você escreveu <b>“${esc(guesses[me.k].t||'')}”</b>. Aguardando os outros: <b>${sent.length} de ${others.length}</b> enviaram.</p>
   <p>${arPlayBtn('secret',true,'🔄 Ouvir o reverso de novo')}${guesses[me.k].a?arPlayBtn('try',true,'🎧 Sua tentativa invertida',me.k):''}</p>
   ${isHost?`<p><button class="gold" data-a="ar-reveal">🎉 Revelar agora</button></p>`:''}
   </div>`}
  else{
   main+=`<div class="table-area ar-area"><h3>🔄 Escute o reverso, imite e adivinhe!</h3>
   <p class="mut">${esc(recName)} falou uma palavra e o app inverteu. Ouça quantas vezes quiser, grave imitando o som estranho e escreva o que você acha que era.</p>
   <p>${arPlayBtn('secret',true,'🔄 Ouvir o reverso','','gold')}</p>
   ${arRecUI('guess','Gravar a imitação')}
   ${arPendingUI('guess','pending')}
   <div class="dlg-field"><label for="arGuess">✍️ Seu palpite</label><input id="arGuess" type="text" maxlength="40" placeholder="O que você acha que era?" value="${esc(AR_DRAFT.guess)}" autocomplete="off"></div>
   <p><button class="gold" data-a="ar-send-guess">📩 Enviar palpite</button></p>
   ${isHost?`<p><button class="ghost" data-a="ar-reveal">🎉 Revelar agora (anfitrião)</button></p>`:''}
   </div>`}}
 else{ // reveal
  const winners=others.filter(k=>arGuessOk(ar.secret,guesses[k]&&guesses[k].t));
  main+=`<div class="table-area ar-area"><h3>🎉 A palavra era: <span class="ar-secret">${esc(ar.secret||'—')}</span></h3>
  <p>${arPlayBtn('secret',false,'▶️ Ouvir o original certo','','gold')}${arPlayBtn('secret',true,'🔄 Ouvir o reverso')}</p>
  ${others.map(k=>{const g=guesses[k];const ok=g&&arGuessOk(ar.secret,g.t);
   return `<div class="ar-audiorow"><b>${esc(P[k]||k)}</b><span>${g?`escreveu “${esc(g.t||'')}” ${ok?'✅ +1 ponto':'❌'}`:'não palpitou ⏳'}${g&&g.a?arPlayBtn('try',true,'🎧 Tentativa invertida',k):''}</span></div>`}).join('')}
  <p class="mut">${winners.length?('🏆 Acertou: '+winners.map(k=>esc(P[k]||k)).join(', ')+'.'):'Ninguém acertou a palavra desta vez! 😂'}</p>
  ${isRec||isHost?`<p><button class="gold" data-a="ar-next">▶️ Próxima rodada</button></p>`:`<p class="mut">Aguardando ${esc(recName)} começar a próxima rodada…</p>`}
  </div>`}
 const side=`<div class="card"><b>🏆 Placar</b><small>${Object.keys(P).map(k=>esc(P[k])+': '+(s.pts?.[k]||0)+' ponto(s)').join('<br>')}<br>Rodada ${ar.round||1} · gravador: ${esc(recName)}.</small></div>`;
 return {main,side}}
// Quem acertou o texto (comparação normalizada), sem o gravador.
function arWinners(ar,P){
 const guesses=ar.guesses||{};
 return Object.keys(P).filter(k=>k!==ar.recorder&&guesses[k]&&arGuessOk(ar.secret,guesses[k].t))}
async function arReveal(r){
 const s=r.s||{},ar=s.ar||{};
 if(r.g!=='reverso'||ar.local||ar.phase!=='guess'||ar.scored)return;
 const P=r.players||{},winners=arWinners(ar,P);
 const u={'s/ar/phase':'reveal','s/ar/scored':true};
 winners.forEach(k=>{u['s/pts/'+k]=(s.pts?.[k]||0)+1});
 AR_PENDING=null;
 await R().update(u);
 sfx(winners.length?'win':'turn')}
function arMaybeReveal(r){
 if(!r||r.g!=='reverso'||r.status!=='open')return;
 const ar=r.s?.ar||{};
 if(ar.local||ar.phase!=='guess'||ar.scored)return;
 if(me.k!==ar.recorder)return; // só o cliente do gravador revela sozinho
 const P=r.players||{},others=Object.keys(P).filter(k=>k!==ar.recorder);
 if(others.length&&others.every(k=>ar.guesses&&ar.guesses[k]))arReveal(r)}
async function arNextRound(r){
 const s=r.s||{},ar=s.ar||{},P=r.players||{};
 const keys=Object.keys(P).sort();
 const i=keys.indexOf(ar.recorder);
 const next=keys.length?keys[(i+1)%keys.length]:r.host;
 AR_PENDING=null;AR_DRAFT={secret:'',guess:''};
 // Áudio e palpites da rodada anterior são apagados (null) — só a
 // rodada atual guarda áudio no RTDB.
 await R().update({'s/ar/round':(ar.round||1)+1,'s/ar/phase':'record','s/ar/recorder':next,'s/ar/secret':'','s/ar/audio':null,'s/ar/guesses':null,'s/ar/scored':false});
 toast('Nova rodada! Agora quem grava é '+(P[next]||next)+'.','ok')}
// --- v53: Adivinha o Desenho (quadro de desenho, ideia do Rafael) ---
// Um desenha no quadro, o outro tem que descobrir. Dois modos, como o
// Áudio Reverso: 📱 mesmo celular (solo neste aparelho, s.solo — o
// desenho fica SÓ na memória, sem caixa de texto: quem adivinha fala em
// voz alta e os dois julgam) e 🌐 online (sala com código; quem desenha
// escreve a palavra em segredo, os traços sincronizam para a sala e os
// outros escrevem o palpite; ponto só para o texto igual normalizado).
// Traço = {c:cor|'erase', w:tamanho, p:'x,y;x,y;…'} com pontos
// normalizados 0–1 (o mesmo desenho cabe em qualquer tela). A borracha
// é um traço 'erase' pintado com destination-out sobre o fundo branco
// do canvas — apaga de verdade e sincroniza igual aos outros traços.
// Escrita econômica: o traço vai ao RTDB ao terminar e, durante um
// traço longo, no máximo a cada ~700ms; teto de traços/pontos por
// rodada para não inchar o plano gratuito. Desenho e palpites da rodada
// anterior são apagados ao avançar. Limitação conhecida, igual à das
// outras salas: quem lê a árvore rooms/ com cliente modificado vê o
// texto secreto antes da revelação — a interface nunca o mostra.
const DZ_COLORS=[['#222222','Preto'],['#b3243b','Vermelho'],['#f2a33c','Laranja'],['#e8b23a','Amarelo'],['#2e8b57','Verde'],['#2b6cb0','Azul'],['#7b2fbe','Roxo'],['#c94f7c','Rosa']];
const DZ_SIZES=[4,10,20]; // espessura no canvas interno de 800×600
const DZ_MAX_STROKES=150,DZ_MAX_POINTS=8000,DZ_SYNC_MS=700;
let DZ_TOOL={color:'#222222',size:10,eraser:false}; // ferramenta (só neste aparelho)
let DZ_BOARD={}; // rid -> {round, strokes} quadro autoritativo de quem desenha / local
let DZ_CUR=null; // traço em andamento {rid,pts,lastSync,capWarned}
let DZ_DRAFT={secret:'',guess:''}; // textos digitados (sobrevivem ao render)
let DZ_DRAFT_KEY='';
// Valida um traço vindo do Firebase (ou da memória): cor conhecida ou
// borracha, tamanho válido e pontos 0–1. Devolve null se inválido.
function dzNormStroke(st){
 if(!st||typeof st!=='object')return null;
 const c=st.c==='erase'?'erase':(DZ_COLORS.some(x=>x[0]===st.c)?st.c:null);
 if(!c)return null;
 const w=DZ_SIZES.includes(+st.w)?+st.w:10;
 const pts=dzStrokePoints(st);
 if(!pts.length)return null;
 return {c,w,p:pts.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join(';')}}
function dzStrokePoints(st){
 if(!st||typeof st.p!=='string'||!st.p)return [];
 return st.p.split(';').map(s=>s.split(',').map(Number))
  .filter(p=>p.length===2&&isFinite(p[0])&&isFinite(p[1]))
  .map(p=>[Math.min(1,Math.max(0,p[0])),Math.min(1,Math.max(0,p[1]))])}
function dzSerializeStroke(c,w,pts){return {c,w,p:pts.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join(';')}}
// Amostragem: ponto novo só entra se afastou do último (traço leve).
function dzAddPoint(pts,x,y){
 const last=pts[pts.length-1];
 if(last&&Math.hypot(x-last[0],y-last[1])<0.0035)return false;
 pts.push([Math.min(1,Math.max(0,x)),Math.min(1,Math.max(0,y))]);return true}
function dzTotalPoints(strokes){return (strokes||[]).reduce((n,st)=>n+dzStrokePoints(st).length,0)}
function dzCanDraw(strokes){return (strokes||[]).length<DZ_MAX_STROKES&&dzTotalPoints(strokes)<DZ_MAX_POINTS}
function dzUndo(strokes){return (strokes||[]).slice(0,-1)}
function dzClear(){return []}
// Traços que valem para pintar agora: local e quem desenha usam o
// quadro da memória (inclui o traço em andamento); os outros, o estado.
function dzPaintStrokes(r){
 const dz=r?.s?.dz||{};
 if(dz.local||dz.drawer===me?.k){
  const b=DZ_BOARD[rid];
  if(b&&b.round===(dz.round||1))return b.strokes;
  return arrFrom(dz.strokes).map(dzNormStroke).filter(Boolean)}
 return arrFrom(dz.strokes).map(dzNormStroke).filter(Boolean)}
function dzEnsureBoard(r){
 const dz=r?.s?.dz||{},round=dz.round||1;
 if(!DZ_BOARD[rid]||DZ_BOARD[rid].round!==round)
  DZ_BOARD[rid]={round,strokes:dz.local?[]:arrFrom(dz.strokes).map(dzNormStroke).filter(Boolean)};
 return DZ_BOARD[rid]}
// Grava o quadro: na memória sempre; online, também no RTDB (lista
// vazia apaga o nó). Quem não desenha nunca chama isto.
function dzSaveBoard(r,strokes){
 const dz=r?.s?.dz||{};
 DZ_BOARD[rid]={round:dz.round||1,strokes};
 if(!dz.local)R().update({'s/dz/strokes':strokes.length?strokes:null})}
function dzPaintCanvas(cv,strokes){
 const ctx=cv&&cv.getContext?cv.getContext('2d'):null;
 if(!ctx)return;
 const W=cv.width||800,H=cv.height||600;
 ctx.clearRect(0,0,W,H);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const st of strokes||[]){
  const pts=dzStrokePoints(st);if(!pts.length)continue;
  ctx.globalCompositeOperation=st.c==='erase'?'destination-out':'source-over';
  ctx.strokeStyle=st.c==='erase'?'rgba(0,0,0,1)':st.c;
  ctx.lineWidth=st.w;
  ctx.beginPath();
  pts.forEach((p,i)=>{const x=p[0]*W,y=p[1]*H;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
  if(pts.length===1)ctx.lineTo(pts[0][0]*W+0.01,pts[0][1]*H);
  ctx.stroke()}
 ctx.globalCompositeOperation='source-over'}
function dzPaintAll(){
 const r=rooms[rid];if(!r||r.g!=='desenho')return;
 const strokes=dzPaintStrokes(r);
 document.querySelectorAll('canvas.dz-board').forEach(cv=>dzPaintCanvas(cv,strokes))}
function dzBoardHTML(editable){
 return `<div class="dz-wrap"><canvas class="dz-board" width="800" height="600" ${editable?'data-dz-edit="1"':''} aria-label="Quadro de desenho"></canvas></div>`}
function dzToolbarHTML(){
 const cols=DZ_COLORS.map(([c,n])=>`<button type="button" class="dz-color${!DZ_TOOL.eraser&&DZ_TOOL.color===c?' sel':''}" data-a="dz-color" data-c="${c}" style="background:${c}" aria-label="Cor ${n}" title="${n}"></button>`).join('');
 const sizes=DZ_SIZES.map(w=>`<button type="button" class="dz-size${DZ_TOOL.size===w?' sel':''}" data-a="dz-size" data-w="${w}" aria-label="Pincel ${w===4?'fino':w===10?'médio':'grosso'}"><i style="width:${w}px;height:${w}px"></i></button>`).join('');
 return `<div class="dz-tools"><span class="dz-colors">${cols}</span><span class="dz-sizes">${sizes}</span><button type="button" class="dz-tool${DZ_TOOL.eraser?' sel':''}" data-a="dz-eraser">🧽 Borracha</button><button type="button" class="dz-tool" data-a="dz-undo">↩️ Desfazer</button><button type="button" class="dz-tool" data-a="dz-clear">🗑️ Limpar</button></div>`}
function dzScoreLineOnline(r,P,s){
 const rows=Object.keys(P).map(k=>({k,n:P[k],v:s.pts?.[k]||0})).sort((a,b)=>b.v-a.v);
 return `<div class="card quiz-area ar-score">${rows.map(x=>esc(x.n)+': <b>'+x.v+'</b>').join(' &nbsp; ')}</div>`}
function dzHelpHTML(){
 return helpDrawer('desenho',[
  '<p><b>📱 Mesmo celular:</b> um pensa numa palavra (só na cabeça) e desenha no quadro. Passa o celular: o outro olha e tenta descobrir falando em voz alta. “Acertou!” dá 1 ponto para quem adivinhou; na rodada seguinte troca quem desenha.</p>',
  '<p><b>🌐 Online:</b> quem desenha escreve a palavra em segredo e desenha — o desenho aparece para a sala enquanto ele desenha. Os outros escrevem o palpite. Na revelação, quem escreveu igual à palavra secreta (acento e maiúscula não importam) ganha 1 ponto. Quem desenha roda a cada rodada; só quem desenha mexe no quadro.</p>',
  '<p>Tem cores, 3 tamanhos de pincel, borracha, desfazer e limpar. O anfitrião encerra a partida quando quiser.</p>'])}
function desenhoV(r,P,s,done){
 const dz=s.dz||{};
 const dk=(rid||'')+'|'+(dz.round||0)+'|'+(dz.phase||'');
 if(DZ_DRAFT_KEY!==dk){DZ_DRAFT_KEY=dk;DZ_DRAFT={secret:'',guess:''}}
 let main='',side='';
 if(dz.local){const v=dzLocalV(r,P,s,dz,done);main=v.main;side=v.side}
 else{const v=dzOnlineV(r,P,s,dz,done);main=v.main;side=v.side}
 return `<div class="game-layout"><div class="game-col">${main}</div><div class="game-col">${side}${dzHelpHTML()}</div></div>`}
function dzLocalV(r,P,s,dz,done){
 const board=dzEnsureBoard(r);
 const first=dz.first==='b'?'b':'a',other=first==='a'?'b':'a';
 const name=x=>x==='a'?'Jogador 1':'Jogador 2';
 // Sem desenho na memória (recarregou no meio), volta a desenhar.
 let phase=dz.phase||'draw';
 if(phase==='guess'&&!board.strokes.length)phase='draw';
 const score=`<div class="card quiz-area ar-score">🏆 ${name('a')}: <b>${dz.scores?.a||0}</b> &nbsp; ${name('b')}: <b>${dz.scores?.b||0}</b></div>`;
 let main=`<p class="turn-banner">📱 Mesmo celular · Rodada ${dz.round||1} — ${name(first)} desenha</p>${score}`;
 if(done){main+=`<p class="mut">Partida encerrada. Reinicie para jogar de novo.</p>`;return {main,side:''}}
 if(phase==='draw'){
  main+=`<div class="table-area dz-area"><h3>🎨 ${name(first)}, desenhe a palavra secreta</h3>
  <p class="mut">Pense numa palavra ou nome (só na sua cabeça, sem escrever!) e desenhe no quadro. Depois passe o celular para ${name(other)} tentar descobrir.</p>
  ${dzToolbarHTML()}
  ${dzBoardHTML(true)}
  ${board.strokes.length?`<p><button class="gold" data-a="dz-local-pass">📱 Passar o celular para ${name(other)} →</button></p>`:`<p class="mut">Desenhe com o dedo no quadro branco.</p>`}
  </div>`}
 else{ // guess: olhar e falar em voz alta, sem caixa de texto
  main+=`<div class="table-area dz-area"><h3>🤔 ${name(other)}, o que é isso?</h3>
  <p class="mut">Olhe o desenho e fale em voz alta o que você acha que é. ${name(first)} julga:</p>
  ${dzBoardHTML(false)}
  ${dz.judged?`<p class="mut">Ponto marcado! Próxima rodada: ${name(other)} desenha.</p><p><button class="gold" data-a="dz-local-next">▶️ Próxima rodada</button></p>`
   :`<p><button class="gold" data-a="dz-judge" data-v="1">✅ Acertou! (+1 para ${name(other)})</button> <button data-a="dz-judge" data-v="0">❌ Errou</button></p>`}
  </div>`}
 const side=`<div class="card"><b>🏆 Placar</b><small>${name('a')}: ${dz.scores?.a||0} ponto(s)<br>${name('b')}: ${dz.scores?.b||0} ponto(s)<br>Rodada ${dz.round||1} · quem adivinha e acerta ganha 1 ponto.</small></div>`;
 return {main,side}}
function dzOnlineV(r,P,s,dz,done){
 const drawer=dz.drawer||r.host;
 const drawName=P[drawer]||drawer;
 const isDrawer=me.k===drawer,isHost=r.host===me.k;
 const guesses=dz.guesses||{};
 const others=Object.keys(P).filter(k=>k!==drawer);
 const sent=others.filter(k=>guesses[k]);
 if(isDrawer)dzEnsureBoard(r);
 let main=`<p class="turn-banner">🌐 Online · Rodada ${dz.round||1} — 🎨 ${esc(drawName)} ${dz.phase==='secret'?'escreve a palavra secreta':dz.phase==='draw'?'está desenhando! Adivinhem':'· revelação'}</p>${dzScoreLineOnline(r,P,s)}`;
 if(done){main+=`<p class="mut">Partida encerrada. Reinicie para jogar de novo.</p>`;return {main,side:''}}
 if(dz.phase==='secret'){
  if(isDrawer){
   main+=`<div class="table-area dz-area"><h3>🎨 Sua vez de desenhar</h3>
   <p class="mut">Escreva em segredo a palavra que você vai desenhar. Os outros só vão ver o <b>desenho</b>.</p>
   <div class="dlg-field"><label for="dzSecret">✍️ Palavra secreta</label><input id="dzSecret" type="text" maxlength="40" placeholder="Ex.: banana" value="${esc(DZ_DRAFT.secret)}" autocomplete="off"></div>
   <p><button class="gold" data-a="dz-send-secret">🎨 Guardar e começar a desenhar</button></p>
   </div>`}
  else main+=`<div class="table-area dz-area"><h3>⏳ ${esc(drawName)} está escolhendo a palavra…</h3><p class="mut">Prepare o olho: já já o desenho começa a aparecer aqui.</p>${dzBoardHTML(false)}</div>`}
 else if(dz.phase==='draw'){
  if(isDrawer){
   main+=`<div class="table-area dz-area"><h3>🎨 Desenhe: <span class="ar-secret">${esc(dz.secret||'')}</span></h3>
   <p class="mut">O desenho aparece para a sala enquanto você desenha. Palpites: <b>${sent.length} de ${others.length}</b> enviaram.</p>
   ${dzToolbarHTML()}
   ${dzBoardHTML(true)}
   ${others.map(k=>`<div class="ar-audiorow"><b>${esc(P[k]||k)}</b><span>${guesses[k]?'✅ palpite enviado':'⏳ pensando…'}</span></div>`).join('')}
   <p><button class="gold" data-a="dz-reveal">🎉 Revelar agora</button></p>
   <p class="mut">A revelação também acontece sozinha quando todos palpitarem.</p></div>`}
  else if(guesses[me.k]){
   main+=`<div class="table-area dz-area"><h3>✅ Palpite enviado!</h3>
   <p class="mut">Você escreveu <b>“${esc(guesses[me.k].t||'')}”</b>. Aguardando os outros: <b>${sent.length} de ${others.length}</b> enviaram.</p>
   ${dzBoardHTML(false)}
   ${isHost?`<p><button class="gold" data-a="dz-reveal">🎉 Revelar agora</button></p>`:''}
   </div>`}
  else{
   main+=`<div class="table-area dz-area"><h3>🤔 O que ${esc(drawName)} está desenhando?</h3>
   <p class="mut">O desenho vai se formando no quadro. Quando descobrir, escreva seu palpite — só vale um!</p>
   ${dzBoardHTML(false)}
   <div class="dlg-field"><label for="dzGuess">✍️ Seu palpite</label><input id="dzGuess" type="text" maxlength="40" placeholder="O que você acha que é?" value="${esc(DZ_DRAFT.guess)}" autocomplete="off"></div>
   <p><button class="gold" data-a="dz-send-guess">📩 Enviar palpite</button></p>
   ${isHost?`<p><button class="ghost" data-a="dz-reveal">🎉 Revelar agora (anfitrião)</button></p>`:''}
   </div>`}}
 else{ // reveal
  const winners=others.filter(k=>arGuessOk(dz.secret,guesses[k]&&guesses[k].t));
  main+=`<div class="table-area dz-area"><h3>🎉 Era: <span class="ar-secret">${esc(dz.secret||'—')}</span></h3>
  ${dzBoardHTML(false)}
  ${others.map(k=>{const g=guesses[k];const ok=g&&arGuessOk(dz.secret,g.t);
   return `<div class="ar-audiorow"><b>${esc(P[k]||k)}</b><span>${g?`escreveu “${esc(g.t||'')}” ${ok?'✅ +1 ponto':'❌'}`:'não palpitou ⏳'}</span></div>`}).join('')}
  <p class="mut">${winners.length?('🏆 Acertou: '+winners.map(k=>esc(P[k]||k)).join(', ')+'.'):'Ninguém acertou o desenho desta vez! 😂'}</p>
  ${isDrawer||isHost?`<p><button class="gold" data-a="dz-next">▶️ Próxima rodada</button></p>`:`<p class="mut">Aguardando ${esc(drawName)} começar a próxima rodada…</p>`}
  </div>`}
 const side=`<div class="card"><b>🏆 Placar</b><small>${Object.keys(P).map(k=>esc(P[k])+': '+(s.pts?.[k]||0)+' ponto(s)').join('<br>')}<br>Rodada ${dz.round||1} · desenhista: ${esc(drawName)}.</small></div>`;
 return {main,side}}
// Quem acertou o texto (comparação normalizada), sem quem desenha.
function dzWinners(dz,P){
 const guesses=dz.guesses||{};
 return Object.keys(P).filter(k=>k!==dz.drawer&&guesses[k]&&arGuessOk(dz.secret,guesses[k].t))}
async function dzReveal(r){
 const s=r.s||{},dz=s.dz||{};
 if(r.g!=='desenho'||dz.local||dz.phase!=='draw'||dz.scored)return;
 const P=r.players||{},winners=dzWinners(dz,P);
 const u={'s/dz/phase':'reveal','s/dz/scored':true};
 winners.forEach(k=>{u['s/pts/'+k]=(s.pts?.[k]||0)+1});
 DZ_CUR=null;
 await R().update(u);
 sfx(winners.length?'win':'turn')}
function dzMaybeReveal(r){
 if(!r||r.g!=='desenho'||r.status!=='open')return;
 const dz=r.s?.dz||{};
 if(dz.local||dz.phase!=='draw'||dz.scored)return;
 if(me.k!==dz.drawer)return; // só o cliente de quem desenha revela sozinho
 const P=r.players||{},others=Object.keys(P).filter(k=>k!==dz.drawer);
 if(others.length&&others.every(k=>dz.guesses&&dz.guesses[k]))dzReveal(r)}
async function dzNextRound(r){
 const s=r.s||{},dz=s.dz||{},P=r.players||{};
 const keys=Object.keys(P).sort();
 const i=keys.indexOf(dz.drawer);
 const next=keys.length?keys[(i+1)%keys.length]:r.host;
 DZ_CUR=null;delete DZ_BOARD[rid];DZ_DRAFT={secret:'',guess:''};
 // Desenho e palpites da rodada anterior são apagados (null) — só a
 // rodada atual guarda traços no RTDB.
 await R().update({'s/dz/round':(dz.round||1)+1,'s/dz/phase':'secret','s/dz/drawer':next,'s/dz/secret':'','s/dz/strokes':null,'s/dz/guesses':null,'s/dz/scored':false});
 toast('Nova rodada! Agora quem desenha é '+(P[next]||next)+'.','ok')}
// Desenhar com o dedo/mouse (pointer events). Só o canvas editável
// (data-dz-edit) aceita traço, e a trava é conferida de novo aqui:
// online, só quem desenha na fase de desenhar; local, só na fase de
// desenhar. O traço entra no quadro da memória na hora (pinta direto no
// canvas) e sincroniza ao terminar / a cada ~700ms num traço longo.
function dzEditable(r){
 const dz=r?.s?.dz||{};
 if(!r||r.g!=='desenho'||r.status!=='open')return false;
 if(dz.local)return dz.phase==='draw';
 return dz.phase==='draw'&&dz.drawer===me.k}
function dzEventPoint(e,cv){
 const rect=cv.getBoundingClientRect();
 if(!rect.width||!rect.height)return null;
 return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]}
function dzPointerDown(e){
 const cv=e.target&&e.target.closest?e.target.closest('canvas.dz-board[data-dz-edit="1"]'):null;
 if(!cv||DZ_CUR)return;
 const r=rooms[rid];if(!dzEditable(r))return;
 const board=dzEnsureBoard(r);
 if(!dzCanDraw(board.strokes)){toast('Quadro cheio nesta rodada! Revele ou limpe para continuar.','err');return}
 const p=dzEventPoint(e,cv);if(!p)return;
 e.preventDefault();
 try{cv.setPointerCapture(e.pointerId)}catch(x){}
 const stroke=dzSerializeStroke(DZ_TOOL.eraser?'erase':DZ_TOOL.color,DZ_TOOL.size,[p]);
 board.strokes=[...board.strokes,stroke];
 DZ_CUR={rid,pts:[p],stroke,lastSync:Date.now(),capWarned:false};
 dzPaintCanvas(cv,board.strokes)}
function dzPointerMove(e){
 if(!DZ_CUR||DZ_CUR.rid!==rid)return;
 const cv=document.querySelector('canvas.dz-board[data-dz-edit="1"]');
 if(!cv)return;
 const p=dzEventPoint(e,cv);if(!p)return;
 e.preventDefault();
 const r=rooms[rid];if(!r)return;
 const board=dzEnsureBoard(r);
 if(dzTotalPoints(board.strokes)>=DZ_MAX_POINTS){
  if(!DZ_CUR.capWarned){DZ_CUR.capWarned=true;toast('Quadro cheio nesta rodada! Revele ou limpe para continuar.','err')}
  return}
 if(!dzAddPoint(DZ_CUR.pts,p[0],p[1]))return;
 DZ_CUR.stroke.p=dzSerializeStroke(DZ_CUR.stroke.c,DZ_CUR.stroke.w,DZ_CUR.pts).p;
 dzPaintCanvas(cv,board.strokes);
 // Traço longo: sincroniza no meio, no máximo a cada DZ_SYNC_MS.
 if(!r.s?.dz?.local&&Date.now()-DZ_CUR.lastSync>=DZ_SYNC_MS){
  DZ_CUR.lastSync=Date.now();
  R().update({'s/dz/strokes':board.strokes})}}
function dzEndStroke(){
 if(!DZ_CUR)return;
 const cur=DZ_CUR;DZ_CUR=null;
 const r=rooms[cur.rid];if(!r||r.g!=='desenho')return;
 const board=DZ_BOARD[cur.rid];if(!board)return;
 if(cur.rid===rid)dzSaveBoard(r,board.strokes);
 else if(!r.s?.dz?.local)db.ref('rooms/'+cur.rid).update({'s/dz/strokes':board.strokes.length?board.strokes:null});
 if(cur.rid===rid)render() // atualiza botões (ex.: Passar o celular)
}
// v52: rascunhos do Áudio Reverso — o texto digitado vive fora do DOM,
// para um render vindo do Firebase não apagar o que a pessoa escreveu.
document.addEventListener('input',e=>{
 if(e.target&&e.target.id==='arSecret')AR_DRAFT.secret=e.target.value;
 else if(e.target&&e.target.id==='arGuess')AR_DRAFT.guess=e.target.value;
 // v53: idem para os rascunhos do Adivinha o Desenho.
 else if(e.target&&e.target.id==='dzSecret')DZ_DRAFT.secret=e.target.value;
 else if(e.target&&e.target.id==='dzGuess')DZ_DRAFT.guess=e.target.value});
document.addEventListener('click',async e=>{
 // Fim de um arraste de carta (v11): o clique que chega logo depois do
 // pointerup não pode selecionar/jogar a carta onde o dedo parou.
 if(suppressClick){suppressClick=false;return}
 // v16: o primeiro toque do usuário desbloqueia o áudio (regra dos
 // navegadores contra autoplay). Sem tocar, sfx() é no-op.
 try{audioCtx()}catch(x){}
 // v32: o mesmo toque retoma o áudio remoto da voz, se o autoplay o barrou.
 try{voiceResumeAudio()}catch(x){}
 const dlgBtn=e.target.closest('[data-dlg]');
 if(dlgBtn){closeDlg(dlgBtn.dataset.dlg);return}
 const lvlBtn=e.target.closest('[data-lvl]');
 if(lvlBtn){document.querySelectorAll('#playSeg .seg-btn').forEach(b=>b.classList.toggle('sel',b===lvlBtn));return}
 // v29: escolha de tópico do Quiz no modal de entrada (mesmo padrão do nível).
 const topicBtn=e.target.closest('[data-topic]');
 if(topicBtn){QUIZ_TOPIC_SEL=topicBtn.dataset.topic;document.querySelectorAll('#topicSeg .seg-btn').forEach(b=>b.classList.toggle('sel',b===topicBtn));return}
 // v45: escolha de tópico do Quiz de Emoji (mesmo padrão do Quiz).
 const eTopicBtn=e.target.closest('[data-etopic]');
 if(eTopicBtn){EMOJI_TOPIC_SEL=eTopicBtn.dataset.etopic;document.querySelectorAll('#emojiTopicSeg .seg-btn').forEach(b=>b.classList.toggle('sel',b===eTopicBtn));return}
 const el=e.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,k=el.dataset.k,i=+el.dataset.i,id=el.dataset.id,r=rooms[rid];
 try{switch(a){
  case'submit':return enter(amode==='reg');case'sw':return setMode(amode==='reg'?'login':'reg');case'out':return out();
  case'tab':tab=el.dataset.t;rid=null;gamePage=null;groupPage=null;lastPage=null;admUser=null;SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;return render();
  case'back':{
   // No detalhe de um usuário (Admin), Voltar volta para a lista de usuários.
   if(admUser&&!rid&&!gamePage&&!groupPage){admUser=null;return render()}
   // De uma sala, volta para a página de onde ela foi aberta (jogo ou
   // grupo); de uma página, volta para a aba (Jogos ou Ranking e grupos).
   if(rid){rid=null;if(lastPage){if(lastPage.game)gamePage=lastPage.game;else if(lastPage.group)groupPage=lastPage.group;lastPage=null}else{gamePage=null;groupPage=null}}
   else{gamePage=null;groupPage=null;lastPage=null}
   SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;return render()}
  case'sound':setSound(!SOUND_ON);return;
  case'end-peek':{if(rid)END_HIDDEN[rid]=true;return render()}
  case'end-show':{if(rid)delete END_HIDDEN[rid];return render()}
  case'game':{gamePage=el.dataset.g;groupPage=null;lastPage=null;return render()}
  case'play':return openPlay(el.dataset.g);
  case'play-ai':{const g=el.dataset.g,lv=playLevel();closeDlg(null);return createAiRoom(g,lv,el.dataset.side?{side:el.dataset.side}:undefined)}
  case'play-mp':{const g=el.dataset.g;closeDlg(null);return openCreate(g,'mp',null)}
  case'play-solo':{const g=el.dataset.g;closeDlg(null);const s=initialState(g,'solo',null,null,g==='quiz'?{topic:QUIZ_TOPIC_SEL}:g==='emoji'?{topic:EMOJI_TOPIC_SEL}:undefined);if(isQuizGame(g))s.solo=true;const ref=db.ref('rooms').push();if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};await ref.set({g,name:GAME_META[g].nome+' solo de '+me.name,host:me.k,status:'open',created:TS,grp:null,players:{[me.k]:me.name},s});rid=ref.key;SEL=new Set();ORGANIZE=false;render();return}
  case'play-local':{closeDlg(null);const g=el.dataset.g;const s=initialState(g,'solo');const ref=db.ref('rooms').push();if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};await ref.set({g,name:GAME_META[g].nome+' — mesmo celular',host:me.k,status:'open',created:TS,grp:null,players:{[me.k]:me.name},s});rid=ref.key;AR_LOCAL_AUDIO[rid]=null;AR_PENDING=null;delete DZ_BOARD[rid];DZ_CUR=null;SEL=new Set();ORGANIZE=false;render();toast(g==='desenho'?'📱 Mesmo celular: o Jogador 1 desenha a palavra secreta!':'📱 Mesmo celular: o Jogador 1 grava a palavra certa!','ok');return}
  case'join-code':return openJoinCode();
  case'copy-code':{const code=el.dataset.code||'';try{await navigator.clipboard.writeText(code);toast('Código copiado: '+code,'ok')}catch(x){toast('Código: '+code,'ok')}return}
  case'rules':return openRules(el.dataset.g);
  case'rules-close':{const d=$('#rulesDlg');if(d)typeof d.close==='function'?d.close():d.hidden=true;return}
  case'restart':return restartRoom();
  case'quiz-again':{if(!r||r.host!==me.k||r.status!=='done'||!isQuizGame(r.g))return;
   // v18: nova partida de Quiz na MESMA sala — placar zerado, perguntas
   // sorteadas de novo do zero (s.asked recomeça vazio, sem repetir dentro
   // da partida nova). v29: mantém o tópico da sala.
   const s=initialState(r.g,'mp',null,null,{topic:r.s?.topic});
   s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);
   if(r.s?.solo)s.solo=true;
   delete END_HIDDEN[rid];
   await R().update(stateUpdate({status:'open',winner:null,s}));SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();toast(r.g==='emoji'?'Novo quiz de emoji começou! Boa sorte a todos.':'Novo quiz começou! Boa sorte a todos.','ok');return}
  case'go':{const x=rooms[id];if(!x)return;
   // v17: sala de grupo só abre para membros do grupo (a lista já filtra;
   // esta é a trava para quem chegar por outro caminho — o joinRoom
   // verifica de novo). lastPage lembra de onde a sala foi aberta.
   if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};else lastPage=null;
   await joinRoom(id);return}
  case'go-queue':{const x=rooms[id];if(!x)return;
   // v48: entrar numa sala em andamento e já ficar na fila — o Rafael
   // escolhe na hora de entrar: assistir (botão "Assistir", que é o 'go'
   // normal) ou entrar na fila (este botão). O joinRoom entra como
   // espectador (não toma assento no meio da partida) e o queueJoin põe
   // na fila; quem já está jogando não entra na fila (trava do queueJoin).
   // Se a sala sumiu, encheu ou é de grupo sem membro, o joinRoom avisa
   // com toast e a fila nem é tentada.
   if(gamePage)lastPage={game:gamePage};else if(groupPage)lastPage={group:groupPage};else lastPage=null;
   if(await joinRoom(id)==='ok')await queueJoin();return}
  case'table-full':{if(!rid)return;tableFullSet(!TABLE_FULL);return}
  case'copy-link':{const id2=el.dataset.id||rid;if(!id2)return;const link=inviteLinkFor(id2);try{await navigator.clipboard.writeText(link);toast('Link copiado! Cole no WhatsApp.','ok')}catch(x){toast('Link: '+link,'ok')}return}
  case'queue-join':return queueJoin();
  case'queue-leave':return queueLeave();
  case'queue-up':return queueMove(el.dataset.k,-1);
  case'queue-down':return queueMove(el.dataset.k,1);
  case'queue-next':return queuePickNext(el.dataset.k);
  case'voice-toggle':{if(VOICE.on)return voiceStop();return voiceStart()}
  case'voice-mute':return voiceToggleMute();
  case'start-game':{if(!r||r.host!==me.k)return;
   // v18: Quiz — o host sorteia a primeira pergunta na hora de começar e
   // zera o placar com todos os jogadores da sala (antes, a pergunta já
   // nascia na criação da sala).
   if(isQuizGame(r.g)){
    const s=clone(r.s)||{q:0,pts:{},ans:{},asked:[]};
    s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);
    s.ans={};s.asked=[];s.q=0;
    quizDrawNext(s);
    await R().update(stateUpdate({status:'open',s}));SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();toast(r.g==='emoji'?'Quiz de Emoji começou! Boa sorte a todos.':'Quiz começou! Boa sorte a todos.','ok');return}
   // v52: Áudio Reverso — placar zerado e primeira rodada com o
   // anfitrião como gravador.
   if(r.g==='reverso'){
    if(Object.keys(r.players||{}).length<2){toast('Espere pelo menos 2 jogadores para começar.','err');return}
    const s=clone(r.s)||{mode:'mp',pts:{}};
    s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);
    s.ar={round:1,phase:'record',recorder:r.host,secret:'',guesses:{},scored:false};
    await R().update(stateUpdate({status:'open',s}));SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();toast('Áudio Reverso começou! Você grava a primeira palavra.','ok');return}
   // v53: Adivinha o Desenho — placar zerado e primeira rodada com o
   // anfitrião desenhando.
   if(r.g==='desenho'){
    if(Object.keys(r.players||{}).length<2){toast('Espere pelo menos 2 jogadores para começar.','err');return}
    const s=clone(r.s)||{mode:'mp',pts:{}};
    s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0);
    s.dz={round:1,phase:'secret',drawer:r.host,secret:'',guesses:{},scored:false};
    delete DZ_BOARD[rid];DZ_CUR=null;
    await R().update(stateUpdate({status:'open',s}));SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();toast('Adivinha o Desenho começou! Você desenha a primeira palavra.','ok');return}
   // Assentos: UNIÃO dos assentos do estado com os jogadores da sala, na
   // ordem dos assentos. Se o cache do anfitrião ainda não recebeu a
   // entrada do segundo jogador, ele entra pela lista de jogadores — o
   // Começar não pode depender só do estado (senão o anfitrião vê "espere
   // 2 jogadores" com 2 já dentro).
   const seats=lobbyPlayers(r).slice(0,maxSeats(r.g));
   if(seats.length<2){toast('Espere pelo menos 2 jogadores para começar.','err');return}
   const s=initialState(r.g,'mp',null,seats);
   await R().update(stateUpdate({status:'open',s}));SEL=new Set();ORGANIZE=false;BSEL=null;NAVSEL=null;render();toast('Partida começou! Boa sorte a todos.','ok');return}
  case'del':{if(await confirmDlg('Apagar esta sala?','A sala será apagada para todos. Essa ação não pode ser desfeita.','Apagar')){await db.ref('rooms/'+id).remove();toast('Sala apagada.','ok')}return}
  case'pt':return R().child('s/pts/'+k).transaction(v=>(v||0)+ +el.dataset.d);
  case'cu':{const v=await inputDlg('Outro valor','Pontos a somar (use − para tirar)',{type:'number',placeholder:'Ex.: 25 ou -10',ok:'Somar'});const d=parseInt(v);if(!isNaN(d))return R().child('s/pts/'+k).transaction(x=>(x||0)+d);return}
  case'addp':{const n=await inputDlg('Adicionar jogador ou time','Nome do jogador ou time',{placeholder:'Ex.: Time Vermelho',ok:'Adicionar'});if(n){const key='l'+Date.now().toString(36);return R().update({['players/'+key]:n.slice(0,20),['s/pts/'+key]:0})}return}
  case'ans':{if(!r||r.status==='lobby'||r.status==='done'||r.s?.qi==null)return;
   // v31: corrida — quem já respondeu não responde de novo (antes, um
   // segundo toque na resposta certa somava +10 outra vez) e pergunta já
   // fechada não aceita mais resposta de ninguém.
   if(r.s.ans?.[me.k]!=null||quizClosedInfo(r))return;
   const correct=i===quizBank(r.s)[quizCurrentIndex(r.s)][2];
   if(correct){
    // Resposta + fechamento da pergunta num único update (atômico): os
    // outros veem a pergunta fechada junto com a resposta — ninguém mais
    // consegue responder. Os pontos chegam logo depois, na transação.
    await R().update({['s/ans/'+me.k]:i,'s/qClosed':{by:me.k,at:Date.now()}});
    await R().child('s/pts/'+me.k).transaction(v=>(v||0)+10);
   }else await R().child('s/ans/'+me.k).set(i);
   return}
  // --- v52: Áudio Reverso ---
  case'ar-rec':return arStartRec(el.dataset.role);
  case'ar-stop':arStopRec();return;
  case'ar-cancel-rec':arCancelRec();return;
  case'ar-rerecord':{AR_PENDING=null;const la=AR_LOCAL_AUDIO[rid];if(la){if(r?.s?.ar?.phase==='rec1')la.orig=null;if(r?.s?.ar?.phase==='rec2')la.try=null}return render()}
  case'ar-play':{if(!r)return;const which=el.dataset.which,k2=el.dataset.k;const audio=arAudioFor(r,which,k2);const pk=which+(k2?'-'+k2:'')+(el.dataset.rev==='1'?'-rev':'');return arPlay(audio,el.dataset.rev==='1',pk)}
  case'ar-send-secret':{
   if(!r||r.g!=='reverso'||r.s?.ar?.phase!=='record'||r.s.ar.recorder!==me.k)return;
   const secret=(document.querySelector('#arSecret')?.value||AR_DRAFT.secret||'').trim();
   if(!AR_PENDING||AR_PENDING.rid!==rid||AR_PENDING.role!=='secret'){toast('Grave a palavra primeiro, tocando no microfone.','err');return}
   if(!secret){toast('Escreva em segredo o que você falou.','err');return}
   const audio=AR_PENDING.audio;AR_PENDING=null;AR_DRAFT={secret:'',guess:''};
   await R().update({'s/ar/secret':secret.slice(0,40),'s/ar/audio':audio,'s/ar/phase':'guess','s/ar/guesses':null,'s/ar/scored':false});
   toast('🔄 Reverso enviado! Agora é com eles.','ok');return}
  case'ar-send-guess':{
   if(!r||r.g!=='reverso'||r.s?.ar?.phase!=='guess'||r.s.ar.recorder===me.k)return;
   if(r.s.ar.guesses?.[me.k])return;
   const guess=(document.querySelector('#arGuess')?.value||AR_DRAFT.guess||'').trim();
   if(!guess){toast('Escreva seu palpite primeiro.','err');return}
   const audio=(AR_PENDING&&AR_PENDING.rid===rid&&AR_PENDING.role==='guess')?AR_PENDING.audio:null;
   if(!audio&&!(await confirmDlg('Enviar sem a imitação?','Você ainda não gravou a tentativa imitando o reverso. Dá para enviar só o palpite escrito, mas a graça é ouvir sua imitação invertida na revelação.','Enviar só o palpite')))return;
   AR_PENDING=null;AR_DRAFT={secret:'',guess:''};
   await R().update({['s/ar/guesses/'+me.k]:{t:guess.slice(0,40),a:audio}});
   toast('📩 Palpite enviado!','ok');return}
  case'ar-reveal':{if(!r||r.g!=='reverso')return;if(r.s?.ar?.recorder!==me.k&&r.host!==me.k)return;return arReveal(r)}
  case'ar-next':{if(!r||r.g!=='reverso'||r.s?.ar?.phase!=='reveal')return;if(r.s.ar.recorder!==me.k&&r.host!==me.k)return;return arNextRound(r)}
  case'ar-local-pass':{if(!r||r.g!=='reverso'||!r.s?.ar?.local)return;if(!(AR_LOCAL_AUDIO[rid]||{}).orig){toast('Grave a palavra primeiro.','err');return}AR_PENDING=null;await R().update({'s/ar/phase':'rec2'});return}
  case'ar-local-compare':{if(!r||r.g!=='reverso'||!r.s?.ar?.local)return;if(!(AR_LOCAL_AUDIO[rid]||{}).try){toast('Grave a imitação primeiro.','err');return}AR_PENDING=null;await R().update({'s/ar/phase':'compare'});return}
  case'ar-judge':{if(!r||r.g!=='reverso'||!r.s?.ar?.local||r.s.ar.judged)return;
   const ar=r.s.ar,imitator=ar.first==='a'?'b':'a';
   const u={'s/ar/judged':true};
   if(el.dataset.v==='1')u['s/ar/scores/'+imitator]=(ar.scores?.[imitator]||0)+1;
   await R().update(u);sfx(el.dataset.v==='1'?'win':'lose');return}
  case'ar-local-next':{if(!r||r.g!=='reverso'||!r.s?.ar?.local)return;
   const ar=r.s.ar;AR_LOCAL_AUDIO[rid]=null;AR_PENDING=null;
   await R().update({'s/ar/round':(ar.round||1)+1,'s/ar/phase':'rec1','s/ar/first':ar.first==='a'?'b':'a','s/ar/judged':false});return}
  // --- v53: Adivinha o Desenho ---
  case'dz-color':{DZ_TOOL.color=el.dataset.c;DZ_TOOL.eraser=false;return render()}
  case'dz-size':{DZ_TOOL.size=+el.dataset.w||10;return render()}
  case'dz-eraser':{DZ_TOOL.eraser=!DZ_TOOL.eraser;return render()}
  case'dz-undo':{if(!r||!dzEditable(r)||DZ_CUR)return;const b=dzEnsureBoard(r);if(!b.strokes.length)return;dzSaveBoard(r,dzUndo(b.strokes));return render()}
  case'dz-clear':{if(!r||!dzEditable(r)||DZ_CUR)return;const b=dzEnsureBoard(r);if(!b.strokes.length)return;
   if(!(await confirmDlg('Limpar o quadro?','Todo o desenho desta rodada será apagado.','Limpar tudo')))return;
   dzSaveBoard(r,dzClear());return render()}
  case'dz-send-secret':{
   if(!r||r.g!=='desenho'||r.s?.dz?.phase!=='secret'||r.s.dz.drawer!==me.k)return;
   const secret=(document.querySelector('#dzSecret')?.value||DZ_DRAFT.secret||'').trim();
   if(!secret){toast('Escreva em segredo a palavra que você vai desenhar.','err');return}
   DZ_DRAFT={secret:'',guess:''};delete DZ_BOARD[rid];
   await R().update({'s/dz/secret':secret.slice(0,40),'s/dz/phase':'draw','s/dz/strokes':null,'s/dz/guesses':null,'s/dz/scored':false});
   toast('🎨 Palavra guardada! Agora desenhe no quadro.','ok');return}
  case'dz-send-guess':{
   if(!r||r.g!=='desenho'||r.s?.dz?.phase!=='draw'||r.s.dz.drawer===me.k)return;
   if(r.s.dz.guesses?.[me.k])return;
   const guess=(document.querySelector('#dzGuess')?.value||DZ_DRAFT.guess||'').trim();
   if(!guess){toast('Escreva seu palpite primeiro.','err');return}
   DZ_DRAFT={secret:'',guess:''};
   await R().update({['s/dz/guesses/'+me.k]:{t:guess.slice(0,40)}});
   toast('📩 Palpite enviado!','ok');return}
  case'dz-reveal':{if(!r||r.g!=='desenho')return;if(r.s?.dz?.drawer!==me.k&&r.host!==me.k)return;return dzReveal(r)}
  case'dz-next':{if(!r||r.g!=='desenho'||r.s?.dz?.phase!=='reveal')return;if(r.s.dz.drawer!==me.k&&r.host!==me.k)return;return dzNextRound(r)}
  case'dz-local-pass':{if(!r||r.g!=='desenho'||!r.s?.dz?.local)return;if(!dzEnsureBoard(r).strokes.length){toast('Desenhe alguma coisa primeiro.','err');return}await R().update({'s/dz/phase':'guess','s/dz/judged':false});return}
  case'dz-judge':{if(!r||r.g!=='desenho'||!r.s?.dz?.local||r.s.dz.judged)return;
   const dz=r.s.dz,guesser=dz.first==='a'?'b':'a';
   const u={'s/dz/judged':true};
   if(el.dataset.v==='1')u['s/dz/scores/'+guesser]=(dz.scores?.[guesser]||0)+1;
   await R().update(u);sfx(el.dataset.v==='1'?'win':'lose');return}
  case'dz-local-next':{if(!r||r.g!=='desenho'||!r.s?.dz?.local)return;
   const dz=r.s.dz;delete DZ_BOARD[rid];DZ_CUR=null;
   await R().update({'s/dz/round':(dz.round||1)+1,'s/dz/phase':'draw','s/dz/first':dz.first==='a'?'b':'a','s/dz/judged':false});return}
  case'fin':return finish();
  case'gnew':{const n=await inputDlg('Criar grupo','Nome do grupo',{placeholder:'Ex.: Família Silva',ok:'Criar'});if(n)return db.ref('groups').push().set({name:n.slice(0,30),owner:me.k,created:TS,members:{[me.k]:Date.now()}});return}
  case'gopen':{const g=G[id];if(!g||!g.members?.[me.k]){toast('Você não faz parte deste grupo. Peça para participar.','err');return}groupPage=id;gamePage=null;lastPage=null;return render()}
  case'greq':{await db.ref(`groups/${id}/requests/${me.k}`).set({name:me.name,at:Date.now()});toast('Pedido enviado! O host do grupo vai aprovar ou negar.','ok');return}
  case'greq-cancel':{await db.ref(`groups/${id}/requests/${me.k}`).remove();toast('Pedido cancelado.','ok');return}
  case'greq-ok':{const g=G[id];if(!g||g.owner!==me.k){toast('Só o host pode aprovar pedidos.','err');return}await db.ref(`groups/${id}/members/${k}`).set(Date.now());await db.ref(`groups/${id}/requests/${k}`).remove();toast((U[k]?.name||k)+' entrou no grupo!','ok');return}
  case'greq-no':{const g=G[id];if(!g||g.owner!==me.k){toast('Só o host pode negar pedidos.','err');return}if(!(await confirmDlg('Negar o pedido?','O pedido de '+(U[k]?.name||g.requests?.[k]?.name||k)+' para entrar no grupo será negado.','Negar')))return;await db.ref(`groups/${id}/requests/${k}`).remove();toast('Pedido negado.','ok');return}
  case'gout':{
   const g=G[id];if(!g||!g.members?.[me.k])return;
   if(!(await confirmDlg('Sair do grupo?','Você deixará de ver as salas e o ranking deste grupo.','Sair do grupo')))return;
   // Host que sai passa o grupo para o membro mais antigo; sem membros,
   // o grupo (e o ranking dele) é apagado.
   if(g.owner===me.k){
    const next=groupSuccessor(g,me.k);
    if(next){await db.ref(`groups/${id}/owner`).set(next);await db.ref(`groups/${id}/members/${me.k}`).remove();toast('Você saiu do grupo. O novo host é '+(U[next]?.name||next)+'.','ok')}
    else{await db.ref('groups/'+id).remove();await db.ref('gstats/'+id).remove();toast('O grupo foi apagado (não restou ninguém).','ok')}
   }else{await db.ref(`groups/${id}/members/${me.k}`).remove();toast('Você saiu do grupo.','ok')}
   if(groupPage===id){groupPage=null;tab='rank'}
   return render()}
  case'goal':{const v=await inputDlg('Mudar meta','Nova meta de pontos (0 = sem meta)',{type:'number',value:String(r.s.goal||0),ok:'Salvar'});const n=parseInt(v);if(!isNaN(n))return R().update({'s/goal':n});return}
  case'ban':return db.ref('users/'+k+'/banned').set(U[k].banned?null:true);
  case'role':return db.ref('users/'+k+'/role').set(U[k].role==='admin'?'player':'admin');
  // --- Admin v39 ---
  case'adm-user':admUser=k;return render();
  case'adm-back':admUser=null;return render();
  case'gdel':{if(!(await confirmDlg('Apagar este grupo?','O grupo será apagado para todos. Essa ação não pode ser desfeita.','Apagar grupo')))return;await db.ref('groups/'+id).remove();toast('Grupo apagado.','ok');return}
  case'adm-rename':{const u=U[k];if(!u)return;const n=await inputDlg('Editar nome','Nome de exibição',{value:u.name||'',max:20,ok:'Salvar'});if(n){await db.ref('users/'+k+'/name').set(n.slice(0,20));toast('Nome atualizado.','ok')}return}
  case'adm-deluser':{
   // Trava: o admin não apaga a própria conta (o botão nem aparece no
   // próprio detalhe; esta é a segunda trava, para quem chegar por outro caminho).
   if(k===me.k){toast('Você não pode apagar a própria conta.','err');return}
   const u=U[k];if(!u)return;
   if(!(await confirmDlg('Apagar esta conta?','A conta de '+(u.name||k)+' será apagada e o login dela deixará de funcionar. Essa ação não pode ser desfeita.','Apagar conta')))return;
   await db.ref('users/'+k).remove();
   if(admUser===k)admUser=null;
   toast('Conta apagada.','ok');return render()}
  case'cell':{const b=[...r.s.b],t=r.s.t;if(b[i]!== '-'||r.status==='done')return;b[i]=t;
   const winFor=(bd,tt)=>WIN_LINES.some(l=>l.every(j=>bd[j]===tt));
   if(winFor(b,t))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:me.k});
   if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:'empate'});
   // v16: salva só o X e agenda a resposta da IA — antes, o O entrava no
   // mesmo update e aparecia do nada junto com o X.
   if(r.s.ai){await R().update({'s/b':b.join(''),'s/t':'O'});scheduleAi(r,{...r.s,b:b.join(''),t:'O'});return}
   return R().update({'s/b':b.join(''),'s/t':t==='X'?'O':'X'})}
  // --- Jogos de cartas ---
  case'sel-card':{const idx=+el.dataset.i;if(SEL.has(idx))SEL.delete(idx);else SEL.add(idx);el.classList.toggle('sel',SEL.has(idx));const mb=document.querySelector('#moveBar');if(mb)mb.hidden=SEL.size!==1;sfx('select');return}
  case'organize':{ORGANIZE=!ORGANIZE;if(!ORGANIZE)SEL=new Set();render();return}
  case'move-card':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(!my)return;
   const idx=[...SEL][0];const ni=moveHandCard(s,my,idx,+el.dataset.d);
   if(ni<0){toast('A carta já está na ponta da mão.','err');return}
   SEL=new Set([ni]);await R().update(stateUpdate({s}));return}
  case'uno-draw':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||s.drew)return;
   // Regra do UNO: ao comprar, a vez NÃO passa na hora — você pode jogar a
   // carta comprada se ela for jogável; senão, toque em Passar a vez.
   const before=(s.hands[my]||[]).length;
   drawUno(s,my,1);
   const after=(s.hands[my]||[]).length;
   if(after>before){s.drew=true;s.drewCard=s.hands[my][after-1]}
   else{s.drew=false;delete s.drewCard;s.turn=nextSeat(s,my)} // monte vazio sem carta: passa
   await afterHumanCard(r,s);return}
  case'uno-pass':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||!s.drew)return;
   s.drew=false;delete s.drewCard;s.turn=nextSeat(s,my);await afterHumanCard(r,s);return}
  case'love-discards':{
   // v48: descartes do Love Letter em TELA CHEIA — cartas grandes, por
   // jogador. O modal usa o showDlg do app (nunca prompt/alert/confirm) e
   // a classe 'full' deixa o diálogo quase em tela cheia; a classe sai
   // quando o modal fecha, para os outros modais não herdarem o tamanho.
   // Só leitura: não joga carta nem muda o estado.
   if(!r||r.status==='done')return;
   const dlg=$('#appDlg');if(dlg)dlg.classList.add('full');
   await showDlg('🃏 Descartes jogados',loveDiscardsDlgHTML(r),[{v:'ok',label:'Fechar',cls:'gold'}]);
   if(dlg)dlg.classList.remove('full');
   return}
  case'love-preview':{
   // Tocar numa carta do Love Letter mostra o que ela faz; só joga ao confirmar.
   if(!r||r.status==='done')return;const s0=clone(r.s),my=seatOf(r);if(!my)return;
   const i=+el.dataset.i,card=s0.hands[my][i];if(!card)return;
   sfx('select');
   const m=LL[card]||{n:card,v:'?'},det=LL_DETAIL[card]||{e:'',d:''};
   const isTurn=s0.turn===my;
   // v22: o alvo é escolhido — a nota de proteção só aparece quando TODOS
   // os rivais vivos estão protegidos (antes citava só o próximo vivo).
   const validTargets=aliveList(s0).filter(x=>x!==my&&!s0.prot?.[x]);
   const protNote=!validTargets.length?'<p class="mut">🛡️ Todos os rivais estão protegidos pela Aia — os efeitos não funcionam agora.</p>':'';
   const body=`<div class="love-preview"><div class="pcard love-card lv${m.v}">${loveCardHTML(card)}</div><p><b>${esc(m.n)} (${m.v})</b> — ${esc(det.e)}</p><p>${esc(det.d)}</p>${protNote}${card==='Prs'?'<p><b>⚠️ Cuidado:</b> jogar a Princesa elimina você da rodada.</p>':''}${isTurn?'':'<p class="mut">Você só pode jogar na sua vez — agora é só para ver a ação.</p>'}</div>`;
   const btns=isTurn?[{v:'play',label:'▶️ Jogar esta carta'},{v:'cancel',label:'Fechar',cls:'ghost'}]:[{v:'cancel',label:'Fechar',cls:'ghost'}];
   const ch=await showDlg(m.n+' ('+m.v+')',body,btns);
   if(ch==='play'&&isTurn){
    const s2=clone(rooms[rid].s);
    if(s2.turn!==my){toast('A vez mudou — tente de novo.','err');return}
    await playLoveCard(r,s2,my,i)}
   return}
  case'play-card':{
   if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   // v47: guarda o retângulo da carta clicada — é a origem do voo até a
   // mesa (maybeCardFlight, no render depois do save).
   try{if(el&&typeof el.getBoundingClientRect==='function'){const rc=el.getBoundingClientRect();if(rc&&rc.width>0)FLIGHT_FROM={x:rc.left,y:rc.top,w:rc.width,h:rc.height,ts:Date.now()}}}catch(e){}
   if(r.g==='uno'){const card=s.hands[my][i];
    if(!unoPlayable(card,s.top,s.color)){toast('Essa carta não pode ser jogada agora.','err');return}
    let color=null;
    if(card==='W'||card==='W4'){const c=await showDlg('Escolha a cor','<p>Qual cor continua valendo?</p>',[{v:'R',label:'🔴 Vermelho'},{v:'G',label:'🟢 Verde'},{v:'B',label:'🔵 Azul'},{v:'Y',label:'🟡 Amarelo'}]);if(!c)return;color=c}
    const res=unoApply(s,my,i,color);await afterHumanCard(r,s,res);return}
   if(r.g==='truco'){const card=s.hands[my].splice(i,1)[0];s.table[my]=card;s.turn=nextSeat(s,my);trucoResolveRound(s,seat=>seatName(r,seat));await afterHumanCard(r,s);return}
   if(r.g==='loveletter'){await playLoveCard(r,s,my,i);return}
   if(r.g==='domino'){const tile=s.hands[my][i];if(!domFits(s,tile)){toast('Essa pedra não encaixa nas pontas.','err');return}
    let side='r';
    if(s.board.length){const [a,b]=tile.split('-').map(Number);const fl=a===s.ends.l||b===s.ends.l,fr=a===s.ends.r||b===s.ends.r;
     if(fl&&fr){const ch=await showDlg('Encaixar onde?','<p>Essa pedra encaixa nas duas pontas. Escolha um lado.</p>',[{v:'l',label:'⬅️ Esquerda ('+s.ends.l+')'},{v:'r',label:'Direita ('+s.ends.r+') ➡️'}]);if(!ch)return;side=ch}
     else side=fl?'l':'r'}
    const res=domPlay(s,my,tile,side);if(res.err){toast(res.err,'err');return}await afterHumanCard(r,s,res);return}
   return}
  case'truco-call':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my)return;
   // v50: mesma regra da IA — os pedidos alternam; quem pediu não levanta
   // de novo, quem aceitou é quem pode pedir o próximo degrau.
   if(s.trucoPending||s.stake>=12||isMaoDeOnze(s)||s.lastRaiseTeam===teamOf(my))return;
   const next=trucoNextStake(s.stake);
   s.lastRaiseTeam=teamOf(my);
   // v16: salva o pedido primeiro e agenda a resposta da IA — antes, a
   // resposta vinha no mesmo save e aparecia do nada.
   if(s.ai){s.trucoPending={by:my,value:next};await R().update(stateUpdate({s}));scheduleAi(r,s);return}
   s.trucoPending={by:my,value:next};await R().update(stateUpdate({s}));return}
  case'truco-accept':{if(!r)return;const s=clone(r.s);if(!s.trucoPending)return;s.stake=s.trucoPending.value;delete s.trucoPending;await R().update(stateUpdate({s}));toast('Truco aceito! Vale '+s.stake+'.','ok');return}
  case'truco-decline':{if(!r)return;const s=clone(r.s);if(!s.trucoPending)return;const by=s.trucoPending.by;addPts(s,by,s.stake,'truco');delete s.trucoPending;
   if(teamPts(s,teamOf(by))>=12){await R().update(stateUpdate(finishCard(r,s,by)));return}
   Object.assign(s,nextRoundState('truco',s));await R().update(stateUpdate({s}));return}
  // v47: responder ao truco com contexto — o modal mostra o placar, o
  // tempo e as cartas já jogadas nesta rodada, com CORRER / ACEITAR / SEIS.
  // SEIS aceita o valor pedido e levanta para o próximo degrau da escada
  // (1→3→6→9→12); a resposta da IA ao novo pedido usa trucoAiResolve, como
  // no pedido normal. Não há temporizador: "sem limite".
  case'truco-respond':{if(!r||r.status==='done')return;const s=clone(r.s);if(!s.trucoPending)return;
   const p=s.trucoPending;
   const next=trucoNextStake(p.value);
   const canRaise=p.value<12;
   const pts=seatList(s).length>2?`Dupla A ${teamPts(s,'A')} × ${teamPts(s,'B')} Dupla B`:seatList(s).map(x=>`${shortSeatName(r,x)} ${s.pts?.[x]||0}`).join(' × ');
   const body=`<p><b>${esc(seatName(r,p.by))}</b> pediu ${trucoCallName(p.value)} — vale <b>${p.value}</b> pontos.</p><p>Placar: ${pts} · Rodada ${s.handNo||1} · Vale ${s.stake} · Meta 12</p><p>Tempo para responder: sem limite.</p><p>Cartas já jogadas nesta rodada:</p><div class="truco-mesa">${trucoMesaHTML(r)}</div>`;
   const v=await showDlg('📣 Truco!',body,[{v:'decline',label:'🏃 Correr',cls:'ghost'},{v:'accept',label:'✅ Aceitar'},{v:'seis',label:'🔥 '+trucoCallName(next)+'! (vale '+next+')',cls:'gold'}].filter(b=>b.v!=='seis'||canRaise));
   if(!v)return;
   if(v==='accept'){s.stake=p.value;delete s.trucoPending;await R().update(stateUpdate({s}));toast('Truco aceito! Vale '+s.stake+'.','ok');return}
   if(v==='decline'){addPts(s,p.by,s.stake,'truco');delete s.trucoPending;if(teamPts(s,teamOf(p.by))>=12){await R().update(stateUpdate(finishCard(r,s,p.by)));return}Object.assign(s,nextRoundState('truco',s));await R().update(stateUpdate({s}));return}
   // v50: levantar respondendo é a alternância — marca a minha dupla
   // como a do último pedido (a IA não levanta de novo depois de aceitar).
   s.stake=p.value;s.trucoPending={by:seatOf(r),value:next};s.lastRaiseTeam=teamOf(seatOf(r));
   await R().update(stateUpdate({s}));
   if(s.ai)scheduleAi(r,s);
   toast('Você pediu '+trucoCallName(next)+'! Vale '+next+'.','ok');return}
  case'meld-draw':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||s.drawn)return;
   const beforeLen=(s.hands[my]||[]).length;
   const res=meldApply(s,my,{type:'draw',src:el.dataset.src},r.g);
   // Carta comprada (v11): destaca até o fim da vez; some quando a vez
   // passar (o render só mostra com s.turn===my) ou a carta sair da mão.
   DRAWN=s.drawn?{rid,seat:my,cards:(s.hands[my]||[]).slice(beforeLen)}:null;
   SEL=new Set();ORGANIZE=false;await afterHumanCard(r,s,res);return}
  case'meld-add':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||!s.drawn)return;
   const idxs=[...SEL];if(idxs.length!==1){toast('Selecione 1 carta na mão para aumentar o jogo.','err');return}
   const res=meldApply(s,my,{type:'add',idx:idxs[0],meldIdx:+el.dataset.m},r.g);if(res.err){toast(res.err,'err');return}SEL=new Set();await afterHumanCard(r,s,res);return}
  case'meld-down':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||!s.drawn)return;
   const idxs=[...SEL].sort((a,b)=>a-b);if(idxs.length<3){toast('Selecione 3 ou mais cartas para baixar um jogo.','err');return}
   const res=meldApply(s,my,{type:'meld',idxs},r.g);if(res.err){toast(res.err,'err');return}SEL=new Set();ORGANIZE=false;await afterHumanCard(r,s,res);return}
  case'meld-discard':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||!s.drawn)return;
   const idxs=[...SEL];if(idxs.length!==1){toast('Selecione exatamente 1 carta para descartar.','err');return}
   const res=meldApply(s,my,{type:'discard',idx:idxs[0]},r.g);if(res.err){toast(res.err,'err');return}SEL=new Set();ORGANIZE=false;await afterHumanCard(r,s,res);return}
  case'meld-knock':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||!s.drawn)return;
   const res=meldApply(s,my,{type:'knock'},r.g);if(res.err){toast(res.err,'err');return}SEL=new Set();ORGANIZE=false;await afterHumanCard(r,s,res);return}
  case'dom-pass':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my)return;
   const res=domPass(s,my);await afterHumanCard(r,s,res);return}
  // --- Jogos de tabuleiro (v11) ---
  case'damas-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const pos=+el.dataset.i;
   if(s.mid){
    if(pos===s.mid.pos){BSEL=null;render();return}
    const res=damasApplyStep(s,my,s.mid.pos,pos);
    if(res.err){toast(res.err,'err');return}
    BSEL=null;await afterHumanCard(r,s,res);return}
   if(BSEL!=null&&BSEL!==pos){
    const legal=damasMoves(s.board,my).filter(m=>m.from===BSEL);
    if(legal.some(m=>m.to===pos)){
     const res=damasApplyStep(s,my,BSEL,pos);
     if(res.err){toast(res.err,'err');return}
     BSEL=null;await afterHumanCard(r,s,res);return}}
   if(damasPieceSeat(s.board[pos])===my){BSEL=pos;sfx('select');render();return}
   BSEL=null;render();return}
  case'onca-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const pos=+el.dataset.i,side=s.side[my];
   if(s.mid){
    if(pos===s.mid.pos){BSEL=null;render();return}
    const res=oncaApply(s,my,s.mid.pos,pos);
    if(res.err){toast(res.err,'err');return}
    BSEL=null;await afterHumanCard(r,s,res);return}
   if(BSEL!=null&&BSEL!==pos){
    const legal=oncaMoves(s.board,side,BSEL);
    if(legal.some(m=>m.to===pos)){
     const res=oncaApply(s,my,BSEL,pos);
     if(res.err){toast(res.err,'err');return}
     BSEL=null;await afterHumanCard(r,s,res);return}}
   const piece=s.board[pos];
   if((side==='onca'&&piece==='J')||(side==='dog'&&piece==='D')){BSEL=pos;sfx('select');render();return}
   BSEL=null;render();return}
  case'ludo-roll':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my||s.ludoPhase!=='roll'){toast('Ainda não é a sua vez.','err');return}
   const roll=ludoRoll(s,my);
   // v12: antes, os dois caminhos em que a vez passava (três 6 seguidos ou
   // nenhum lance possível) salvavam com R().update(stateUpdate({s})) direto, sem rodar
   // o loop da IA — a vez ficava presa na IA e o jogo travava em
   // "Aguarde sua vez". Agora passam por afterHumanCard, que roda a IA.
   if(roll.threeSix){await afterHumanCard(r,s);return} // três 6: a vez já passou (e a IA joga)
   if(!ludoLegalMoves(s,my).length){delete s.dice;s.ludoPhase='roll';s.sixStreak=0;s.turn=nextSeat(s,my);s.log='🎲 Sem lance possível com o dado. Vez passada.'}
   await afterHumanCard(r,s);return}
  case'ludo-pawn':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my||s.ludoPhase!=='move'){toast('Role o dado primeiro.','err');return}
   const res=ludoApplyMove(s,my,+el.dataset.p);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
  case'ludo-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my||s.ludoPhase!=='move')return;
   const rr=+el.dataset.r,cc=+el.dataset.c;
   const hit=ludoLegalMoves(s,my).find(m=>{const cell=ludoPawnCell(s,my,m.pawn);return cell&&cell!=='home'&&cell[0]===rr&&cell[1]===cc});
   if(!hit)return;
   const res=ludoApplyMove(s,my,hit.pawn);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
  case'lig4-col':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const res=lig4Apply(s,my,+el.dataset.c);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
  case'reversi-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const res=revApply(s,my,+el.dataset.i);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
  case'reversi-pass':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   if(revMoves(s.board,revColor(my)).length){toast('Você ainda tem jogada — toque num ponto ●.','err');return}
   const opp=my==='p1'?'p2':'p1';
   if(revMoves(s.board,revColor(opp)).length){s.log='Você passou a vez (sem jogada).';s.turn=opp;await afterHumanCard(r,s);return}
   const res=revEnd(s);await afterHumanCard(r,s,res);return}
  // v37: Jogo dos Pontinhos — tocar num traço desenha a linha.
  case'pontinhos-edge':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const res=pontApply(s,my,el.dataset.k,+el.dataset.i);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
  // v37: Trilha — moinho pendente: tocar numa peça removível do rival;
  // colocação: tocar num ponto vazio; movimento: tocar na peça e no destino.
  case'trilha-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const pos=+el.dataset.i;
   if(s.mill===my){
    const res=trilhaRemove(s,my,pos);
    if(res.err){toast(res.err,'err');return}
    await afterHumanCard(r,s,res);return}
   if(s.phase==='place'){
    const res=trilhaApply(s,my,-1,pos);
    if(res.err){toast(res.err,'err');return}
    await afterHumanCard(r,s,res);return}
   if(BSEL!=null&&BSEL!==pos){
    const legal=trilhaMoves(s.board,s.inHand,'play',my).filter(m=>m.from===BSEL);
    if(legal.some(m=>m.to===pos)){
     const res=trilhaApply(s,my,BSEL,pos);
     if(res.err){toast(res.err,'err');return}
     BSEL=null;await afterHumanCard(r,s,res);return}}
   if(s.board[pos]===my){BSEL=pos;sfx('select');render();return}
   BSEL=null;render();return}
  // v38: Xadrez Relâmpago — tocar na peça seleciona; tocar no destino move.
  case'xrelampago-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   const pos=+el.dataset.i;
   if(BSEL!=null&&BSEL!==pos){
    const legal=xrMoves(s.board,my).filter(m=>m.from===BSEL);
    if(legal.some(m=>m.to===pos)){
     const res=xrApply(s,my,BSEL,pos);
     if(res.err){toast(res.err,'err');return}
     BSEL=null;await afterHumanCard(r,s,res);return}}
   if(xrPieceSeat(s.board[pos])===my){BSEL=pos;sfx('select');render();return}
   BSEL=null;render();return}
  case'naval-shuffle':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.phase!=='place'||s.placed[my])return;
   s.ships[my]=navalRandomShips();NAVSEL=null;await R().update(stateUpdate({s}));return}
  case'naval-rotate':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.phase!=='place'||s.placed[my]||NAVSEL==null)return;
   const ship=s.ships[my][NAVSEL],cells=navalShipCells(ship.cells[0],ship.len,!ship.horizontal);
   if(!navalCanPlace(s.ships[my],NAVSEL,cells)){toast('Não cabe girar o navio aí.','err');return}
   ship.cells=cells;ship.horizontal=!ship.horizontal;await R().update(stateUpdate({s}));return}
  case'naval-own':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.phase!=='place'||s.placed[my])return;
   const idx=+el.dataset.i,si=navalShipAt(s.ships[my],idx);
   if(NAVSEL!=null&&si<0){ // move o navio selecionado para cá (mesma direção)
    const ship=s.ships[my][NAVSEL],cells=navalShipCells(idx,ship.len,ship.horizontal);
    if(!navalCanPlace(s.ships[my],NAVSEL,cells)){toast('O navio não cabe aí.','err');return}
    ship.cells=cells;NAVSEL=null;await R().update(stateUpdate({s}));return}
   if(si>=0){NAVSEL=si;sfx('select');render();return}
   NAVSEL=null;render();return}
  case'naval-ready':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.phase!=='place'||s.placed[my])return;
   s.placed[my]=true;
   if(seatList(s).every(x=>s.placed[x])){s.phase='play';s.log='Batalha começou! '+seatName(r,'p1')+' atira primeiro.'}
   await R().update(stateUpdate({s}));toast(s.phase==='play'?'Batalha começou! Boa sorte.':'Pronto! Aguardando o outro jogador posicionar.','ok');return}
  case'naval-cell':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);
   if(!my||s.turn!==my||s.phase!=='play'){toast('Ainda não é a sua vez.','err');return}
   const res=navalApplyShot(s,my,+el.dataset.i);
   if(res.err){toast(res.err,'err');return}
   await afterHumanCard(r,s,res);return}
 }}catch(x){toast(x?.message||'Não foi possível concluir. Tente de novo.','err')}
});
// --- Arrastar a carta para reordenar a mão (v11) ---
// Gesto: toque normal continua selecionando a carta; para arrastar, SEGURE
// a carta ~0,3s sem mover (ela "levanta": cresce e ganha sombra) e depois
// arraste na horizontal até a posição desejada — uma barra dourada marca
// onde ela vai entrar. Funciona com o dedo (touch) e com o mouse. As setas
// ← → continuam existindo como alternativa. Vale nos jogos de meld
// (Pife, Cacheta, Buraco) e, com "Organizar mão" ligado, em UNO e Dominó.
// A reordenação persiste no estado da sala, como as setas já faziam.
function dragEnabled(){
 const r=rooms[rid];if(!r||r.status==='done')return false;
 if(['buraco','pife','cacheta'].includes(r.g))return true;
 return ORGANIZE&&(r.g==='uno'||r.g==='domino')}
document.addEventListener('pointerdown',e=>{
 if(DRAG||!dragEnabled())return;
 const el=e.target.closest?e.target.closest('.hand .pcard, .hand .domino'):null;
 if(!el||el.disabled)return;
 const idx=+el.dataset.i;if(isNaN(idx))return;
 DRAG={idx,el,startX:e.clientX,startY:e.clientY,active:false,target:idx};
 DRAG.timer=setTimeout(()=>{
  if(!DRAG||!DRAG.el.isConnected)return;
  DRAG.active=true;DRAG.el.classList.add('dragging');DRAG.el.style.touchAction='none';
  try{if(navigator.vibrate)navigator.vibrate(15)}catch(_){}
 },320)});
document.addEventListener('pointermove',e=>{
 if(!DRAG)return;
 const dx=e.clientX-DRAG.startX,dy=e.clientY-DRAG.startY;
 if(!DRAG.active){
  // Moveu antes de segurar: era rolagem da mão ou toque normal, não arraste.
  if(Math.abs(dx)>10||Math.abs(dy)>10){clearTimeout(DRAG.timer);DRAG=null}
  return}
 if(e.cancelable)e.preventDefault();
 const handEl=DRAG.el.closest?DRAG.el.closest('.hand'):DRAG.el.parentElement;if(!handEl)return;
 DRAG.el.style.transform=`translate(${dx}px, ${dy*0.35}px) scale(1.07)`;
 const kids=[...handEl.querySelectorAll('.pcard, .domino')].filter(k=>k!==DRAG.el);
 let target=0;
 kids.forEach(k=>{const r=k.getBoundingClientRect();if(e.clientX>r.left+r.width/2)target++});
 DRAG.target=target;
 kids.forEach((k,i)=>k.classList.toggle('drop-hint',i===target));
},{passive:false});
async function dragEnd(){
 if(!DRAG)return;
 clearTimeout(DRAG.timer);
 const d=DRAG;DRAG=null;
 if(!d.active)return; // toque normal: o clique segue normalmente
 suppressClick=true;
 // Segurança: se por algum motivo o clique não chegar, a trava se solta
 // sozinha para não engolir o próximo toque.
 setTimeout(()=>{suppressClick=false},300);
 if(d.el.isConnected){
  d.el.classList.remove('dragging');d.el.style.transform='';d.el.style.touchAction='';
  const handEl=d.el.closest?d.el.closest('.hand'):d.el.parentElement;
  if(handEl)handEl.querySelectorAll('.drop-hint').forEach(k=>k.classList.remove('drop-hint'))}
 if(d.target===d.idx)return;
 const r=rooms[rid];if(!r)return;
 const s=clone(r.s),my=seatOf(r);if(!my)return;
 const ni=dragReorderHand(s,my,d.idx,d.target);
 if(ni<0)return;
 if(SEL.has(d.idx)){SEL.delete(d.idx);SEL.add(ni)}
 await R().update(stateUpdate({s}));
}
document.addEventListener('pointerup',dragEnd);
document.addEventListener('pointercancel',()=>{
 if(!DRAG)return;
 clearTimeout(DRAG.timer);
 if(DRAG.el.isConnected){DRAG.el.classList.remove('dragging');DRAG.el.style.transform='';DRAG.el.style.touchAction=''}
 DRAG=null});
// v53: os listeners de pointer do Adivinha o Desenho são registrados
// DEPOIS dos do arraste de cartas (o harness do hotfix dispara só o
// primeiro listener de cada tipo; no navegador os dois rodam).
document.addEventListener('pointerdown',dzPointerDown);
document.addEventListener('pointermove',dzPointerMove,{passive:false});
document.addEventListener('pointerup',dzEndStroke);
document.addEventListener('pointercancel',dzEndStroke);
document.addEventListener('contextmenu',e=>{
 if(dragEnabled()&&e.target.closest&&e.target.closest('.hand .pcard, .hand .domino'))e.preventDefault()});
// v22: as gavetas de ajuda e o próprio tabuleiro do Naval lembram se
// estavam abertos. O evento 'toggle' não borbulha: o listener é em captura.
document.addEventListener('toggle',e=>{
 const d=e.target&&e.target.closest?e.target.closest('details[data-help],details.naval-own,details[data-score]'):null;
 if(!d)return;
 if(d.classList.contains('naval-own'))navalOwnSet(d.open);
 else if(d.dataset.help)helpSet(d.dataset.help,d.open);
 else if(d.dataset.score)scoreSet(d.dataset.score,d.open);
},true);
const appDlg=$('#appDlg');
// O 'close' só resolve quando o usuário fecha com Esc: se o fechamento foi
// feito por closeDlg(), o evento chega atrasado e deve ser ignorado, senão
// ele resolveria o modal seguinte (o de criar sala) com null.
if(appDlg)appDlg.addEventListener('close',()=>{if(dlgIgnoreClose){dlgIgnoreClose=false;return}if(dlgResolve){const r=dlgResolve;dlgResolve=null;r(null)}});
// --- PWA (v10): service worker + botão "Instalar app" ---
let deferredInstall=null;
function updateInstallUI(){
 const btn=$('#installBtn'),ios=$('#iosInstall');
 if(btn)btn.hidden=!deferredInstall;
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent||'');
 if(ios)ios.hidden=!(isIOS&&!window.navigator.standalone);
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;updateInstallUI()});
window.addEventListener('appinstalled',()=>{deferredInstall=null;updateInstallUI()});
document.addEventListener('click',async e=>{
 const el=e.target.closest('#installBtn');if(!el||!deferredInstall)return;
 deferredInstall['prompt']();try{await deferredInstall.userChoice}catch(x){}deferredInstall=null;updateInstallUI();
});
// --- Atualização automática do PWA (v11) ---
// O usuário não precisa mais limpar dados para ver uma atualização: o app
// procura um service worker novo de tempos em tempos (e quando volta ao foco),
// avisa quando há versão nova e recarrega uma vez sozinho quando o service
// worker novo assume o controle (controllerchange).
let swUpdateShown=false,swReloading=false,swHadController=false;
function swAskUpdate(reg){
 if(swUpdateShown||!reg||!reg.waiting)return;swUpdateShown=true;
 showDlg('Nova versão disponível','<p>Uma atualização do NatalZou! já foi baixada. Atualizar agora?</p>',[{v:'update',label:'🔄 Atualizar agora'},{v:'later',label:'Depois',cls:'ghost'}]).then(v=>{
  if(v==='update'){if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'})}
  else swUpdateShown=false; // fechou sem atualizar: pode avisar de novo na próxima checagem
 }).catch(()=>{swUpdateShown=false});
}
if('serviceWorker' in navigator){
 swHadController=!!navigator.serviceWorker.controller;
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('sw.js').then(reg=>{
   const check=()=>{try{const p=reg.update();if(p&&p.catch)p.catch(()=>{})}catch(x){}};
   setInterval(check,30*60*1000);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
   if(reg.waiting)swAskUpdate(reg);
   reg.addEventListener('updatefound',()=>{
    const nw=reg.installing;if(!nw)return;
    nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)swAskUpdate(reg)});
   });
  }).catch(()=>{});
 });
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  // A primeira instalação (ainda não havia controller) não recarrega; só as
  // trocas de versão recarregam — uma única vez.
  if(!swHadController){swHadController=true;return}
  if(swReloading)return;swReloading=true;location.reload();
 });
}
updateInstallUI();

// v30: fechar o app (ou a aba) com a voz ligada tenta apagar a presença
// de voz da sala — melhor esforço: o hello dos outros expira sozinho
// (VOICE_HELLO_TTL) se a remoção não chegar.
try{const w=(typeof window!=='undefined')?window:null;if(w&&w.addEventListener)w.addEventListener('pagehide',()=>{if(VOICE.on)voiceStop(VOICE.rid)})}catch(e){}
