firebase.initializeApp(firebaseConfig);
const db=firebase.database(),A=firebase.auth(),TS=firebase.database.ServerValue.TIMESTAMP;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=s=>s.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
// id:[nome, tipo, meta]
const GAMES={truco:['🃏 Placar: Truco (12 pontos)','placar',12],buraco:['🃏 Placar: Buraco / Canastra (3000 pontos)','placar',3000],pife:['🃏 Placar: Pife','placar',0,[1,5,10,50]],cacheta:['🃏 Placar: Cacheta','placar',0,[1,5,10,50]],uno:['🃏 Placar: UNO (500 pontos)','placar',500],loveletter:['💌 Placar: Love Letter (fichas)','placar',4,[1]],domino:['🁣 Placar: Dominó (batidas)','placar',0,[1,2,3,4]],livre:['🔢 Placar livre','placar',0],quiz:['🎄 Quiz de Natal','quiz'],velha:['⭕ Jogo da Velha','velha']};
// Portfólio (v6): visual e descrição de cada jogo — sem imagens binárias, só emoji + gradiente.
const GAME_META={
 truco:{emoji:'🃏',grad:'linear-gradient(135deg,#b3243b,#7a1626)',nome:'Truco',desc:'O clássico das rodadas, com truco, seis e doze. Anote os pontos até 12.',tipo:'Placar',jog:'2 a 6 jogadores'},
 buraco:{emoji:'🃏',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:'Buraco / Canastra',desc:'Forme canastras e some pontos até 3.000. Para mesas animadas.',tipo:'Placar',jog:'2 a 4 jogadores'},
 pife:{emoji:'🃏',grad:'linear-gradient(135deg,#f2c14e,#b3243b)',nome:'Pife',desc:'Monte trincas e sequências e bata primeiro. Placar com passos de 1, 5, 10 e 50.',tipo:'Placar',jog:'2 a 4 jogadores'},
 cacheta:{emoji:'🃏',grad:'linear-gradient(135deg,#2a6b4a,#123524)',nome:'Cacheta',desc:'Trinca ou sequência para fechar. Placar rápido para a família.',tipo:'Placar',jog:'2 a 4 jogadores'},
 uno:{emoji:'🎴',grad:'linear-gradient(135deg,#b3243b,#f2c14e)',nome:'UNO',desc:'Descarte as cartas, use as cartas de ação e grite UNO! Meta de 500 pontos.',tipo:'Placar',jog:'2 a 10 jogadores'},
 loveletter:{emoji:'💌',grad:'linear-gradient(135deg,#c94f7c,#7a1626)',nome:'Love Letter',desc:'Cartas de amor e blefe na corte. Some fichas — quem fizer 4, vence.',tipo:'Placar',jog:'2 a 6 jogadores'},
 domino:{emoji:'🁣',grad:'linear-gradient(135deg,#f7f9f7,#b9d3c4)',nome:'Dominó',desc:'Encaixe as pedras nas pontas e bata. Placar por batidas.',tipo:'Placar',jog:'2 a 4 jogadores'},
 livre:{emoji:'🔢',grad:'linear-gradient(135deg,#1c4a34,#2a6b4a)',nome:'Placar livre',desc:'Qualquer jogo, qualquer pontuação. Você define os pontos.',tipo:'Placar',jog:'2 ou mais'},
 quiz:{emoji:'🎄',grad:'linear-gradient(135deg,#123524,#b3243b)',nome:'Quiz de Natal',desc:'8 perguntas de Natal e Ano Novo. Cada acerto vale 10 pontos.',tipo:'Quiz jogável',jog:'1 ou mais'},
 velha:{emoji:'⭕',grad:'linear-gradient(135deg,#f2c14e,#123524)',nome:'Jogo da Velha',desc:'Três em linha para vencer. Jogue com um amigo ou contra a IA, em 3 níveis.',tipo:'Jogo com IA',jog:'1 ou 2 jogadores'}};
