const CFG={apiKey:"COLE_AQUI",authDomain:"SEU-PROJETO.firebaseapp.com",databaseURL:"https://SEU-PROJETO-default-rtdb.firebaseio.com",projectId:"SEU-PROJETO",appId:"COLE_AQUI"};
firebase.initializeApp(CFG);
const db=firebase.database(),A=firebase.auth(),TS=firebase.database.ServerValue.TIMESTAMP;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=s=>s.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
// id:[nome, tipo, meta]
const GAMES={truco:['🃏 Placar: Truco (12 pontos)','placar',12],buraco:['🃏 Placar: Buraco (3000 pontos)','placar',3000],uno:['🃏 Placar: UNO (500 pontos)','placar',500],livre:['🔢 Placar livre','placar',0],quiz:['🎄 Quiz de Natal','quiz'],velha:['⭕ Jogo da Velha','velha']};
// [pergunta, opções, índice certo]
const QZ=[["Em que data se comemora o Natal?",["24 de dezembro","25 de dezembro","31 de dezembro","6 de janeiro"],1],
["Quantas renas puxam o trenó do Papai Noel, contando o Rodolfo?",["7","8","9","12"],2],
["Qual cor se costuma vestir no Réveillon para simbolizar paz?",["Branco","Vermelho","Preto","Verde"],0],
["Qual alimento se come na virada para atrair dinheiro?",["Batata","Lentilha","Beterraba","Macarrão"],1],
["Em que cidade fica a famosa festa de Réveillon na Praia de Copacabana?",["Santos","Salvador","Rio de Janeiro","Recife"],2],
["Em que cidade nasceu Jesus, segundo a Bíblia?",["Belém","Nazaré","Jerusalém","Roma"],0],
["De que país vem o panetone?",["França","Portugal","Itália","Espanha"],2],
["Quais foram os presentes dos Reis Magos?",["Ouro, prata e bronze","Ouro, incenso e mirra","Mirra, trigo e vinho","Incenso, sal e ouro"],1]];
let me=null,tab='home',rid=null,rooms={},H={},U={},offs=[];

async function hash(u,p){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(p),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode('natalzou:'+u),iterations:150000,hash:'SHA-256'},k,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

const ready=new Promise(r=>A.onAuthStateChanged(u=>u&&r(u)));
A.signInAnonymously().catch(e=>$('#msg').textContent='Ative o login Anônimo no Firebase ('+e.code+')');
ready.then(async u=>{const s=await db.ref('sessions/'+u.uid+'/user').get();s.exists()?boot(s.val()):$('#auth').hidden=false});
$('#gsel').innerHTML=Object.entries(GAMES).map(([k,g])=>`<option value="${k}">${g[0]}</option>`).join('');

async function enter(reg){
 const nm=$('#u').value,u=K(nm),p=$('#p').value;
 try{
  if(u.length<3||p.length<4)throw'Use usuário com 3+ letras/números (sem espaços) e senha com 4+ caracteres.';
  const uid=(await ready).uid,h=await hash(u,p);
  if(reg){if((await db.ref('users/'+u).get()).exists())throw'Esse usuário já existe.';await db.ref(`auth/${u}/${h}`).set(true)}
  else if(!(await db.ref(`auth/${u}/${h}`).get()).exists())throw'Usuário ou senha incorretos.';
  await db.ref('sessions/'+uid).set({user:u,proof:h,at:TS});
  if(reg)await db.ref('users/'+u).set({name:nm.trim().slice(0,20),role:'player',created:TS});
  boot(u);
 }catch(e){$('#msg').textContent=e.message||e}
}
function boot(k){
 offs.forEach(f=>f());offs=[];
 const L=(r,cb)=>{r.on('value',cb);offs.push(()=>r.off('value',cb))};
 L(db.ref('users'),s=>{U=s.val()||{};if(!U[k]||U[k].banned){out('Conta bloqueada ou inexistente.');return}me={k,...U[k]};render()});
 L(db.ref('rooms'),s=>{rooms=s.val()||{};render()});
 L(db.ref('history/'+k),s=>{H=s.val()||{};render()});
}
function out(m){offs.forEach(f=>f());offs=[];me=null;rid=null;
 if(A.currentUser)db.ref('sessions/'+A.currentUser.uid).remove();
 $('#main').hidden=true;$('#auth').hidden=false;$('#msg').textContent=m||''}

