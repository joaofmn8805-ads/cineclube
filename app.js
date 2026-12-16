/* Cineclube — login, aprovação e catálogo (Firebase Auth + Firestore) */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut, updateProfile, validatePassword
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore, doc, getDoc, getDocs, collection, writeBatch, updateDoc, deleteDoc, addDoc, setDoc,
  serverTimestamp, query, where
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyA0_xlT2BHvIKhVVHUpMj2UZixNkyR2pKo',
  authDomain: 'cineclube-d11b4.firebaseapp.com',
  projectId: 'cineclube-d11b4',
  storageBucket: 'cineclube-d11b4.firebasestorage.app',
  messagingSenderId: '789705422460',
  appId: '1:789705422460:web:bd2bc9b544b16d477ebbf9'
});
const auth = getAuth(app);
auth.languageCode = 'pt-BR';
const db = getFirestore(app);

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const VISOES = ['#v-carregando', '#v-acesso', '#v-estado', '#v-site', '#v-admin'];
function mostrar(v) { VISOES.forEach(x => { $(x).hidden = x !== v; }); window.scrollTo(0, 0); }
function aviso(el, txt, ok = false) { el.hidden = !txt; el.textContent = txt || ''; el.classList.toggle('ok', ok); }
const RE_USUARIO = /^[a-z0-9_.]{3,20}$/;
const URL_SITE = location.origin + location.pathname;

const ERROS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-login-credentials': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Esse e-mail não é válido.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use "Entrar".',
  'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.',
  'auth/password-does-not-meet-requirements': 'A senha não cumpre todos os critérios.',
  'auth/weak-password': 'A senha não cumpre todos os critérios.',
  'auth/network-request-failed': 'Sem conexão. Verifique a internet.',
  'auth/user-disabled': 'Esta conta foi desativada.',
  'permission-denied': 'Sem permissão para isso.'
};
const erro = e => ERROS[e?.code] || 'Algo deu errado. Tente de novo.';

/* ---------- senha forte ---------- */
const REGRAS = {
  tam: s => s.length >= 10,
  mai: s => /[A-Z]/.test(s),
  min: s => /[a-z]/.test(s),
  num: s => /\d/.test(s),
  esp: s => /[^A-Za-z0-9]/.test(s)
};
function conferirSenha() {
  const s = $('#c-senha').value; let n = 0;
  document.querySelectorAll('#c-regras li').forEach(li => { const ok = REGRAS[li.dataset.r](s); li.classList.toggle('ok', ok); n += ok; });
  const m = $('#c-medidor'); m.style.width = (n * 20) + '%';
  m.style.background = n === 5 ? '#2e6b3a' : n >= 3 ? '#c98a3c' : 'var(--red)';
  return n === 5;
}
$('#c-senha').addEventListener('input', conferirSenha);
document.querySelectorAll('.ver').forEach(b => b.addEventListener('click', () => {
  const i = b.previousElementSibling; const ver = i.type === 'password';
  i.type = ver ? 'text' : 'password'; b.textContent = ver ? 'Ocultar' : 'Mostrar';
}));
$('#c-usuario').addEventListener('input', e => { e.target.value = e.target.value.toLowerCase().replace(/\s/g, ''); });

/* ---------- abas ---------- */
function aba(qual) {
  $('#aba-entrar').setAttribute('aria-selected', qual === 'entrar');
  $('#aba-criar').setAttribute('aria-selected', qual === 'criar');
  $('#f-entrar').hidden = qual !== 'entrar';
  $('#f-criar').hidden = qual !== 'criar';
  $('#f-esqueci').hidden = qual !== 'esqueci';
}
$('#aba-entrar').onclick = () => aba('entrar');
$('#aba-criar').onclick = () => aba('criar');
$('#esqueci').onclick = () => { $('#r-email').value = $('#e-email').value; aba('esqueci'); };
$('#voltar').onclick = () => aba('entrar');

function ocupado(form, sim) { form.querySelectorAll('button[type=submit]').forEach(b => { b.disabled = sim; }); }

/* ---------- entrar ---------- */
$('#f-entrar').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; aviso($('#e-msg'), '');
  const email = $('#e-email').value.trim(), senha = $('#e-senha').value;
  if (!email || !senha) return aviso($('#e-msg'), 'Preencha e-mail e senha.');
  ocupado(f, true);
  try { await signInWithEmailAndPassword(auth, email, senha); $('#e-senha').value = ''; }
  catch (er) { aviso($('#e-msg'), erro(er)); }
  ocupado(f, false);
});

