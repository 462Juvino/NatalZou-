firebase.initializeApp(firebaseConfig);
const db=firebase.database(),A=firebase.auth(),TS=firebase.database.ServerValue.TIMESTAMP;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=s=>s.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
const clone=o=>JSON.parse(JSON.stringify(o));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
// id:[rótulo, tipo, meta] — tipo é o jogo jogável, exceto 'placar' (livre) e 'quiz'.
const GAMES={truco:['Truco','truco',12],buraco:['Buraco / Canastra','buraco',500],pife:['Pife','pife',3],cacheta:['Cacheta','cacheta',3],uno:['UNO','uno',500],loveletter:['Love Letter','loveletter',4],domino:['Dominó','domino',100],livre:['Placar livre','placar',0],quiz:['Quiz de Natal','quiz'],velha:['Jogo da Velha','velha']};
const PLAYABLE=['truco','buraco','pife','cacheta','uno','loveletter','domino'];
const GAME_META={
 truco:{emoji:'🃏',grad:'linear-gradient(135deg,#b3243b,#7a1626)',nome:'Truco',desc:'3 cartas, manilha e truco. Vença 2 vazas e leve a mão. Até 12 pontos. Em duplas 2×2 com 4 jogadores.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 buraco:{emoji:'🃏',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:'Buraco / Canastra',desc:'Compre, forme jogos na mesa e bata. Some pontos até 500. Em duplas 2×2 com 4 jogadores.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 pife:{emoji:'🃏',grad:'linear-gradient(135deg,#f2c14e,#b3243b)',nome:'Pife',desc:'9 cartas, compre e descarte até formar 3 jogos e bater o pife.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 cacheta:{emoji:'🃏',grad:'linear-gradient(135deg,#2a6b4a,#123524)',nome:'Cacheta',desc:'11 cartas, compre e descarte até formar os jogos e bater.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 uno:{emoji:'🎴',grad:'linear-gradient(135deg,#b3243b,#f2c14e)',nome:'UNO',desc:'Descarte as cartas, use +2, pular, inverter e coringa. Zere a mão!',tipo:'Jogável',jog:'2 a 4 jogadores'},
 loveletter:{emoji:'💌',grad:'linear-gradient(135deg,#c94f7c,#7a1626)',nome:'Love Letter',desc:'Blefe na corte com 16 cartas. Elimine os rivais ou fique com a carta maior.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 domino:{emoji:'🁣',grad:'linear-gradient(135deg,#f7f9f7,#b9d3c4)',nome:'Dominó',desc:'Encaixe as pedras nas pontas e bata. Some os pontos dos rivais até 100.',tipo:'Jogável',jog:'2 a 4 jogadores'},
 livre:{emoji:'🔢',grad:'linear-gradient(135deg,#1c4a34,#2a6b4a)',nome:'Placar livre',desc:'Qualquer jogo, qualquer pontuação. Você define os pontos.',tipo:'Placar',jog:'2 ou mais'},
 quiz:{emoji:'🎄',grad:'linear-gradient(135deg,#123524,#b3243b)',nome:'Quiz de Natal',desc:'Banco com mais de 600 perguntas de Natal, sem repetir. Cada acerto vale 10 pontos.',tipo:'Jogável',jog:'1 ou mais'},
 velha:{emoji:'⭕',grad:'linear-gradient(135deg,#f2c14e,#123524)',nome:'Jogo da Velha',desc:'Três em linha para vencer. Jogue com um amigo ou contra a IA, em 3 níveis.',tipo:'Jogo com IA',jog:'1 ou 2 jogadores'}};
const RULES={
 truco:{t:'Truco — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> fazer 12 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 3 cartas e vira uma carta na mesa — a carta seguinte a ela é a manilha, a mais forte. Jogam-se até 3 vazas por mão: quem jogar a carta mais forte leva a vaza. Quem levar 2 vazas leva a mão.</p><p><b>Duplas (4 jogadores):</b> p1 e p3 formam uma dupla, p2 e p4 a outra — parceiros sentam frente a frente. A vez gira p1→p2→p3→p4 e a vaza é da dupla: a dupla que levar 2 vazas leva a mão e os pontos valem para os dois parceiros.</p><p><b>Truco:</b> toque em “Pedir truco!” para valer 3 pontos (depois 6 e 12). Qualquer jogador pode pedir; qualquer jogador da dupla adversária pode aceitar ou correr. A IA aceita ou corre conforme a mão dela.</p><p><b>Empate na vaza:</b> ninguém leva; a próxima vaza decide.</p><p><b>Contra a IA:</b> por enquanto, só 1×1. As duplas são só em salas multiplayer.</p>'},
 buraco:{t:'Buraco / Canastra — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> somar 500 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 11 cartas. Na sua vez, compre do monte ou do descarte, depois baixe jogos (trincas ou sequências do mesmo naipe, com 3 ou mais cartas) e descarte 1 carta.</p><p><b>Bater:</b> quando sua mão esvaziar (após baixar e descartar), você bate e soma 100 pontos + os pontos das cartas que restaram na mão dos rivais.</p><p><b>Comprar o descarte todo:</b> no Buraco, você pode comprar o descarte inteiro de uma vez (botão “Comprar o descarte todo”) — ótimo quando a mão trava sem jogo, pois injeta cartas novas.</p><p><b>Duplas (4 jogadores):</b> p1+p3 contra p2+p4. Os jogos baixados são de cada jogador, mas os pontos da batida valem para a dupla inteira.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Aumentar jogo na mesa:</b> você também pode somar cartas aos seus jogos já baixados: selecione 1 carta na mão e toque no jogo na mesa. Vale para sequências e trincas — e ajuda a esvaziar a mão para bater.</p><p><b>Monte esgotado:</b> se o monte precisar ser reembaralhado muitas vezes sem ninguém bater (3 vezes com 2 jogadores, 8 com 4), a rodada termina e contam-se os jogos baixados menos as cartas na mão de cada dupla — assim a partida nunca trava.</p><p><b>Pontos das cartas:</b> Ás 15, figuras 10, demais o valor da carta, coringa 20.</p><p><b>Contra a IA:</b> por enquanto, só 1×1. As duplas são só em salas multiplayer.</p>'},
 pife:{t:'Pife — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 3 rodadas. Ganha a rodada quem bater o pife primeiro.</p><p><b>Como joga:</b> cada um recebe 9 cartas. A vez gira entre todos os jogadores. Na sua vez, compre do monte ou do descarte e descarte 1 carta.</p><p><b>Bater o pife:</b> a batida é automática no descarte: se, depois de descartar, suas 9 cartas formarem 3 jogos (trincas ou sequências de 3), você bate na hora.</p><p><b>Sequência:</b> 3 cartas seguidas do mesmo naipe. <b>Trinca:</b> 3 cartas iguais.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 cacheta:{t:'Cacheta — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 3 rodadas. Ganha a rodada quem bater primeiro.</p><p><b>Como joga:</b> cada um recebe 11 cartas. A vez gira entre todos os jogadores. Na sua vez, compre do monte ou do descarte e descarte 1 carta.</p><p><b>Bater:</b> a batida é automática no descarte: se, depois de descartar, sua mão puder ser dividida em jogos (trincas ou sequências de 3 ou 4 cartas), você bate na hora.</p><p><b>Monte vazio:</b> o descarte é reembaralhado (mantendo a carta do topo) e vira o novo monte.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 uno:{t:'UNO — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> descartar todas as cartas da mão. Some os pontos das cartas de TODOS os adversários e chegue a 500.</p><p><b>Como joga:</b> jogue uma carta da mesma cor, do mesmo número/símbolo da carta da mesa, ou um coringa. Sem carta jogável, compre 1 carta e passe a vez. A vez gira entre todos os jogadores.</p><p><b>Ações:</b> +2 (o próximo jogador compra 2 e perde a vez), Pular (o próximo jogador perde a vez), Inverter (muda o sentido da vez; com 2 jogadores, você joga de novo), Coringa (escolha a cor) e +4 (o próximo jogador compra 4 e perde a vez).</p><p><b>Monte vazio:</b> um baralho novo é embaralhado com as cartas que não estão nas mãos nem na mesa.</p><p><b>Pontos:</b> números valem o número, ações 20, coringas 50.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 loveletter:{t:'Love Letter — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> vencer 4 rodadas. Vence a rodada quem for o último jogador vivo ou tiver a carta maior quando o monte acabar.</p><p><b>Como joga:</b> cada um tem 1 carta (1 carta fica oculta fora do jogo). Na sua vez, compre 1 e jogue 1, seguindo o efeito. O alvo dos efeitos é sempre o próximo jogador vivo: Guarda (1) adivinha a carta dele, Padre (2) vê a mão dele, Barão (3) compara as cartas, Aia (4) protege você até sua próxima vez, Príncipe (5) faz ele descartar e comprar outra, Rei (6) troca as mãos, Condessa (7) sem efeito, Princesa (8) — se você a jogar ou descartar, está fora.</p><p><b>Eliminação:</b> quem é eliminado pula a vez até a próxima rodada.</p><p><b>Fichas:</b> 1 por rodada vencida. Quem fizer 4, vence a partida.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 domino:{t:'Dominó — regras (simplificado, 2 a 4 jogadores)',b:'<p><b>Objetivo:</b> somar 100 pontos primeiro.</p><p><b>Como joga:</b> cada um recebe 7 pedras (com 4 jogadores são as 28 pedras do jogo, sem monte). Encaixe uma pedra em uma das pontas, com o mesmo número. Sem pedra, passe a vez.</p><p><b>Bater:</b> quem descartar todas as pedras vence a rodada e soma os pontos das pedras de todos os demais.</p><p><b>Fechou:</b> se todos passarem em sequência, vence quem tiver menos pontos na mão e soma a diferença entre o total dos demais e o seu. Empate no menor total: rodada sem pontos.</p><p><b>Contra a IA:</b> você + 3 IAs, cada um por si.</p>'},
 livre:{t:'Placar livre — regras',b:'<p><b>Objetivo:</b> você decide! Vale para qualquer jogo de mesa, cartas ou brincadeira.</p><p><b>Como usa:</b> crie a sala, adicione os jogadores ou times e some os pontos com os botões +10, +50, +100 e +500 (ou “Outro valor”).</p><p><b>Meta:</b> o host pode definir uma meta de pontos em “Mudar meta”.</p>'},
 quiz:{t:'Quiz de Natal — regras',b:'<p><b>Objetivo:</b> acertar o maior número de perguntas. Cada acerto vale 10 pontos.</p><p><b>Como joga:</b> as perguntas são sorteadas de um banco com mais de 600 perguntas de Natal — tradições, Papai Noel, ceia, músicas, filmes, história e curiosidades. Cada jogador responde uma vez por pergunta.</p><p><b>Sem repetir:</b> nenhuma pergunta se repete dentro da mesma sala até o banco acabar; aí o baralho é embaralhado de novo.</p><p><b>Próxima pergunta:</b> o host avança com “Próxima pergunta”. O host encerra quando quiser com “Encerrar partida” e o maior placar vence.</p><p><b>Sozinho:</b> dá para jogar sozinho, no seu ritmo.</p>'},
 velha:{t:'Jogo da Velha — regras',b:'<p><b>Objetivo:</b> fazer 3 em linha: na horizontal, na vertical ou na diagonal.</p><p><b>Como joga:</b> X começa. Cada jogador marca uma casa vazia por vez, alternando.</p><p><b>Empate:</b> se o tabuleiro encher sem ninguém completar a linha, deu velha (empate).</p><p><b>Contra a IA:</b> você é o X e a IA é o O. Escolha o nível: Fácil, Médio ou Difícil.</p>'},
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
// --- Quiz sem repetição (v10): s.asked guarda os índices já sorteados na sala;
// s.qi é a pergunta atual; s.q é quantas já foram feitas na sala (não o total
// do banco). Quando todas já saíram, o baralho recomeça (asked é zerado).
function quizCurrentIndex(s){if(s.qi!=null&&QZ[s.qi])return s.qi;return (s.q||0)%QZ.length}
function quizDrawNext(s){let asked=Array.isArray(s.asked)?[...s.asked]:[];if(asked.length>=QZ.length)asked=[];let idx;do{idx=Math.floor(Math.random()*QZ.length)}while(asked.includes(idx));asked.push(idx);s.asked=asked;s.qi=idx;s.q=(s.q||0)+1;return idx}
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
function groupOptions(sel){return '<option value="">Sem grupo</option>'+Object.entries(G).filter(([i,g])=>g.members?.[me.k]).map(([i,g])=>`<option value="${esc(i)}"${i===sel?' selected':''}>${esc(g.name)}</option>`).join('')}
let me=null,tab='home',rid=null,rooms={},H={},U={},offs=[],G={},ST={},GS={},SV=new Set();
const AI_DONE=new Set();let SEL=new Set(),pendingPlay=null,ORGANIZE=false;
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
const ready=new Promise((res,rej)=>{A.onAuthStateChanged(u=>u&&res(u));A.signInAnonymously().catch(rej)});
(async()=>{try{const u=await ready,s=await db.ref('sessions/'+u.uid+'/user').get();s.exists()?boot(s.val()):$('#auth').hidden=false}catch(e){$('#auth').hidden=false;say(why(e))}})();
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
  const uid=(await ready).uid,h=await hash(u,p),ud=(await db.ref('users/'+u).get()).val();
  if(reg){if(ud)bad('#u','Esse usuário já existe. Escolha outro ou toque em "Já tenho conta".');await db.ref(`auth/${u}/${h}`).set(true)}
  else{if(!ud)bad('#u','Usuário não encontrado. Confira o nome ou toque em "Criar conta".');
   if(ud.banned)bad('#u','Esta conta foi bloqueada pelo administrador.');
   if(!(await db.ref(`auth/${u}/${h}`).get()).exists())bad('#p','Senha incorreta. Tente de novo.')}
  await db.ref('sessions/'+uid).set({user:u,proof:h,at:TS});
  if(reg)await db.ref('users/'+u).set({name:($('#n').value.trim()||raw).slice(0,20),role:'player',created:TS});
  say(reg?'Conta criada! Entrando…':'Tudo certo! Entrando…',1);boot(u);
 }catch(e){say(e.ui?e.m:why(e));if(e.f)$(e.f)?.focus()}
 finally{busy=false;btn.disabled=false;btn.textContent=amode==='reg'?'Criar conta':'Entrar'}
}
function boot(k){
 offs.forEach(f=>f());offs=[];
 const L=(r,cb)=>{r.on('value',cb);offs.push(()=>r.off('value',cb))};
 L(db.ref('users'),s=>{U=s.val()||{};if(!U[k]||U[k].banned){out('Conta bloqueada ou inexistente.');return}me={k,...U[k]};render()});
 L(db.ref('rooms'),s=>{rooms=s.val()||{};render()});
 L(db.ref('history/'+k),s=>{H=s.val()||{};render()});
 L(db.ref('groups'),s=>{G=s.val()||{};render()});
 L(db.ref('stats'),s=>{ST=s.val()||{};render()});
 L(db.ref('gstats'),s=>{GS=s.val()||{};render()});
}
function out(m){offs.forEach(f=>f());offs=[];me=null;rid=null;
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
function seatName(r,seat){const k=seatKey(r,seat);if(isAiKey(k))return '🤖 IA NatalZou';return (r.players||{})[k]||'—'}
function teamOf(seat){return seat==='p1'||seat==='p3'?'A':'B'}
function teamSeats(s,team){return seatList(s).filter(x=>teamOf(x)===team)}
// Pontos da dupla = o valor guardado em cada parceiro (os dois recebem o
// mesmo valor quando a dupla pontua, então basta ler o primeiro parceiro).
function teamPts(s,team){const t=teamSeats(s,team);return t.length?(s.pts?.[t[0]]||0):0}
function addPts(s,seat,n,g){if((g==='truco'||g==='buraco')&&seatList(s).length>2){teamSeats(s,teamOf(seat)).forEach(x=>{s.pts[x]=(s.pts[x]||0)+n})}else{s.pts[seat]=(s.pts[seat]||0)+n}}
// Nova rodada preservando assentos e pontos (usado por todos os jogos de cartas).
function nextRoundState(g,s){const ns=initialState(g,s.mode,s.aiLevel,seatList(s).map(x=>s[x]));const pts={...ns.pts};seatList(s).forEach(x=>{pts[x]=s.pts?.[x]||0});ns.pts=pts;ns.log=s.log||'';return ns}
function aliveList(s){return seatList(s).filter(x=>s.alive?.[x]!==false)}
function nextAliveSeat(s,seat){const l=aliveList(s);if(!l.length)return seat;const i=l.indexOf(seat);if(i<0)return l[0];const dir=s.dir===-1?-1:1;return l[(i+dir+l.length)%l.length]}
function render(){
 if(!me)return;
 if(rid&&!rooms[rid])rid=null;
 $('#auth').hidden=true;$('#main').hidden=false;
 $('#who').textContent=me.name+(me.role==='admin'?' 👑':'');
 $('#adm').hidden=me.role!=='admin';
 document.querySelectorAll('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab&&!rid));
 $('#view').innerHTML=rid?roomV(rooms[rid]):tab==='rank'?rankV():tab==='me'?meV():tab==='adm'&&me.role==='admin'?admV():homeV();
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

// --- Fluxo de entrada no jogo ---
async function openPlay(g){
 const m=GAME_META[g];
 if(g==='livre')return openCreate(g,'mp',null);
 const lvlBtns=Object.entries(AI_LEVELS).map(([v,l])=>`<button type="button" class="seg-btn${v===aiLevel(g)?' sel':''}" data-lvl="${v}">${l}</button>`).join('');
 const body=`<p>Como você quer jogar <b>${esc(m.nome)}</b>?</p>
 <div class="mode-pick">
  ${g==='quiz'?'':`<button type="button" class="mode-opt" data-a="play-ai" data-g="${esc(g)}"><span class="mode-emoji">🤖</span><span><b>Contra a IA</b><small>Você contra a IA NatalZou, em 3 níveis. O placar do duelo fica salvo neste aparelho.</small></span></button>
  <div class="dlg-field"><label>Nível da IA</label><div class="seg" id="playSeg">${lvlBtns}</div></div>`}
  <button type="button" class="mode-opt" data-a="play-mp" data-g="${esc(g)}"><span class="mode-emoji">👥</span><span><b>Abrir sala</b><small>Crie uma sala para jogar com a família e os amigos, na mesma sala ou à distância.</small></span></button>
  ${g==='quiz'?`<button type="button" class="mode-opt" data-a="play-solo" data-g="${esc(g)}"><span class="mode-emoji">🎄</span><span><b>Jogar sozinho</b><small>Responda as 8 perguntas no seu ritmo, sem sala.</small></span></button>`:''}
 </div>`;
 pendingPlay=g;await showDlg('Jogar — '+m.nome,body,[{v:'cancel',label:'Cancelar',cls:'ghost'}]);pendingPlay=null}
function playLevel(){const b=document.querySelector('#playSeg .seg-btn.sel');return b?b.dataset.lvl:'medio'}
async function openCreate(g,mode,level){
 const m=GAME_META[g];
 const body=`<div class="dlg-field"><label for="roomName">Nome da sala</label><input id="roomName" type="text" value="${esc(m.nome+' de '+me.name)}" maxlength="30"></div>
 <div class="dlg-field"><label for="roomGrp">Grupo (opcional)</label><select id="roomGrp">${groupOptions('')}</select></div>
 ${mode==='mp'?`<label class="chk"><input type="checkbox" id="roomPriv"> Sala privada — só entra com o código</label><p class="mut" style="color:#4a6355">A sala privada não aparece na lista pública. Você recebe um código de 6 letras para compartilhar.</p>`:''}
 ${mode==='ai'?`<p class="mut" style="color:#4a6355">Modo contra a IA · Nível ${esc(AI_LEVELS[level||'medio'])} · Você joga primeiro.</p>`:''}`;
 const v=await showDlg('Abrir sala — '+m.nome,body,[{v:'cancel',label:'Voltar',cls:'ghost'},{v:'ok',label:mode==='ai'?'Criar e jogar':'Criar sala',cls:'gold'}]);
 if(v!=='ok')return;await createFromDlg(g,mode,level);
}
// Contra a IA vai direto para o jogo, sem pedir nome de sala nem grupo:
// a sala é criada sozinha, com nome padrão, e o jogo já começa.
async function createAiRoom(g,level){
 const lv=level||aiLevel(g);const st=aiStats(g);st.level=lv;aiSaveStats(g,st);
 const s=initialState(g,'ai',lv);
 const players={[me.k]:me.name};
 seatList(s).forEach(seat=>{if(isAiKey(s[seat]))players[s[seat]]='🤖 IA NatalZou'});
 const ref=db.ref('rooms').push();
 await ref.set({g,name:GAME_META[g].nome+' contra a IA',host:me.k,status:'open',created:TS,grp:null,players,s,private:null,code:null});
 rid=ref.key;SEL=new Set();ORGANIZE=false;render();
 const n=seatList(s).length;
 toast(n>2?'Você + '+(n-1)+' IAs! Boa sorte. Nível '+AI_LEVELS[lv]+'.':'Boa sorte contra a IA! Nível '+AI_LEVELS[lv]+'.','ok')}
let createCtx=null;
async function createFromDlg(g,mode,level){
 const nameEl=document.querySelector('#roomName'),grpEl=document.querySelector('#roomGrp'),privEl=document.querySelector('#roomPriv');
 const nm=(nameEl?nameEl.value.trim():'')||GAME_META[g].nome;
 const priv=!!(privEl&&privEl.checked);
 const code=priv?genCode():'';
 // v10: sala multiplayer de jogo de cartas nasce em saguão (lobby): sem jogo
 // ainda, só os assentos. O anfitrião começa com 2, 3 ou 4 jogadores.
 let status='open',s=initialState(g,mode,level);
 if(mode==='mp'&&PLAYABLE.includes(g)){status='lobby';s={mode:'mp',p1:me.k,p2:null,p3:null,p4:null,ai:null,aiLevel:null}}
 const players={[me.k]:me.name};if(mode==='ai')players.ia='🤖 IA NatalZou';
 if(g==='quiz'&&mode==='solo')s.solo=true;
 const ref=db.ref('rooms').push();
 await ref.set({g,name:nm.slice(0,30),host:me.k,status:status,created:TS,grp:grpEl?grpEl.value||null:null,players,private:priv||null,code:code||null});
 rid=ref.key;SEL=new Set();ORGANIZE=false;render();
 if(priv)toast('Sala privada criada! Código: '+code,'ok');
 else toast('Sala criada. Bom jogo!','ok')}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<6;i++)c+=A[Math.floor(Math.random()*A.length)];return c}
async function openJoinCode(){
 const v=await inputDlg('Entrar com código','Código da sala',{placeholder:'Ex.: K7M2Q9',ok:'Entrar',max:10});
 if(!v)return;const code=v.toUpperCase().replace(/[^A-Z0-9]/g,'');
 const found=Object.entries(rooms).find(([id,r])=>r.private&&String(r.code||'').toUpperCase()===code);
 if(!found){toast('Código não encontrado. Confira e tente de novo.','err');return}
 const [id,r]=found;
 if(r.status==='done'){rid=id;render();return}
 if(!r.players?.[me.k]){
  const u={['players/'+me.k]:me.name};
  if(r.g==='velha'&&!r.s?.ai)u['s/o']=me.k;
  else if(PLAYABLE.includes(r.g)){
   if(r.status==='lobby'){const free=SEATS.find(x=>!r.s?.[x]);if(!free){toast('Essa sala já tem 4 jogadores.','err');return}u['s/'+free]=me.k}
   else if(r.s?.hands){/* jogo já começou: entra só para assistir */}
   else{const free=SEATS.find(x=>!r.s?.[x]);if(!free){toast('Essa sala já tem 4 jogadores.','err');return}u['s/'+free]=me.k}}
  else u['s/pts/'+me.k]=0;
  await db.ref('rooms/'+id).update(u)}
 rid=id;render();toast('Você entrou na sala!','ok')}
// Cria uma sala de um jogo (usado pelos cards e pelos modais).
async function createRoom(g,mode,level){return createFromDlg(g,mode,level)}
async function restartRoom(){
 const r=rooms[rid];if(!r)return;
 if(!await confirmDlg('Reiniciar a partida?','Os pontos e o progresso serão zerados e o jogo será reembaralhado.','Reiniciar'))return;
 // Preserva os assentos (p1..p4, X/O) ao reiniciar — só o jogo é reembaralhado.
 const s=initialState(r.g,r.s?.mode||(r.s?.ai?'ai':'mp'),r.s?.aiLevel||aiLevel(r.g),PLAYABLE.includes(r.g)?seatList(r.s).map(x=>r.s[x]):undefined);
 if(PLAYABLE.includes(r.g)){s.turn='p1'}
 if(r.g==='velha'){s.x=r.s.x||r.host;s.o=r.s.ai?'ia':(r.s.o||null)}
 if(r.g==='quiz'){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0)}
 if(r.g==='livre'||GAMES[r.g][1]==='placar'){s.pts={};Object.keys(r.players||{}).forEach(k=>s.pts[k]=0)}
 // Mantém os jogadores e o modo; zera o placar do duelo local só se for IA? Não: mantém o histórico do duelo.
 SV.delete(rid);AI_DONE.delete(rid);SEL=new Set();ORGANIZE=false;
 await R().update({status:'open',winner:null,saved:null,s});toast('Partida reiniciada!','ok')}
function homeV(){
 const n=new Date(),y=n.getFullYear(),d=t=>Math.max(0,Math.ceil((t-n)/864e5));
 const cards=Object.entries(GAMES).map(([k,g])=>{const m=GAME_META[k]||{emoji:'🎄',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:g[0],desc:'',tipo:g[1],jog:''};
  return `<article class="game-card" style="background:${m.grad}"><div class="game-emoji" aria-hidden="true">${m.emoji}</div><h3>${esc(m.nome)}</h3><p>${esc(m.desc)}</p><p class="game-tags"><span>${esc(m.tipo)}</span><span>${esc(m.jog)}</span></p><span class="game-actions"><button data-a="play" data-g="${esc(k)}">Jogar</button><button class="ghost" data-a="rules" data-g="${esc(k)}">Regras</button></span></article>`}).join('');
 const pub=Object.entries(rooms).filter(([id,r])=>!r.private).sort((a,b)=>(b[1].created||0)-(a[1].created||0));
 const list=pub.map(([id,r])=>
  `<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span>
  <small>${esc(GAME_META[r.g]?.nome||'')} — ${r.status==='done'?'encerrada':'aberta'}, ${Object.keys(r.players||{}).length} jogador(es), host ${esc(r.host)}${r.grp&&G[r.grp]?', grupo '+esc(G[r.grp].name):''}</small></div>`).join('');
 return `<div class="count">🎄 Natal em <b>${d(new Date(y,11,25))}</b> dia(s)<br>🎆 Ano Novo em <b>${d(new Date(y+1,0,1))}</b> dia(s)</div>
 <h2>Jogos</h2><div class="games-grid">${cards}</div>
 <div class="card"><b>🔐 Entrar com código</b><span><button class="gold" data-a="join-code">Entrar com código</button></span><small>Tem o código de uma sala privada? Digite o código de 6 letras para entrar.</small></div>
 <h2>Salas abertas</h2>`+(list||'<p class="mut">Nenhuma sala aberta. Escolha um jogo acima e crie a primeira.</p>');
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
 return `<h2>🏆 Top geral</h2>${podium(ST)}<h2>Meus grupos</h2>`+(mine.map(([i,g])=>`<h3>${esc(g.name)} <button class="ghost" data-a="gout" data-id="${esc(i)}">Sair</button></h3>${podium(GS[i])}`).join('')||'<p class="mut">Você ainda não está em nenhum grupo.</p>')+
 `<h2>Grupos</h2><p><button data-a="gnew">Criar grupo</button></p>`+rest.map(([i,g])=>`<div class="card"><b>${esc(g.name)}</b><span><button data-a="gin" data-id="${esc(i)}">Entrar</button></span><small>${Object.keys(g.members||{}).length} membro(s)</small></div>`).join('')}
function admV(){
 return '<h2>Usuários</h2>'+Object.entries(U).map(([k,u])=>`<div class="card"><b>${esc(u.name)}</b><span><button class="ghost" data-a="ban" data-k="${esc(k)}">${u.banned?'Desbloquear':'Bloquear'}</button><button class="ghost" data-a="role" data-k="${esc(k)}">${u.role==='admin'?'Tirar admin':'Tornar admin'}</button></span><small>@${esc(k)}, ${esc(u.role)}${u.banned?', bloqueado':''}</small></div>`).join('');
}
function aiCard(r){
 const s=r.s||{};if(!s.ai)return '';
 const st=aiStats(r.g),lvl=s.aiLevel||aiLevel(r.g),sug=aiSuggestion(r.g);
 return `<div class="card"><b>🤖 Contra a IA</b><span><label class="mut" for="ailevel">Nível:</label> <select id="ailevel" aria-label="Nível da IA">${Object.entries(AI_LEVELS).map(([v,l])=>`<option value="${v}"${v===lvl?' selected':''}>${l}</option>`).join('')}</select></span><small>Você ${st.wins||0} × ${st.losses||0} IA — ${st.draws||0} empate(s)${sug?'<br>💡 '+esc(sug):''}</small></div>`}
function lobbyV(r){
 const s=r.s||{},n=seatList(s).length;
 const seats=SEATS.map(seat=>{const k=s[seat];
  const role=seat==='p1'?'Anfitrião':(r.g==='truco'||r.g==='buraco')?(seat==='p3'?'Parceiro de p1 (dupla A)':seat==='p2'?'Dupla B':seat==='p4'?'Parceiro de p2 (dupla B)':''):'Jogador';
  return `<div class="opp${k?'':' empty'}"><span class="opp-avatar">${k?esc((seatName(r,seat).replace('🤖 ','')||'?')[0]):'?'}</span><span class="opp-info"><b>${k?esc(seatName(r,seat)):'Assento livre'}</b><small>${role}</small></span></div>`}).join('');
 return `<div class="card"><b>🚪 Saguão — aguardando jogadores</b><small>Entre com o código ou pela lista de salas. O anfitrião pode começar com 2, 3 ou 4 jogadores; quem entrar depois do início assiste.</small></div><div class="opponents">${seats}</div><p class="mut">${n} jogador(es) na sala.${(r.g==='truco'||r.g==='buraco')?' Com 4 jogadores, o jogo é em duplas 2×2: p1+p3 contra p2+p4.':''}</p>`+(r.host===me.k?`<p><button data-a="start-game" ${n<2?'disabled':''}>▶️ Começar partida (${n} jogador${n>1?'es':''})</button></p>`:`<p class="mut">Aguardando o anfitrião começar a partida…</p>`)}
function roomV(r){
 const P=r.players||{},s=r.s||{},kind=GAMES[r.g][1],done=r.status==='done';
 const isHost=r.host===me.k||me.role==='admin';
 let h=`<button class="ghost" data-a="back">Voltar aos jogos</button><h2>${esc(r.name)}</h2>`;
 if(r.private)h+=`<p><span class="code-chip">🔐 Sala privada · Código: ${esc(r.code||'')} ${isHost?`<button class="ghost" data-a="copy-code" data-code="${esc(r.code||'')}">Copiar código</button>`:''}</span></p>`;
 if(done)h+=`<div class="count">Partida encerrada: ${r.winner==='empate'?'deu empate!':'venceu <b>'+esc(P[r.winner]||r.winner)+'</b> 🏆'}</div>`;
 h+=aiCard(r);
 if(r.status==='lobby')h+=lobbyV(r);
 else if(kind==='placar')h+=placarV(P,s,done);
 else if(kind==='quiz')h+=quizV(r,P,s,done);
 else if(kind==='velha')h+=velhaV(P,s,done);
 else h+=cardGameV(r);
 h+=`<p><button class="ghost" data-a="rules" data-g="${r.g==='velha'&&s.ai?'velha-ia':esc(r.g)}">📖 Regras</button>${isHost&&r.status!=='lobby'?` <button class="ghost" data-a="restart">↻ Reiniciar partida</button>`:''}</p>`;
 if(r.host===me.k&&!done){if(kind==='placar')h+=`<p><button class="ghost" data-a="addp">Adicionar jogador ou time</button> <button class="ghost" data-a="goal">Mudar meta</button></p>`;if(kind!=='velha'&&!PLAYABLE.includes(r.g))h+=`<p><button data-a="fin">Encerrar partida</button></p>`}
 return h;
}
function placarV(P,s,done){
 const g=s.goal||0,st=s.st||(!g||g>12?[10,50,100,500]:[1,3,6,9,12]);
 return (g?`<p class="mut">Meta: ${g} pontos</p>`:'')+Object.keys(P).sort((a,b)=>(s.pts?.[b]||0)-(s.pts?.[a]||0)).map(k=>{const v=s.pts?.[k]||0,q=`data-k="${esc(k)}"`;
  return `<div class="card"><b>${esc(P[k])}</b><span class="big">${v}${g&&v>=g?' 🏆':''}</span>${done?'':`<span>${st.map(n=>`<button data-a="pt" ${q} data-d="${n}">+${n}</button>`).join('')}<button class="ghost" data-a="pt" ${q} data-d="-${st[0]}">−${st[0]}</button><button class="ghost" data-a="cu" ${q}>Outro valor</button></span>`}</div>`}).join('');
}
function quizV(r,P,s,done){
 const q=QZ[quizCurrentIndex(s)],a=s.ans?.[me.k];
 let h=`<div class="card">${Object.keys(P).map(k=>esc(P[k])+': <b>'+(s.pts?.[k]||0)+'</b>').join(' &nbsp; ')}</div>`;
 if(done||!q)return h;
 h+=`<h3>Pergunta ${s.q||1} · ${q[0]}</h3>`+q[1].map((o,i)=>`<button class="opt ${a!=null?(i===q[2]?'ok':i===a?'no':''):''}" data-a="ans" data-i="${i}" ${a!=null||!P[me.k]?'disabled':''}>${o}</button>`).join('');
 h+=`<p class="mut">Responderam ${Object.keys(s.ans||{}).length} de ${Object.keys(P).length}. Cada acerto vale 10 pontos. Banco com ${QZ.length} perguntas — ${(s.asked||[]).length} já sorteadas nesta sala, sem repetir.</p>`;
 return h+(r.host===me.k?`<button data-a="next">Próxima pergunta</button>`:'');
}
function velhaV(P,s,done){
 const b=s.b||'---------',mine=s.x===me.k?'X':s.o===me.k?'O':'';
 const oLabel=s.ai?'🤖 IA NatalZou':esc(P[s.o]||'aguardando jogador');
  const turnHint=done?'':(s.t===mine?'▶️ Sua vez: toque numa casa vazia do tabuleiro.':(s.o?'⏳ Vez de '+esc(s.t)+'…':'⏳ Aguardando o segundo jogador…'));
return `<p class="mut">X: ${esc(P[s.x]||'—')} | O: ${oLabel} | Vez de ${s.t}${mine?` (você é ${mine})`:' (você assiste)'}</p><p class="turn-banner">${esc(turnHint)}</p><div class="board">${[...b].map((c,i)=>`<button class="cell" data-a="cell" data-i="${i}" ${c!=='-'||done||!s.o||s.t!==mine?'disabled':''}>${c==='-'?'':c}</button>`).join('')}</div>${s.ai?'<p class="mut">Modo solo contra a IA — a IA joga logo após você.</p>':''}`;
}
const R=()=>db.ref('rooms/'+rid);
async function finish(){const p=rooms[rid].s.pts||{};
 await R().update({status:'done',winner:Object.keys(p).sort((a,b)=>p[b]-p[a])[0]||''})}
function finishCard(r,s,winnerSeat){
 // winnerSeat: 'p1'..'p4' | 'empate' — converte para chave de usuário / 'ia*'.
 const w=winnerSeat==='empate'?'empate':seatKey(r,winnerSeat);
 return {status:'done',winner:w,s}}

// --- Baralhos e jogos de cartas ---
const SUITS=['S','H','D','C'],SUIT_SYM={S:'♠',H:'♥',D:'♦',C:'♣'};
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const RANK_VAL={A:1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:11,Q:12,K:13};
function stdDeck(jokers){const d=[];for(const s of SUITS)for(const r of RANKS)d.push(r+s);if(jokers)d.push('JK','JK');return shuffle(d)}
function cardRank(c){return c.startsWith('10')?'10':c[0]}
function cardSuit(c){return c.slice(-1)}
function cardLabel(c){if(c==='JK')return '🃏 Coringa';return cardRank(c)+SUIT_SYM[cardSuit(c)]}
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
function initialState(g,mode,level,seatsArg){
 const ai=mode==='ai',lv=level||aiLevel(g);
 if(g==='livre'||GAMES[g][1]==='placar')return {goal:GAMES[g][2]||0,st:GAMES[g][3]||null,pts:{[me.k]:0}};
 if(g==='quiz'){const st={q:0,pts:{[me.k]:0},ans:null,asked:[]};quizDrawNext(st);return st}
 if(g==='velha')return {b:'---------',t:'X',x:me.k,o:ai?'ia':null,ai:ai||null,aiLevel:ai?lv:null};
 const free4=['uno','pife','cacheta','loveletter','domino'].includes(g);
 let seats=seatsArg;
 if(!seats){if(ai)seats=free4?[me.k,'ia2','ia3','ia4']:[me.k,'ia'];else seats=[me.k,null]}
 seats=[seats[0]||me.k,seats[1]||null,seats[2]||null,seats[3]||null];
 const dealN=Math.max(2,seatsArg?seatsArg.length:(ai?(free4?4:2):2)); // ao menos 2: sala antiga aguardando p2 já distribui a mão dele
 const dealSeats=SEATS.slice(0,dealN);
 const base={mode,ai:ai||null,aiLevel:ai?lv:null,turn:'p1',p1:seats[0],p2:seats[1],p3:seats[2],p4:seats[3],phase:'play',pts:{},log:'',dir:1};
 dealSeats.forEach(x=>{base.pts[x]=0});
 const hands={};dealSeats.forEach(x=>{hands[x]=[]});
 if(g==='uno'){const d=unoDeck();dealSeats.forEach(x=>{hands[x]=d.splice(0,7)});let top=d.pop();while(top==='W'||top==='W4'){d.unshift(top);top=d.pop()}
  return {...base,deck:d,hands,top,color:top[0]}}
 if(g==='truco'){const ranks=[1,2,3,4,5,6,7,10,11,12],d=shuffle(ranks.flatMap(r=>SUITS.map(s=>r+s)));
  dealSeats.forEach(x=>{hands[x]=d.splice(0,3)});const vira=d.pop();
  const table={},roundWins={};dealSeats.forEach(x=>{table[x]=null;roundWins[x]=0});
  return {...base,deck:d,hands,vira,table,roundWins,roundNo:1,stake:1,trucoPending:null,first:'p1'}}
 if(g==='buraco'){const d=stdDeck(true);dealSeats.forEach(x=>{hands[x]=d.splice(0,11)});
  const melds={};dealSeats.forEach(x=>{melds[x]=[]});
  return {...base,deck:d,discard:[d.pop()],hands,melds,drawn:false,reshuffles:0}}
 if(g==='pife'){const d=stdDeck(false);dealSeats.forEach(x=>{hands[x]=d.splice(0,9)});
  return {...base,deck:d,discard:[d.pop()],hands,drawn:false}}
 if(g==='cacheta'){const d=stdDeck(false);dealSeats.forEach(x=>{hands[x]=d.splice(0,11)});
  return {...base,deck:d,discard:[d.pop()],hands,drawn:false}}
 if(g==='loveletter'){const d=shuffle(['G','G','G','G','G','P','P','B','B','H','H','Pr','Pr','K','C','Prs']);
  const hidden=d.pop(); // regra padrão: 1 carta oculta fora do jogo
  dealSeats.forEach(x=>{hands[x]=[d.pop()]});hands.p1.push(d.pop()); // p1 já compra para começar
  const discards={},prot={},alive={};dealSeats.forEach(x=>{discards[x]=[];prot[x]=false;alive[x]=true});
  return {...base,deck:d,hidden,hands,discards,prot,alive,peek:null}}
 if(g==='domino'){const tiles=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)tiles.push(a+'-'+b);const d=shuffle(tiles);
  dealSeats.forEach(x=>{hands[x]=d.splice(0,7)});
  return {...base,deck:d,hands,board:[],ends:{l:null,r:null},passes:0}}
 return base}
// Monte vazio: reembaralha o descarte mantendo a carta do topo (Pife/Cacheta/Buraco).
function reshuffleDiscard(s){if(s.deck.length||!s.discard||s.discard.length<=1)return;const top=s.discard.pop();s.deck=shuffle(s.discard);s.discard=[top];s.reshuffles=(s.reshuffles||0)+1}
// Monte vazio no UNO: baralho novo sem as cartas das mãos nem a da mesa.
function unoReshuffle(s){if(s.deck.length)return;const used=[...Object.values(s.hands).flat(),s.top];const d=unoDeck();for(const c of used){const i=d.indexOf(c);if(i>=0)d.splice(i,1)}s.deck=shuffle(d)}
function drawUno(s,seat,n){for(let i=0;i<(n||1);i++){if(!s.deck.length)unoReshuffle(s);if(s.deck.length)s.hands[seat].push(s.deck.pop())}}
// --- Visão genérica dos jogos de cartas ---
function scoreLine(r){const s=r.s,n=seatList(s).length;
 const teamGame=(r.g==='truco'||r.g==='buraco')&&n>2;
 const chips=teamGame
  ?`<b>Dupla A (${esc(seatName(r,'p1'))} + ${esc(seatName(r,'p3'))}): ${teamPts(s,'A')}</b><b>Dupla B (${esc(seatName(r,'p2'))} + ${esc(seatName(r,'p4'))}): ${teamPts(s,'B')}</b>`
  :seatList(s).map(x=>`<b>${esc(seatName(r,x))}: ${s.pts?.[x]||0}</b>`).join('');
 return `<div class="score-line">${chips}<span class="mut">Meta: ${GAMES[r.g][2]} · ${s.ai?('Contra a IA · '+AI_LEVELS[s.aiLevel||'medio']+(n>2?' · você + '+(n-1)+' IAs':'')):'Sala com '+n+' jogador(es)'}</span></div>`}
function opponentsHTML(r,my){
 const s=r.s,others=seatList(s).filter(x=>x!==my);
 if(!others.length)return '';
 return `<div class="opponents">${others.map(seat=>{const hand=s.hands?.[seat]?.length??0;const isTurn=s.turn===seat;const name=seatName(r,seat);const prot=s.prot?.[seat];const dead=s.alive?.[seat]===false;
  return `<div class="opp${isTurn?' turn':''}${dead?' dead':''}"><span class="opp-avatar">${esc((name.replace('🤖 ','')||'?')[0])}</span><span class="opp-info"><b>${esc(name)}</b><small>🃏 ${hand} carta(s)${prot?' · 🛡️ protegida':''}${dead?' · eliminado':''}${r.g==='domino'?' pedra(s)':''}</small></span>${isTurn?'<span class="opp-turn">● vez</span>':''}</div>`}).join('')}</div>`}
function hintFor(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 if(r.status==='done')return '';
 if(seatList(s).length<2&&!s.ai)return 'Aguardando mais jogadores entrarem na sala…';
 if(!my)return 'Você está assistindo esta partida.';
 if(!isTurn)return 'Vez de '+seatName(r,s.turn)+'… aguarde.';
 const g=r.g;
 if(g==='uno'){const playable=(s.hands[my]||[]).some(c=>unoPlayable(c,s.top,s.color));return playable?'Sua vez: toque numa carta levantada para jogar.':'Sem carta jogável — toque em Comprar carta.'}
 if(g==='truco')return s.trucoPending?'Truco pedido! Aguarde a resposta.':'Sua vez: toque numa carta para jogar a vaza.';
 if(g==='buraco')return !s.drawn?'Passo 1 de 3: compre do monte, do descarte ou do descarte todo (se a mão travar).':'Passo 2 de 3: selecione cartas e toque em Baixar jogo — ou selecione 1 carta e toque num jogo seu na mesa para aumentá-lo. Passo 3 de 3: toque numa carta e em Descartar.';
 if(g==='pife'||g==='cacheta')return !s.drawn?'Passo 1 de 3: compre do monte ou do descarte.':'Passo 2 de 3: toque numa carta e em Descartar. Se a mão fechar os jogos, você bate na hora!';
 if(g==='loveletter')return 'Sua vez: toque numa carta para jogar e aplicar o efeito dela.';
 if(g==='domino'){const playable=(s.hands[my]||[]).some(t=>domFits(s,t));return playable?'Sua vez: toque numa pedra que encaixe nas pontas.':'Sem pedra para jogar — toque em Passar a vez.'}
 if(g==='velha')return 'Sua vez: toque numa casa vazia do tabuleiro.';
 return 'Sua vez!'}
function turnBanner(r){const s=r.s,my=seatOf(r);
 if(r.status==='done')return '';
 if(seatList(s).length<2&&!s.ai)return '<div class="turn-banner">⏳ Aguardando mais jogadores entrarem na sala…</div>';
 if(!my)return '<div class="turn-banner">👀 Você está assistindo esta partida.</div>';
 return `<div class="turn-banner">${s.turn===my?'▶️ '+esc(hintFor(r)):'⏳ Vez de '+esc(seatName(r,s.turn))+'…'}</div>`}
// --- Cartas com cara de carta de verdade ---
const UNO_SYM={S:'⊘',Rev:'↺','+2':'+2'};
const UNO_COLOR_NAME={R:'Vermelho',G:'Verde',B:'Azul',Y:'Amarelo'};
function unoSymText(c){if(c==='W')return '★';if(c==='W4')return '+4';const s=c.slice(1);return UNO_SYM[s]||s}
function unoCardHTML(c){
 if(c==='W')return `<span class="uno-corner">★</span><span class="uno-oval wild"><i></i><i></i><i></i><i></i></span><span class="uno-corner b">★</span>`;
 if(c==='W4')return `<span class="uno-corner">+4</span><span class="uno-oval wild"><i></i><i></i><i></i><i></i></span><span class="uno-corner b">+4</span>`;
 const sym=unoSymText(c);
 return `<span class="uno-corner">${esc(sym)}</span><span class="uno-oval">${esc(sym)}</span><span class="uno-corner b">${esc(sym)}</span>`}
function stdCardHTML(c){
 if(c==='JK')return `<span class="std-corner">🃏</span><span class="std-center">🃏</span><span class="std-corner b">🃏</span>`;
 const r=cardRank(c),sym=SUIT_SYM[cardSuit(c)];
 return `<span class="std-corner">${esc(r)}<i>${sym}</i></span><span class="std-center">${sym}</span><span class="std-corner b">${esc(r)}<i>${sym}</i></span>`}
const PIP_CELLS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function pipsHTML(n){return `<span class="pips">${[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${(PIP_CELLS[n]||[]).includes(i)?'on':''}"></i>`).join('')}</span>`}
function domTileHTML(t){const [a,b]=t.split('-').map(Number);
 return `<span class="dom-half">${pipsHTML(a)}</span><span class="dom-mid"></span><span class="dom-half">${pipsHTML(b)}</span>`}
const LL_EFFECT={G:'Adivinhe a carta do rival',P:'Veja a mão do rival',B:'Compare as cartas',H:'Proteção até sua vez',Pr:'Rival descarta e compra',K:'Troque as mãos',C:'Sem efeito',Prs:'Se descartar, você perde'};
function loveCardHTML(c){const m=LL[c]||{n:c,v:'?'};
 return `<span class="love-num">${m.v}</span><span class="love-name">${esc(m.n)}</span><span class="love-eff">${esc(LL_EFFECT[c]||'')}</span>`}
function handHTML(r,seat,opts){
 opts=opts||{};const s=r.s,my=seatOf(r),hand=s.hands?.[seat]||[];
 if(seat!==my)return `<p class="mut">🃏 ${esc(seatName(r,seat))} tem ${hand.length} carta(s).</p>`;
 return `<div class="hand">${hand.map((c,i)=>{
  const sel=SEL.has(i)?' sel':'';
  const org=ORGANIZE&&!opts.love;
  if(org&&opts.uno)return `<button class="pcard uno-card uno-${c[0]==='W'?'W':c[0]}${sel}" data-a="sel-card" data-i="${i}" aria-label="Carta ${esc(unoSymText(c))} ${esc(UNO_COLOR_NAME[c[0]]||'coringa')}">${unoCardHTML(c)}</button>`;
  if(org&&opts.domino)return `<button class="domino${sel}" data-a="sel-card" data-i="${i}" aria-label="Pedra ${esc(c)}">${domTileHTML(c)}</button>`;
  if(opts.uno){const playable=!opts.disabled&&unoPlayable(c,s.top,s.color);
   return `<button class="pcard uno-card uno-${c[0]==='W'?'W':c[0]}${playable?' playable':''}${!playable&&!opts.disabled?' dim':''}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Carta ${esc(unoSymText(c))} ${esc(UNO_COLOR_NAME[c[0]]||'coringa')}">${unoCardHTML(c)}</button>`}
  if(opts.domino){const fits=!opts.disabled&&domFits(s,c);
   return `<button class="domino${fits?' playable':''}${!fits&&!opts.disabled?' dim':''}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Pedra ${esc(c)}">${domTileHTML(c)}</button>`}
  if(opts.love)return `<button class="pcard love-card ${cardCls(c)}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''}>${loveCardHTML(c)}</button>`;
  return `<button class="pcard std-card ${cardCls(c)}${sel}" data-a="${opts.act||'play-card'}" data-i="${i}" ${opts.disabled?'disabled':''} aria-label="Carta ${esc(cardLabel(c))}">${stdCardHTML(c)}</button>`}).join('')}</div>`}
function cardGameV(r){
 const s=r.s||{};if(!s.hands)return '<p class="mut">Preparando o jogo…</p>';
 const parts=r.g==='uno'?unoV(r):r.g==='truco'?trucoV(r):(r.g==='buraco'||r.g==='pife'||r.g==='cacheta')?meldGameV(r):r.g==='loveletter'?loveV(r):dominoV(r);
 let h=`<div class="game-layout"><div class="game-col">${scoreLine(r)+turnBanner(r)+opponentsHTML(r,seatOf(r))+parts.table}</div><div class="game-col">${parts.hand}</div></div>`;
 if(s.log)h+=`<p class="mut">📝 ${esc(s.log)}</p>`;
 return h}
// --- UNO ---
function unoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const playable=isTurn?s.hands[my].map((c,i)=>unoPlayable(c,s.top,s.color)):[];
 const table=`<div class="table-area uno-table"><div class="uno-pile"><button class="pcard uno-card uno-back" data-a="uno-draw" ${isTurn?'':'disabled'} aria-label="Monte — comprar carta"><span class="uno-back-logo">UNO</span></button><span class="pcard uno-card uno-${s.top[0]==='W'?'W':s.top[0]} uno-top" aria-label="Carta da mesa">${unoCardHTML(s.top)}</span></div><p class="mut">Cor atual: <b>${{R:'🔴 Vermelho',G:'🟢 Verde',B:'🔵 Azul',Y:'🟡 Amarelo'}[s.color]||'—'}</b> · Monte: ${s.deck.length} cartas</p></div>`;
 const hand=`<p class="hand-label">Suas cartas — as levantadas podem ser jogadas.</p>`+handHTML(r,my,{uno:true,disabled:!isTurn})+`<p><button class="ghost" data-a="organize">${ORGANIZE?'✓ Concluir organização':'↔️ Organizar mão'}</button></p>`+moveBarHTML(r)+(isTurn?`<p>${playable.some(Boolean)?'':'<span class="mut">Sem carta jogável — compre uma carta.</span> '}<button data-a="uno-draw">🃏 Comprar carta</button></p>`:'');
 return {table,hand}}
function unoApply(s,seat,idx,color){
 const hand=s.hands[seat],card=hand[idx];if(!card)return false;
 hand.splice(idx,1);s.top=card;s.color=color||unoColor(card)||s.color;
 if(!hand.length){ // venceu a rodada: soma as cartas de TODOS os adversários
  const pts=seatList(s).filter(x=>x!==seat).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,c)=>a+unoVal(c),0),0);s.pts[seat]=(s.pts[seat]||0)+pts;s.log='Rodada fechada! +'+pts+' pontos.';
  if(s.pts[seat]>=500){s.phase='over';return {over:true,winner:seat}}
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
const TRUCO_ORDER=[4,5,6,7,10,11,12,1,2,3];
function trucoStrength(card,vira){
 const r=parseInt(card),vr=parseInt(vira),man=TRUCO_ORDER[(TRUCO_ORDER.indexOf(vr)+1)%TRUCO_ORDER.length];
 const suitV={S:4,H:3,D:2,C:1}[card.slice(-1)]||0;
 if(r===man)return 100+suitV;
 return TRUCO_ORDER.indexOf(r)+1}
function trucoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const n=seatList(s).length,teamGame=n>2;
 const vazas=teamGame?`Dupla A ${teamSeats(s,'A').reduce((t,x)=>t+(s.roundWins[x]||0),0)} × ${teamSeats(s,'B').reduce((t,x)=>t+(s.roundWins[x]||0),0)} Dupla B`:`${esc(seatName(r,'p1'))} ${s.roundWins.p1||0} × ${s.roundWins.p2||0} ${esc(seatName(r,'p2'))}`;
 const mesa=Object.keys(s.table||{}).map(x=>`<span title="${esc(seatName(r,x))}">${s.table[x]?`<span class="pcard std-card ${cardCls(s.table[x])} mini">${stdCardHTML(s.table[x])}</span>`:'—'}</span>`).join(' × ');
 const table=`<div class="table-area"><p><b>Vira:</b> <span class="pcard std-card ${cardCls(s.vira)} mini">${stdCardHTML(s.vira)}</span> <b>Manilha:</b> ${TRUCO_ORDER[(TRUCO_ORDER.indexOf(parseInt(s.vira))+1)%TRUCO_ORDER.length]} · <b>Vale:</b> ${s.stake} ponto(s) · <b>Vazas:</b> ${vazas}</p>
 <p><b>Mesa:</b> ${mesa}</p>${teamGame?'<p class="mut">Duplas: p1+p3 (A) contra p2+p4 (B) — a vaza é da dupla.</p>':''}</div>`+
 (s.trucoPending?`<div class="turn-banner">📣 ${esc(seatName(r,s.trucoPending.by))} pediu TRUCO! Vale ${s.trucoPending.value} pontos.</div>`+(seatOf(r)&&teamOf(seatOf(r))!==teamOf(s.trucoPending.by)?`<p><button data-a="truco-accept">Aceitar</button> <button class="ghost" data-a="truco-decline">Correr</button></p>`:''):'');
 const hand=`<p class="hand-label">Suas cartas — toque para jogar a vaza.</p>`+handHTML(r,my,{disabled:!isTurn||!!s.trucoPending})+(isTurn&&!s.trucoPending&&s.stake<12?`<p><button class="gold" data-a="truco-call">📣 Pedir truco! (vale ${s.stake===1?3:s.stake===3?6:12})</button></p>`:'');
 return {table,hand}}
function trucoResolveRound(s){
 const playedSeats=Object.keys(s.table||{});
 if(playedSeats.some(x=>!s.table[x]))return; // ainda faltam cartas na vaza
 let best=null,bestStr=-1,tie=false;
 for(const seat of playedSeats){const st=trucoStrength(s.table[seat],s.vira);if(st>bestStr){bestStr=st;best=seat;tie=false}else if(st===bestStr)tie=true}
 const w=tie?null:best;
 if(w){s.roundWins[w]=(s.roundWins[w]||0)+1;s.first=w}
 s.table={};playedSeats.forEach(x=>{s.table[x]=null});s.roundNo=(s.roundNo||1)+1;
 const teamWins=t=>teamSeats(s,t).reduce((a,x)=>a+(s.roundWins[x]||0),0);
 const wA=teamWins('A'),wB=teamWins('B');
 if(wA>=2||wB>=2||s.roundNo>3){
  const winSeat=wA===wB?s.first:(wA>wB?teamSeats(s,'A')[0]:teamSeats(s,'B')[0]);
  addPts(s,winSeat,s.stake,'truco');s.log='Mão vencida! +'+s.stake+' ponto(s).';
  if(teamPts(s,teamOf(winSeat))>=12){s.phase='over';s._winner=winSeat;return}
  Object.assign(s,nextRoundState('truco',s));s.log='Nova mão!';return}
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
 const table=`<div class="table-area">${steps}<p><b>Monte:</b> ${s.deck.length} cartas · <b>Descarte:</b> ${s.discard.length?`<span class="pcard std-card ${cardCls(s.discard[s.discard.length-1])} mini">${stdCardHTML(s.discard[s.discard.length-1])}</span>`:'—'}</p>`+
 (g==='buraco'?seatList(s).map(x=>{const ms=s.melds?.[x]||[];const mine=x===my&&isTurn&&s.drawn;
  const body=ms.length?ms.map((m,i)=>mine?`<button class="meld-chip" data-a="meld-add" data-m="${i}">${m.map(cardLabel).join(' ')}</button>`:`<span class="meld-chip">${m.map(cardLabel).join(' ')}</span>`).join(' '):'nenhum';
  return `<p class="melds"><b>Jogos na mesa — ${esc(seatName(r,x))}:</b> ${body}</p>`}).join(''):'')+
 (g==='buraco'&&isTurn&&s.drawn?`<p class="mut">💡 Para aumentar um jogo seu: selecione 1 carta na mão e toque no jogo na mesa.</p>`:'')+
 `</div>`;
 const hand=`<p class="hand-label">${!s.drawn?'Toque numa carta do monte ou do descarte para comprar.':'Toque nas cartas para selecionar.'}</p><p class="mut">💡 Toque numa carta para selecionar; com 1 carta selecionada, use ← → para mover a carta e agrupar os seus jogos. A ordem fica guardada.</p>`+handHTML(r,my,{act:'sel-card',disabled:false})+moveBarHTML(r)+
 (isTurn?`<p>${!s.drawn?`<button data-a="meld-draw" data-src="deck">🃏 Comprar do monte</button> <button data-a="meld-draw" data-src="discard">Comprar do descarte</button>${g==='buraco'&&s.discard.length>=2?` <button data-a="meld-draw" data-src="pile">🗑️ Comprar o descarte todo (${s.discard.length})</button>`:''}`:''}</p>`:'')+
 (isTurn&&s.drawn?`<p>${g==='buraco'?`<button data-a="meld-down">Baixar jogo selecionado</button> `:''}<button data-a="meld-discard">Descartar selecionada</button></p><p class="mut">${g==='buraco'?'Baixe jogos com 3 ou mais cartas (trinca ou sequência do mesmo naipe). Se sua mão esvaziar, você bate.':`Para bater, descarte uma carta e deixe a mão formando ${g==='pife'?'3 jogos de 3 cartas':'jogos de 3 ou 4 cartas'} — a batida acontece na hora.`}</p>`:'');
 return {table,hand}}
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
  let idx=0;if(level!=='facil'){idx=hand.map((c,i)=>({i,v:buracoVal(c)})).sort((a,b)=>a.v-b.v)[0].i}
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
 if(teamPts(s,'A')>=500||teamPts(s,'B')>=500)return {over:true,winner:teamPts(s,'A')>=teamPts(s,'B')?teamSeats(s,'A')[0]:teamSeats(s,'B')[0]};
 Object.assign(s,nextRoundState('buraco',s));return {over:false}}
function meldApply(s,seat,act,g){
 const hand=s.hands[seat];
 const oppTeamSum=()=>seatList(s).filter(x=>teamOf(x)!==teamOf(seat)).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,c)=>a+buracoVal(c),0),0);
 if(act.type==='draw'){
  // Buraco: comprar o lixo todo (regra autêntica) — destrava a mão sem jogo.
  if(act.src==='pile'&&g==='buraco'&&s.discard.length){hand.push(...s.discard.splice(0));s.drawn=true;return {over:false}}
  reshuffleDiscard(s);
  // Segurança: monte reembaralhado demais sem batida — a rodada termina contando os jogos.
  if(g==='buraco'&&(s.reshuffles||0)>=buracoReshuffleCap(s))return buracoDeckEnd(s);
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
   if(teamPts(s,teamOf(seat))>=500)return {over:true,winner:seat};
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
   if(teamPts(s,teamOf(seat))>=500)return {over:true,winner:seat};
   Object.assign(s,nextRoundState('buraco',s));return {over:false}}
  return {over:false}}
 if(act.type==='discard'){
  const card=hand.splice(act.idx,1)[0];if(!card)return {over:false};
  s.discard.push(card);s.drawn=false;
  if(g==='pife'||g==='cacheta'){
   const allowed=g==='pife'?[3]:[3,4];
   if(canPartition(hand,allowed)){
    s.pts[seat]=(s.pts[seat]||0)+1;s.log='Bateu! A mão fechou os jogos. +1 rodada.';
    if(s.pts[seat]>=3)return {over:true,winner:seat};
    Object.assign(s,nextRoundState(g,s));return {over:false}}}
  if(!hand.length&&g==='buraco'){const pts=100+oppTeamSum();addPts(s,seat,pts,'buraco');
   if(teamPts(s,teamOf(seat))>=500)return {over:true,winner:seat};
   Object.assign(s,nextRoundState('buraco',s));return {over:false}}
  s.turn=nextSeat(s,seat);return {over:false}}
 if(act.type==='knock'){
  const allowed=g==='pife'?[3]:[3,4];
  if(!canPartition(hand,allowed))return {over:false,err:'Sua mão ainda não forma os jogos para bater.'};
  s.pts[seat]=(s.pts[seat]||0)+1;s.log='Bateu! +1 rodada.';
  if(s.pts[seat]>=3)return {over:true,winner:seat};
  Object.assign(s,nextRoundState(g,s));return {over:false}}
 return {over:false}}
// --- Love Letter ---
const LL={G:{n:'Guarda',v:1},P:{n:'Padre',v:2},B:{n:'Barão',v:3},H:{n:'Aia',v:4},Pr:{n:'Príncipe',v:5},K:{n:'Rei',v:6},C:{n:'Condessa',v:7},Prs:{n:'Princesa',v:8}};
function llName(c){return LL[c]?.n||c}
function llLabel(c){return LL[c]?LL[c].v+' '+LL[c].n:c}
function loveV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const table=`<div class="table-area"><p><b>Monte:</b> ${s.deck.length} cartas · <b>Vivos:</b> ${aliveList(s).map(x=>esc(seatName(r,x))).join(', ')||'—'}</p>${seatList(s).map(x=>`<p class="mut"><b>Descartes — ${esc(seatName(r,x))}:</b> ${(s.discards?.[x]||[]).map(llLabel).join(', ')||'—'}${s.alive?.[x]===false?' (eliminado)':''}${s.prot?.[x]?' 🛡️ protegido pela Aia':''}</p>`).join('')}</div>`;
 const peek=(s.peek&&s.peek.by===my)?`<p class="peek-banner">🔍 Você espiou com o Padre: <b>${esc(llLabel(s.peek.card))}</b> na mão de ${esc(seatName(r,s.peek.target))}.</p>`:'';
 const hand=`<p class="hand-label">${isTurn?'Sua vez — toque numa carta para jogar e aplicar o efeito dela.':'Aguarde sua vez.'}</p>`+peek+handHTML(r,my,{love:true,disabled:!isTurn});
 return {table,hand}}
function loveEndRound(s,winnerSeat,reason){
 s.pts[winnerSeat]=(s.pts[winnerSeat]||0)+1;s.log=reason;
 if(s.pts[winnerSeat]>=4)return {over:true,winner:winnerSeat};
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
function lovePlay(s,seat,idx,guess){
 const hand=s.hands[seat],card=hand[idx];if(!card)return {over:false,err:'Carta inválida.'};
 const opp=nextAliveSeat(s,seat); // alvo: próximo jogador vivo (documentado nas regras)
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
 const hand=s.hands[seat],opp=nextAliveSeat(s,seat);
 // Nunca joga a Princesa se tiver outra carta; Condessa obrigatória com Rei/Príncipe.
 let choices=hand.map((c,i)=>i).filter(i=>hand[i]!=='Prs');
 if(!choices.length)choices=[0];
 if(hand.includes('C')&&(hand.includes('K')||hand.includes('Pr')))return {type:'play',idx:hand.indexOf('C')};
 if(level==='facil')return {type:'play',idx:rnd(choices)};
 // Médio/difícil: Barão se a outra carta for alta, Guarda com palpite provável, Príncipe se o rival pode ter Princesa.
 const other=hand.find(c=>c!=='B');
 if(hand.includes('B')&&other&&LL[other].v>=5)return {type:'play',idx:hand.indexOf('B')}
 if(hand.includes('G')){const guess=level==='dificil'?'Prs':rnd(['P','B','H','Pr','K']);return {type:'play',idx:hand.indexOf('G'),guess}}
 if(hand.includes('Pr'))return {type:'play',idx:hand.indexOf('Pr')};
 if(hand.includes('K')&&LL[hand.find(c=>c!=='K')||'G'].v<4)return {type:'play',idx:hand.indexOf('K')};
 const sorted=choices.map(i=>({i,v:LL[hand[i]].v})).sort((a,b)=>level==='dificil'?a.v-b.v:b.v-a.v);
 return {type:'play',idx:sorted[0].i}}
// --- Dominó ---
function domPips(t){const [a,b]=t.split('-').map(Number);return a+b}
function domFits(s,tile){if(!s.board.length)return true;const [a,b]=tile.split('-').map(Number);return a===s.ends.l||b===s.ends.l||a===s.ends.r||b===s.ends.r}
function domPlay(s,seat,tile,side){
 const hand=s.hands[seat],idx=hand.indexOf(tile);if(idx<0)return {over:false,err:'Pedra inválida.'};
 if(s.board.length){const [a,b]=tile.split('-').map(Number);
  if(side==='l'){if(a!==s.ends.l&&b!==s.ends.l)return {over:false,err:'Essa pedra não encaixa na esquerda.'};s.ends.l=a===s.ends.l?b:a}
  else{if(a!==s.ends.r&&b!==s.ends.r)return {over:false,err:'Essa pedra não encaixa na direita.'};s.ends.r=a===s.ends.r?b:a}
  s.board.push(tile)}
 else{s.board.push(tile);s.ends={l:tile.split('-')[0]*1,r:tile.split('-')[1]*1}}
 hand.splice(idx,1);s.passes=0;
 if(!hand.length){const pts=seatList(s).filter(x=>x!==seat).reduce((t,x)=>t+(s.hands[x]||[]).reduce((a,y)=>a+domPips(y),0),0);s.pts[seat]=(s.pts[seat]||0)+pts;s.log='Bateu! +'+pts+' pontos.';
  if(s.pts[seat]>=100)return {over:true,winner:seat};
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
  if(s.pts[winner]>=100)return {over:true,winner};
  Object.assign(s,nextRoundState('domino',s));return {over:false}}
 s.turn=nextSeat(s,seat);return {over:false}}
function dominoV(r){
 const s=r.s,my=seatOf(r),isTurn=my&&s.turn===my&&r.status!=='done';
 const playable=isTurn?s.hands[my].filter(t=>domFits(s,t)):[];
 const table=`<div class="table-area"><p><b>Mesa:</b></p><div class="domino-row">${s.board.length?s.board.map(t=>`<span class="domino" style="pointer-events:none">${domTileHTML(t)}</span>`).join(''):'<span class="mut">Mesa vazia — jogue qualquer pedra.</span>'}</div><p class="mut">Pontas: ${s.ends.l??'—'} · ${s.ends.r??'—'} · Monte: ${s.deck.length} pedras · Passes seguidos: ${s.passes||0} de ${seatList(s).length}</p></div>`;
 const hand=`<p class="hand-label">Suas pedras — toque numa pedra que encaixe nas pontas.</p>`+handHTML(r,my,{domino:true,disabled:!isTurn})+`<p><button class="ghost" data-a="organize">${ORGANIZE?'✓ Concluir organização':'↔️ Organizar mão'}</button></p>`+moveBarHTML(r)+(isTurn?`<p>${playable.length?`<span class="mut">${playable.length} pedra(s) jogável(is) — as levantadas encaixam.</span>`:`<span class="mut">Sem pedra para jogar.</span> <button data-a="dom-pass">Passar a vez</button>`}</p>`:'');
 return {table,hand}}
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
// --- Loop da IA (v10): roda a vez de cada IA em sequência até voltar a vez
// de um humano. Guarda de iterações contra loop infinito.
function aiLoop(r,s){
 let guard=0;
 while(s.ai&&isAiSeat(s,s.turn)&&s.phase!=='over'&&!s._winner&&guard++<1000){
  const seat=s.turn,level=s.aiLevel||'medio',g=r.g;let res={over:false};
  if(g==='uno'){const act=unoAiAction(s,seat,level);
   if(act.type==='draw'){drawUno(s,seat,1);s.turn=nextSeat(s,seat)}
   else res=unoApply(s,seat,act.idx,act.color)}
  else if(g==='truco'){const act=trucoAiAction(s,seat,level);
   const card=s.hands[seat].splice(act.idx,1)[0];s.table[seat]=card;s.turn=nextSeat(s,seat);trucoResolveRound(s);
   if(s.phase==='over')res={over:true,winner:s._winner}}
  else if(g==='buraco'||g==='pife'||g==='cacheta'){const act=meldAiAction(s,seat,level,g);res=meldApply(s,seat,act,g)}
  else if(g==='loveletter'){const act=loveAiAction(s,seat,level);res=lovePlay(s,seat,act.idx,act.guess)}
  else if(g==='domino'){const act=domAiAction(s,seat,level);
   if(act.type==='pass')res=domPass(s,seat);else res=domPlay(s,seat,act.tile,act.side)}
  else break;
  if(res.over)break;
  if(s.phase==='over')break}
 return s}
function applyAndSave(r,s){
 // Aplica o loop da IA e salva o estado, encerrando a partida se houver vencedor.
 if(s.phase==='over'&&s._winner){const fin=finishCard(r,s,s._winner);return R().update(fin)}
 if(s._winner){const fin=finishCard(r,s,s._winner);return R().update(fin)}
 return R().update({s})}
function cardWinnerUpdate(r,s,res){
 if(res&&res.over){const fin=finishCard(r,s,res.winner);return R().update(fin)}
 return R().update({s})}

// --- Salvar estado de jogo de cartas (com loop da IA e fim de partida) ---
async function saveCard(r,s,res){
 if(res&&res.over){await R().update(finishCard(r,s,res.winner));return}
 if(s.phase==='over'&&s._winner){await R().update(finishCard(r,s,s._winner));return}
 await R().update({s})}
async function afterHumanCard(r,s,res){
 if(res&&res.over){await saveCard(r,s,res);return}
 if(s.phase==='over'){await saveCard(r,s);return}
 if(s.ai&&isAiSeat(s,s.turn)){aiLoop(r,s);await saveCard(r,s);return}
 await R().update({s})}
document.addEventListener('click',async e=>{
 const dlgBtn=e.target.closest('[data-dlg]');
 if(dlgBtn){closeDlg(dlgBtn.dataset.dlg);return}
 const lvlBtn=e.target.closest('[data-lvl]');
 if(lvlBtn){document.querySelectorAll('#playSeg .seg-btn').forEach(b=>b.classList.toggle('sel',b===lvlBtn));return}
 const el=e.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,k=el.dataset.k,i=+el.dataset.i,id=el.dataset.id,r=rooms[rid];
 try{switch(a){
  case'submit':return enter(amode==='reg');case'sw':return setMode(amode==='reg'?'login':'reg');case'out':return out();
  case'tab':tab=el.dataset.t;rid=null;SEL=new Set();ORGANIZE=false;return render();
  case'back':rid=null;SEL=new Set();ORGANIZE=false;return render();
  case'play':return openPlay(el.dataset.g);
  case'play-ai':{const g=el.dataset.g,lv=playLevel();closeDlg(null);return createAiRoom(g,lv)}
  case'play-mp':{const g=el.dataset.g;closeDlg(null);return openCreate(g,'mp',null)}
  case'play-solo':{const g=el.dataset.g;closeDlg(null);const s=initialState(g,'solo',null);const ref=db.ref('rooms').push();await ref.set({g,name:GAME_META[g].nome+' solo de '+me.name,host:me.k,status:'open',created:TS,grp:null,players:{[me.k]:me.name},s});rid=ref.key;SEL=new Set();ORGANIZE=false;render();return}
  case'join-code':return openJoinCode();
  case'copy-code':{const code=el.dataset.code||'';try{await navigator.clipboard.writeText(code);toast('Código copiado: '+code,'ok')}catch(x){toast('Código: '+code,'ok')}return}
  case'rules':return openRules(el.dataset.g);
  case'rules-close':{const d=$('#rulesDlg');if(d)typeof d.close==='function'?d.close():d.hidden=true;return}
  case'restart':return restartRoom();
  case'go':{const x=rooms[id],P=x.players||{};
   if(!P[me.k]&&x.status!=='done'){
    if(x.s?.ai){rid=id;return render()} // sala contra a IA: só o host joga; os demais assistem
    if(x.g==='velha'&&Object.keys(P).length>=2){toast('Sala cheia (2 jogadores).','err');return}
    const u={['players/'+me.k]:me.name};
    if(x.g==='velha')u['s/o']=me.k;
    else if(PLAYABLE.includes(x.g)){
     if(x.status==='lobby'){const free=SEATS.find(y=>!x.s?.[y]);if(!free){toast('Essa sala já tem 4 jogadores.','err');return}u['s/'+free]=me.k}
     else if(x.s?.hands){/* jogo já começou: entra só para assistir */}
     else{const free=SEATS.find(y=>!x.s?.[y]);if(!free){toast('Essa sala já tem 4 jogadores.','err');return}u['s/'+free]=me.k}}
    else u['s/pts/'+me.k]=0;
    await db.ref('rooms/'+id).update(u)}
   rid=id;SEL=new Set();ORGANIZE=false;return render()}
  case'start-game':{if(!r||r.host!==me.k)return;const seats=seatList(r.s);
   if(seats.length<2){toast('Espere pelo menos 2 jogadores para começar.','err');return}
   const s=initialState(r.g,'mp',null,seats.map(x=>r.s[x]));
   await R().update({status:'open',s});SEL=new Set();ORGANIZE=false;render();toast('Partida começou! Boa sorte a todos.','ok');return}
  case'del':{if(await confirmDlg('Apagar esta sala?','A sala será apagada para todos. Essa ação não pode ser desfeita.','Apagar')){await db.ref('rooms/'+id).remove();toast('Sala apagada.','ok')}return}
  case'pt':return R().child('s/pts/'+k).transaction(v=>(v||0)+ +el.dataset.d);
  case'cu':{const v=await inputDlg('Outro valor','Pontos a somar (use − para tirar)',{type:'number',placeholder:'Ex.: 25 ou -10',ok:'Somar'});const d=parseInt(v);if(!isNaN(d))return R().child('s/pts/'+k).transaction(x=>(x||0)+d);return}
  case'addp':{const n=await inputDlg('Adicionar jogador ou time','Nome do jogador ou time',{placeholder:'Ex.: Time Vermelho',ok:'Adicionar'});if(n){const key='l'+Date.now().toString(36);return R().update({['players/'+key]:n.slice(0,20),['s/pts/'+key]:0})}return}
  case'ans':{await R().child('s/ans/'+me.k).set(i);if(i===QZ[quizCurrentIndex(r.s)][2])await R().child('s/pts/'+me.k).transaction(v=>(v||0)+10);return}
  case'next':{const s=clone(r.s);s.ans=null;quizDrawNext(s);await R().update({s});return}
  case'fin':return finish();
  case'gnew':{const n=await inputDlg('Criar grupo','Nome do grupo',{placeholder:'Ex.: Família Silva',ok:'Criar'});if(n)return db.ref('groups').push().set({name:n.slice(0,30),owner:me.k,members:{[me.k]:true}});return}
  case'gin':return db.ref(`groups/${id}/members/${me.k}`).set(true);
  case'gout':return db.ref(`groups/${id}/members/${me.k}`).remove();
  case'goal':{const v=await inputDlg('Mudar meta','Nova meta de pontos (0 = sem meta)',{type:'number',value:String(r.s.goal||0),ok:'Salvar'});const n=parseInt(v);if(!isNaN(n))return R().update({'s/goal':n});return}
  case'ban':return db.ref('users/'+k+'/banned').set(U[k].banned?null:true);
  case'role':return db.ref('users/'+k+'/role').set(U[k].role==='admin'?'player':'admin');
  case'cell':{const b=[...r.s.b],t=r.s.t;if(b[i]!== '-'||r.status==='done')return;b[i]=t;
   const winFor=(bd,tt)=>WIN_LINES.some(l=>l.every(j=>bd[j]===tt));
   if(winFor(b,t))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:me.k});
   if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:'empate'});
   if(r.s.ai){const ai=aiMove(b.join(''),r.s.aiLevel||aiLevel('velha'));if(ai>=0)b[ai]='O';
    if(winFor(b,'O'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'ia'});
    if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'empate'});
    return R().update({'s/b':b.join(''),'s/t':'X'})}
   return R().update({'s/b':b.join(''),'s/t':t==='X'?'O':'X'})}
  // --- Jogos de cartas ---
  case'sel-card':{const idx=+el.dataset.i;if(SEL.has(idx))SEL.delete(idx);else SEL.add(idx);el.classList.toggle('sel',SEL.has(idx));const mb=document.querySelector('#moveBar');if(mb)mb.hidden=SEL.size!==1;return}
  case'organize':{ORGANIZE=!ORGANIZE;if(!ORGANIZE)SEL=new Set();render();return}
  case'move-card':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(!my)return;
   const idx=[...SEL][0];const ni=moveHandCard(s,my,idx,+el.dataset.d);
   if(ni<0){toast('A carta já está na ponta da mão.','err');return}
   SEL=new Set([ni]);await R().update({s});return}
  case'uno-draw':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my)return;
   drawUno(s,my,1);s.turn=nextSeat(s,my);await afterHumanCard(r,s);return}
  case'play-card':{
   if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(!my||s.turn!==my){toast('Ainda não é a sua vez.','err');return}
   if(r.g==='uno'){const card=s.hands[my][i];
    if(!unoPlayable(card,s.top,s.color)){toast('Essa carta não pode ser jogada agora.','err');return}
    let color=null;
    if(card==='W'||card==='W4'){const c=await showDlg('Escolha a cor','<p>Qual cor continua valendo?</p>',[{v:'R',label:'🔴 Vermelho'},{v:'G',label:'🟢 Verde'},{v:'B',label:'🔵 Azul'},{v:'Y',label:'🟡 Amarelo'}]);if(!c)return;color=c}
    const res=unoApply(s,my,i,color);await afterHumanCard(r,s,res);return}
   if(r.g==='truco'){const card=s.hands[my].splice(i,1)[0];s.table[my]=card;s.turn=nextSeat(s,my);trucoResolveRound(s);await afterHumanCard(r,s);return}
   if(r.g==='loveletter'){const card=s.hands[my][i];let guess=null;
    if(card==='G'&&!s.prot[nextAliveSeat(s,my)]){const g2=await showDlg('Guarda — adivinhe a carta','<p>Qual carta o rival tem na mão? (não vale Guarda)</p>',[{v:'P',label:'Padre (2)'},{v:'B',label:'Barão (3)'},{v:'H',label:'Aia (4)'},{v:'Pr',label:'Príncipe (5)'},{v:'K',label:'Rei (6)'},{v:'C',label:'Condessa (7)'},{v:'Prs',label:'Princesa (8)'},{v:'cancel',label:'Cancelar',cls:'ghost'}]);if(!g2||g2==='cancel')return;guess=g2}
    const res=lovePlay(s,my,i,guess);if(res.err){toast(res.err,'err');return}await afterHumanCard(r,s,res);return}
   if(r.g==='domino'){const tile=s.hands[my][i];if(!domFits(s,tile)){toast('Essa pedra não encaixa nas pontas.','err');return}
    let side='r';
    if(s.board.length){const [a,b]=tile.split('-').map(Number);const fl=a===s.ends.l||b===s.ends.l,fr=a===s.ends.r||b===s.ends.r;
     if(fl&&fr){const ch=await showDlg('Encaixar onde?','<p>Essa pedra encaixa nas duas pontas. Escolha um lado.</p>',[{v:'l',label:'⬅️ Esquerda ('+s.ends.l+')'},{v:'r',label:'Direita ('+s.ends.r+') ➡️'}]);if(!ch)return;side=ch}
     else side=fl?'l':'r'}
    const res=domPlay(s,my,tile,side);if(res.err){toast(res.err,'err');return}await afterHumanCard(r,s,res);return}
   return}
  case'truco-call':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my)return;
   const next=s.stake===1?3:s.stake===3?6:12;
   if(s.ai){const aiSeat=seatList(s).find(x=>isAiSeat(s,x));const hand=s.hands[aiSeat]||[],strong=hand.filter(c=>trucoStrength(c,s.vira)>=8).length;
    if(strong>=1||s.aiLevel==='facil'&&Math.random()<0.5){s.stake=next;s.log='A IA aceitou o truco! Vale '+next+'.';toast('A IA aceitou o truco!','ok')}
    else{addPts(s,my,1,'truco');s.log='A IA correu do truco! +1 ponto para você.';if(teamPts(s,teamOf(my))>=12){await R().update(finishCard(r,s,my));return}Object.assign(s,nextRoundState('truco',s))}
    await R().update({s});return}
   s.trucoPending={by:my,value:next};await R().update({s});return}
  case'truco-accept':{if(!r)return;const s=clone(r.s);if(!s.trucoPending)return;s.stake=s.trucoPending.value;s.trucoPending=null;await R().update({s});toast('Truco aceito! Vale '+s.stake+'.','ok');return}
  case'truco-decline':{if(!r)return;const s=clone(r.s);if(!s.trucoPending)return;const by=s.trucoPending.by;addPts(s,by,1,'truco');s.trucoPending=null;
   if(teamPts(s,teamOf(by))>=12){await R().update(finishCard(r,s,by));return}
   Object.assign(s,nextRoundState('truco',s));await R().update({s});return}
  case'meld-draw':{if(!r||r.status==='done')return;const s=clone(r.s),my=seatOf(r);if(s.turn!==my||s.drawn)return;
   const res=meldApply(s,my,{type:'draw',src:el.dataset.src},r.g);SEL=new Set();ORGANIZE=false;await afterHumanCard(r,s,res);return}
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
 }}catch(x){toast(x?.message||'Não foi possível concluir. Tente de novo.','err')}
});
document.addEventListener('change',async e=>{
 if(e.target&&e.target.id==='ailevel'&&rid&&rooms[rid]){
  const v=e.target.value;const s=aiStats(rooms[rid].g);s.level=v;aiSaveStats(rooms[rid].g,s);
  try{await R().update({'s/aiLevel':v})}catch(x){toast(x?.message||'Não foi possível trocar o nível.','err')}
 }
});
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
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
updateInstallUI();