function render(){
 if(!me)return;
 if(rid&&!rooms[rid])rid=null;
 $('#auth').hidden=true;$('#main').hidden=false;
 $('#who').textContent=me.name+(me.role==='admin'?' 👑':'');
 $('#adm').hidden=me.role!=='admin';
 document.querySelectorAll('nav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab&&!rid));
 $('#bar').hidden=!(tab==='home'&&!rid);
 $('#view').innerHTML=rid?roomV(rooms[rid]):tab==='me'?meV():tab==='adm'&&me.role==='admin'?admV():homeV();
 // salva histórico de cada partida encerrada (uma vez por jogador)
 for(const[id,r]of Object.entries(rooms))if(r.status==='done'&&r.players?.[me.k]&&!r.saved?.[me.k]){
  db.ref(`history/${me.k}/${id}`).set({name:r.name,label:GAMES[r.g]?.[0]||'',at:TS,win:r.winner===me.k});
  db.ref(`rooms/${id}/saved/${me.k}`).set(true)}
}
function homeV(){
 const n=new Date(),y=n.getFullYear(),d=t=>Math.max(0,Math.ceil((t-n)/864e5));
 const list=Object.entries(rooms).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).map(([id,r])=>
  `<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span>
  <small>${esc(GAMES[r.g]?.[0]||'')} — ${r.status==='done'?'encerrada':'aberta'}, ${Object.keys(r.players||{}).length} jogador(es), host ${esc(r.host)}</small></div>`).join('');
 return `<div class="count">🎄 Natal em <b>${d(new Date(y,11,25))}</b> dia(s)<br>🎆 Ano Novo em <b>${d(new Date(y+1,0,1))}</b> dia(s)</div><h2>Salas</h2>`+(list||'<p class="mut">Nenhuma sala ainda. Escolha um jogo acima e crie a primeira.</p>');
}
function meV(){
 const h=Object.values(H).sort((a,b)=>b.at-a.at),w=h.filter(x=>x.win).length;
 return `<h2>${esc(me.name)}</h2><div class="count">${h.length} partida(s) jogada(s), ${w} vitória(s)</div><h2>Histórico</h2>`+
 (h.map(x=>`<div class="card"><b>${esc(x.name)}</b><span>${x.win?'🏆 Venceu':'Jogou'}</span><small>${esc(x.label)} em ${new Date(x.at).toLocaleDateString('pt-BR')}</small></div>`).join('')||'<p class="mut">Você ainda não terminou nenhuma partida.</p>');
}
function admV(){
 return '<h2>Usuários</h2>'+Object.entries(U).map(([k,u])=>`<div class="card"><b>${esc(u.name)}</b><span><button class="ghost" data-a="ban" data-k="${esc(k)}">${u.banned?'Desbloquear':'Bloquear'}</button><button class="ghost" data-a="role" data-k="${esc(k)}">${u.role==='admin'?'Tirar admin':'Tornar admin'}</button></span><small>@${esc(k)}, ${esc(u.role)}${u.banned?', bloqueado':''}</small></div>`).join('');
}
function roomV(r){
 const P=r.players||{},s=r.s||{},kind=GAMES[r.g][1],done=r.status==='done';
 let h=`<button class="ghost" data-a="back">Voltar às salas</button><h2>${esc(r.name)}</h2>`;
 if(done)h+=`<div class="count">Partida encerrada: ${r.winner==='empate'?'deu empate!':'venceu <b>'+esc(P[r.winner]||r.winner)+'</b> 🏆'}</div>`;
 h+=kind==='placar'?placarV(P,s,done):kind==='quiz'?quizV(r,P,s,done):velhaV(P,s,done);
 if(r.host===me.k&&!done){if(kind==='placar')h+=`<p><button class="ghost" data-a="addp">Adicionar jogador ou time</button></p>`;if(kind!=='velha')h+=`<p><button data-a="fin">Encerrar partida</button></p>`}
 return h;
}
function placarV(P,s,done){
 const g=s.goal||0,st=!g||g>12?[10,50,100,500]:[1,3,6,9,12];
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
 return `<p class="mut">X: ${esc(P[s.x]||'—')} | O: ${esc(P[s.o]||'aguardando jogador')} | Vez de ${s.t}${mine?` (você é ${mine})`:' (você assiste)'}</p><div class="board">${[...b].map((c,i)=>`<button class="cell" data-a="cell" data-i="${i}" ${c!=='-'||done||!s.o||s.t!==mine?'disabled':''}>${c==='-'?'':c}</button>`).join('')}</div>`;
}
const R=()=>db.ref('rooms/'+rid);
async function finish(){const p=rooms[rid].s.pts||{};
 await R().update({status:'done',winner:Object.keys(p).sort((a,b)=>p[b]-p[a])[0]||''})}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const a=el.dataset.a,k=el.dataset.k,i=+el.dataset.i,id=el.dataset.id,r=rooms[rid];
 try{switch(a){
  case'login':return enter(false);case'reg':return enter(true);case'out':return out();
  case'tab':tab=el.dataset.t;rid=null;return render();
  case'back':rid=null;return render();
  case'new':{const g=$('#gsel').value,[lb,kind,goal]=GAMES[g],nm=prompt('Nome da sala:',lb.replace(/^\S+\s/,''));if(!nm)return;
   const s=kind==='placar'?{goal,pts:{[me.k]:0}}:kind==='quiz'?{q:0,pts:{[me.k]:0}}:{b:'---------',t:'X',x:me.k};
   const ref=db.ref('rooms').push();await ref.set({g,name:nm.slice(0,30),host:me.k,status:'open',created:TS,players:{[me.k]:me.name},s});rid=ref.key;return render()}
  case'go':{const x=rooms[id],P=x.players||{};
   if(!P[me.k]&&x.status!=='done'){if(x.g==='velha'&&Object.keys(P).length>=2)return alert('Sala cheia (2 jogadores).');
    const u={['players/'+me.k]:me.name};x.g==='velha'?u['s/o']=me.k:u['s/pts/'+me.k]=0;await db.ref('rooms/'+id).update(u)}
   rid=id;return render()}
  case'del':if(confirm('Apagar esta sala?'))return db.ref('rooms/'+id).remove();return;
  case'pt':return R().child('s/pts/'+k).transaction(v=>(v||0)+ +el.dataset.d);
  case'cu':{const d=parseInt(prompt('Pontos a somar (use − para tirar):'));if(d)return R().child('s/pts/'+k).transaction(v=>(v||0)+d);return}
  case'addp':{const n=prompt('Nome do jogador ou time:');if(n)return R().update({['players/l'+Date.now().toString(36)]:n.slice(0,20),['s/pts/l'+Date.now().toString(36)]:0});return}
  case'ans':{await R().child('s/ans/'+me.k).set(i);if(i===QZ[r.s.q||0][2])await R().child('s/pts/'+me.k).transaction(v=>(v||0)+10);return}
  case'next':{const n=(r.s.q||0)+1;if(n>=QZ.length)return finish();return R().update({'s/q':n,'s/ans':null})}
  case'fin':return finish();
  case'ban':return db.ref('users/'+k+'/banned').set(U[k].banned?null:true);
  case'role':return db.ref('users/'+k+'/role').set(U[k].role==='admin'?'player':'admin');
  case'cell':{const b=[...r.s.b],t=r.s.t;b[i]=t;
   const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(l=>l.every(j=>b[j]===t));
   return R().update({'s/b':b.join(''),'s/t':t==='X'?'O':'X',...(win?{status:'done',winner:me.k}:b.includes('-')?{}:{status:'done',winner:'empate'})})}
 }}catch(x){alert(x.message||x)}
});