/* ---------- esqueci a senha ---------- */
$('#f-esqueci').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; const email = $('#r-email').value.trim();
  if (!email) return aviso($('#r-msg'), 'Digite seu e-mail.');
  ocupado(f, true);
  try { await sendPasswordResetEmail(auth, email, { url: URL_SITE }); }
  catch (er) { if (er.code === 'auth/invalid-email') { ocupado(f, false); return aviso($('#r-msg'), erro(er)); } }
  aviso($('#r-msg'), 'Se houver uma conta com esse e-mail, o link chega em instantes. Veja também o spam.', true);
  ocupado(f, false);
});

/* ---------- criar conta ---------- */
let criando = false;
$('#f-criar').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; const msg = $('#c-msg'); aviso(msg, '');
  const nome = $('#c-nome').value.trim().replace(/\s+/g, ' ');
  const usuario = $('#c-usuario').value.trim();
  const email = $('#c-email').value.trim();
  const senha = $('#c-senha').value;
  if (nome.length < 2) return aviso(msg, 'Digite seu nome.');
  if (!RE_USUARIO.test(usuario)) return aviso(msg, 'O usuário deve ter de 3 a 20 caracteres: letras minúsculas, números, ponto ou _.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return aviso(msg, 'Digite um e-mail válido.');
  if (!conferirSenha()) return aviso(msg, 'A senha precisa cumprir todos os critérios da lista.');
  if (senha !== $('#c-senha2').value) return aviso(msg, 'As duas senhas não são iguais.');
  ocupado(f, true); criando = true;
  try {
    const st = await validatePassword(auth, senha);
    if (!st.isValid) throw { code: 'auth/password-does-not-meet-requirements' };
    if ((await getDoc(doc(db, 'nomes', usuario))).exists()) throw { code: 'usuario-em-uso' };
    const cred = await createUserWithEmailAndPassword(auth, email, senha);
    try {
      await updateProfile(cred.user, { displayName: nome });
      const b = writeBatch(db);
      b.set(doc(db, 'nomes', usuario), { uid: cred.user.uid });
      b.set(doc(db, 'usuarios', cred.user.uid), { nome, usuario, email: cred.user.email, status: 'confirmando', avisado: false, criado: serverTimestamp() });
      await b.commit();
    } catch (er2) {
      await cred.user.delete().catch(() => {});
      throw er2.code === 'permission-denied' ? { code: 'usuario-em-uso' } : er2;
    }
    await sendEmailVerification(cred.user, { url: URL_SITE });
    f.reset(); conferirSenha();
  } catch (er) {
    aviso(msg, er.code === 'usuario-em-uso' ? 'Esse usuário já existe. Escolha outro.' : erro(er));
  }
  criando = false; ocupado(f, false);
  if (auth.currentUser) rotear(auth.currentUser);
});

/* ---------- sair ---------- */
document.querySelectorAll('.sair').forEach(b => b.addEventListener('click', () => signOut(auth)));

/* ---------- telas de estado ---------- */
const ICONES = {
  email: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  relogio: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bloqueio: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/></svg>'
};
function estado(user, icone, tit, txt, acoes = []) {
  $('#s-quem').textContent = user.email;
  $('#s-icone').innerHTML = ICONES[icone];
  $('#s-tit').textContent = tit;
  $('#s-txt').textContent = txt;
  aviso($('#s-msg'), '');
  const box = $('#s-acoes'); box.innerHTML = '';
  acoes.forEach(([rotulo, fn, sec]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (sec ? ' sec' : ''); b.textContent = rotulo;
    b.onclick = async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } };
    box.appendChild(b);
  });
  mostrar('#v-estado');
}

/* ---------- roteamento por situação ---------- */
let perfil = null, ehAdmin = false;

