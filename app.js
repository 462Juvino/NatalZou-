firebase.initializeApp(firebaseConfig);
const db=firebase.database(),A=firebase.auth(),TS=firebase.database.ServerValue.TIMESTAMP;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=s=>s.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
// id:[nome, tipo, meta]
const GAMES={truco:['🃏 Placar: Truco (12 pontos)','placar',12],buraco:['🃏 Placar: Buraco / Canastra (3000 pontos)','placar',3000],pife:['🃏 Placar: Pife','placar',0,[1,5,10,50]],cacheta:['🃏 Placar: Cacheta','placar',0,[1,5,10,50]],uno:['🃏 Placar: UNO (500 pontos)','placar',500],loveletter:['💌 Placar: Love Letter (fichas)','placar',4,[1]],domino:['🁣 Placar: Dominó (batidas)','placar',0,[1,2,3,4]],livre:['🔢 Placar livre','placar',0],quiz:['🎄 Quiz de Natal','quiz'],velha:['⭕ Jogo da Velha','velha']};
// [pergunta, opções, índice certo]
const QZ=[["Em que data se comemora o Natal?",["24 de dezembro","25 de dezembro","31 de dezembro","6 de janeiro"],1],
["Quantas renas puxam o trenó do Papai Noel, contando o Rodolfo?",["7","8","9","12"],2],
["Qual cor se costuma vestir no Réveillon para simbolizar paz?",["Branco","Vermelho","Preto","Verde"],0],
["Qual alimento se come na virada para atrair dinheiro?",["Batata","Lentilha","Beterraba","Macarrão"],1],
["Em que cidade fica a famosa festa de Réveillon na Praia de Copacabana?",["Santos","Salvador","Rio de Janeiro","Recife"],2],
["Em que cidade nasceu Jesus, segundo a Bíblia?",["Belém","Nazaré","Jerusalém","Roma"],0],
["De que país vem o panetone?",["França","Portugal","Itália","Espanha"],2],
["Quais foram os presentes dos Reis Magos?",["Ouro, prata e bronze","Ouro, incenso e mirra","Mirra, trigo e vinho","Incenso, sal e ouro"],1]];
let me=null,tab='home',rid=null,rooms={},H={},U={},offs=[],G={},ST={},GS={},SV=new Set();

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
}
function homeV(){
 const n=new Date(),y=n.getFullYear(),d=t=>Math.max(0,Math.ceil((t-n)/864e5));
 const list=Object.entries(rooms).sort((a,b)=>(b[1].created||0)-(a[1].created||0)).map(([id,r])=>
  `<div class="card"><b>${esc(r.name)}</b><span><button data-a="go" data-id="${esc(id)}">${r.status==='done'?'Ver':'Entrar'}</button>${r.host===me.k||me.role==='admin'?`<button class="ghost" data-a="del" data-id="${esc(id)}">Apagar</button>`:''}</span>
  <small>${esc(GAMES[r.g]?.[0]||'')} — ${r.status==='done'?'encerrada':'aberta'}, ${Object.keys(r.players||{}).length} jogador(es), host ${esc(r.host)}${r.grp&&G[r.grp]?', grupo '+esc(G[r.grp].name):''}</small></div>`).join('');
 return `<div class="count">🎄 Natal em <b>${d(new Date(y,11,25))}</b> dia(s)<br>🎆 Ano Novo em <b>${d(new Date(y+1,0,1))}</b> dia(s)</div><h2>Salas</h2>`+(list||'<p class="mut">Nenhuma sala ainda. Escolha um jogo acima e crie a primeira.</p>');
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
 let h=`<button class="ghost" data-a="back">Voltar às salas</button><h2>${esc(r.name)}</h2>`;
 if(done)h+=`<div class="count">Partida encerrada: ${r.winner==='empate'?'deu empate!':'venceu <b>'+esc(P[r.winner]||r.winner)+'</b> 🏆'}</div>`;
 h+=kind==='placar'?placarV(P,s,done):kind==='quiz'?quizV(r,P,s,done):velhaV(P,s,done);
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
 return `<p class="mut">X: ${esc(P[s.x]||'—')} | O: ${esc(P[s.o]||'aguardando jogador')} | Vez de ${s.t}${mine?` (você é ${mine})`:' (você assiste)'}</p><div class="board">${[...b].map((c,i)=>`<button class="cell" data-a="cell" data-i="${i}" ${c!=='-'||done||!s.o||s.t!==mine?'disabled':''}>${c==='-'?'':c}</button>`).join('')}</div>`;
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
  case'new':{const g=$('#gsel').value,[lb,kind,goal]=GAMES[g],nm=prompt('Nome da sala:',lb.replace(/^\S+\s/,''));if(!nm)return;
   const s=kind==='placar'?{goal,st:GAMES[g][3]||null,pts:{[me.k]:0}}:kind==='quiz'?{q:0,pts:{[me.k]:0}}:{b:'---------',t:'X',x:me.k};
   const ref=db.ref('rooms').push();await ref.set({g,name:nm.slice(0,30),host:me.k,status:'open',created:TS,grp:$('#grp').value||null,players:{[me.k]:me.name},s});rid=ref.key;return render()}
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
  case'gnew':{const n=prompt('Nome do grupo:');if(n)return db.ref('groups').push().set({name:n.slice(0,30),owner:me.k,members:{[me.k]:true}});return}
  case'gin':return db.ref(`groups/${id}/members/${me.k}`).set(true);
  case'gout':return db.ref(`groups/${id}/members/${me.k}`).remove();
  case'goal':{const n=parseInt(prompt('Nova meta de pontos (0 = sem meta):',r.s.goal||0));if(!isNaN(n))return R().update({'s/goal':n});return}
  case'ban':return db.ref('users/'+k+'/banned').set(U[k].banned?null:true);
  case'role':return db.ref('users/'+k+'/role').set(U[k].role==='admin'?'player':'admin');
  case'cell':{const b=[...r.s.b],t=r.s.t;b[i]=t;
   const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(l=>l.every(j=>b[j]===t));
   return R().update({'s/b':b.join(''),'s/t':t==='X'?'O':'X',...(win?{status:'done',winner:me.k}:b.includes('-')?{}:{status:'done',winner:'empate'})})}
 }}catch(x){alert(x.message||x)}
});