// Regras curtas (v6), em pt-BR, para jogo em família.
const RULES={
 truco:{t:'Truco — regras',b:'<p><b>Objetivo:</b> fazer 12 pontos primeiro.</p><p><b>Como joga:</b> cada rodada vale 1 ponto. Quem acha que está com um jogo forte pode pedir truco (vale 3), seis (6) ou doze (12). O adversário aceita ou corre.</p><p><b>Cartas:</b> vale a força da carta e o truco da mesa. A mão é decidida em melhor de 3 vazas.</p><p><b>Neste app:</b> use o placar para somar os pontos da dupla ou do jogador. A meta é 12 pontos.</p>'},
 buraco:{t:'Buraco / Canastra — regras',b:'<p><b>Objetivo:</b> somar 3.000 pontos formando canastras.</p><p><b>Como joga:</b> compre cartas, forme jogos (trincas ou sequências do mesmo naipe) e desça-os na mesa. A canastra é um jogo de 7 cartas.</p><p><b>Fechar:</b> quem fechar a mão ganha bônus. Some os pontos das cartas que sobraram na mão dos outros.</p><p><b>Neste app:</b> o placar soma os pontos de cada rodada, até 3.000.</p>'},
 pife:{t:'Pife — regras',b:'<p><b>Objetivo:</b> montar 3 jogos (trincas ou sequências) e bater.</p><p><b>Como joga:</b> receba 9 cartas, compre uma e descarte uma por vez, até ter 3 jogos na mão.</p><p><b>Pontos:</b> combine antes com a mesa: quem bate marca ponto. O placar usa passos de 1, 5, 10 e 50.</p><p><b>Neste app:</b> anote quem bateu em cada rodada no placar.</p>'},
 cacheta:{t:'Cacheta — regras',b:'<p><b>Objetivo:</b> fechar a mão com jogos válidos.</p><p><b>Como joga:</b> cada jogador recebe cartas e, na sua vez, compra e descarta, tentando formar trincas (3 cartas iguais) ou sequências (3 do mesmo naipe).</p><p><b>Fechar:</b> quem fechar primeiro vence a rodada. Combine os pontos antes de começar.</p><p><b>Neste app:</b> use o placar para registrar as rodadas vencidas.</p>'},
 uno:{t:'UNO — regras',b:'<p><b>Objetivo:</b> descartar todas as cartas da mão. Meta do placar: 500 pontos.</p><p><b>Como joga:</b> jogue uma carta da mesma cor ou do mesmo número/símbolo da carta da mesa. Cartas de ação: +2, inverter, pular, coringa e +4.</p><p><b>UNO!</b> com 1 carta na mão, diga “UNO!”. Quem esquecer compra 2 cartas.</p><p><b>Pontos:</b> quem fecha soma os pontos das cartas que restaram na mão dos outros.</p>'},
 loveletter:{t:'Love Letter — regras',b:'<p><b>Objetivo:</b> ser o último com carta na mão, ou ter a carta mais alta. Some fichas — quem fizer 4, vence.</p><p><b>Como joga:</b> cada jogador tem 1 carta. Na sua vez, compre 1 e jogue 1, seguindo o efeito da carta.</p><p><b>Blefe:</b> adivinhe a carta dos outros, proteja a sua e tente eliminar os rivais.</p><p><b>Neste app:</b> o placar marca 1 ficha por rodada vencida.</p>'},
 domino:{t:'Dominó — regras',b:'<p><b>Objetivo:</b> bater, ou seja, descartar todas as suas pedras.</p><p><b>Como joga:</b> na sua vez, encaixe uma pedra em uma das pontas, com o mesmo número. Sem pedra, passe a vez.</p><p><b>Fim da rodada:</b> quem bate marca ponto. Se fechar o jogo, vence quem tiver menos pontos na mão.</p><p><b>Neste app:</b> o placar conta 1 ponto por batida.</p>'},
 livre:{t:'Placar livre — regras',b:'<p><b>Objetivo:</b> você decide! Vale para qualquer jogo de mesa, cartas ou brincadeira.</p><p><b>Como usa:</b> crie a sala, adicione os jogadores ou times e some os pontos com os botões +10, +50, +100 e +500 (ou “Outro valor”).</p><p><b>Meta:</b> o host pode definir uma meta de pontos em “Mudar meta”.</p>'},
 quiz:{t:'Quiz de Natal — regras',b:'<p><b>Objetivo:</b> acertar o maior número de perguntas. Cada acerto vale 10 pontos.</p><p><b>Como joga:</b> são 8 perguntas de Natal e Ano Novo. Cada jogador responde uma vez por pergunta.</p><p><b>Próxima pergunta:</b> o host avança com “Próxima pergunta”. Ao fim, a partida é encerrada e o maior placar vence.</p><p><b>Dica:</b> dá para jogar sozinho, em dupla ou com a família toda na mesma sala.</p>'},
 velha:{t:'Jogo da Velha — regras',b:'<p><b>Objetivo:</b> fazer 3 em linha: na horizontal, na vertical ou na diagonal.</p><p><b>Como joga:</b> X começa. Cada jogador marca uma casa vazia por vez, alternando.</p><p><b>Empate:</b> se o tabuleiro encher sem ninguém completar a linha, deu velha (empate).</p><p><b>Contra a IA:</b> você é o X e a IA é o O. Escolha o nível: Fácil, Médio ou Difícil.</p>'},
 'velha-ia':{t:'Jogo da Velha contra a IA — regras',b:'<p><b>Objetivo:</b> fazer 3 em linha antes da IA. Você é o X e começa; a IA é o O.</p><p><b>Fácil:</b> a IA joga em casas aleatórias. Bom para começar e para as crianças.</p><p><b>Médio:</b> a IA ganha quando pode e bloqueia a sua vitória. Quando não há lance óbvio, prefere o centro e os cantos.</p><p><b>Difícil:</b> a IA joga perfeito (minimax) e nunca perde — no máximo você empata. Desafio para quem já domina o jogo.</p><p><b>Adaptação:</b> com 2 vitórias seguidas, o app sugere subir de nível; com 2 derrotas seguidas, sugere descer. O placar do duelo (você × IA) fica salvo neste aparelho.</p>'}};