async function rotear(user) {
  if (!user) { perfil = null; ehAdmin = false; aba('entrar'); mostrar('#v-acesso'); return; }
  if (criando) return;

  if (!user.emailVerified) {
    return estado(user, 'email', 'Confirme seu e-mail',
      'Enviamos um link de confirmação para ' + user.email + '. Abra o e-mail (veja também o spam), clique no link e depois volte aqui.',
      [['Já confirmei', async () => { await user.reload(); if (auth.currentUser.emailVerified) { await auth.currentUser.getIdToken(true); rotear(auth.currentUser); } else aviso($('#s-msg'), 'Ainda não aparece como confirmado. Clique no link do e-mail e tente de novo.'); }],
       ['Reenviar e-mail', async () => { try { await sendEmailVerification(user, { url: URL_SITE }); aviso($('#s-msg'), 'E-mail reenviado.', true); } catch (er) { aviso($('#s-msg'), erro(er)); } }, true]]);
  }

  ehAdmin = await testarAdmin();
  let snap;
  try { snap = await getDoc(doc(db, 'usuarios', user.uid)); } catch (er) { snap = null; }
  perfil = snap && snap.exists() ? snap.data() : null;

  if (perfil && perfil.status === 'confirmando') {
    try { await updateDoc(doc(db, 'usuarios', user.uid), { status: 'pendente' }); perfil.status = 'pendente'; }
    catch (er) { await user.getIdToken(true); try { await updateDoc(doc(db, 'usuarios', user.uid), { status: 'pendente' }); perfil.status = 'pendente'; } catch (e2) {} }
  }

  if (ehAdmin) return abrirSite(user);
  if (!perfil) {
    return estado(user, 'bloqueio', 'Cadastro incompleto', 'Não encontramos o seu cadastro. Saia e crie a conta de novo.', [['Sair', () => signOut(auth)]]);
  }
  if (perfil.status === 'aprovado') return abrirSite(user);
  if (perfil.status === 'recusado' || perfil.status === 'bloqueado') {
    return estado(user, 'bloqueio', 'Acesso não liberado', 'Seu pedido de acesso não foi aprovado. Se acha que é um engano, fale com quem te convidou.', [['Sair', () => signOut(auth), true]]);
  }
  return estado(user, 'relogio', 'Aguardando aprovação',
    'Seu e-mail foi confirmado e o pedido de acesso foi enviado, ' + (perfil.nome || '') + '. Assim que for aprovado, é só entrar de novo.',
    [['Verificar de novo', () => rotear(auth.currentUser)], ['Sair', () => signOut(auth), true]]);
}

async function testarAdmin() {
  try { await getDocs(query(collection(db, 'usuarios'), where('status', '==', 'pendente'))); return true; }
  catch (e) { return false; }
}

onAuthStateChanged(auth, u => { rotear(u); });
window.addEventListener('hashchange', () => { if (!$('#v-site').hidden || !$('#v-admin').hidden) abrirSite(auth.currentUser); });

/* ================= CATÁLOGO ================= */
let FILMES = [], filtro = 'todos', termo = '';
const ESTRELA = '<svg class="estrela" viewBox="0 0 24 24" aria-hidden="true"><polygon fill="#fff" points="12,1.5 14.9,8.6 22.5,8.9 16.6,13.8 18.6,21.2 12,17 5.4,21.2 7.4,13.8 1.5,8.9 9.1,8.6"/></svg>';
const PLAY = '<div class="play"><span><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#15130f"/></svg></span></div>';

async function carregarFilmes() {
  const s = await getDocs(collection(db, 'filmes'));
  FILMES = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999) || a.ano - b.ano);
  // Completa capa, coleção, áudio, destaque e legendas a partir da lista oficial, sem depender do botão do painel
  try {
    const { FILMES_INICIAIS } = await import('./filmes-iniciais.js?v=20261216');
    const base = new Map(FILMES_INICIAIS.map(f => [slug(f.titulo), f]));
    for (const f of FILMES) {
      const b = base.get(f.id); if (!b) continue;
      for (const k of ['capa', 'colecao', 'audio', 'revolucao', 'revOrdem']) if (!f[k] && b[k]) f[k] = b[k];
      if (f.destaque === undefined && b.destaque) f.destaque = true;
      if (b.fontes?.some(x => x.legenda) && !f.fontes?.some(x => x.legenda)) f.fontes = b.fontes;
    }
    // filmes novos da lista oficial que ainda não estão no banco também aparecem
    const ja = new Set(FILMES.map(f => f.id));
    FILMES_INICIAIS.forEach((f, i) => { const id = slug(f.titulo); if (!ja.has(id)) FILMES.push({ id, ...f, ordem: i, soLista: true }); });
  } catch (e) { /* segue com o que veio do banco */ }
}

async function abrirSite(user) {
  const nome = perfil?.nome || user.displayName || user.email;
  $('#t-quem').textContent = $('#a-quem').textContent = nome + (perfil?.usuario ? ' · @' + perfil.usuario : '');
  $('#t-admin').hidden = !ehAdmin;
  try { await carregarFilmes(); } catch (e) { FILMES = []; }
  if (ehAdmin && location.hash === '#admin') { mostrar('#v-admin'); return painel(); }
  mostrar('#v-site'); desenhar();
  if (ehAdmin) contarPendentes();
  if (location.hash && location.hash !== '#admin') { const i = FILMES.findIndex(f => '#' + slug(f.titulo) === location.hash); if (i >= 0) abrir(i); }
}

function linkEmbed(url) {
  if (!url) return '';
  let m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{20,})/);
  if (m) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
  m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0&hl=pt-BR&cc_lang_pref=pt-BR&cc_load_policy=1';
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return 'https://player.vimeo.com/video/' + m[1];
  return '';
}
const seguro = u => /^https:\/\//i.test(u || '') ? u : '';
const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const temGratis = f => !!(f.video || (f.fontes || []).length);
// Tipo de versão: áudio e legenda
const ehMudo = f => /^mudo$/i.test(f.audio || '');
const legCineclube = f => (f.fontes || []).some(x => x.legenda);
function versao(f) {
  if (ehMudo(f)) return 'Filme mudo · cartelas em português';
  const leg = legCineclube(f) ? 'Legenda em português feita pelo Cineclube' : (f.fontes || []).length ? 'Legenda em português' : '';
  return [f.audio ? 'Áudio: ' + f.audio : '', leg].filter(Boolean).join(' · ');
}
const seloVersao = f => ehMudo(f) ? 'Mudo' : legCineclube(f) ? 'Legenda Cineclube' : (f.fontes || []).length ? 'Legendado' : '';

// ===== Catálogo: destaque + fileiras por coleção =====
const REVOLUCOES = 'Revoluções no cinema';
const COLECOES = [
  [REVOLUCOES, 'Das greves de 1903 à Revolução Cubana: as revoluções contadas pelo cinema, em ordem histórica.'],
  ['Sergei Eisenstein', 'A obra do mestre da montagem soviética, do cinema mudo a Ivan, o Terrível.'],
  ['Cinema soviético', 'Clássicos de Pudovkin e Vertov sobre a Revolução e a construção do socialismo.'],
  ['Revolução Cubana · ficção', 'A luta contra Batista e a nova Cuba contadas em filmes de ficção.'],
  ['Revolução Cubana · documentários', 'Registros, ensaios e testemunhos da Revolução e da sua política internacional.']
];
const disponivel = f => !!(linkEmbed(f.video) || (f.fontes || []).some(x => linkEmbed(x.url)));
const colecaoDe = f => f.colecao || (f.tipo === 'Documentário' ? 'Documentários' : 'Outros filmes');
const naColecao = (f, n) => n === REVOLUCOES ? !!f.revolucao : colecaoDe(f) === n;
const ordemCol = n => (a, b) => n === REVOLUCOES ? (a.f.revOrdem ?? 99) - (b.f.revOrdem ?? 99) : 0;
const ytId = f => { for (const u of [f.video, ...(f.fontes || []).map(x => x.url)]) { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/); if (m) return m[1]; } return ''; };
const thumb = f => { const id = ytId(f); return id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : ''; };
// Capa oficial (pôster) > imagem do vídeo > cartaz tipográfico
function capaUrl(f) {
  const u = seguro(f.capa); if (!u) return '';
  const m = u.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/)(\w\/\w\w\/)([^/]+)$/);
  return m ? m[1] + 'thumb/' + m[2] + m[3] + '/500px-' + m[3] + (/\.(webm|tiff?)$/i.test(m[3]) ? '.jpg' : '') : u;
}
function card({ f, i }, revo = false) {
  const c = capaUrl(f), t = c ? '' : thumb(f), sv = seloVersao(f);
  return `<button type="button" class="card${c ? '' : ' semcapa'}" data-i="${i}" aria-label="${esc(f.titulo)}, ${esc(f.ano)}">
    <div class="img" style="--c1:${esc(f.cores?.[0] || '#1a1a1a')};--c2:${esc(f.cores?.[1] || '#5a1414')}">
      ${c ? `<img src="${esc(c)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="if(this.dataset.o!=='1'){this.dataset.o='1';this.src='${esc(seguro(f.capa))}'}else{this.remove()}">` : t ? `<img src="${esc(t)}" alt="" loading="lazy" class="still">` : ''}
      ${c ? '' : `<span class="cartaz"><small>${esc(f.ano)}</small><b>${esc(f.titulo)}</b><small>${esc(f.direcao)}</small></span>`}
      ${sv ? `<span class="tag${legCineclube(f) ? ' cine' : ''}">${esc(sv)}</span>` : ''}
    </div>
    <div class="nome">${esc(f.titulo)}</div>
    <div class="sub">${revo && f.revolucao ? `<span class="rev">${esc(f.revolucao)}</span>` : `${esc(f.direcao)} · ${esc(f.ano)}`}</div>
  </button>`;
}
function desenhar() {
  const todos = FILMES.map((f, i) => ({ f, i }));
  const ver = todos.filter(x => disponivel(x.f));
  const nomes = [...COLECOES.map(c => c[0]), ...new Set(todos.map(x => colecaoDe(x.f)).filter(n => !COLECOES.some(c => c[0] === n)))];
  const usadas = nomes.filter(n => todos.some(x => naColecao(x.f, n)));
  // abas de coleção
  $('#colecoes').innerHTML = ['Início', ...usadas].map(n => `<button type="button" data-c="${esc(n)}" aria-pressed="${filtro === n || (filtro === 'todos' && n === 'Início')}">${esc(n)}</button>`).join('');
  // destaque
  const d = (ver.find(x => x.f.destaque) || ver.find(x => legCineclube(x.f)) || ver[0]);
  const hero = $('#hero');
  if (d && (filtro === 'todos')) {
    const t = ytId(d.f);
    hero.hidden = false;
    hero.style.backgroundImage = t ? `url("https://i.ytimg.com/vi/${t}/maxresdefault.jpg"), url("https://i.ytimg.com/vi/${t}/hqdefault.jpg")` : '';
    hero.innerHTML = `<div class="dentro"><div class="rotulo">Em destaque · ${esc(colecaoDe(d.f))}</div><h2>${esc(d.f.titulo)}</h2>
      <div class="meta">${esc([d.f.ano, d.f.direcao, d.f.pais].filter(Boolean).join(' · '))}${versao(d.f) ? ' · ' + esc(versao(d.f)) : ''}</div>
      <p>${esc(d.f.sinopse)}</p>
      <div class="acoes"><button type="button" class="bt-ver" data-i="${d.i}">▶ Assistir</button><button type="button" class="bt-info" data-i="${d.i}">Sobre o filme</button></div></div>`;
  } else { hero.hidden = true; hero.innerHTML = ''; }
  // fileiras
  let html = '';
  const sem = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (termo) {
    hero.hidden = true; hero.innerHTML = '';
    const q = sem(termo);
    const l = todos.filter(x => [x.f.titulo, x.f.original, x.f.direcao, x.f.ano, x.f.pais, colecaoDe(x.f)].some(v => sem(v).includes(q))).sort((a, b) => disponivel(b.f) - disponivel(a.f));
    html = `<section class="fila"><h3>Resultados para “${esc(termo)}” <small>${l.length} ${l.length === 1 ? 'filme' : 'filmes'}</small></h3><div class="grade2">${l.map(card).join('')}</div></section>`;
    if (!l.length) html += '<p class="fdesc" style="padding:20px clamp(16px,4vw,56px)">Nenhum filme encontrado.</p>';
  } else if (filtro === 'todos') {
    for (const n of usadas) {
      const l = ver.filter(x => naColecao(x.f, n)).sort(ordemCol(n));
      if (!l.length) continue;
      const desc = (COLECOES.find(c => c[0] === n) || [])[1] || '';
      html += `<section class="fila"><h3>${esc(n)} <small>${l.length} ${l.length === 1 ? 'filme' : 'filmes'}</small></h3>${desc ? `<p class="fdesc">${esc(desc)}</p>` : ''}<div class="trilho">${l.map(x => card(x, n === REVOLUCOES)).join('')}</div></section>`;
    }
    const off = todos.filter(x => !disponivel(x.f));
    if (off.length) html += `<section class="fila off"><h3>Para debater <small>sem exibição gratuita por enquanto</small></h3><p class="fdesc">Filmes com ficha e perguntas de debate, mas sem uma versão gratuita e legal para assistir aqui.</p><div class="trilho">${off.map(card).join('')}</div></section>`;
  } else {
    const l = todos.filter(x => naColecao(x.f, filtro)).sort((a, b) => (disponivel(b.f) - disponivel(a.f)) || ordemCol(filtro)(a, b));
    const desc = (COLECOES.find(c => c[0] === filtro) || [])[1] || '';
    html = `<section class="fila"><h3>${esc(filtro)} <small>${l.length} ${l.length === 1 ? 'filme' : 'filmes'}</small></h3>${desc ? `<p class="fdesc">${esc(desc)}</p>` : ''}<div class="grade2">${l.map(x => card(x, filtro === REVOLUCOES)).join('')}</div></section>`;
  }
  $('#linhas').innerHTML = html || '<p class="fdesc" style="padding:40px 0">Nenhum filme aqui ainda.</p>';
}

function abrir(i) {
  const f = FILMES[i]; if (!f) return;
  const fontes = (f.fontes || []).filter(x => seguro(x.url));
  const tela = $('#tela'), av = $('#j-aviso');
  av.hidden = true; av.innerHTML = '';
  const proprio = linkEmbed(f.video);
  const ext = fontes.find(x => linkEmbed(x.url));
  if (proprio) {
    tela.innerHTML = `<iframe src="${esc(proprio)}" title="${esc(f.titulo)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  } else if (ext) {
    const legenda = ext.legenda && /^legendas\/[\w.-]+\.vtt$/.test(ext.legenda) && /youtube/.test(linkEmbed(ext.url)) ? ext.legenda : '';
    let src = linkEmbed(ext.url);
    if (legenda) src = src.replace('cc_load_policy=1', 'cc_load_policy=0&enablejsapi=1&fs=0&origin=' + encodeURIComponent(location.origin));
    tela.innerHTML = `<iframe id="tela-player" src="${esc(src)}" title="${esc(f.titulo)} — ${esc(ext.site)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    if (legenda) legendaPropria(tela, legenda);
    av.innerHTML = `<span>Este vídeo é de outro site: <b>${esc(ext.site)}</b> (${esc(dominio(ext.url))}). O Cineclube só o exibe aqui.</span><a href="${esc(ext.url)}" target="_blank" rel="noopener noreferrer">Ver no site original ↗</a>`;
    av.hidden = false;
  } else if (fontes.length) {
    const x = fontes[0];
    tela.innerHTML = `<div class="externo"><strong>${esc(f.titulo)}</strong>Disponível de graça em <b>${esc(x.site)}</b> (${esc(dominio(x.url))}).<br>Esse site não permite exibir o vídeo aqui dentro: ele vai abrir numa nova aba.<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Abrir em ${esc(x.site)} ↗</a></div>`;
  } else {
    tela.innerHTML = `<div class="semvideo"><strong>${esc(f.titulo)}</strong>Ainda não encontramos uma opção gratuita e legal para assistir este filme.</div>`;
  }
  $('#j-tit').textContent = f.titulo;
  $('#j-orig').textContent = f.original && f.original !== f.titulo ? f.original : '';
  $('#j-dados').textContent = [f.ano, f.direcao, f.pais, f.tipo].filter(Boolean).join(' · ');
  $('#j-versao').textContent = versao(f); $('#j-versao').hidden = !versao(f);
  $('#j-sinopse').textContent = f.sinopse || '';
  $('#j-ctx').textContent = f.contexto || '';
  $('#j-onde').innerHTML = fontes.length
    ? '<ul>' + fontes.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.site)} ↗</a><small>${esc(dominio(x.url))}${x.nota ? ' · ' + esc(x.nota) : ''}</small></li>`).join('') + '</ul>'
    : '<p class="nada">Nenhuma opção gratuita e legal encontrada no momento.</p>';
  $('#j-perg').innerHTML = (f.perguntas || []).map(p => '<li>' + esc(p) + '</li>').join('');
  $('#janela').showModal();
  $('#janela').scrollTop = 0;
  history.replaceState(null, '', '#' + slug(f.titulo));
}
// Legenda própria (tradução do Cineclube) sobre o player do YouTube
let apiYT;
function carregarApiYT() {
  if (!apiYT) apiYT = new Promise(ok => {
    if (window.YT && YT.Player) return ok();
    window.onYouTubeIframeAPIReady = () => ok();
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  });
  return apiYT;
}
const segs = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
function lerVtt(txt) {
  return txt.replace(/\r/g, '').split(/\n\n+/).map(b => {
    const m = b.match(/([\d:.]+)\s*-->\s*([\d:.]+)[^\n]*\n([\s\S]*)/);
    return m && { a: segs(m[1]), b: segs(m[2]), t: m[3].trim() };
  }).filter(Boolean);
}
async function legendaPropria(tela, arquivo) {
  const caixa = document.createElement('div'); caixa.className = 'leg'; tela.appendChild(caixa);
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'tela-fs'; bt.textContent = '⛶ Tela cheia'; bt.setAttribute('aria-label', 'Tela cheia com legenda');
  bt.onclick = () => document.fullscreenElement ? document.exitFullscreen() : tela.requestFullscreen?.();
  tela.appendChild(bt);
  let cues = [];
  try { cues = lerVtt(await (await fetch(arquivo)).text()); } catch (e) { return; }
  await carregarApiYT();
  const ifr = $('#tela-player'); if (!ifr || !document.contains(ifr)) return;
  const player = new YT.Player(ifr);
  // Sincronia quadro a quadro: o YouTube informa o tempo a cada ~250 ms;
  // entre um aviso e outro, o tempo é calculado pelo relógio do navegador.
  let ultimo = '', base = 0, baseEm = performance.now(), tocando = false, vel = 1;
  const ler = () => { if (!player.getCurrentTime) return; const t = player.getCurrentTime(); if (t !== base) { base = t; baseEm = performance.now(); } };
  player.addEventListener('onStateChange', e => { ler(); baseEm = performance.now(); tocando = e.data === 1; });
  player.addEventListener('onReady', () => { ler(); tocando = player.getPlayerState() === 1; vel = player.getPlaybackRate() || 1; });
  player.addEventListener('onPlaybackRateChange', e => { ler(); vel = e.data || 1; });
  const quadro = () => {
    if (!document.contains(caixa)) return;
    ler();
    const t = tocando ? base + (performance.now() - baseEm) / 1000 * vel : base;
    let c = null;
    for (const x of cues) { if (t < x.a) break; if (t < x.b) { c = x; break; } }
    const txt = c ? c.t : '';
    if (txt !== ultimo) { ultimo = txt; caixa.innerHTML = txt ? txt.split('\n').map(l => '<span>' + esc(l) + '</span>').join('<br>') : ''; }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

function fechar() { $('#janela').close(); }
function slug(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

$('#linhas').addEventListener('click', e => { const b = e.target.closest('.card'); if (b) abrir(+b.dataset.i); });
$('#hero').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) abrir(+b.dataset.i); });
$('#busca').addEventListener('input', e => { termo = e.target.value.trim(); desenhar(); if (termo) window.scrollTo({ top: 0 }); });
$('#t-logo').addEventListener('click', e => { e.preventDefault(); termo = ''; $('#busca').value = ''; filtro = 'todos'; desenhar(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
$('#bt-menu').addEventListener('click', e => { e.stopPropagation(); const l = $('#menu-lista'); l.hidden = !l.hidden; $('#bt-menu').setAttribute('aria-expanded', !l.hidden); });
document.addEventListener('click', e => { if (!e.target.closest('.menu')) { $('#menu-lista').hidden = true; $('#bt-menu').setAttribute('aria-expanded', 'false'); } });
$('#colecoes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  filtro = b.dataset.c === 'Início' ? 'todos' : b.dataset.c; termo = ''; $('#busca').value = '';
  desenhar(); window.scrollTo({ top: filtro === 'todos' ? 0 : $('#hero').hidden ? 0 : $('#hero').offsetHeight - 58 });
});
$('#fechar').addEventListener('click', fechar);
$('#janela').addEventListener('click', e => { if (e.target === e.currentTarget) fechar(); });
$('#janela').addEventListener('close', () => { $('#tela').innerHTML = ''; history.replaceState(null, '', location.pathname); });

/* ================= ADMINISTRAÇÃO ================= */
async function contarPendentes() {
  try {
    const s = await getDocs(query(collection(db, 'usuarios'), where('status', '==', 'pendente')));
    $('#t-cont').hidden = !s.size; $('#t-cont').textContent = s.size;
  } catch (e) {}
}

const dataBR = t => t?.toDate ? t.toDate().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

async function painel() {
  const s = await getDocs(collection(db, 'usuarios'));
  const todos = s.docs.map(d => ({ uid: d.id, ...d.data() }));
  const pessoa = u => `<div class="pess"><b>${esc(u.nome)} <span style="font-weight:400;color:var(--mut)">@${esc(u.usuario)}</span></b><small>${esc(u.email)}${u.criado ? ' · ' + esc(dataBR(u.criado)) : ''}</small></div>`;
  const bloco = (lista, botoes, vazio) => lista.length
    ? lista.map(u => `<div class="linha" data-uid="${esc(u.uid)}">${pessoa(u)}<div class="acoes">${botoes}</div></div>`).join('')
    : `<div class="vazio">${vazio}</div>`;
  const pend = todos.filter(u => u.status === 'pendente');
  $('#a-pend').innerHTML = bloco(pend, '<button type="button" class="sim" data-a="aprovado">Aprovar</button><button type="button" class="nao" data-a="recusado">Recusar</button>', 'Nenhum pedido aguardando.');
  $('#a-aprov').innerHTML = bloco(todos.filter(u => u.status === 'aprovado'), '<button type="button" class="nao" data-a="bloqueado">Tirar acesso</button>', 'Ninguém aprovado ainda.');
  $('#a-rec').innerHTML = bloco(todos.filter(u => u.status === 'recusado' || u.status === 'bloqueado'), '<button type="button" class="sim" data-a="aprovado">Aprovar</button>', 'Nenhum.');
  const conf = todos.filter(u => u.status === 'confirmando').length;
  if (conf) $('#a-pend').insertAdjacentHTML('beforeend', `<div class="vazio">${conf} ${conf === 1 ? 'pessoa criou a conta mas ainda não confirmou' : 'pessoas criaram a conta mas ainda não confirmaram'} o e-mail.</div>`);
  $('#a-filmes').innerHTML = FILMES.length
    ? FILMES.map((f, i) => `<div class="linha"><div class="pess"><b>${esc(f.titulo)}</b><small>${esc(f.ano)} · ${esc(f.tipo)}${temGratis(f) ? ' · grátis para ver' : ''}</small></div><div class="acoes"><button type="button" data-ed="${i}">Editar</button><button type="button" class="nao" data-del="${i}">Excluir</button></div></div>`).join('')
    : '<div class="vazio">Nenhum filme no banco ainda.</div>';
  $('#a-semente').hidden = false;
  $('#t-cont').hidden = !pend.length; $('#t-cont').textContent = pend.length;
}

document.querySelectorAll('#a-pend, #a-aprov, #a-rec').forEach(box => box.addEventListener('click', async e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const uid = b.closest('.linha').dataset.uid; b.disabled = true;
  try { await updateDoc(doc(db, 'usuarios', uid), { status: b.dataset.a, decidido: serverTimestamp() }); }
  catch (er) { alertaPainel(erro(er)); }
  painel();
}));
function alertaPainel(t) { aviso($('#a-fmsg'), t); $('#a-form').hidden = false; }

/* filmes */
let editando = null;
const form = $('#a-form');
$('#a-novo').onclick = () => { editando = null; form.reset(); aviso($('#a-fmsg'), ''); form.hidden = false; form.scrollIntoView({ behavior: 'smooth' }); };
$('#a-cancel').onclick = () => { form.hidden = true; };
$('#a-filmes').addEventListener('click', async e => {
  const ed = e.target.closest('[data-ed]'), del = e.target.closest('[data-del]');
  if (ed) {
    const f = FILMES[+ed.dataset.ed]; editando = f.id; aviso($('#a-fmsg'), '');
    for (const k of ['titulo', 'original', 'ano', 'tipo', 'colecao', 'capa', 'direcao', 'pais', 'audio', 'sinopse', 'contexto', 'video']) form.elements[k].value = f[k] ?? '';
    form.elements.c1.value = f.cores?.[0] || '#2a2a2a'; form.elements.c2.value = f.cores?.[1] || '#8c1c13';
    form.elements.perguntas.value = (f.perguntas || []).join('\n');
    form.elements.fontes.value = (f.fontes || []).map(x => [x.site, x.url, x.nota || ''].concat(x.legenda ? [x.legenda] : []).join(' | ').replace(/ \| $/, '')).join('\n');
    form.hidden = false; form.scrollIntoView({ behavior: 'smooth' });
  }
  if (del) {
    const f = FILMES[+del.dataset.del];
    if (del.dataset.conf !== '1') { del.dataset.conf = '1'; del.textContent = 'Confirmar exclusão'; return; }
    await deleteDoc(doc(db, 'filmes', f.id)); await carregarFilmes(); painel();
  }
});
form.addEventListener('submit', async e => {
  e.preventDefault(); const el = form.elements;
  const fontes = el.fontes.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p[0] && p[1])
    .map(([site, url, nota, legenda]) => ({ site, url, nota: nota || '', ...(legenda ? { legenda } : {}) }));
  const ruim = fontes.find(x => !seguro(x.url));
  if (ruim) return aviso($('#a-fmsg'), 'O link de "' + ruim.site + '" precisa começar com https://');
  if (el.video.value && !linkEmbed(el.video.value)) return aviso($('#a-fmsg'), 'O vídeo próprio precisa ser um link do Google Drive, YouTube ou Vimeo.');
  const dados = {
    titulo: el.titulo.value.trim(), original: el.original.value.trim(), ano: +el.ano.value, tipo: el.tipo.value,
    direcao: el.direcao.value.trim(), pais: el.pais.value.trim(), audio: el.audio.value.trim(), colecao: el.colecao.value.trim(), capa: seguro(el.capa.value.trim()), cores: [el.c1.value, el.c2.value],
    sinopse: el.sinopse.value.trim(), contexto: el.contexto.value.trim(),
    perguntas: el.perguntas.value.split('\n').map(x => x.trim()).filter(Boolean),
    video: el.video.value.trim(), fontes
  };
  if (!dados.titulo || !dados.ano) return aviso($('#a-fmsg'), 'Preencha pelo menos título e ano.');
  try {
    if (editando) await setDoc(doc(db, 'filmes', editando), dados, { merge: true });
    else await addDoc(collection(db, 'filmes'), { ...dados, ordem: FILMES.length });
    form.hidden = true; await carregarFilmes(); painel();
  } catch (er) { aviso($('#a-fmsg'), erro(er)); }
});
$('#a-semente').onclick = async () => {
  $('#a-semente').disabled = true;
  const { FILMES_INICIAIS } = await import('./filmes-iniciais.js?v=20261216');
  const b = writeBatch(db);
  const ja = new Set(FILMES.map(f => f.id));
  // Novos: entram inteiros. Já existentes: só atualiza capa, coleção, áudio e fontes (legendas), sem mexer no resto.
  FILMES_INICIAIS.forEach((f, i) => { const r = doc(db, 'filmes', slug(f.titulo)); if (!ja.has(r.id)) b.set(r, { ...f, ordem: i }); else b.set(r, { audio: f.audio || '', colecao: f.colecao || '', destaque: !!f.destaque, capa: f.capa || '', revolucao: f.revolucao || '', revOrdem: f.revOrdem ?? 99, fontes: f.fontes || [] }, { merge: true }); });
  try { await b.commit(); } catch (er) { alertaPainel(erro(er)); }
  $('#a-semente').disabled = false; await carregarFilmes(); painel();
};