// [pergunta, opções, índice certo]
const QZ=[["Em que data se comemora o Natal?",["24 de dezembro","25 de dezembro","31 de dezembro","6 de janeiro"],1],
["Quantas renas puxam o trenó do Papai Noel, contando o Rodolfo?",["7","8","9","12"],2],
["Qual cor se costuma vestir no Réveillon para simbolizar paz?",["Branco","Vermelho","Preto","Verde"],0],
["Qual alimento se come na virada para atrair dinheiro?",["Batata","Lentilha","Beterraba","Macarrão"],1],
["Em que cidade fica a famosa festa de Réveillon na Praia de Copacabana?",["Santos","Salvador","Rio de Janeiro","Recife"],2],
["Em que cidade nasceu Jesus, segundo a Bíblia?",["Belém","Nazaré","Jerusalém","Roma"],0],
["De que país vem o panetone?",["França","Portugal","Itália","Espanha"],2],
["Quais foram os presentes dos Reis Magos?",["Ouro, prata e bronze","Ouro, incenso e mirra","Mirra, trigo e vinho","Incenso, sal e ouro"],1]];
// --- Velha contra a IA (v6) ---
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
 // difícil: minimax perfeito — nunca perde (no máximo empata)
 let best=-99,move=e[0];for(const i of e){b[i]='O';const s=aiMinimax(b,'X');b[i]='-';if(s>best){best=s;move=i}}return move}
// Desempenho contra a IA, salvo só neste aparelho (localStorage).
function aiStats(){try{return JSON.parse(localStorage.getItem('nz_velha_ai')||'{}')}catch(e){return{}}}
function aiSaveStats(s){try{localStorage.setItem('nz_velha_ai',JSON.stringify(s))}catch(e){}}
function aiLevel(){return aiStats().level||'medio'}
function aiRecord(result){ // 'win' | 'loss' | 'draw' — do ponto de vista do humano
 const s=aiStats();s.wins=s.wins||0;s.losses=s.losses||0;s.draws=s.draws||0;s.streakW=s.streakW||0;s.streakL=s.streakL||0;
 if(result==='win'){s.wins++;s.streakW++;s.streakL=0}else if(result==='loss'){s.losses++;s.streakL++;s.streakW=0}else{s.draws++;s.streakW=0;s.streakL=0}
 s.level=s.level||'medio';aiSaveStats(s);return s}
function aiSuggestion(){const s=aiStats(),ord=['facil','medio','dificil'],i=ord.indexOf(s.level||'medio');
 if((s.streakW||0)>=2&&i<2)return 'Você venceu 2 seguidas! Que tal subir para o nível '+AI_LEVELS[ord[i+1]]+'?';
 if((s.streakL||0)>=2&&i>0)return 'Você perdeu 2 seguidas. Que tal descer para o nível '+AI_LEVELS[ord[i-1]]+'?';
 return ''}
// Regras: abre o modal (dialog) com o texto do jogo.
function openRules(g){const r=RULES[g]||RULES.velha,dlg=$('#rulesDlg');if(!dlg)return;
 $('#rulesTitle').textContent=r.t;$('#rulesBody').innerHTML=r.b;if(typeof dlg.showModal==='function')dlg.showModal();else dlg.hidden=false}
let me=null,tab='home',rid=null,rooms={},H={},U={},offs=[],G={},ST={},GS={},SV=new Set();
const AI_DONE=new Set(); // salas de IA já registradas no placar local (nesta sessão)

async function hash(u,p){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('natalzou:'+u),iterations:150000,hash:'SHA-256'},k,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

const ready=new Promise((res,rej)=>{A.onAuthStateChanged(u=>u&&res(u));A.signInAnonymously().catch(rej)});
(async()=>{try{const u=await ready,s=await db.ref('sessions/'+u.uid+'/user').get();s.exists()?boot(s.val()):$('#auth').hidden=false}catch(e){$('#auth').hidden=false;say(why(e))}})();
$('#gsel').innerHTML=Object.entries(GAMES).map(([k,g])=>`<option value="${k}">${g[0]}</option>`).join('');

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

function render(){
 if(!me)return;
 if(rid&&!rooms[rid])rid=null;
 $('#auth').hidden=true;$('#main').hidden=false;
 $('#who').textContent=me.name+(me.role==='admin'?' 👑':'');
 $('#adm').hidden=me.role!=='admin';
 document.querySelectorAll('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab&&!rid));
 $('#bar').hidden=!(tab==='home'&&!rid);
 const o='<option value="">Sem grupo</option>'+Object.entries(G).filter(([i,g])=>g.members?.[me.k]).map(([i,g])=>`<option value="${esc(i)}">${esc(g.name)}</option>`).join('');
 if($('#grp').innerHTML!==o){const v=$('#grp').value;$('#grp').innerHTML=o;$('#grp').value=v}
 $('#view').innerHTML=rid?roomV(rooms[rid]):tab==='rank'?rankV():tab==='me'?meV():tab==='adm'&&me.role==='admin'?admV():homeV();
 // salva histórico de cada partida encerrada (uma vez por jogador)
 for(const[id,r]of Object.entries(rooms))if(r.status==='done'&&r.players?.[me.k]&&!r.saved?.[me.k]&&!SV.has(id)){
  SV.add(id);const w=r.winner===me.k,up=v=>({name:me.name,p:(v?.p||0)+1,w:(v?.w||0)+(w?1:0)});
  db.ref(`rooms/${id}/saved/${me.k}`).set(true);
  db.ref(`history/${me.k}/${id}`).set({name:r.name,label:GAMES[r.g]?.[0]||'',at:TS,win:w});
  db.ref('stats/'+me.k).transaction(up);
  if(r.grp&&G[r.grp]?.members?.[me.k])db.ref(`gstats/${r.grp}/${me.k}`).transaction(up)}
 // Velha contra a IA (v6): registra o resultado no placar local (uma vez por sala).
 for(const[id,r]of Object.entries(rooms))if(r.status==='done'&&r.g==='velha'&&r.s?.ai&&r.host===me.k&&!AI_DONE.has(id)){
  AI_DONE.add(id);
  if(r.winner==='empate')aiRecord('draw');else if(r.winner===me.k)aiRecord('win');else if(r.winner==='ia')aiRecord('loss')}
}
// Cria uma sala de um jogo (usado pelo botão "Criar sala" e pelos cards do portfólio).
async function createRoom(g){
 const [lb,kind,goal]=GAMES[g],nm=prompt('Nome da sala:',lb.replace(/^\S+\s/,''));if(!nm)return null;
 let ai=false,aiLevelSel='medio';
 if(g==='velha'){ai=confirm('Jogar contra a IA?\nOK = contra a IA (você é o X)\nCancelar = 2 jogadores');if(ai)aiLevelSel=aiLevel()}
 const s=kind==='placar'?{goal,st:GAMES[g][3]||null,pts:{[me.k]:0}}:kind==='quiz'?{q:0,pts:{[me.k]:0}}:{b:'---------',t:'X',x:me.k,...(ai?{o:'ia',ai:true,aiLevel:aiLevelSel}:{})};
 const players={[me.k]:me.name};if(ai)players.ia='🤖 IA NatalZou';
 const ref=db.ref('rooms').push();await ref.set({g,name:nm.slice(0,30),host:me.k,status:'open',created:TS,grp:$('#grp').value||null,players,s});rid=ref.key;render();return ref.key}
// Reiniciar partida (v6): zera pontos/progresso, volta o status para "open" e limpa o vencedor.
async function restartRoom(){
 const r=rooms[rid];if(!r)return;if(!confirm('Reiniciar a partida?\nOs pontos e o progresso serão zerados.'))return;
 const kind=GAMES[r.g][1],P=r.players||{},old=r.s||{};
 let s;
 if(kind==='placar'){const pts={};Object.keys(P).forEach(k=>pts[k]=0);s={...old,pts}}
 else if(kind==='quiz'){const pts={};Object.keys(P).forEach(k=>pts[k]=0);s={...old,q:0,ans:null,pts}}
 else{s={...old,b:'---------',t:'X',x:old.x||r.host,...(old.ai?{o:'ia',ai:true,aiLevel:old.aiLevel||'medio'}:{o:old.o||null})}}
 SV.delete(rid);AI_DONE.delete(rid);
 await R().update({status:'open',winner:null,saved:null,s});
}
function homeV(){
 const n=new Date(),y=n.getFullYear(),d=t=>Math.max(0,Math.ceil((t-n)/864e5));
 const cards=Object.entries(GAMES).map(([k,g])=>{const m=GAME_META[k]||{emoji:'🎄',grad:'linear-gradient(135deg,#1c4a34,#123524)',nome:g[0],desc:'',tipo:g[1],jog:''};
  return `<article class="game-card" style="background:${m.grad}"><div class="game-emoji" aria-hidden="true">${m.emoji}</div><h3>${esc(m.nome)}</h3><p>${esc(m.desc)}</p><p class="game-tags"><span>${esc(m.tipo)}</span><span>${esc(m.jog)}</span></p><span class="game-actions"><button data-a="play" data-g="${esc(k)}">Jogar</button><button class="ghost" data-a="rules" data-g="${esc(k)}">Regras</button></span></article>`}).join('');
 const list=Object.entries(rooms).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).map(([id,r])=>
  `<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span>
  <small>${esc(GAMES[r.g]?.[0]||'')} — ${r.status==='done'?'encerrada':'aberta'}, ${Object.keys(r.players||{}).length} jogador(es), host ${esc(r.host)}${r.grp&&G[r.grp]?', grupo '+esc(G[r.grp].name):''}</small></div>`).join('');
 return `<div class="count">🎄 Natal em <b>${d(new Date(y,11,25))}</b> dia(s)<br>🎆 Ano Novo em <b>${d(new Date(y+1,0,1))}</b> dia(s)</div><h2>Jogos</h2><div class="games-grid">${cards}</div><h2>Salas</h2>`+(list||'<p class="mut">Nenhuma sala ainda. Escolha um jogo acima e crie a primeira.</p>');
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
function roomV(r){
 const P=r.players||{},s=r.s||{},kind=GAMES[r.g][1],done=r.status==='done';
 const isHost=r.host===me.k||me.role==='admin';
 let h=`<button class="ghost" data-a="back">Voltar às salas</button><h2>${esc(r.name)}</h2>`;
 if(done)h+=`<div class="count">Partida encerrada: ${r.winner==='empate'?'deu empate!':'venceu <b>'+esc(P[r.winner]||r.winner)+'</b> 🏆'}</div>`;
 // Velha contra a IA: nível + placar do duelo + sugestão de adaptação.
 if(r.g==='velha'&&s.ai){const st=aiStats(),lvl=s.aiLevel||aiLevel(),sug=aiSuggestion();
  h+=`<div class="card"><b>🤖 Contra a IA</b><span><label class="mut" for="ailevel">Nível:</label> <select id="ailevel" aria-label="Nível da IA">${Object.entries(AI_LEVELS).map(([v,l])=>`<option value="${v}"${v===lvl?' selected':''}>${l}</option>`).join('')}</select></span><small>Você (X) ${st.wins||0} × ${st.losses||0} IA (O) — ${st.draws||0} empate(s)${sug?'<br>💡 '+esc(sug):''}</small></div>`}
 h+=kind==='placar'?placarV(P,s,done):kind==='quiz'?quizV(r,P,s,done):velhaV(P,s,done);
 h+=`<p><button class="ghost" data-a="rules" data-g="${r.g==='velha'&&s.ai?'velha-ia':esc(r.g)}">📖 Regras</button>${isHost?` <button class="ghost" data-a="restart">↻ Reiniciar partida</button>`:''}</p>`;
 if(r.host===me.k&&!done){if(kind==='placar')h+=`<p><button class="ghost" data-a="addp">Adicionar jogador ou time</button> <button class="ghost" data-a="goal">Mudar meta</button></p>`;if(kind!=='velha')h+=`<p><button data-a="fin">Encerrar partida</button></p>`}
 return h;
}
function placarV(P,s,done){
 const g=s.goal||0,st=s.st||(!g||g>12?[10,50,100,500]:[1,3,6,9,12]);
 return (g?`<p class="mut">Meta: ${g} pontos</p>`:'')+Object.keys(P).sort((a,b)=>(s.pts?.[b]||0)-(s.pts?.[a]||0)).map(k=>{const v=s.pts?.[k]||0,q=`data-k="${esc(k)}"`;
  return `<div class="card"><b>${esc(P[k])}</b><span class="big">${v}${g&&v>=g?' 🏆':''}</span>${done?'':`<span>${st.map(n=>`<button data-a="pt" ${q} data-d="${n}">+${n}</button>`).join('')}<button class="ghost" data-a="pt" ${q} data-d="-${st[0]}">−${st[0]}</button><button class="ghost" data-a="cu" ${q}>Outro valor</button></span>`}</div>`}).join('');
}
function quizV(r,P,s,done){
 const q=QZ[s.q||0],a=s.ans?.[me.k];
 let h=`<div class="card">${Object.keys(P).map(k=>esc(P[k])+': <b>'+(s.pts?.[k]||0)+'</b>').join(' &nbsp; ')}</div>`;
 if(done||!q)return h;
 h+=`<h3>${(s.q||0)+1} de ${QZ.length}. ${q[0]}</h3>`+q[1].map((o,i)=>`<button class="opt ${a!=null?(i===q[2]?'ok':i===a?'no':''):''}" data-a="ans" data-i="${i}" ${a!=null||!P[me.k]?'disabled':''}>${o}</button>`).join('');
 h+=`<p class="mut">Responderam ${Object.keys(s.ans||{}).length} de ${Object.keys(P).length}. Cada acerto vale 10 pontos.</p>`;
 return h+(r.host===me.k?`<button data-a="next">Próxima pergunta</button>`:'');
}
function velhaV(P,s,done){
 const b=s.b||'---------',mine=s.x===me.k?'X':s.o===me.k?'O':'';
 const oLabel=s.ai?'🤖 IA NatalZou':esc(P[s.o]||'aguardando jogador');
 return `<p class="mut">X: ${esc(P[s.x]||'—')} | O: ${oLabel} | Vez de ${s.t}${mine?` (você é ${mine})`:' (você assiste)'}</p><div class="board">${[...b].map((c,i)=>`<button class="cell" data-a="cell" data-i="${i}" ${c!=='-'||done||!s.o||s.t!==mine?'disabled':''}>${c==='-'?'':c}</button>`).join('')}</div>${s.ai?'<p class="mut">Modo solo contra a IA — a IA joga logo após você.</p>':''}`;
}
const R=()=>db.ref('rooms/'+rid);
async function finish(){const p=rooms[rid].s.pts||{};
 await R().update({status:'done',winner:Object.keys(p).sort((a,b)=>p[b]-p[a])[0]||''})}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,k=el.dataset.k,i=+el.dataset.i,id=el.dataset.id,r=rooms[rid];
 try{switch(a){
  case'login':return enter(false);case'reg':return enter(true);case'submit':return enter(amode==='reg');case'sw':return setMode(amode==='reg'?'login':'reg');case'out':return out();
  case'tab':tab=el.dataset.t;rid=null;return render();
  case'back':rid=null;return render();
  case'new':return createRoom($('#gsel').value);
  case'play':return createRoom(el.dataset.g);
  case'rules':return openRules(el.dataset.g);
  case'rules-close':{const d=$('#rulesDlg');if(d)typeof d.close==='function'?d.close():d.hidden=true;return}
  case'restart':return restartRoom();
  case'go':{const x=rooms[id],P=x.players||{};
   if(!P[me.k]&&x.status!=='done'){if(x.g==='velha'&&x.s?.ai){rid=id;return render()} // sala contra a IA: só o host joga; os demais assistem
    if(x.g==='velha'&&Object.keys(P).length>=2)return alert('Sala cheia (2 jogadores).');
    const u={['players/'+me.k]:me.name};x.g==='velha'?u['s/o']=me.k:u['s/pts/'+me.k]=0;await db.ref('rooms/'+id).update(u)}
   rid=id;return render()}
  case'del':if(confirm('Apagar esta sala?'))return db.ref('rooms/'+id).remove();return;
  case'pt':return R().child('s/pts/'+k).transaction(v=>(v||0)+ +el.dataset.d);
  case'cu':{const d=parseInt(prompt('Pontos a somar (use − para tirar):'));if(d)return R().child('s/pts/'+k).transaction(v=>(v||0)+d);return}
  case'addp':{const n=prompt('Nome do jogador ou time:');if(n)return R().update({['players/l'+Date.now().toString(36)]:n.slice(0,20),['s/pts/l'+Date.now().toString(36)]:0});return}
  case'ans':{await R().child('s/ans/'+me.k).set(i);if(i===QZ[r.s.q||0][2])await R().child('s/pts/'+me.k).transaction(v=>(v||0)+10);return}
  case'next':{const n=(r.s.q||0)+1;if(n>=QZ.length)return finish();return R().update({'s/q':n,'s/ans':null})}
  case'fin':return finish();
  case'gnew':{const n=prompt('Nome do grupo:');if(n)return db.ref('groups').push().set({name:n.slice(0,30),owner:me.k,members:{[me.k]:true}});return}
  case'gin':return db.ref(`groups/${id}/members/${me.k}`).set(true);
  case'gout':return db.ref(`groups/${id}/members/${me.k}`).remove();
  case'goal':{const n=parseInt(prompt('Nova meta de pontos (0 = sem meta):',r.s.goal||0));if(!isNaN(n))return R().update({'s/goal':n});return}
  case'ban':return db.ref('users/'+k+'/banned').set(U[k].banned?null:true);
  case'role':return db.ref('users/'+k+'/role').set(U[k].role==='admin'?'player':'admin');
  case'cell':{const b=[...r.s.b],t=r.s.t;if(b[i]!== '-'||r.status==='done')return;b[i]=t;
   const winFor=(bd,tt)=>WIN_LINES.some(l=>l.every(j=>bd[j]===tt));
   if(winFor(b,t))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:me.k});
   if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':t,status:'done',winner:'empate'});
   if(r.s.ai){ // IA joga na mesma atualização: sem corrida entre clientes
    const ai=aiMove(b.join(''),r.s.aiLevel||aiLevel());if(ai>=0)b[ai]='O';
    if(winFor(b,'O'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'ia'});
    if(!b.includes('-'))return R().update({'s/b':b.join(''),'s/t':'O',status:'done',winner:'empate'});
    return R().update({'s/b':b.join(''),'s/t':'X'})}
   return R().update({'s/b':b.join(''),'s/t':t==='X'?'O':'X'})}
 }}catch(x){alert(x.message||x)}
});

// --- Nível da IA (v6): troca na sala, salva no Firebase e lembra neste aparelho ---
document.addEventListener('change',async e=>{
 if(e.target&&e.target.id==='ailevel'&&rid&&rooms[rid]){
  const v=e.target.value;const s=aiStats();s.level=v;aiSaveStats(s);
  try{await R().update({'s/aiLevel':v})}catch(x){alert(x.message||x)}
 }
});

// --- PWA (v6): service worker + botão "Instalar app" ---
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
 deferredInstall.prompt();try{await deferredInstall.userChoice}catch(x){}deferredInstall=null;updateInstallUI();
});
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
updateInstallUI();
