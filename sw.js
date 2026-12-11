'use strict';
/* =========================================================
   SÍTIO SANTA IZABEL — FRONT-END
   Cada tela é uma "definição" (lista de campos). O motor lá embaixo
   monta o formulário, valida, guarda no aparelho e envia quando há sinal.
   ========================================================= */

const APP_VERSAO = 'v48';   // aparece no rodapé do menu; confira se o celular já está com a versão nova
const API_URL = 'https://script.google.com/macros/s/AKfycbyw4HO_475NOJORwUuEhiIBXO7shuDChGk_uJQwL5vNMvywh2l0CYu2Odu-kIxb79rg/exec';

const RESP = ['OCIMAR DONIZETE ZANIBONI', 'VALDECIR APARECIDO LUCAS LEITE'];
const UNID = ['L', 'KG', 'ML', 'G', 'UN'];
const MAQ_MANUAL = ['TR05', 'TR10'];
const MAQUINAS = ['TR05', 'TR10', 'TR20 MASSEY GERGUSON 4275 - TRAÇADO 4X4', 'TR21 MASSEY GERGUSON 4275 - SIMPLES', 'TR22 NEW HOLLAND TL 5.80'];
const LISTAS_BASE = { maquinas: MAQUINAS, monitores: ['LUCAS MILHOSSI'], destinos: ['FRUTATA', 'PRITAM'], expedidores: [...RESP, 'LUCAS MILHOSSI'] };
const OK_TXT = 'Concluído (Limpo)', PEND_TXT = 'Pendente (Precisa de limpeza)';

const EPI_TXT = 'OBRIGATÓRIO: Calçado de segurança, óculos de segurança, luva anticorte, luva impermeável, máscara pesticida, boné árabe, mangote, protetor solar, perneira, luva química, vestimenta agente químicos, protetor auricular concha e protetor auricular.';
const DESCARTE_TXT = 'Siga o protocolo legal: realize a tríplice lavagem imediatamente após o uso, perfure o fundo da embalagem plástica, armazene temporariamente em local seguro e devolva no posto autorizado indicado na sua nota fiscal dentro do prazo de até 1 ano.';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
const pad2 = n => String(n).padStart(2, '0');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const hhmm = () => { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const agora = () => { const d = new Date(); return `${hoje()}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const numero = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? null : n; };
const fmt = (n, d = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: d });
const fmtData = iso => { const m = String(iso || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const minutos = hhmm => { const p = String(hhmm || '').split(':'); return p.length < 2 ? null : (+p[0]) * 60 + (+p[1]); };

let toastTimer;
function toast(msg, tipo) {
  const t = $('#toast'); t.textContent = msg; t.className = 'on' + (tipo === 'erro' ? ' erro' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, 3200);
}

/* ---------- ícones (embutidos, funcionam sem internet) ---------- */
const ICONES = {
  'flask': '<path d="M9 3h6M10 3v6l-5.5 9.8A1.6 1.6 0 0 0 5.9 21h12.2a1.6 1.6 0 0 0 1.4-2.2L14 9V3M7.8 14.5h8.4"/>',
  'gauge': '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.2"/>',
  'drop': '<path d="M12 3c3.6 4.3 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.4 7.3 12 3z"/>',
  'cloud-rain': '<path d="M7 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 7.6 3.9 3.9 0 0 1 17 15"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  'shield-check': '<path d="M12 3l7 3v5.5c0 4.3-3 7.7-7 9.5-4-1.8-7-5.2-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  'gas-pump': '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 21h12M7 8h6v3.5H7z"/><path d="M15 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-2.5-2.5"/>',
  'truck': '<path d="M2 6.5h11v10H2zM13 9.5h4.2L20.5 13v3.5H13"/><circle cx="6.5" cy="18.5" r="1.8"/><circle cx="16.5" cy="18.5" r="1.8"/>',
  'broom': '<path d="M14.5 3.5l6 6M13 5l6 6-3 2.5-5.5-5.5zM10.5 11l3 3c-1 4.2-4.2 6.5-8.5 6.5 0-4.3 2.3-7.5 5.5-9.5z"/>',
  'sparkle': '<path d="M11 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/><path d="M19 16v4M17 18h4"/>',
  'package': '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  'camera': '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  'image': '<path d="M4 5h16v14H4z"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="9" cy="9.5" r="1"/>',
  'bug': '<path d="M12 8c-2.2 0-4 1.8-4 4v2a4 4 0 0 0 8 0v-2c0-2.2-1.8-4-4-4z"/><path d="M9.5 5.5L11 8M14.5 5.5L13 8M4 12h4M16 12h4M5 18l3-2M19 18l-3-2M5 7l3 2M19 7l-3 2"/>',
  'target': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  'send': '<path d="M7 17L17 7M8 7h9v9"/>',
  'clipboard': '<path d="M9 4h6v3H9zM7 5.5H5.5v15h13v-15H17"/><path d="M9 12h6M9 16h4"/>',
  'list-check': '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  'tractor': '<circle cx="7" cy="16.5" r="3.6"/><circle cx="18.6" cy="17.6" r="2.2"/><path d="M3.5 13V8h5.4l1.8 4.3H16V6h2.2v9.4"/><path d="M10.6 16.5h5.8"/>',
  'tensiometro': '<circle cx="12" cy="7.5" r="4.5"/><path d="M12 7.5l2.2-1.8"/><path d="M12 12v8.5M10 20.5h4"/><path d="M9.2 16h2.8"/>',
  'map': '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/>',
  'caret': '<path d="M9 6l6 6-6 6"/>',
  'boxes': '<path d="M3 13h8v8H3zM13 13h8v8h-8zM8 3h8v8H8z"/>',
  'book': '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7h6"/>',
  'file': '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'
};
function ico(nome) {
  const s = document.createElement('span'); s.className = 'ico';
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ''}</svg>`;
  return s;
}

/* ---------- estado e armazenamento ---------- */
const S = {
  codigo: localStorage.getItem('sitio_codigo') || '', nome: localStorage.getItem('sitio_nome') || '', perfil: localStorage.getItem('sitio_perfil') || 'todos',
  dados: { produtos: [], classes: [], listas: {}, estado: { hidro: {}, hidrorep: {}, abast: {} }, ultimos: {}, estoque: [], entradasSemNota: [] }
};

// fila de envios no IndexedDB (aguenta fotos e assinaturas, ao contrário do localStorage)
const DB = (() => {
  let p;
  const abrir = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('sitio-santa-izabel', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fila', { keyPath: 'id_transacao' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (modo, fn) => {
    const db = await abrir();
    return new Promise((res, rej) => {
      const t = db.transaction('fila', modo); const rq = fn(t.objectStore('fila'));
      t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error);
    });
  };
  return { put: o => tx('readwrite', s => s.put(o)), del: k => tx('readwrite', s => s.delete(k)), todos: () => tx('readonly', s => s.getAll()) };
})();

// Todo pedido tem prazo. Sem isso, um sinal que "pendura" deixaria o envio travado para sempre.
async function fetchJSON(url, opts) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 90000);
  try { const r = await fetch(url, { ...opts, signal: ctl.signal }); return await r.json(); }
  finally { clearTimeout(t); }
}
const api = body => fetchJSON(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, codigo: S.codigo }) });
const apiGet = params => fetchJSON(API_URL + '?' + new URLSearchParams({ ...params, codigo: S.codigo }));

/* ---------- guardar no aparelho ---------- */
async function guardar(item) {
  try { await DB.put(item); return true; }
  catch (e) { toast('Não consegui guardar no aparelho. Não saia da tela e tente de novo.', 'erro'); return false; }
}
const lerEnviados = () => { try { return JSON.parse(localStorage.getItem('sitio_enviados')) || []; } catch (e) { return []; } };
function lembrarEnviado(item) {
  const l = lerEnviados(); l.unshift({ titulo: item.titulo, criado: item.criado, enviado: Date.now(), fp: item.fp });
  try { localStorage.setItem('sitio_enviados', JSON.stringify(l.slice(0, 60))); } catch (e) {}
}
// "impressão digital" do lançamento (sem hora, assinatura e foto) para avisar quando alguém salva o mesmo duas vezes
function impressao(modulo, dados) {
  const txt = modulo + JSON.stringify(dados, (k, v) => (k === 'assinatura' || k === 'foto' || k === 'datahora' || k.startsWith('__')) ? undefined : v);
  let h = 5381; for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0;
  return modulo + ':' + h;
}
async function jaTemIgual(fp) {
  if ((await DB.todos()).some(i => i.fp === fp && i.status !== 'erro')) return true;
  return lerEnviados().some(e => e.fp === fp && Date.now() - e.enviado < 15 * 60 * 1000);
}

/* ---------- sincronização ----------
   Regras que garantem que nada se perde nem duplica:
   1. O lançamento só sai do aparelho depois que o servidor responde "sucesso".
   2. Cada lançamento tem um ID único. Se a resposta se perder no caminho, o reenvio usa o mesmo ID
      e o servidor responde "duplicado" em vez de gravar de novo.
   3. Erro do servidor (ex.: horímetro menor) não apaga nada: o lançamento fica em "Envios" para corrigir ou descartar.
   4. Falha de rede ou instabilidade do Google: tenta de novo sozinho, sem marcar erro. */
let sincronizando = false, ultimaAtualizacao = 0;
async function sincronizar(forcarDados) {
  if (sincronizando || !navigator.onLine) return;
  sincronizando = true;
  let enviou = false;
  try {
    const fila = (await DB.todos()).filter(i => i.status !== 'erro').sort((a, b) => a.criado - b.criado);
    for (const item of fila) {
      let r;
      try { r = await api({ ...item.payload }); } catch (e) { break; }   // sem sinal ou resposta ruim: tenta depois
      if (r.sucesso) { lembrarEnviado(item); await DB.del(item.id_transacao); enviou = true; }
      else if (r.codigo === 'AUTH') { pedirAcesso('Seu acesso foi encerrado. Entre com usuário e senha. O que você já lançou continua guardado no celular.'); break; }
      else if (r.codigo === 'TEMP') break;
      else { item.status = 'erro'; item.erro = r.erro || 'Erro desconhecido'; await DB.put(item); }
    }
    // A lista de produtos/estoque pesa no Google (abre várias planilhas): só atualiza depois de enviar algo, ao abrir o app ou a cada 10 min.
    if (enviou || forcarDados === true || Date.now() - ultimaAtualizacao > 10 * 60 * 1000) await atualizarDados();
  } finally { sincronizando = false; await renderStatus(); }
}

async function atualizarDados() {
  try {
    if ((await DB.todos()).some(i => i.status !== 'erro')) return;   // com envios pendentes, não troca a lista local
    const r = await apiGet({ acao: 'dados' });
    if (r.codigo === 'AUTH') { pedirAcesso('Seu acesso foi encerrado. Entre com usuário e senha.'); return; }
    if (r.sucesso) { S.dados = r; S.dadosFrescos = true; if (r.perfil) { S.perfil = r.perfil; localStorage.setItem('sitio_perfil', S.perfil); } await descontarFilaReceitas(S.dados.receitas); S.dados.lavagens = await ajustarLavagensComFila(S.dados.lavagens || []); S.dados.diesel = await dieselComFila(S.dados.diesel); S.dados.chegadas = await ajustarChegadasComFila(S.dados.chegadas || []); ultimaAtualizacao = Date.now(); limparProdTmp(); localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); montarMenu(); verificarAvisoReceitas(); verificarAvisoHidrometro(); }
  } catch (e) { /* sem sinal: segue com o que já está guardado */ }
}

async function renderStatus() {
  const b = $('#status-sync'); if (!b) return;
  const todos = await DB.todos(), erros = todos.filter(i => i.status === 'erro').length, esperando = todos.length - erros;
  let cls = 'ok', txt = 'Tudo enviado', sub = 'Os lançamentos já estão na planilha';
  if (erros) { cls = 'erro'; txt = `${erros} lançamento(s) com erro`; sub = 'Toque para ver e corrigir'; }
  else if (esperando) {
    cls = 'aviso';
    txt = navigator.onLine ? `Enviando ${esperando} lançamento(s)…` : `${esperando} guardado(s) no celular`;
    sub = navigator.onLine ? 'Aguardando a confirmação da planilha' : 'Ainda NÃO enviado. Envia sozinho quando tiver internet';
  }
  b.className = 'painel ' + cls;
  b.replaceChildren(el('span', { class: 'dot' }), el('span', { class: 'txt' }, el('b', {}, txt), el('small', {}, sub)), ico('caret'));
}

/* ---------- acesso ---------- */
function pedirAcesso(msg) {
  S.codigo = ''; S.nome = '';
  localStorage.removeItem('sitio_codigo'); localStorage.removeItem('sitio_nome'); localStorage.removeItem('sitio_perfil'); S.perfil = 'todos';
  mostrar('tela-acesso');
  const m = $('#acesso-msg'); m.textContent = msg || ''; m.hidden = !msg;
  setTimeout(() => { const i = $('#campo-usuario'); if (i) i.focus(); }, 100);
}
async function entrarComCodigo() {   // usuário e senha
  const cu = $('#campo-usuario'), cs = $('#campo-senha'), m = $('#acesso-msg'), btn = $('#btn-acesso');
  const usuario = cu.value.trim(), senha = cs.value;
  m.hidden = true;
  if (!usuario || !senha) { m.textContent = 'Digite o usuário e a senha.'; m.hidden = false; return; }
  btn.disabled = true; btn.textContent = 'Conferindo…';
  try {
    const r = await fetchJSON(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao: 'login', usuario, senha }) });
    if (!r.sucesso) throw new Error(r.erro || 'Não foi possível entrar.');
    S.codigo = r.codigo; S.nome = r.nome || ''; S.perfil = r.perfil || 'todos';
    localStorage.setItem('sitio_codigo', S.codigo); localStorage.setItem('sitio_nome', S.nome); localStorage.setItem('sitio_perfil', S.perfil);
    cs.value = '';
    iniciarApp();
  } catch (e) {
    S.codigo = '';
    m.textContent = /fetch|Failed|abort|JSON/i.test(e.message) ? 'Sem internet. Para entrar é preciso estar conectado.' : e.message;
    m.hidden = false;
  }
  btn.disabled = false; btn.textContent = 'Entrar';
}
// troca de senha (rodapé do menu)
function abrirTrocaSenha() {
  if (!String(S.codigo).startsWith('S:')) return toast('Saia e entre com usuário e senha para poder trocar a senha.', 'erro');
  const fundo = el('div', { class: 'modal-rec' });
  const atual = el('input', { type: 'password', autocomplete: 'current-password' }), nova = el('input', { type: 'password', autocomplete: 'new-password' }), conf = el('input', { type: 'password', autocomplete: 'new-password' });
  const msg = el('p', { class: 'erro-msg', hidden: true });
  const ok = el('button', { type: 'button', class: 'btn' }, 'Trocar a senha');
  ok.onclick = async () => {
    msg.hidden = true;
    if (nova.value.length < 4) { msg.textContent = 'A senha nova precisa ter pelo menos 4 caracteres.'; msg.hidden = false; return; }
    if (nova.value !== conf.value) { msg.textContent = 'A confirmação não é igual à senha nova.'; msg.hidden = false; return; }
    ok.disabled = true;
    try {
      const r = await api({ acao: 'trocar_senha', atual: atual.value, nova: nova.value });
      if (!r.sucesso) throw new Error(r.erro || 'Não foi possível trocar a senha.');
      fundo.remove(); toast('Senha trocada ✔');
    } catch (e) { msg.textContent = /fetch|Failed|abort/i.test(e.message) ? 'Sem internet agora.' : e.message; msg.hidden = false; ok.disabled = false; }
  };
  fundo.append(el('div', { class: 'cx' }, el('h2', {}, 'Trocar a senha'),
    el('label', { class: 'rot' }, 'Senha atual'), atual, el('label', { class: 'rot', style: 'margin-top:10px' }, 'Senha nova'), nova,
    el('label', { class: 'rot', style: 'margin-top:10px' }, 'Repita a senha nova'), conf, msg, ok,
    el('button', { type: 'button', class: 'btn sec', onclick: () => fundo.remove() }, 'Cancelar')));
  document.body.append(fundo); atual.focus();
}
// Baixa de novo as listas da planilha (produtos, motoristas, etc.). Só roda sem envios esperando, para não apagar o que ainda não foi enviado.
async function atualizarListas() {
  if (!navigator.onLine) return toast('Sem internet agora.', 'erro');
  if ((await DB.todos()).some(i => i.status !== 'erro')) return toast('Há lançamentos esperando envio. Deixe enviar e depois atualize.', 'erro');
  await atualizarDados(); toast('Listas atualizadas ✔');
}
function sairDoAparelho() {
  if (!confirm('Sair deste aparelho? Você vai precisar digitar o usuário e a senha de novo. O que ainda não foi enviado continua guardado.')) return;
  pedirAcesso();
}

/* ---------- telas ---------- */
function mostrar(id) {
  S.tela = id; S.emFormulario = false;   // montarForm marca de novo quando abre um formulário
  document.querySelectorAll('.tela').forEach(t => { t.hidden = t.id !== id; });
  window.scrollTo(0, 0);
  if (typeof renderAlertaReceitas === 'function') renderAlertaReceitas();
}
function irMenu() { mostrar('tela-menu'); montarMenu(); renderStatus(); }   // refaz o menu: os avisos (receitas, lavagem) mudam enquanto o app está aberto

function iniciarApp() {
  if (!S.codigo) { pedirAcesso(); return; }
  try { const c = JSON.parse(localStorage.getItem('sitio_dados')); if (c) S.dados = c; } catch (e) {}
  montarMenu(); irMenu();
  sincronizar(true);
  atualizarReceitas();
  setTimeout(() => { verificarAvisoReceitas(); verificarAvisoHidrometro(); }, 400);   // avisos que já estavam guardados no aparelho
}

/* =========================================================
   DEFINIÇÃO DAS TELAS
   t: text | number | date | datetime | time | textarea | select | multi | grupo | produtos | assinatura | foto | info | secao
   Todo campo é obrigatório, exceto com opt:true.  ro:true = só leitura.  def = valor inicial.
   showIf(V, store) mostra/esconde.  outro:true acrescenta "Outro (digitar)".  persist:'lista' guarda o "Outro" para a próxima vez.
   ========================================================= */
const TALHOES = ['TALHÃO 1', 'TALHÃO 2', 'TALHÃO 3', 'TALHÃO 4'];
const talhaoDe = up => String(up || '').split(',')[0].trim().toUpperCase();   // "TALHÃO 1, ÁREA A" -> "TALHÃO 1"
// Área e armadilhas de cada talhão (o servidor manda os mesmos valores; estes são o reserva sem sinal)
const TALHOES_INFO_PADRAO = { 'TALHÃO 1': { ha: 14.55, armadilhas: 2 }, 'TALHÃO 2': { ha: 8.13, armadilhas: 1 }, 'TALHÃO 3': { ha: 6.16, armadilhas: 1 }, 'TALHÃO 4': { ha: 12.52, armadilhas: 2 } };
const infoTalhao = up => ((S.dados && S.dados.talhoesInfo) || TALHOES_INFO_PADRAO)[talhaoDe(up)] || {};
const coordFixa = up => ((S.dados && S.dados.coordsBF) || {})[talhaoDe(up)];   // a 1ª coordenada capturada do talhão
const UPS_EXPEDICAO = ['TALHÃO 1, ÁREA A', 'TALHÃO 1, ÁREA B', 'TALHÃO 2', 'TALHÃO 3', 'TALHÃO 4'];   // só o talhão 1 tem área A e B
const HORARIOS_IRRIG = { 'TALHÃO 1': ['22:00', '06:00'], 'TALHÃO 2': ['22:00', '02:00'], 'TALHÃO 3': ['02:00', '04:00'] };   // o usuário pode editar; talhão 4 ainda sem horário
const UPS = ['TALHÃO 1, ÁREA A', 'TALHÃO 1, ÁREA B', 'TALHÃO 2, ÁREA A', 'TALHÃO 2, ÁREA B', 'TALHÃO 3, ÁREA A', 'TALHÃO 3, ÁREA B', 'TALHÃO 4, ÁREA A', 'TALHÃO 4, ÁREA B'];
const DESTINOS = {   // destinos padrão: preenchem cidade e CPF/CNPJ (que podem ser editados)
  FRUTATA: { cidade: 'Area Rural, SN - KM 19, Area Rural de Itapolis CEP 14907-899, Itapolis/SP', doc: '63.293.267/0001-34' },
  PRITAM: { cidade: 'AVENIDA PREFEITO TARQUINIO BELLENTANI, 2955, PQ INDUSTRIAL VICENTE NIGRO CEP 14900-000, Itapolis/SP', doc: '04.827.322/0002-40' }
};
const padraoDestino = (V, campo) => (DESTINOS[String(V.destino || '').trim().toUpperCase()] || {})[campo];
const somaCaixas = itens => Object.values(itens || {}).reduce((t, o) => t + (parseInt(o.qtd, 10) || 0), 0);

// ---- receita do técnico e aplicação ----
// pés de cada talhão (o servidor manda os valores do Code.gs; estes são o reserva para quando estiver sem sinal)
const PES_PADRAO = { 'TALHÃO 1': 7487, 'TALHÃO 2': 4167, 'TALHÃO 3': 2200, 'TALHÃO 4': 4460 };
const pesDe = t => ((S.dados && S.dados.pesTalhao) || PES_PADRAO)[t] || 0;
const TRATORES = ['TR05', 'TR10', 'TR20 MASSEY GERGUSON 4275 - TRAÇADO 4X4', 'TR21 MASSEY GERGUSON 4275 - SIMPLES', 'TR22 NEW HOLLAND TL 5.80'];
const APLICACOES_REC = ['PULVERIZAÇÃO', 'ADUBAÇÃO', 'HERBICIDA', 'DRENCH'];   // o manejo operacional é lançado só pelo aplicador
const METODOS_REC = {
  'PULVERIZAÇÃO': ['Turbo atomizador'], 'ADUBAÇÃO': ['Adubadeira mecanizada', 'Via água de irrigação'],
  'HERBICIDA': ['Barra de herbicida'], 'DRENCH': ['Máquina de drench']
};
const PRIORIDADES_REC = [
  { v: 'URGENTE', l: 'Urgente (imediato ou até 1 dia)' }, { v: 'ALTA', l: 'Alta prioridade (2 dias)' }, { v: 'MÉDIA', l: 'Média prioridade (3 dias)' },
  { v: 'BAIXA', l: 'Baixa prioridade (5 dias)' }, { v: 'MUITO BAIXA', l: 'Muito baixa prioridade (7 dias)' }, { v: 'PROGRAMADO', l: 'Programado (acima de 7 dias)' }];
const ORDEM_PRIO = ['URGENTE', 'ALTA', 'MÉDIA', 'BAIXA', 'MUITO BAIXA', 'PROGRAMADO'];
const rotuloPrio = p => ({ 'URGENTE': 'Urgente', 'ALTA': 'Alta prioridade', 'MÉDIA': 'Média prioridade', 'BAIXA': 'Baixa prioridade', 'MUITO BAIXA': 'Muito baixa', 'PROGRAMADO': 'Programado' }[p] || p);
const FASES_REC = ['1. Indução e Botão Floral', '2. Florescimento (Antese)', '3. Frutificação', '4. Maturação e Colheita'];
const PREVISOES_REC = ['Safra Principal (Jan - Mar)', 'Entressafra 1 (Abr - Jun)', 'Entressafra 2 (Jul - Set)', 'Tardia (Out - Dez)'];
const NAO_MANEJO = V => !!V.aplicacao;
const ehAdubacao = V => V.aplicacao === 'ADUBAÇÃO';
const JUSTIFICATIVAS_REC = ['Controle Preventivo (Calendário)', 'Controle de Pragas (Monitoramento)', 'Controle de Doenças Fúngicas/Bacterianas', 'Controle de Plantas Daninhas',
  'Adubação de Produção / Manutenção', 'Adubação de Estimulação (Floração)', 'Correção de Deficiência Nutricional', 'Recomendação Baseada em Análise de Solo/Folha', 'Controle do Greening'];
const PSI_COM_PRODUTO = /^(Sim|Repasse)/;   // controle com aplicação: pede produtos e quem aplicou
const faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const BF_EVENTO = V => !!V.evento && V.evento !== 'Não';   // instalação ou troca de feromônio
const resp = () => ({ k: 'resp', t: 'select', l: 'Responsável', opts: RESP });
const assin = () => ({ k: 'assinatura', t: 'assinatura', l: 'Assinatura' });
const parseDH = s => { const d = new Date(s); return isNaN(d) ? null : d; };

const MODULOS = [
  { id: 'mapa_bf', nome: 'Mapa das armadilhas', icone: 'ph-map', custom: () => abrirMapaBF() },

  { id: 'receita', nome: 'Visita técnica', icone: 'ph-clipboard',
    aposSalvar: V => avisoWhatsReceita(V, V.idReceita || ''),   // na edição, extraDados traz o idReceita
    campos: [
      { t: 'secao', l: 'Visita técnica' },
      { t: 'info', show: () => 'Agrônomo: Vinicius Soleira de Oliveira\nCultura: Lima Ácida · Variedade: Tahiti' },
      { k: 'datahora', t: 'datetime', l: 'Dia e hora da visita', now: true },
      { k: 'talhoes', t: 'multi', l: 'Talhão (pode escolher de 1 a 4)', opts: ['TALHÃO 1', 'TALHÃO 2', 'TALHÃO 3', 'TALHÃO 4'], subTitle: v => v,
        sub: [
          { k: 'avaliacao', t: 'textarea', l: 'Avaliação técnica (o que foi visto e o alvo)' },
          { k: 'fase', t: 'select', l: 'Fase fenológica', outro: true, opts: FASES_REC, showIf: NAO_MANEJO },
          { k: 'previsao', t: 'select', l: 'Previsão de colheita', opts: PREVISOES_REC, showIf: NAO_MANEJO }
        ] },
      { t: 'secao', l: 'Receita' },
      { k: 'aplicacao', t: 'select', l: 'Aplicação', opts: APLICACOES_REC },
      { k: 'tipo', t: 'select', l: 'Tipo', opcoesDe: V => V.aplicacao === 'ADUBAÇÃO' ? ['GRANULADA', 'FERTIRRIGAÇÃO'] : ['PREVENTIVA', 'CORRETIVA'], showIf: NAO_MANEJO },
      { k: 'areas', t: 'multi', l: 'Área (A, B ou as duas)', opts: ['A', 'B'] },
      { k: 'justificativa', t: 'select', l: 'Justificativa', outro: true, outroPrimeiro: true, opts: JUSTIFICATIVAS_REC },
      { k: 'cultura', t: 'text', l: 'Cultura', def: 'Lima Ácida', ro: true },
      { k: 'variedade', t: 'text', l: 'Variedade', def: 'Tahiti', ro: true },
      { t: 'info', show: () => 'O alvo da receita é o que você descreveu na avaliação técnica de cada talhão.' },
      { k: 'metodo', t: 'select', l: 'Método de aplicação', outro: true, opcoesDe: V => METODOS_REC[V.aplicacao] || [],
        padraoDe: V => ['PULVERIZAÇÃO', 'HERBICIDA', 'DRENCH'].includes(V.aplicacao) ? METODOS_REC[V.aplicacao][0] : undefined },
      // Na adubação estes campos começam como N/A (o técnico pode editar). Nas outras aplicações começam em branco (reentrada: 24 Horas, travada).
      { k: 'volume', t: 'select', l: 'Volume de calda', outro: true, opts: ['4000 Litros', '2000 Litros', '1000 Litros', '400 Litros', 'N/A'], showIf: NAO_MANEJO,
        chaveDe: V => V.aplicacao, padraoDe: V => ehAdubacao(V) ? 'N/A' : undefined },
      { k: 'ph', t: 'text', l: 'pH', decimal: true, numOuNA: true, showIf: NAO_MANEJO, preChave: V => V.aplicacao, pre: V => ehAdubacao(V) ? 'N/A' : '' },
      { k: 'vazao', t: 'text', l: 'Vazão (L/ha)', decimal: true, numOuNA: true, showIf: NAO_MANEJO, preChave: V => V.aplicacao, pre: V => ehAdubacao(V) ? 'N/A' : '' },
      { k: 'reentrada', t: 'text', l: 'Reentrada', showIf: NAO_MANEJO, preChave: V => V.aplicacao, pre: V => ehAdubacao(V) ? 'N/A' : '24 Horas', roDe: V => !ehAdubacao(V) },
      { k: 'carencia', t: 'select', l: 'Carência', opts: ['14 Dias', '7 Dias', '6 Dias', '5 Dias', '4 Dias', '3 Dias', '2 Dias', '1 Dia', 'N/A'], showIf: NAO_MANEJO,
        chaveDe: V => V.aplicacao, padraoDe: V => ehAdubacao(V) ? 'N/A' : undefined },
      { t: 'secao', l: 'Produtos', showIf: NAO_MANEJO },
      { k: 'produtos', t: 'produtos', modo: 'receita', l: 'Produtos (até 10)', showIf: NAO_MANEJO },
      { t: 'secao', l: 'Prioridade e assinatura' },
      { k: 'prioridade', t: 'select', l: 'Prioridade', opts: PRIORIDADES_REC },
      { k: 'dataProgramada', t: 'date', l: 'Data programada para aplicar', showIf: V => V.prioridade === 'PROGRAMADO' },
      { k: 'agronomo', t: 'text', l: 'Nome do agrônomo', def: 'Vinicius Soleira de Oliveira', ro: true },
      { k: 'assinatura', t: 'assinatura', l: 'Assinatura do agrônomo' }
    ] },

  { id: 'receitas_abertas', nome: 'Receitas em aberto', icone: 'ph-list-check', custom: () => abrirReceitasAbertas() },
  { id: 'aplicar', nome: 'Aplicação (receitas)', icone: 'ph-flask', custom: () => abrirAplicar() },

  { id: 'manejo', nome: 'Manejo operacional', icone: 'ph-tractor',
    campos: [
      { t: 'secao', l: 'Manejo operacional' },
      { t: 'info', show: () => 'Informe a operação, os talhões e áreas e a data e hora da realização.' },
      { k: 'operacao', t: 'select', l: 'Operação', outro: true, opts: ['Roçada', 'Poda', 'Desbrota'] },
      { k: 'itens', t: 'multi', l: 'Talhões (pode marcar vários)', opts: ['TALHÃO 1', 'TALHÃO 2', 'TALHÃO 3', 'TALHÃO 4'], subTitle: v => v, sub: [
        { k: 'areas', t: 'multi', l: 'Áreas deste talhão', opts: ['A', 'B'], subTitle: v => 'Área ' + v,
          sub: [{ k: 'inicio', t: 'datetime', l: 'Data e hora da realização', now: true }] }
      ] },
      { t: 'secao', l: 'Fechamento' },
      { k: 'aplicador', t: 'select', l: 'Aplicador', opts: RESP },
      { k: 'assinatura', t: 'assinatura', l: 'Assinatura do aplicador' }
    ] },

  { id: 'hidrometro', nome: 'Hidrômetro', icone: 'ph-gauge',
    // a leitura do mês some do alerta assim que é salva (mesmo sem internet) e passa a ser a "leitura anterior"
    aoSalvar: V => {
      const E = S.dados.estado = S.dados.estado || {}; E.hidro = E.hidro || {};
      Object.keys(V.itens || {}).forEach(h => { E.hidro[h] = { data: String(V.datahora), leitura: numero(V.itens[h].leitura) }; });
      try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
      renderAlertaReceitas();
    },
    campos: [
      { k: 'datahora', t: 'datetime', l: 'Data e hora', now: true },
      { k: 'itens', t: 'multi', l: 'Hidrômetro', opts: [{ v: 'A', l: 'A - Poço 1' }, { v: 'B', l: 'B - Poço 2' }], subTitle: v => 'Hidrômetro ' + (ROTULO_HID[v] || v),
        sub: [
          { k: 'leitura', t: 'number', l: 'Leitura (m³)' },
          { t: 'info', show: (V, s, E) => {
            const p = (E.hidro || {})[s.__opt]; if (!p) return 'Primeira leitura deste hidrômetro.';
            const l = numero(s.leitura), base = `Leitura anterior: ${fmt(p.leitura)} m³ em ${fmtData(p.data)}`;
            if (l == null) return base;
            const cons = l - p.leitura, dias = ((parseDH(V.datahora) || new Date()) - new Date(p.data)) / 864e5;
            return `${base}\nConsumo: ${fmt(cons)} m³ · média por dia: ${fmt(cons / Math.max(1, dias))} m³` + (cons < 0 ? '\n⚠ A leitura está menor que a anterior. Confira.' : '');
          } }
        ] },
      resp(), assin()
    ] },

  { id: 'irrigacao', nome: 'Irrigação', icone: 'ph-drop',
    campos: [
      { k: 'datahora', t: 'datetime', l: 'Data e hora', now: true },
      { k: 'itens', t: 'multi', l: 'Área (pode escolher várias)', subTitle: v => v,
        opts: UPS,
        sub: [
          { k: 'inicio', t: 'time', l: 'Início (hora)', preChave: (V, s) => s.__opt, pre: (V, E, s) => (HORARIOS_IRRIG[talhaoDe(s.__opt)] || [])[0] || '' },
          { k: 'fim', t: 'time', l: 'Final (hora)', preChave: (V, s) => s.__opt, pre: (V, E, s) => (HORARIOS_IRRIG[talhaoDe(s.__opt)] || [])[1] || '' },
          { t: 'info', show: (V, s) => HORARIOS_IRRIG[talhaoDe(s.__opt)] ? 'Horário do talhão já preenchido. Pode editar.' : 'Horário deste talhão ainda não definido: digite o início e o final.' },
          { t: 'info', show: (V, s) => {
            const i = minutos(s.inicio), f = minutos(s.fim); if (i == null || f == null) return '';
            let d = f - i; if (d < 0) d += 1440; return `Tempo de irrigação: ${pad2(Math.floor(d / 60))}h${pad2(d % 60)}`;
          } }
        ] },
      resp(), assin()
    ] },

  { id: 'tensiometro', nome: 'Tensiômetro', icone: 'ph-tensiometro',
    // a leitura salva passa a ser a "leitura anterior" na hora (mesmo sem internet)
    aoSalvar: V => {
      const E = S.dados.estado = S.dados.estado || {}; E.tensio = E.tensio || {};
      Object.keys(V.itens || {}).forEach(t => [20, 40].forEach(p => { const l = normTensio(V.itens[t]['l' + p]); if (l != null) E.tensio[`${t}|${p}`] = { data: String(V.datahora), leitura: l }; }));
      try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
    },
    campos: [
      { t: 'info', show: () => 'Leia os dois tensiômetros de cada talhão (20 cm e 40 cm) e digite o que o ponteiro marca, em kPa.\nO mostrador vai de 0 a −100: pode digitar com ou sem o sinal de menos (20 vale −20).\nQuanto mais NEGATIVA a leitura, mais seco está o solo.' },
      { k: 'datahora', t: 'datetime', l: 'Data e hora da leitura', now: true },
      { k: 'itens', t: 'multi', l: 'Talhão (pode escolher vários)', opts: TALHOES, subTitle: v => v,
        sub: [
          { k: 'l20', t: 'number', l: 'Leitura de 20 cm (kPa)', maxAbs: 100 },
          { t: 'info', show: (V, s, E) => infoTensio(s, E, 20, 'l20') },
          { k: 'l40', t: 'number', l: 'Leitura de 40 cm (kPa)', maxAbs: 100 },
          { t: 'info', show: (V, s, E) => infoTensio(s, E, 40, 'l40') }
        ] },
      resp(), assin()
    ] },

  { id: 'pluviometro', nome: 'Pluviômetro', icone: 'ph-cloud-rain',
    campos: [{ k: 'datahora', t: 'datetime', l: 'Data e hora', now: true }, { k: 'leitura', t: 'number', l: 'Leitura (mm)' }, resp(), assin()] },

  { id: 'hidrorepelente', nome: 'Hidrorrepelente (lavagem EPI)', icone: 'ph-shield-check',
    validar: V => { const l = lavagemSel(V); return l && V.resp !== l.aplicador ? `A lavagem precisa ser de ${l.aplicador}, que fez a aplicação.` : null; },
    aoSalvar: V => { if (V.refExec) S.dados.lavagens = lavagens().filter(l => l.idExec !== V.refExec); if (V.resp) registrarLavagemLocal(V.resp, V.data); renderAlertaReceitas(); },
    campos: [
      // Depois de cada aplicação a lavagem é obrigatória: o app puxa o fim da aplicação (data, talhão e quem aplicou) e trava a data.
      { k: 'refExec', t: 'select', l: 'Aplicação que terminou (lavagem obrigatória)', opt: true, showIf: () => lavagens().length > 0,
        opts: () => lavagens().map(l => ({ v: l.idExec, l: rotuloLavagem(l) })),
        chaveDe: () => 'inicio', padraoDe: () => { const l = lavagensDoUsuario()[0] || lavagens()[0]; return l ? l.idExec : undefined; } },
      { t: 'info', show: V => { const l = lavagemSel(V); return l ? `Fim da aplicação: ${fmtData(l.data)} ${String(l.fim).slice(11, 16)}. A lavagem entra com esta data e com o mesmo aplicador.` : (lavagens().length ? 'Sem aplicação escolhida: lavagem avulsa, com a data que você informar.' : ''); } },
      { k: 'data', t: 'date', l: 'Data da lavagem', now: true, preChave: V => V.refExec, pre: V => { const l = lavagemSel(V); return l ? l.data : hoje(); }, roDe: V => !!lavagemSel(V) },
      { k: 'talhao', t: 'select', l: 'Talhão', opts: ['TALHÃO 1', 'TALHÃO 2', 'TALHÃO 3', 'TALHÃO 4'], chaveDe: V => V.refExec, padraoDe: V => (lavagemSel(V) || {}).talhao },
      { ...resp(), chaveDe: V => V.refExec, padraoDe: V => (lavagemSel(V) || {}).aplicador },
      { t: 'info', show: (V, s, E) => {
        if (!V.resp) return ''; const p = proximaLavagemJS((E.hidrorep || {})[V.resp], V.data);
        return `Será registrado: ${p.conjunto} · lavagem nº ${p.n}${p.mesmoDia ? ' (mesmo dia da última lavagem: mesma roupa)' : ''}`;
      } },
      assin()
    ] },

  { id: 'abastecimento', nome: 'Abastecimento', icone: 'ph-gas-pump',
    aoSalvar: V => ajustarDieselLocal('saida', V.litros, V.data),
    campos: [
      { k: 'data', t: 'date', l: 'Data', now: true },
      { k: 'maquina', t: 'select', l: 'Máquina', opts: 'maquinas', outro: true, persist: 'maquinas' },
      { k: 'horIni', t: 'number', l: 'Horímetro inicial',
        dyn: (V, E) => {
          const m = V.maquina, ult = (E.abast || {})[m], manual = !m || MAQ_MANUAL.includes(m) || ult == null;
          return { ro: !manual, auto: !manual, value: manual ? '' : ult };
        } },
      { k: 'horFim', t: 'number', l: 'Horímetro final' },
      { k: 'litros', t: 'number', l: 'Litros' },
      { t: 'info', show: V => {
        const i = numero(V.horIni), f = numero(V.horFim), l = numero(V.litros);
        if (i == null || f == null || l == null) return '';
        if (f < i) return '⚠ O horímetro final não pode ser menor que o inicial.';
        return f - i > 0 ? `Média: ${fmt(l / (f - i))} L/h` : 'Média: 0 L/h';
      } },
      resp(), assin()
    ],
    validar: V => { const i = numero(V.horIni), f = numero(V.horFim); if (i != null && f != null && f < i) return 'O horímetro final não pode ser menor que o inicial.'; } },

  { id: 'diesel', nome: 'Chegada de diesel', icone: 'ph-truck',
    aoSalvar: V => ajustarDieselLocal('entrada', V.litros, V.data),
    campos: [{ k: 'data', t: 'date', l: 'Data da compra', now: true }, { k: 'nf', t: 'text', l: 'Nota fiscal' }, { k: 'litros', t: 'number', l: 'Litros adquiridos (entrada)' }, resp(), assin()] },

  { id: 'limpeza_local', nome: 'Limpeza do local', icone: 'ph-broom',
    campos: [
      { k: 'data', t: 'date', l: 'Data', now: true },
      { k: 'areas', t: 'grupo', l: 'Situação de cada área', itens: [
        { k: 'carreadores', l: 'Carreadores, área de carregamento de caminhões e ponto de encontro de colhedores' },
        { k: 'lixeiras', l: 'Lixeiras' }, { k: 'preparo', l: 'Área de preparo de defensivos' }, { k: 'escritorio', l: 'Escritório' },
        { k: 'banheiro', l: 'Banheiro' }, { k: 'maquinas', l: 'Casa de máquinas' }, { k: 'defensivos', l: 'Depósito de defensivos' },
        { k: 'fertilizantes', l: 'Depósitos de fertilizantes' }, { k: 'suprimentos', l: 'Depósito de suprimentos' },
        { k: 'embalagens', l: 'Depósito de embalagens vazias' }, { k: 'organizacao', l: 'Organização geral' }] },
      resp(), assin()
    ] },

  { id: 'limpeza_equip', nome: 'Limpeza dos equipamentos', icone: 'ph-sparkle',
    campos: [
      { k: 'data', t: 'date', l: 'Data', now: true },
      { k: 'item', t: 'select', l: 'Item', opts: ['CAIXA', 'CARRETA', 'SACOLA'] },
      { k: 'qtd', t: 'number', l: 'Quantidade' },
      { k: 'produto', t: 'text', l: 'Produto utilizado', def: 'DIOXIPLUS A 0,1%', ro: true },
      { k: 'procedimento', t: 'select', l: 'Procedimento', opts: ['PULVERIZAÇÃO', 'SUBMERSÃO'] },
      resp(), assin()
    ] },

  { id: 'psilideo', nome: 'Monitoramento Psilídeo', icone: 'ph-bug',
    campos: [
      { t: 'secao', l: 'Local' },
      { t: 'info', show: () => 'Produtor: Flávia Freitas Pinto Ferreira\nPropriedade: Sítio Santa Izabel\nVariedade: Lima Ácida Tahiti' },
      { k: 'up', t: 'select', l: 'Talhão', opts: TALHOES },
      { k: 'areaHa', t: 'number', l: 'Área (ha)', ro: true, preChave: V => V.up, pre: V => infoTalhao(V.up).ha != null ? String(infoTalhao(V.up).ha) : '' },
      { k: 'metodo', t: 'text', l: 'Método utilizado', def: 'Armadilha adesiva', ro: true },
      { k: 'nPontos', t: 'number', l: 'Nº de pontos / plantas avaliadas', ro: true, preChave: V => V.up, pre: V => String(pesDe(talhaoDe(V.up)) || '') },
      { t: 'secao', l: 'Monitoramento' },
      { k: 'data', t: 'date', l: 'Data', now: true },
      { k: 'brotacao', t: 'select', l: 'Brotação presente?', opts: [
        { v: 'Ausente', l: 'Ausente (Sem brotação na planta)' },
        { v: 'Início / Leve', l: 'Início / Leve (Pequenos fluxos vegetativos começando a apontar)' },
        { v: 'Em expansão / Plena', l: 'Em expansão / Plena (Folhas ainda tenras e abertas, fase de maior atratividade para o psilídeo)' },
        { v: 'Madura / Fim', l: 'Madura / Fim (Folhas já endurecendo, cor verde mais escuro, perdendo a atratividade)' }] },
      { k: 'psilideo', t: 'select', l: 'Psilídeo encontrado?', opts: [
        { v: 'Ausente', l: 'Ausente (Zero psilídeos)' },
        { v: 'Apenas Ovos', l: 'Apenas Ovos (Indicativo de migração recente)' },
        { v: 'Apenas Ninfas', l: 'Apenas Ninfas (Necessita controle rápido, pois estão se alimentando da planta)' },
        { v: 'Apenas Adultos', l: 'Apenas Adultos (Insetos voadores, risco de disseminação do HLB)' },
        { v: 'Ninfas e Adultos', l: 'Ninfas e Adultos (Infestação estabelecida)' }] },
      { k: 'linha', t: 'number', l: 'Localização: Linha' },
      { k: 'planta', t: 'number', l: 'Localização: Nº da planta' },
      { k: 'controle', t: 'select', l: 'Controle necessário?', opts: [
        { v: 'Não', l: 'Não (Abaixo do nível de controle / Sem praga)' },
        { v: 'Sim - Preventivo', l: 'Sim - Preventivo (Sem praga, mas com brotação atraente ou talhão vizinho infestado)' },
        { v: 'Sim - Urgente', l: 'Sim - Urgente (Presença de ninfas ou adultos vivos)' },
        { v: 'Repasse / Reaplicação', l: 'Repasse / Reaplicação (Controle anterior falhou ou choveu logo após a aplicação)' },
        { v: 'Erradicação', l: 'Erradicação (Planta com HLB confirmado: o controle é eliminar a planta, não aplicar veneno)' }] },
      { t: 'secao', l: 'Aplicação do controle', showIf: V => PSI_COM_PRODUTO.test(V.controle || '') },
      { k: 'produtos', t: 'produtos', modo: 'psilideo', l: 'Produtos aplicados (até 10)', showIf: V => PSI_COM_PRODUTO.test(V.controle || '') },
      { k: 'respAplicacao', t: 'select', l: 'Responsável pela aplicação', opts: RESP, showIf: V => PSI_COM_PRODUTO.test(V.controle || '') },
      { k: 'assinaturaAplicador', t: 'assinatura', l: 'Assinatura de quem aplicou', showIf: V => PSI_COM_PRODUTO.test(V.controle || '') },
      { t: 'secao', l: 'Fechamento' },
      { k: 'obs', t: 'textarea', l: 'Observações / providências adotadas', opt: true },
      { k: 'respMonitor', t: 'select', l: 'Responsável pelo monitoramento', opts: 'monitores', outro: true, persist: 'monitores', caixaAlta: true },
      { k: 'assinatura', t: 'assinatura', l: 'Assinatura do monitor' }
    ] },

  { id: 'bichofurao', nome: 'Monitoramento Bicho-furão', icone: 'ph-target',
    // a 1ª coordenada capturada de um talhão passa a valer sempre (guarda no celular já; o servidor confirma)
    aoSalvar: V => {
      if (!V.coordenadasNova || coordFixa(V.up)) return;
      const m = String(V.coordenadasNova).match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/); if (!m) return;
      S.dados.coordsBF = S.dados.coordsBF || {};
      S.dados.coordsBF[talhaoDe(V.up)] = { lat: parseFloat(m[1]), lng: parseFloat(m[2]), texto: String(V.coordenadasNova), data: hoje() };
      try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
    },
    campos: [
      { t: 'secao', l: 'Local e armadilha' },
      { t: 'info', show: () => 'Produtor: Flávia Freitas Pinto Ferreira\nPropriedade: Sítio Santa Izabel\nVariedade: Lima Ácida Tahiti' },
      { k: 'up', t: 'select', l: 'Talhão', opts: TALHOES },
      { t: 'info', show: (V, s, E) => {
        const u = V.up && (E.bicho || {})[V.up]; if (!u) return '';
        return `Última leitura deste talhão: armadilha "${u.idArmadilha}" · ${u.localizacao} · distância ${u.distancia}`;
      } },
      { t: 'acao', l: 'Usar os dados da última leitura', showIf: V => !!(V.up && (S.dados.estado.bicho || {})[V.up]),
        fazer: (V, E, ctx) => {
          const u = (E.bicho || {})[V.up]; if (!u) return;
          [['idArmadilha', u.idArmadilha], ['localizacao', u.localizacao], ['distancia', u.distancia]].forEach(([k, v]) => {
            const i = ctx.inputs[k]; if (i && v !== undefined && v !== '') { i.value = v; V[k] = String(v); }
          });
          ctx.refresh(); toast('Preenchido com a última leitura. Confira antes de salvar.');
        } },
      { k: 'areaHa', t: 'number', l: 'Área (ha)', ro: true, preChave: V => V.up, pre: V => infoTalhao(V.up).ha != null ? String(infoTalhao(V.up).ha) : '' },
      { k: 'idArmadilha', t: 'text', l: 'Identificação da armadilha' },
      { k: 'localizacao', t: 'text', l: 'Localização (linha onde está a armadilha)' },
      // coordenada: a primeira capturada de cada talhão vale sempre
      { k: 'coordenadas', t: 'text', l: 'Coordenada do talhão (a da 1ª captura)', ro: true, showIf: V => !!coordFixa(V.up), preChave: V => V.up, pre: V => (coordFixa(V.up) || {}).texto || '' },
      { k: 'coordenadasNova', t: 'gps', l: 'Capture a coordenada deste talhão (só na 1ª vez; depois fica guardada)', showIf: V => !!V.up && !coordFixa(V.up) },
      { k: 'nArmadilhas', t: 'number', l: 'Nº de armadilhas no talhão', ro: true, preChave: V => V.up, pre: V => infoTalhao(V.up).armadilhas != null ? String(infoTalhao(V.up).armadilhas) : '' },
      { k: 'distancia', t: 'text', l: 'Distância entre armadilhas' },
      { t: 'info', show: () => 'Referência de bula e pesquisa (Koppert/Cultivar): 1 armadilha para cada 10 ha, cerca de 350 m entre elas. Confira a bula do feromônio que você usa.' },
      { t: 'secao', l: 'Leitura da armadilha' },
      { k: 'data', t: 'date', l: 'Data da leitura', now: true },
      { k: 'armadilha', t: 'select', l: 'Armadilha nº', opcoesDe: V => faixa(1, Math.max(1, infoTalhao(V.up).armadilhas || 1)) },
      { k: 'adultos', t: 'select', l: 'Nº de adultos capturados', outro: true, opts: faixa(0, 20) },
      { t: 'info', show: (V, s, E) => {
        const a = numero(V.adultos); if (a == null) return '';
        const prev = (((E.bicho || {})[V.up] || {}).leituras || {})[String(V.armadilha)];
        const passada = prev != null ? ` Na leitura anterior desta armadilha foram ${prev}.` : '';
        if (a >= 10) return '⚠ 10 ou mais adultos em uma semana: atinge o nível de ação (referência da ficha).' + passada;
        if (a >= 6) return (prev != null && prev >= 6 ? '⚠ 6 ou mais adultos por duas semanas seguidas: atinge o nível de ação.' : 'Com 6 ou mais adultos, repetindo na próxima semana atinge o nível de ação.') + passada;
        return passada.trim();
      } },
      { k: 'limpeza', t: 'select', l: 'Limpeza / retirada realizada?', outro: true, opts: ['Sim', 'Não', 'Não necessário'] },
      { k: 'nivel', t: 'select', l: 'Atingiu nível de ação?', outro: true, opts: [
        { v: 'Não', l: 'Não' },
        { v: 'Sim (6+ por 2 semanas)', l: 'Sim - 6 ou mais adultos por 2 semanas seguidas' },
        { v: 'Sim (10+ em 1 semana)', l: 'Sim - 10 ou mais adultos em uma semana' }] },
      { k: 'medida', t: 'select', l: 'Medida de controle', outro: true, opts: ['Nenhuma', 'Troca do feromônio', 'Reposição / limpeza da armadilha', 'Controle conforme orientação técnica'] },
      { k: 'dataMedida', t: 'date', l: 'Data da medida de controle', now: true, showIf: V => V.medida && V.medida !== 'Nenhuma' },
      { k: 'respVisualizar', t: 'select', l: 'Responsável por visualizar a armadilha', opts: [...RESP, 'LUCAS MILHOSSI'] },
      { k: 'assinatura', t: 'assinatura', l: 'Assinatura de quem visualizou' },
      { t: 'secao', l: 'Feromônio (estoque)' },
      { k: 'evento', t: 'select', l: 'Houve instalação ou troca de feromônio nesta visita?', opts: ['Não', 'Instalação', 'Troca'], def: 'Não' },
      { k: 'dataTroca', t: 'date', l: 'Data da instalação / troca', now: true, showIf: BF_EVENTO },
      { k: 'feromonioId', t: 'select', l: 'Feromônio (marca)', showIf: BF_EVENTO, opts: () => {
        const todos = S.dados.produtos, fer = todos.filter(p => /ferom/i.test(p.tipo || ''));
        return [...(fer.length ? fer : todos).map(p => ({ v: p.id, l: p.nome })), { v: 'NOVO', l: '➕ Feromônio novo (não está na lista)' }];
      } },
      { k: 'nome', t: 'text', l: 'Nome / marca do feromônio novo', showIf: (V, s) => BF_EVENTO(V) && V.feromonioId === 'NOVO' },
      { k: 'lote', t: 'text', l: 'Lote do feromônio', showIf: BF_EVENTO },
      { k: 'qtd', t: 'number', l: 'Quantidade usada', showIf: BF_EVENTO },
      { k: 'unidade', t: 'select', l: 'Unidade', opts: UNID, def: 'UN', showIf: BF_EVENTO },
      { k: 'proximaTroca', t: 'date', l: 'Próxima troca prevista', showIf: BF_EVENTO },
      { t: 'secao', l: 'Fechamento' },
      { k: 'obs', t: 'textarea', l: 'Observações / providências adotadas', opt: true },
      { k: 'respMonitor', t: 'select', l: 'Responsável pelo monitoramento', opts: 'monitores', outro: true, persist: 'monitores', caixaAlta: true },
      { k: 'assinaturaMonitor', t: 'assinatura', l: 'Assinatura do responsável pelo monitoramento' }
    ] },

  { id: 'expedicao', nome: 'Expedição', icone: 'ph-send',
    aoSalvar: V => ajustarCaixasLocal('SAÍDA', String(V.destino || '').trim().toUpperCase(), somaCaixas(V.itens)),
    campos: [
      { t: 'secao', l: 'Carga' },
      { t: 'info', show: () => 'CPF/CNPJ de origem: 21.686.599/0001-39\nPropriedade: Sítio Santa Izabel\nOrigem: Faz. Monte Alegre s/n CEP: 14940000, Ibitinga/SP' },
      { k: 'data', t: 'date', l: 'Data', now: true },
      { k: 'hora', t: 'time', l: 'Hora de saída', now: true },
      { k: 'destino', t: 'select', l: 'Destino da carga', opts: 'destinos', outro: true, persist: 'destinos', caixaAlta: true },
      { k: 'cidadeDestino', t: 'text', l: 'Cidade destino', preChave: V => V.destino, pre: V => padraoDestino(V, 'cidade') },
      { k: 'docDestino', t: 'text', l: 'CPF/CNPJ destino', preChave: V => V.destino, pre: V => padraoDestino(V, 'doc') },
      { t: 'secao', l: 'Caixas por talhão' },
      { k: 'itens', t: 'multi', l: 'Talhão (pode escolher mais de um)', opts: UPS_EXPEDICAO, subTitle: v => v,
        sub: [{ k: 'qtd', t: 'number', inteiro: true, l: 'Quantidade de caixas' }] },
      { t: 'info', show: V => { const t = somaCaixas(V.itens); return t > 0 ? `Total da carga: ${t} caixas` : ''; } },
      { t: 'secao', l: 'Transporte e assinaturas' },
      { k: 'placa', t: 'text', l: 'Placa do veículo', upper: true },
      { k: 'motorista', t: 'text', l: 'Motorista', upper: true },
      { k: 'assinaturaMotorista', t: 'assinatura', l: 'Assinatura do comprador / motorista' },
      { k: 'respExpedicao', t: 'select', l: 'Responsável pela expedição', opts: 'expedidores', outro: true, persist: 'expedidores', caixaAlta: true },
      { k: 'assinaturaFazenda', t: 'assinatura', l: 'Assinatura de quem está na expedição' },
      { k: 'obs', t: 'textarea', l: 'Observações', opt: true }
    ],
    validar: V => {
      if (!(somaCaixas(V.itens) > 0)) return 'Informe a quantidade de caixas.';
      if (String(V.placa || '').replace(/[^A-Za-z0-9]/g, '').length < 7) return 'Confira a placa: ela tem 7 letras e números.';
    } },

  { id: 'estoque', nome: 'Estoque', icone: 'ph-package', custom: () => abrirEstoque('menu') }
];

// telas de estoque (usam o mesmo motor)
const FORM_CONTAGEM = { id: 'estoque_contagem', nome: 'Contagem', campos: [
  { k: 'data', t: 'date', l: 'Data da contagem', now: true },
  { k: 'produtoId', t: 'select', l: 'Produto', opts: () => S.dados.produtos.map(p => ({ v: p.id, l: p.nome })) },
  { k: 'qtd', t: 'number', l: 'Quantidade que tem agora' },
  { k: 'unidade', t: 'select', l: 'Unidade', opts: UNID }
] };
// Chegou produto: só a foto da nota fiscal. O saldo do produto se acerta pela contagem, na aba Posição.
const formNota = p => ({ id: 'estoque_nota', nome: 'Nota fiscal recebida',
  campos: [
    ...(p ? [{ t: 'info', show: () => `Produto: ${p.nome}\nTire a foto da nota fiscal do que chegou.` }] : []),
    { k: 'produtoRef', t: 'text', l: 'Produto', def: p ? p.nome : '', ro: true, showIf: () => false },
    { k: 'quando', t: 'text', l: 'Quando', ro: true, showIf: () => false, preChave: () => 'agora', pre: () => agora() },
    { k: 'foto', t: 'foto', l: 'Foto da nota fiscal' },
    { t: 'info', show: () => 'Depois de conferir o que chegou, faça a contagem do produto na aba Posição, para o saldo ficar certo.' }
  ] });

// ---------- diesel: medição do tanque ----------
const FORM_MEDICAO_DIESEL = { id: 'diesel_medicao', nome: 'Medição do tanque de diesel',
  aoSalvar: V => ajustarDieselLocal('medicao', V.litros, V.data),
  campos: [
    { t: 'info', show: () => 'Meça o diesel que há no tanque agora. A partir desta medição, o app soma as chegadas e desconta os abastecimentos. Abastecimentos lançados no mesmo dia da medição já contam como incluídos nela.' },
    { k: 'data', t: 'date', l: 'Data da medição', now: true },
    { k: 'litros', t: 'number', l: 'Litros que há no tanque agora', minimo: 0 },
    resp(), assin()
  ] };

// controle de caixas: tudo que sai na expedição precisa voltar
// Caixas boas + quebradas = total. O total vai no campo "qtd" (escondido), que é o que conta no saldo.
const totalCx = V => { const b = parseInt(V.qtdBoas, 10), q = parseInt(V.qtdQuebradas, 10); return (isNaN(b) ? 0 : b) + (isNaN(q) ? 0 : q); };
const camposCx = (rotBoas, rotQuebradas) => [
  { k: 'qtdBoas', t: 'number', inteiro: true, l: rotBoas },
  { k: 'qtdQuebradas', t: 'number', inteiro: true, l: rotQuebradas },
  { k: 'qtd', t: 'text', l: 'Total', ro: true, showIf: () => false, preChave: V => `${V.qtdBoas}|${V.qtdQuebradas}`, pre: V => String(totalCx(V)) },
  { t: 'info', show: V => (String(V.qtdBoas ?? '') === '' && String(V.qtdQuebradas ?? '') === '') ? '' :
    `Total: ${totalCx(V)} caixas (${parseInt(V.qtdBoas, 10) || 0} boas + ${parseInt(V.qtdQuebradas, 10) || 0} quebradas)` }
];
const FORM_CX_RETORNO = { id: 'caixas_retorno', nome: 'Retorno de caixas',
  aoSalvar: V => ajustarCaixasLocal('RETORNO', String(V.destino || '').trim().toUpperCase(), totalCx(V), V.qtdQuebradas),
  validar: V => totalCx(V) > 0 ? null : 'Informe quantas caixas voltaram (boas + quebradas maior que zero).',
  campos: [
    { k: 'data', t: 'date', l: 'Data do retorno', now: true },
    { k: 'destino', t: 'select', l: 'De onde as caixas voltaram', opts: 'destinos', outro: true, persist: 'destinos', caixaAlta: true },
    ...camposCx('Caixas boas que voltaram', 'Caixas quebradas que voltaram'),
    { k: 'resp', t: 'select', l: 'Responsável pelo recebimento', opts: 'expedidores', outro: true, persist: 'expedidores', caixaAlta: true },
    { k: 'obs', t: 'textarea', l: 'Observações', opt: true }
  ] };
const FORM_CX_CONTAGEM = { id: 'caixas_contagem', nome: 'Contagem de caixas',
  aoSalvar: V => ajustarCaixasLocal('CONTAGEM', '', totalCx(V), V.qtdQuebradas),
  campos: [
    { k: 'data', t: 'date', l: 'Data da contagem', now: true },
    ...camposCx('Caixas boas na fazenda agora', 'Caixas quebradas na fazenda agora'),
    { k: 'resp', t: 'select', l: 'Responsável pela contagem', opts: 'expedidores', outro: true, persist: 'expedidores', caixaAlta: true }
  ] };

// atualiza na hora o saldo mostrado no celular (o servidor confirma na próxima sincronização)
function ajustarCaixasLocal(tipo, destino, qtd, quebradas) {
  const c = S.dados.caixas = S.dados.caixas || { naFazenda: 0, temContagem: false, contagemQtd: 0, contagemData: '', porDestino: [], movimentos: [] };
  const q = parseInt(qtd, 10) || 0, qb = parseInt(quebradas, 10) || 0;
  if (tipo === 'CONTAGEM') { c.naFazenda = q; c.temContagem = true; c.contagemQtd = q; c.contagemQuebradas = qb; c.contagemData = hoje(); }
  else {
    c.naFazenda += tipo === 'RETORNO' ? q : -q;
    let o = c.porDestino.find(x => x.destino === destino);
    if (!o) { o = { destino, saiu: 0, voltou: 0, falta: 0 }; c.porDestino.push(o); }
    if (tipo === 'SAÍDA') o.saiu += q; else o.voltou += q;
    o.falta = o.saiu - o.voltou;
  }
  (c.movimentos = c.movimentos || []).unshift({ data: hoje(), tipo, destino, qtd: q, quebradas: qb });
  try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
}

/* =========================================================
   MOTOR DE FORMULÁRIOS
   ========================================================= */
// valores iniciais de um formulário (edição): ficam em st.__ini, que não entra no que é enviado
const iniDe = (st, k) => (st && st.__ini) ? st.__ini[k] : undefined;
function opcoes(f, st) {
  let o = typeof f.opts === 'function' ? f.opts(st) : f.opts;
  if (typeof o === 'string') o = [...new Set([...(LISTAS_BASE[o] || []), ...((S.dados.listas || {})[o] || [])])];
  return (o || []).map(x => typeof x === 'object' ? x : { v: x, l: x });
}

function renderCampo(f, st, ctx) {
  if (f.t === 'secao') {
    const h = el('h3', { class: 'secao' }, f.l);
    if (f.showIf) ctx.shows.push(() => { h.hidden = !f.showIf(ctx.V, st); });
    return h;
  }
  const w = el('div', { class: 'campo' });
  const obrig = !f.opt;
  const rotulo = f.l ? el('label', { class: 'rot' }, f.l, obrig && f.t !== 'info' ? el('span', { class: 'obrig' }, ' *') : null) : null;
  const checa = fn => ctx.checks.push({ w, fn: () => (!w.isConnected || w.closest('[hidden]')) ? null : fn() });
  if (f.showIf) ctx.shows.push(() => { w.hidden = !f.showIf(ctx.V, st); });

  switch (f.t) {
    case 'text': case 'number': case 'date': case 'datetime': case 'time': case 'textarea': {
      const tipo = { text: 'text', number: 'number', date: 'date', datetime: 'datetime-local', time: 'time' }[f.t];
      const inp = f.t === 'textarea' ? el('textarea', { rows: 4 }) : el('input', { type: tipo, autocomplete: 'off', inputmode: f.t === 'number' ? (f.inteiro ? 'numeric' : 'decimal') : (f.decimal ? 'decimal' : null), step: f.t === 'number' ? (f.inteiro ? '1' : 'any') : null, min: f.inteiro ? '0' : null });
      const i0 = iniDe(st, f.k);
      const v0 = i0 !== undefined && i0 !== null ? String(i0) : f.def !== undefined ? f.def : f.now ? (f.t === 'date' ? hoje() : f.t === 'time' ? hhmm() : agora()) : '';
      inp.value = v0; st[f.k] = v0; if (f.ro) inp.readOnly = true;
      if (i0 !== undefined && f.pre) inp.dataset.pre = String(f.preChave ? f.preChave(ctx.V, st) : '');   // o preenchimento automático não pode apagar o valor que já veio
      ctx.inputs[f.k] = inp;
      if (f.upper) { inp.classList.add('caixa-alta'); ctx.finalizers.push(() => { st[f.k] = String(st[f.k] ?? '').trim().toUpperCase(); }); }
      inp.addEventListener('input', () => { st[f.k] = inp.value; });
      if (f.pre) ctx.dyns.push(() => {   // preenche com o último valor conhecido quando a "chave" (ex.: a UP) muda; o usuário pode editar
        const chave = String(f.preChave ? f.preChave(ctx.V, st) : '');
        if (inp.dataset.pre === chave) return;
        inp.dataset.pre = chave;
        const v = f.pre(ctx.V, S.dados.estado, st);
        if (v !== undefined && v !== null && String(v) !== '') { inp.value = v; st[f.k] = String(v); inp.dataset.autoPre = '1'; }
        else if (inp.dataset.autoPre === '1') { inp.value = ''; st[f.k] = ''; inp.dataset.autoPre = '0'; }   // trocou para um destino sem padrão: limpa para digitar
      });
      if (f.dyn) ctx.dyns.push(() => {
        const r = f.dyn(ctx.V, S.dados.estado);
        if (r.auto) { if (inp.value !== String(r.value)) { inp.value = r.value; st[f.k] = String(r.value); } inp.dataset.auto = '1'; }
        else if (inp.dataset.auto === '1') { inp.value = ''; st[f.k] = ''; inp.dataset.auto = '0'; }
        inp.readOnly = !!r.ro;
      });
      if (f.roDe) ctx.dyns.push(() => { inp.readOnly = !!f.roDe(ctx.V, st); });
      if (obrig || f.inteiro || f.positivo || f.numOuNA || f.minimo != null || f.maxAbs != null) checa(() => {
        const v = String(st[f.k] ?? '').trim();
        if (v === '') return obrig ? `Preencha: ${f.l}` : null;
        if (f.numOuNA && v !== '' && !/^n\s*\/?\s*a$/i.test(v) && numero(v) == null) return `${f.l}: digite um número ou N/A`;
        if (f.maxAbs != null && v !== '' && !(Math.abs(numero(v)) <= f.maxAbs)) return `${f.l}: a escala do mostrador vai de 0 a −${f.maxAbs}`;
        if (f.minimo != null && v !== '' && !(numero(v) >= f.minimo)) return `${f.l}: use um número a partir de ${f.minimo}`;
        if (f.positivo && !(numero(v) > 0)) return `${f.l}: informe um número maior que zero`;
        return f.inteiro && !/^\d+$/.test(v) ? `${f.l}: use só números inteiros (sem vírgula nem ponto)` : null;
      });
      w.append(rotulo, inp);
      break;
    }
    case 'select': {
      const sel = el('select');
      const txt = el('input', { type: 'text', placeholder: 'Digite aqui…', hidden: true, autocomplete: 'off' });
      const popular = lista => {
        const outro = f.outro ? el('option', { value: '__outro' }, 'Outro (digitar)…') : null;
        sel.replaceChildren(...[el('option', { value: '' }, 'Selecione…'), f.outroPrimeiro ? outro : null, ...lista.map(o => el('option', { value: o.v }, o.l)), f.outroPrimeiro ? null : outro].filter(Boolean));
      };
      const sync = () => {
        if (sel.value === '__outro') { txt.hidden = false; st[f.k] = f.caixaAlta ? txt.value.trim().replace(/\s+/g, ' ').toUpperCase() : txt.value.trim(); st[f.k + '__novo'] = true; }
        else { txt.hidden = true; st[f.k] = sel.value; delete st[f.k + '__novo']; }
      };
      popular(opcoes(f, st));
      if (f.def !== undefined) { sel.value = f.def; if (sel.selectedIndex < 0) sel.value = ''; }   // padrão que não está na lista: deixa em branco
      st[f.k] = sel.value;
      const ini0 = iniDe(st, f.k);
      if (ini0 !== undefined && ini0 !== null && String(ini0) !== '') {   // edição: começa com o valor que já estava gravado
        const v = String(ini0);
        if (f.opcoesDe) { st[f.k] = v; sel.dataset.ini = '1'; }   // a lista só existe depois do primeiro refresh: o bloco abaixo aplica
        else {
          if ([...sel.options].some(o => o.value === v)) sel.value = v;
          else if (f.outro) { sel.value = '__outro'; txt.value = v; }   // texto que foi digitado em "Outro"
          sync();
          if (f.padraoDe) sel.dataset.chavePad = String(f.chaveDe ? f.chaveDe(ctx.V, st) : '');   // o padrão do tipo de aplicação não pode passar por cima
        }
      }
      if (f.opcoesDe) ctx.dyns.push(() => {   // lista que muda conforme outro campo (ex.: método de aplicação depende do tipo de aplicação)
        const lista = (f.opcoesDe(ctx.V, st) || []).map(x => typeof x === 'object' ? x : { v: x, l: x });
        const chave = JSON.stringify(lista); if (sel.dataset.lista === chave) return;
        sel.dataset.lista = chave;
        const atual = st[f.k]; popular(lista);
        const padrao = f.padraoDe ? f.padraoDe(ctx.V, st) : undefined;
        const veioDaEdicao = sel.dataset.ini === '1'; delete sel.dataset.ini;
        if (veioDaEdicao && atual && f.outro && !lista.some(o => o.v === atual)) { sel.value = '__outro'; txt.value = atual; sync(); return; }   // valor digitado em "Outro" antes
        sel.value = lista.some(o => o.v === atual) ? atual : (padrao !== undefined ? padrao : '');
        if (sel.selectedIndex < 0) sel.value = '';
        sync();
      });
      if (f.padraoDe && !f.opcoesDe) ctx.dyns.push(() => {   // valor inicial que depende de outro campo; o usuário pode trocar
        const chave = String(f.chaveDe ? f.chaveDe(ctx.V, st) : '');
        if (sel.dataset.chavePad === chave) return;
        sel.dataset.chavePad = chave;
        const p = f.padraoDe(ctx.V, st);
        if (p !== undefined) { sel.value = p; if (sel.selectedIndex < 0) sel.value = ''; sel.dataset.autoPad = '1'; }
        else if (sel.dataset.autoPad === '1') { sel.value = ''; sel.dataset.autoPad = '0'; }
        sync();
      });
      sel.addEventListener('change', sync); txt.addEventListener('input', sync);
      if (f.persist) ctx.persist.push(() => st[f.k + '__novo'] && st[f.k] ? { lista: f.persist, valor: st[f.k] } : null);
      if (obrig) checa(() => !st[f.k] ? `Preencha: ${f.l}` : null);
      w.append(rotulo, sel, txt);
      break;
    }
    case 'multi': {
      const sel = {}; st[f.k] = sel;
      const chips = el('div', { class: 'chips' }), blocos = el('div');
      const temSub = (f.sub || []).length > 0;
      const iniMulti = iniDe(st, f.k) || {};
      opcoes(f, st).forEach(o => {
        const sub = { __opt: o.v }, iniSub = iniMulti[o.v], marcado = iniSub !== undefined && iniSub !== null && iniSub !== false;
        if (marcado) Object.defineProperty(sub, '__ini', { value: typeof iniSub === 'object' ? iniSub : {}, enumerable: false });
        const bloco = el('div', { class: 'bloco', hidden: true }, temSub ? el('h4', {}, f.subTitle ? f.subTitle(o.v) : o.l) : null);
        (f.sub || []).forEach(sf => bloco.append(renderCampo(sf, sub, ctx)));
        const chip = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => {
          const on = !chip.classList.contains('on');
          chip.classList.toggle('on', on); chip.setAttribute('aria-pressed', on); bloco.hidden = !on || !temSub;
          if (on) sel[o.v] = sub; else delete sel[o.v];
          ctx.refresh();
        } }, o.l);
        if (marcado) { chip.classList.add('on'); chip.setAttribute('aria-pressed', 'true'); bloco.hidden = !temSub; sel[o.v] = sub; }
        chips.append(chip); blocos.append(bloco);
      });
      checa(() => Object.keys(sel).length ? null : `Escolha ao menos uma opção em: ${f.l}`);
      w.append(rotulo, chips, blocos);
      break;
    }
    case 'grupo': {
      const g = {}; st[f.k] = g; w.append(rotulo);
      f.itens.forEach(it => {
        const s = g[it.k] = { status: '', obs: '' };
        const bOk = el('button', { type: 'button' }, 'Concluído'), bPe = el('button', { type: 'button' }, 'Pendente');
        const marca = v => { s.status = v; bOk.className = v === OK_TXT ? 'sel-ok' : ''; bPe.className = v === PEND_TXT ? 'sel-pend' : ''; };
        bOk.onclick = () => marca(OK_TXT); bPe.onclick = () => marca(PEND_TXT);
        const obs = el('input', { type: 'text', placeholder: 'Observação (se houver)', oninput: e => { s.obs = e.target.value; } });
        w.append(el('div', { class: 'gr-item' }, el('span', {}, it.l), el('div', { class: 'duplo' }, bOk, bPe), obs));
      });
      checa(() => { const falta = f.itens.find(it => !g[it.k].status); return falta ? `Informe a situação: ${falta.l}` : null; });
      break;
    }
    case 'produtos': renderProdutos(f, st, ctx, w, rotulo, checa); break;
    case 'assinatura': {
      const cv = el('canvas', { class: 'pad', width: 700, height: 240 }), g = cv.getContext('2d');
      let tinta = false, desenhando = false;
      const limpa = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#000'; tinta = false; };
      limpa();
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
      cv.addEventListener('pointerdown', e => { desenhando = true; cv.setPointerCapture(e.pointerId); const p = pos(e); g.beginPath(); g.moveTo(p.x, p.y); e.preventDefault(); });
      cv.addEventListener('pointermove', e => { if (!desenhando) return; const p = pos(e); g.lineTo(p.x, p.y); g.stroke(); tinta = true; });
      ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { desenhando = false; }));
      ctx.finalizers.push(() => { st[f.k] = tinta ? cv.toDataURL('image/png') : ''; });
      checa(() => tinta ? null : `Falta a assinatura`);
      w.append(rotulo, cv, el('button', { type: 'button', class: 'link', onclick: limpa }, 'Limpar assinatura'));
      break;
    }
    case 'foto': {
      const prev = el('img', { class: 'prev', hidden: true, alt: 'Prévia da foto' });
      const botao = cam => el('label', { class: 'btn-foto' + (cam ? '' : ' sec') }, ico(cam ? 'camera' : 'image'), cam ? 'Tirar foto' :'Galeria',
        el('input', { type: 'file', accept: 'image/*', capture: cam ? 'environment' : null, hidden: true, onchange: async e => {
          const arq = e.target.files[0]; if (!arq) return;
          st[f.k] = await comprimir(arq); prev.src = st[f.k]; prev.hidden = false; ctx.refresh();
        } }));
      if (obrig) checa(() => st[f.k] ? null : `Tire a foto: ${f.l}`);
      st[f.k] = '';
      w.append(rotulo, el('div', { class: 'fotos' }, botao(true), botao(false)), prev);
      break;
    }
    case 'acao': {   // botão que executa uma ação sobre o formulário (ex.: copiar a última leitura)
      w.append(el('button', { type: 'button', class: 'btn sec', style: 'margin-top:0', onclick: () => f.fazer(ctx.V, S.dados.estado, ctx) }, f.l));
      break;
    }
    case 'gps': {
      const saida = el('input', { type: 'text', readonly: true, placeholder: 'Toque no botão para capturar' });
      const btn = el('button', { type: 'button', class: 'btn sec', style: 'margin-top:8px' }, 'Capturar coordenadas do celular');
      btn.onclick = () => {
        if (!navigator.geolocation) return toast('Este aparelho não permite capturar a localização.', 'erro');
        btn.disabled = true; btn.textContent = 'Buscando sinal de GPS…';
        navigator.geolocation.getCurrentPosition(p => {
          st[f.k] = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`;
          saida.value = `${st[f.k]}  (precisão ±${Math.round(p.coords.accuracy)} m)`;
          btn.disabled = false; btn.textContent = 'Capturar de novo'; ctx.refresh();
        }, () => { toast('Não consegui pegar a localização. Confira a permissão de GPS do navegador.', 'erro'); btn.disabled = false; btn.textContent = 'Capturar coordenadas do celular'; },
        { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 });
      };
      st[f.k] = '';
      if (obrig) checa(() => st[f.k] ? null : `Capture as coordenadas: ${f.l}`);
      w.append(rotulo, saida, btn);
      break;
    }
    case 'info': {
      const box = el('div', { class: 'dica', hidden: true }); w.append(box);
      ctx.infos.push(() => { if (!w.isConnected) return; const t = f.show(ctx.V, st, S.dados.estado) || ''; box.textContent = t; box.hidden = !t; box.classList.toggle('aviso', t.includes('⚠')); });
      break;
    }
  }
  return w;
}

// Produto novo digitado numa receita/monitoramento: aparece na lista na hora (antes de o servidor confirmar).
// Fica com ID "tmp_…"; ao salvar outro lançamento com ele, vai como produto NOVO com o mesmo nome (o servidor não duplica: usa o que já existe).
const lerProdTmp = () => { try { return JSON.parse(localStorage.getItem('sitio_prod_tmp')) || []; } catch (e) { return []; } };
const gravarProdTmp = l => { try { localStorage.setItem('sitio_prod_tmp', JSON.stringify(l)); } catch (e) {} };
function produtosLista() {
  const reais = S.dados.produtos || [], tmp = lerProdTmp().filter(t => !reais.some(p => normTxt(p.nome) === normTxt(t.nome)));
  return [...reais, ...tmp].sort((a, b) => a.nome.localeCompare(b.nome));
}
function limparProdTmp() { const reais = S.dados.produtos || []; gravarProdTmp(lerProdTmp().filter(t => !reais.some(p => normTxt(p.nome) === normTxt(t.nome)))); }
// percorre o que vai ser enviado: troca "tmp_" por NOVO + nome e guarda os NOVOS digitados agora
function prepararProdutosNovos(dados) {
  const tmp = lerProdTmp(), novos = [];
  const anda = o => {
    if (Array.isArray(o)) return o.forEach(anda);
    if (!o || typeof o !== 'object') return;
    if (typeof o.id === 'string' && o.id.startsWith('tmp_')) {
      const t = tmp.find(x => x.id === o.id);
      if (t) { o.id = 'NOVO'; o.nome = t.nome; o.principio = o.principio || t.principio; o.classe = o.classe || t.classe; }
    } else if (o.id === 'NOVO' && String(o.nome || '').trim()) {
      novos.push({ id: 'tmp_' + uid(), nome: String(o.nome).trim(), principio: String(o.principio || '').trim(), classe: String(o.classe || '').trim(), concentracao: String(o.concentracao || '').trim() });
    }
    Object.values(o).forEach(anda);
  };
  anda(dados);
  return novos;
}
function guardarProdutosNovos(novos) {
  if (!novos.length) return;
  const l = lerProdTmp(), reais = S.dados.produtos || [];
  novos.forEach(n => { if (!l.concat(reais).some(x => normTxt(x.nome) === normTxt(n.nome))) l.push(n); });
  gravarProdTmp(l);
}
// saldo do estoque para mostrar ao lado do produto (o mesmo da aba Posição)
const saldoDe = id => (S.dados.estoque || []).find(e => e.id && e.id === id);
const rotuloEstoque = id => { const e = saldoDe(id); return !e ? 'sem estoque' : e.saldo > 0 ? `estoque: ${fmt(e.saldo)} ${e.un}` : `sem estoque (${fmt(e.saldo)} ${e.un})`; };
// aviso (não impede salvar): produto sem estoque ou, na adubação, estoque menor que o total da receita
function avisoEstoque(id, dosePlanta, unidade, V) {
  if (!id || id === 'NOVO') return '';
  const e = saldoDe(id);
  if (!e || !(e.saldo > 0)) return `⚠ Este produto está sem estoque${e ? ` (saldo ${fmt(e.saldo)} ${e.un})` : ''}. Pode lançar a receita assim mesmo, mas é preciso comprar ou conferir a contagem antes de aplicar.`;
  const d = numero(dosePlanta);
  if (d > 0 && unidade) {
    const pes = Object.keys(V.talhoes || {}).reduce((t, x) => t + pesDe(x), 0);
    const prec = paraBaseJS(d * pes, unidade), tem = paraBaseJS(e.saldo, e.un);
    if (pes > 0 && prec.g === tem.g && prec.v > tem.v) return `⚠ A receita pede ${qtdTxt(prec.v, prec.g)} no total e o estoque tem ${fmt(e.saldo)} ${e.un}. Pode lançar assim mesmo; falta ${qtdTxt(prec.v - tem.v, prec.g)}.`;
  }
  return `Em estoque: ${fmt(e.saldo)} ${e.un}`;
}
function renderProdutos(f, st, ctx, w, rotulo, checa) {
  const lista = []; st[f.k] = lista;
  const cont = el('div', { class: 'prods' });
  const btnAdd = el('button', { type: 'button', class: 'btn sec', onclick: () => novo() }, '+ Adicionar produto');
  const psi = f.modo === 'psilideo', rec = f.modo === 'receita';
  const adub = V => rec && V.aplicacao === 'ADUBAÇÃO', pulv = V => !adub(V), novoP = (V, s) => s.id === 'NOVO';
  const campos = () => [
    { k: 'id', t: 'select', l: 'Produto', opts: () => [...produtosLista().map(p => ({ v: p.id, l: `${p.nome} · ${rotuloEstoque(p.id)}` })), { v: 'NOVO', l: '➕ Outro (produto novo)' }] },
    { t: 'info', show: (V, s) => avisoEstoque(s.id, adub(V) ? s.dosePlanta : null, s.unidade, V) },
    { k: 'nome', t: 'text', l: 'Nome do produto novo', showIf: novoP },
    { k: 'principio', t: 'text', l: 'Princípio ativo', showIf: novoP },
    { k: 'classe', t: 'select', l: 'Classe toxicológica', outro: true, opts: () => S.dados.classes, showIf: novoP },
    { t: 'info', show: (V, s) => { const p = produtosLista().find(x => x.id === s.id); return p ? `Princípio ativo: ${p.principio || '-'}\nClasse: ${p.classe || '-'}${rec ? '\nConcentração salva: ' + (p.concentracao || 'ainda não cadastrada') : ''}` : ''; } },
    ...(rec ? [{ k: 'concentracao', t: 'text', l: 'Concentração (ex.: 18 EC, 250 g/L)', preChave: (V, s) => s.id,
      pre: (V, E, s) => { const p = produtosLista().find(x => x.id === s.id); return p ? p.concentracao : ''; } }] : []),
    { k: 'dosagem', t: 'number', l: rec ? 'Dosagem (por bomba)' : 'Dosagem', showIf: pulv },
    { k: 'dosePlanta', t: 'number', l: 'Dose por planta', showIf: adub },
    { k: 'unidade', t: 'select', l: 'Unidade', opts: UNID },
    ...(psi ? [{ k: 'datahora', t: 'datetime', l: 'Data e hora da aplicação', now: true }] : []),
    { t: 'info', show: (V, s) => adub(V) && numero(s.dosePlanta) > 0 ? 'Dose de cada talhão (pés × dose por planta):\n' + Object.keys(V.talhoes || {}).sort().map(t => `${t}: ${fmt(pesDe(t))} pés → ${fmt(pesDe(t) * numero(s.dosePlanta), 3)} ${s.unidade || ''}`).join('\n') : '' }
  ];
  const numerar = () => { cont.querySelectorAll('.prod-topo strong').forEach((s, i) => { s.textContent = `Produto ${i + 1}`; }); btnAdd.hidden = lista.length >= 10; };
  function novo(ini) {
    if (lista.length >= 10) return;
    const item = {}; if (ini) Object.defineProperty(item, '__ini', { value: ini, enumerable: false }); lista.push(item);
    const card = el('div', { class: 'prod' });
    const remover = el('button', { type: 'button', class: 'btn perigo mini', onclick: () => { lista.splice(lista.indexOf(item), 1); card.remove(); numerar(); ctx.refresh(); } }, 'Remover');
    card.append(el('div', { class: 'prod-topo' }, el('strong'), remover));
    campos().forEach(c => card.append(renderCampo(c, item, ctx)));
    cont.append(card); numerar(); ctx.refresh();
  }
  checa(() => lista.length ? null : 'Adicione ao menos um produto');
  w.append(rotulo, cont, btnAdd);
  const iniLista = iniDe(st, f.k);
  if (Array.isArray(iniLista) && iniLista.length) iniLista.forEach(p => novo(p)); else novo();   // edição: um cartão para cada produto que já estava na receita
}

function comprimir(file, max = 1400, q = .7) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = rej; img.src = url;
  });
}

// Monta o formulário de um módulo dentro de "container". onSalvo() é chamado depois de guardar.
function montarForm(m, container, onSalvo) {
  const ctx = { V: {}, inputs: {}, checks: [], shows: [], dyns: [], infos: [], finalizers: [], persist: [] };
  if (m.inicial) Object.defineProperty(ctx.V, '__ini', { value: m.inicial, enumerable: false });
  ctx.refresh = () => { ctx.dyns.forEach(f => f()); ctx.shows.forEach(f => f()); ctx.infos.forEach(f => f()); };
  container.replaceChildren(); S.emFormulario = true;
  m.campos.forEach(f => container.append(renderCampo(f, ctx.V, ctx)));
  container.addEventListener('input', ctx.refresh); container.addEventListener('change', ctx.refresh);

  const btn = el('button', { type: 'button', class: 'btn' }, m.rotuloSalvar || 'Salvar lançamento');
  btn.onclick = async () => {
    container.querySelectorAll('.campo.erro').forEach(c => c.classList.remove('erro'));
    ctx.finalizers.forEach(f => f());
    ctx.refresh();
    let msg = null;
    for (const c of ctx.checks) { const e = c.fn(); if (e) { msg = e; c.w.classList.add('erro'); c.w.scrollIntoView({ block: 'center', behavior: 'smooth' }); break; } }
    if (!msg && m.validar) msg = m.validar(ctx.V) || null;
    if (msg) return toast(msg, 'erro');
    const fp = impressao(m.id, ctx.V);
    if (await jaTemIgual(fp) && !confirm('Já existe um lançamento igual a este, salvo há pouco. Salvar mesmo assim?')) return;
    btn.disabled = true;
    const id = uid();
    const payload = { acao: 'salvar', modulo: m.id, id_transacao: id, dados: Object.assign(JSON.parse(JSON.stringify(ctx.V)), m.extraDados || {}), novasListas: ctx.persist.map(f => f()).filter(Boolean) };
    const produtosNovos = prepararProdutosNovos(payload.dados);
    if (!(await guardar({ id_transacao: id, payload, criado: Date.now(), titulo: m.nome, fp }))) { btn.disabled = false; return; }
    guardarProdutosNovos(produtosNovos);
    (payload.novasListas).forEach(n => { const l = S.dados.listas[n.lista] = S.dados.listas[n.lista] || []; if (!l.includes(n.valor)) l.push(n.valor); });
    if (m.aoSalvar) { try { m.aoSalvar(ctx.V, id); } catch (e) {} }
    toast(m.msgSalvo || 'Guardado no celular ✔ Envia sozinho quando tiver internet');
    onSalvo(); sincronizar();
    if (m.aposSalvar) { try { m.aposSalvar(payload.dados); } catch (e) {} }
  };
  container.append(btn);
  ctx.refresh();
  return ctx;
}

/* ---------- navegação dos módulos ---------- */
function ultimoTexto(m) {
  if (m.id === 'estoque' && dieselEmAlerta()) return `Diesel: ${fmt(S.dados.diesel.litros, 0)} L`;
  if (m.id === 'estoque' && chegadas().length) return `${chegadas().length} ${chegadas().length === 1 ? 'chegada' : 'chegadas'} para aprovar`;
  if (m.id === 'hidrometro' && recebeAviso() && hidrometroPendente()) return 'Leitura do mês pendente';
  if (m.id === 'hidrorepelente' && recebeAviso() && lavagensDoUsuario().length) { const n = lavagensDoUsuario().length; return `${n} ${n === 1 ? 'lavagem pendente' : 'lavagens pendentes'}`; }
  if (m.id === 'receitas_abertas') { const n = (S.dados.receitas || []).length; return n ? `${n} em aberto` : 'Nenhuma em aberto'; }
  if (m.id === 'aplicar') { const n = (S.dados.receitas || []).length; return n ? `${n} ${n === 1 ? 'receita' : 'receitas'} para aplicar` : 'Nenhuma receita aberta'; }
  if (m.id === 'estoque') { const n = (S.dados.estoque || []).length; return n ? (n === 1 ? '1 produto' : `${n} produtos`) : ''; }
  const r = ((S.dados.ultimos || {})[m.id] || [])[0];
  if (!r) return '';
  return `Último: ${String(r[0]).slice(0, 10)}`;
}
// Seções do menu, na ordem de cada uma. Para renomear uma seção ou mudar um bloco de lugar, é só editar esta lista.
const SECOES_MENU = [
  { titulo: 'Aplicação e monitoramento', ids: ['receitas_abertas', 'receita', 'aplicar', 'manejo', 'psilideo', 'bichofurao', 'mapa_bf'] },
  { titulo: 'Água e irrigação', ids: ['hidrometro', 'irrigacao', 'tensiometro', 'pluviometro'] },
  { titulo: 'Limpeza', ids: ['limpeza_local', 'limpeza_equip', 'hidrorepelente'] },
  { titulo: 'Diesel', ids: ['abastecimento', 'diesel'] },
  { titulo: 'Expedição', ids: ['expedicao'] },
  { titulo: 'Estoque', ids: ['estoque'] }
];
// O que cada perfil vê no menu (o perfil vem da aba Usuarios). Para mudar, edite só esta lista.
const PERFIS_MENU = {
  agronomo: { so: ['receita', 'receitas_abertas', 'bichofurao', 'mapa_bf'] },
  aplicador: { menos: ['receita'] },   // vê as Receitas em aberto só para consultar (editar e cancelar são do agrônomo)
  adm: {}, proprietario: {}, todos: {},
  tecnico: { menos: ['manejo'] }   // perfil antigo (código de acesso)
};
function podeVer(id) {
  const p = PERFIS_MENU[S.perfil] || {};
  if (p.so) return p.so.includes(id);
  return !(p.menos || []).includes(id);
}
function montarMenu() {
  renderAlertaReceitas();
  const g = $('#grid-modulos'); g.replaceChildren();
  const visivel = m => podeVer(m.id);
  const bloco = m => el('button', { class: 'mod' + classeAlertaModulo(m), onclick: () => abrirModulo(m) },
    el('span', { class: 'ic' }, ico(m.icone.replace('ph-', ''))), el('b', {}, m.nome), el('small', {}, ultimoTexto(m)));
  const porId = Object.fromEntries(MODULOS.map(m => [m.id, m]));
  const secao = (n, titulo, mods) => g.append(el('section', { class: 'menu-secao' },
    el('h2', { class: 'menu-titulo' }, el('span', { class: 'menu-num' }, String(n)), titulo), el('div', { class: 'menu' }, mods.map(bloco))));
  let n = 0;
  SECOES_MENU.forEach(sec => { const mods = sec.ids.map(id => porId[id]).filter(m => m && visivel(m)); if (mods.length) secao(++n, sec.titulo, mods); });
  const usados = new Set(SECOES_MENU.flatMap(x => x.ids)), sobras = MODULOS.filter(m => !usados.has(m.id) && visivel(m));
  if (sobras.length) secao(++n, 'Outros', sobras);   // garantia: um bloco que não está em nenhuma seção não some
  g.append(el('p', { class: 'versao' }, `Versão ${APP_VERSAO}${S.nome ? ' · ' + S.nome : ''} · `,
    el('button', { type: 'button', class: 'link', style: 'margin:0;padding:0;font-size:12px', onclick: atualizarListas }, 'atualizar listas'), ' · ',
    el('button', { type: 'button', class: 'link', style: 'margin:0;padding:0;font-size:12px', onclick: abrirTrocaSenha }, 'trocar senha'), ' · ',
    el('button', { type: 'button', class: 'link', style: 'margin:0;padding:0;font-size:12px', onclick: sairDoAparelho }, 'sair')));
}

function abrirModulo(m) {
  if (m.custom) return m.custom();
  $('#form-titulo').textContent = m.nome;
  const ult = $('#form-ultimos'), lista = (S.dados.ultimos || {})[m.id] || [];
  ult.replaceChildren();
  if (lista.length) { ult.hidden = false; ult.append(el('details', {}, el('summary', {}, 'Últimos lançamentos'), lista.map(r => el('div', {}, r.filter(Boolean).join(' · '))))); } else ult.hidden = true;
  mostrar('tela-form');
  montarForm(m, $('#form-root'), irMenu);
}



// O mostrador do tensiômetro só tem valores negativos (0 a -100 kPa): a leitura vale com ou sem o sinal de menos.
const normTensio = v => { const n = numero(v); return n == null ? null : (n === 0 ? 0 : -Math.abs(n)); };
const kpaTxt = n => (n < 0 ? '−' : '') + fmt(Math.abs(n));
// leitura anterior e variação (+ ou -) do tensiômetro de um talhão, como no hidrômetro
function infoTensio(s, E, prof, chave) {
  const ant = (E.tensio || {})[`${s.__opt}|${prof}`];
  if (!ant) return `${prof} cm: primeira leitura deste tensiômetro.`;
  const prev = normTensio(ant.leitura);   // leituras antigas guardadas sem o sinal também valem como negativas
  const base = `${prof} cm · leitura anterior: ${kpaTxt(prev)} kPa em ${fmtData(ant.data)} ${String(ant.data).slice(11, 16)}`;
  const l = normTensio(s[chave]); if (l == null) return base;
  const v = Math.round((l - prev) * 10) / 10;
  return `${base}\nVariação: ${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v))} kPa${v < 0 ? ' (solo mais seco)' : v > 0 ? ' (solo mais úmido)' : ' (sem mudança)'}`;
}

/* =========================================================
   MAPA DAS ARMADILHAS DE BICHO-FURÃO (1ª coordenada de cada talhão)
   ========================================================= */
const svgEl = (tag, attrs = {}, ...kids) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  kids.flat().forEach(c => { if (c != null) e.append(c); });
  return e;
};
const svgTxt = (attrs, txt) => { const t = svgEl('text', attrs); t.textContent = txt; return t; };
const linkPonto = p => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
function pontosBF() {
  const c = S.dados.coordsBF || {};
  return TALHOES.map(t => ({ t, ...(c[t] || {}) })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng));
}
// croqui sem fundo de satélite (o app não carrega imagens da internet): posições relativas, norte para cima, com escala
function croquiBF(pontos) {
  const W = 340, H = 250, pad = 38, lat0 = pontos.reduce((a, p) => a + p.lat, 0) / pontos.length, lng0 = pontos.reduce((a, p) => a + p.lng, 0) / pontos.length;
  const xy = pontos.map(p => ({ ...p, mx: (p.lng - lng0) * Math.cos(lat0 * Math.PI / 180) * 111320, my: (p.lat - lat0) * 110540 }));
  const larg = Math.max(120, Math.max(...xy.map(p => Math.abs(p.mx))) * 2), alt = Math.max(120, Math.max(...xy.map(p => Math.abs(p.my))) * 2);
  const esc = Math.min((W - 2 * pad) / larg, (H - 2 * pad) / alt);   // pixels por metro
  const px = p => W / 2 + p.mx * esc, py = p => H / 2 - p.my * esc;
  const nice = [20, 50, 100, 200, 500, 1000, 2000, 5000].find(n => n * esc >= 50) || 5000;
  return svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'croqui', role: 'img', 'aria-label': 'Croqui das armadilhas de bicho-furão' },
    svgEl('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 14, class: 'croqui-fundo' }),
    svgEl('path', { d: `M${W - 24} 38 l6 -16 l6 16 M${W - 18} 22 v-10`, class: 'croqui-norte' }),
    svgTxt({ x: W - 18, y: 52, 'text-anchor': 'middle', class: 'croqui-txt' }, 'N'),
    svgEl('line', { x1: 16, y1: H - 18, x2: 16 + nice * esc, y2: H - 18, class: 'croqui-escala' }),
    svgTxt({ x: 16, y: H - 24, class: 'croqui-txt' }, nice >= 1000 ? `${nice / 1000} km` : `${nice} m`),
    xy.map(p => svgEl('g', {},
      svgEl('circle', { cx: px(p), cy: py(p), r: 9, class: 'croqui-ponto' }),
      svgTxt({ x: px(p), y: py(p) + 4, 'text-anchor': 'middle', class: 'croqui-num' }, p.t.replace('TALHÃO ', '')),
      svgTxt({ x: px(p), y: py(p) - 14, 'text-anchor': 'middle', class: 'croqui-txt' }, `${p.t.replace('TALHÃO ', 'T')} · ${fmt(infoTalhao(p.t).ha)} ha`))));
}
function kmlBF(pontos) {
  const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Armadilhas de bicho-furão - Sítio Santa Izabel</name>` +
    pontos.map(p => { const i = infoTalhao(p.t); return `<Placemark><name>${xml(p.t)}</name><description>${xml(`${fmt(i.ha)} ha · ${i.armadilhas} armadilha(s) · capturada em ${fmtData(p.data)}`)}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`; }).join('') +
    `</Document></kml>`;
}
function baixarKml(pontos) {
  const url = URL.createObjectURL(new Blob([kmlBF(pontos)], { type: 'application/vnd.google-earth.kml+xml' }));
  const a = el('a', { href: url, download: 'armadilhas_bicho_furao.kml' }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}
function abrirMapaBF() {
  mostrar('tela-form'); S.tela = 'mapa-bf'; $('#form-titulo').textContent = 'Mapa das armadilhas'; $('#form-ultimos').hidden = true;
  const root = $('#form-root'); root.replaceChildren();
  const pontos = pontosBF();
  if (!pontos.length) { root.append(el('p', { class: 'sub' }, 'Ainda não há coordenada guardada. No Monitoramento Bicho-furão, a primeira coordenada capturada de cada talhão fica guardada e aparece aqui.')); return; }
  root.append(el('p', { class: 'sub' }, 'Cada talhão aparece com a coordenada da 1ª captura. Este croqui mostra as posições relativas; para ver no mapa de satélite, use os botões do Google Maps.'));
  root.append(croquiBF(pontos));
  TALHOES.forEach(t => {
    const p = pontos.find(x => x.t === t), i = infoTalhao(t);
    root.append(el('div', { class: 'cartao' }, el('strong', {}, t),
      el('span', { class: 'sub', style: 'display:block' }, `${fmt(i.ha)} ha · ${i.armadilhas} ${i.armadilhas === 1 ? 'armadilha' : 'armadilhas'}`),
      p ? el('span', { class: 'sub', style: 'display:block' }, `${p.texto} · capturada em ${fmtData(p.data)}`) : el('span', { class: 'sub', style: 'display:block' }, 'Ainda sem coordenada: capture no próximo monitoramento.'),
      p ? el('a', { class: 'btn sec', href: linkPonto(p), target: '_blank', rel: 'noopener', style: 'margin-top:10px;text-align:center;text-decoration:none' }, 'Abrir no Google Maps') : null));
  });
  root.append(el('a', { class: 'btn', href: `https://www.google.com/maps/dir/${pontos.map(p => `${p.lat},${p.lng}`).join('/')}`, target: '_blank', rel: 'noopener', style: 'text-align:center;text-decoration:none' }, 'Ver todos no Google Maps'));
  root.append(el('button', { type: 'button', class: 'btn sec', onclick: () => baixarKml(pontos) }, 'Baixar o mapa (arquivo KML)'));
  root.append(el('p', { class: 'sub' }, 'O arquivo KML abre no Google Earth e no Google Meu Mapas, com um marcador em cada talhão. Para trocar a coordenada de um talhão, corrija na aba coordenadas_talhao da planilha.'));
}

/* =========================================================
   CHEGADA DE PRODUTOS PELA NOTA FISCAL (relatório do DANFE View): o usuário aprova o que chegou
   ========================================================= */
const UN_NF = { GL: ['galão', 'galões'], BAL: ['balde', 'baldes'], PCT: ['pacote', 'pacotes'], SAC: ['saco', 'sacos'], SC: ['saco', 'sacos'], UN: ['unidade', 'unidades'], UND: ['unidade', 'unidades'],
  CX: ['caixa', 'caixas'], 'PC-': ['peça', 'peças'], PC: ['peça', 'peças'], KG: ['kg', 'kg'], L: ['litro', 'litros'], LT: ['litro', 'litros'] };
const nomeUnNF = (un, n) => (UN_NF[String(un).toUpperCase()] || [String(un).toLowerCase(), String(un).toLowerCase()])[n === 1 ? 0 : 1];
const chegadas = () => S.dados.chegadas || [];
// o que já foi aprovado/recusado neste celular e ainda não foi enviado sai da lista
async function ajustarChegadasComFila(lista) {
  const feitos = new Set((await DB.todos()).filter(i => i.status !== 'erro' && i.payload && i.payload.modulo === 'nfe_aprovar').map(i => i.payload.dados.id));
  return lista.filter(c => !feitos.has(c.id));
}
function textoEmbalagem(c) {
  if (c.embValor > 0 && !['L', 'KG', 'LT'].includes(String(c.unNF).toUpperCase()))
    return `${fmt(c.qtdNF)} ${nomeUnNF(c.unNF, c.qtdNF)} × ${fmt(c.embValor)} ${c.embUn} = ${fmt(c.totalQtd)} ${c.totalUn}`;
  return `${fmt(c.totalQtd)} ${c.totalUn}`;
}
function renderAlertaChegadas() {
  const box = $('#alerta-chegadas'); if (!box) return;
  const n = podeVer('estoque') ? chegadas().length : 0;
  if (!n) { box.hidden = true; return; }
  box.hidden = false; box.className = 'alerta-rec prio-3';
  box.replaceChildren(el('span', { class: 'alerta-txt' },
    el('b', {}, n === 1 ? 'Chegou 1 produto na nota fiscal: aprove' : `Chegaram ${n} produtos nas notas fiscais: aprove`),
    el('small', {}, 'Confirme o que chegou para entrar no estoque')),
    el('span', { class: 'prio' }, 'Aprovar'));
}
async function enviarAprovacao(c, dados, aviso) {
  const id = uid();
  const payload = { acao: 'salvar', modulo: 'nfe_aprovar', id_transacao: id, dados: { id: c.id, ...dados }, novasListas: [] };
  if (!(await guardar({ id_transacao: id, payload, criado: Date.now(), titulo: `${dados.decisao === 'ignorar' ? 'Nota excluída do app' : dados.decisao === 'ja_lancado' ? 'Nota já lançada antes' : 'Chegada'}: ${c.nome}` }))) return false;
  S.dados.chegadas = chegadas().filter(x => x.id !== c.id);
  try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
  toast(aviso); renderAlertaReceitas(); sincronizar();
  return true;
}
// Antes de lançar a chegada, pergunta SEMPRE se o produto já foi lançado ou contado no estoque (o diesel, por exemplo, chega no sítio antes da nota).
// Devolve 'agora' (lançar), 'antes' (já estava lançado: só tirar da lista, sem mexer no estoque) ou null (voltar).
function perguntarJaLancado(c, alvo) {
  return new Promise(resolve => {
    const fundo = el('div', { class: 'modal-rec modal-ja-lancado' });
    const fechar = r => { fundo.remove(); resolve(r); };
    const diesel = c.tipo === 'DIESEL';
    fundo.append(el('div', { class: 'cx' },
      el('h2', {}, 'Antes de lançar'),
      el('p', { style: 'margin:0 0 6px' }, el('b', {}, c.nome), ` · NF ${c.nf}`),
      el('p', { style: 'margin:0 0 10px' }, diesel
        ? 'Este diesel já foi lançado na Chegada de diesel, ou o tanque já foi medido depois que ele chegou?'
        : 'Este produto já foi lançado ou contado no estoque antes de a nota chegar (por exemplo, uma contagem feita depois que ele chegou ao sítio)?'),
      c.aviso ? el('div', { class: 'aviso-chegada' }, '⚠ ' + c.aviso) : null,
      alvo ? el('div', { class: 'dica' }, `Vai entrar no estoque como: ${alvo.nome}\nQuantidade: ${fmt(alvo.qtd)} ${alvo.un}`) : null,
      alvo && alvo.avisoUn ? el('div', { class: 'aviso-chegada' }, '⚠ ' + alvo.avisoUn) : null,
      el('button', { type: 'button', class: 'btn', onclick: () => fechar('agora') }, 'Não, ainda não lancei: lançar agora'),
      el('button', { type: 'button', class: 'btn sec', onclick: () => fechar('antes') }, 'Sim, já lancei antes: só tirar da lista'),
      el('button', { type: 'button', class: 'link', style: 'display:block;margin:14px auto 0', onclick: () => fechar(null) }, 'Voltar')));
    document.body.append(fundo);
  });
}
// em qual produto a chegada vai entrar, e aviso se a unidade não bate com a do estoque desse produto
function alvoChegada(c, pid, nomeNovo, qtd, un) {
  if (c.tipo === 'DIESEL') return { nome: 'Diesel (tanque)', qtd, un };
  if (!pid || pid === 'NOVO') return { nome: `${nomeNovo || c.nome} (produto novo no cadastro)`, qtd, un };
  const p = (S.dados.produtos || []).find(x => x.id === pid), e = (S.dados.estoque || []).find(x => x.id === pid);
  const nome = p ? p.nome : pid;
  const avisoUn = e && e.un && paraBaseJS(1, e.un).g !== paraBaseJS(1, un).g
    ? `${nome} está no estoque em ${e.un} e esta nota é em ${un}. Se "${c.nome}" não é o mesmo produto, volte, toque em "Ajustar…" e escolha "É um produto novo (cadastrar)".` : '';
  return { nome, qtd, un, avisoUn };
}
const MSG_JA_LANCADO = 'Ok: tirei da lista. O estoque não mudou (já estava lançado).';
function cartaoChegada(c, redesenhar) {
  const diesel = c.tipo === 'DIESEL', exigePA = c.tipo === 'DEFENSIVO';   // defensivo sem princípio ativo não serve para achar produto equivalente
  const noCadastro = (S.dados.produtos || []).find(p => p.id === c.sugestaoId);
  // só aprova direto o que já foi confirmado antes (e, no defensivo, já tem princípio ativo); uma sugestão parecida pede conferência
  const pronto = diesel || (c.sugestaoId && c.dicionario && (!exigePA || c.principio || (noCadastro && noCadastro.principio)));
  const painel = el('div', { class: 'painel-prod', hidden: true });
  const sel = el('select', {}, el('option', { value: '' }, 'Escolha o produto do cadastro…'),
    ...(S.dados.produtos || []).map(p => el('option', { value: p.id, selected: p.id === c.sugestaoId ? true : null }, p.id === c.sugestaoId && !c.dicionario ? `${p.nome} (sugestão: confira)` : p.nome)), el('option', { value: 'NOVO', selected: !c.sugestaoId ? true : null }, 'É um produto novo (cadastrar)'));
  const nome = el('input', { type: 'text', value: c.nome, autocomplete: 'off' }), pa = el('input', { type: 'text', value: c.principio, placeholder: 'Princípio ativo', autocomplete: 'off' });
  const classe = el('select', {}, el('option', { value: '' }, 'Classe toxicológica (se tiver)'), ...(S.dados.classes || []).map(x => el('option', { value: x }, x)));
  const conc = el('input', { type: 'text', value: c.concentracao, placeholder: 'Concentração (ex.: 84 SC)', autocomplete: 'off' });
  const qtd = el('input', { type: 'number', inputmode: 'decimal', step: 'any', value: String(c.totalQtd) });
  const un = el('select', {}, ['L', 'ML', 'KG', 'G', 'UN'].map(u => el('option', { value: u, selected: u === c.totalUn ? true : null }, u)));
  const novo = el('div', {}, el('label', { class: 'rot' }, 'Nome do produto'), nome, el('label', { class: 'rot' }, 'Classe'), classe);
  const paBox = el('div', {}, el('label', { class: 'rot' }, exigePA ? (c.principio ? 'Princípio ativo' : 'Princípio ativo (a nota não traz: digite) *') : 'Princípio ativo (se tiver)'), pa);
  const escolhido = () => (S.dados.produtos || []).find(p => p.id === sel.value);
  // o princípio ativo aparece no produto novo e também quando o produto do cadastro está sem princípio ativo
  const atualiza = () => { const n = sel.value === 'NOVO'; novo.hidden = !n; paBox.hidden = !(n || (escolhido() && !escolhido().principio)); };
  sel.addEventListener('change', atualiza); atualiza();
  const confirmar = el('button', { type: 'button', class: 'btn' }, 'Confirmar que chegou');
  confirmar.onclick = async () => {
    const q = numero(qtd.value);
    if (!(q > 0)) return toast('Informe a quantidade que chegou.', 'erro');
    if (!diesel && !sel.value) return toast('Escolha o produto ou marque como produto novo.', 'erro');
    if (!diesel && sel.value === 'NOVO' && !nome.value.trim()) return toast('Escreva o nome do produto novo.', 'erro');
    if (!diesel && exigePA && !paBox.hidden && !pa.value.trim()) { pa.focus(); return toast('Digite o princípio ativo do produto (a nota não traz).', 'erro'); }
    const resp = await perguntarJaLancado(c, alvoChegada(c, diesel ? '' : sel.value, nome.value.trim(), q, un.value)); if (!resp) return;
    if (resp === 'antes') { confirmar.disabled = true; if (await enviarAprovacao(c, { decisao: 'ja_lancado' }, MSG_JA_LANCADO)) redesenhar(); else confirmar.disabled = false; return; }
    confirmar.disabled = true;
    const eNovo = !diesel && sel.value === 'NOVO';
    const ok = await enviarAprovacao(c, { decisao: 'aprovar', produtoId: diesel ? '' : sel.value, nome: nome.value.trim(), principio: pa.value.trim(), classe: classe.value, concentracao: conc.value.trim(), quantidade: String(q), unidade: un.value }, eNovo ? 'Chegada aprovada ✔ Produto novo: depois preencha a ficha na aba Book' : 'Chegada aprovada ✔ Entra no estoque quando enviar');
    if (ok) { redesenhar(); if (!diesel && !eNovo) lembrarFicha(sel.value); } else confirmar.disabled = false;
  };
  painel.append(...(diesel ? [] : [el('label', { class: 'rot' }, 'Produto no cadastro'), sel, novo, paBox, el('label', { class: 'rot' }, 'Concentração'), conc]),
    el('label', { class: 'rot' }, diesel ? 'Litros que chegaram' : 'Quanto chegou (total)'), el('div', { class: 'duplo' }, qtd, un), confirmar);
  const rapido = el('button', { type: 'button', class: 'btn' }, 'Chegou ✔');
  rapido.onclick = async () => {
    if (!pronto) { painel.hidden = false; if (exigePA && !paBox.hidden && !pa.value.trim()) pa.focus(); return toast(exigePA && !c.principio ? 'A nota não traz o princípio ativo: digite e confirme.' : 'Confira o produto e a quantidade e confirme.'); }
    const resp = await perguntarJaLancado(c, alvoChegada(c, diesel ? '' : c.sugestaoId, c.nome, c.totalQtd, c.totalUn)); if (!resp) return;
    if (resp === 'antes') { rapido.disabled = true; if (await enviarAprovacao(c, { decisao: 'ja_lancado' }, MSG_JA_LANCADO)) redesenhar(); else rapido.disabled = false; return; }
    rapido.disabled = true;
    const ok = await enviarAprovacao(c, { decisao: 'aprovar', produtoId: diesel ? '' : c.sugestaoId, nome: c.nome, principio: c.principio, concentracao: c.concentracao, quantidade: String(c.totalQtd), unidade: c.totalUn }, 'Chegada aprovada ✔ Entra no estoque quando enviar');
    if (ok) { redesenhar(); if (!diesel) lembrarFicha(c.sugestaoId); } else rapido.disabled = false;
  };
  const recusar = el('button', { type: 'button', class: 'btn sec' }, 'Excluir do app');
  recusar.onclick = async () => {
    if (!confirm(`Deseja realmente excluir esta nota do app?\n\n${c.nome}\nNF ${c.nf}${c.fornecedor ? ' · ' + c.fornecedor : ''}\n\nO item some só da lista do app: o estoque não muda, e a nota fiscal continua no DANFE View e no Drive.\n\nUse quando o produto não chegou ou já foi lançado antes.`)) return;
    if (await enviarAprovacao(c, { decisao: 'ignorar' }, 'Nota excluída do app (o estoque não mudou)')) redesenhar();
  };
  return el('div', { class: 'cartao' },
    el('strong', {}, c.nome), el('span', { class: 'sub', style: 'display:block' }, diesel ? 'Diesel' : (c.principio ? `Princípio ativo: ${c.principio}` : (exigePA ? 'Princípio ativo: a nota não traz (será pedido ao aprovar)' : 'Sem princípio ativo na nota'))),
    el('span', { class: 'sub', style: 'display:block' }, `NF ${c.nf} · ${fmtData(c.emissao)}${c.concentracao ? ' · ' + c.concentracao : ''}`),
    c.fornecedor ? el('span', { class: 'sub', style: 'display:block' }, `Fornecedor: ${c.fornecedor}`) : null,
    c.aviso ? el('div', { class: 'aviso-chegada' }, '⚠ ' + c.aviso) : null,
    el('span', { style: 'display:block;margin:6px 0;font-weight:700;color:var(--verde)' }, textoEmbalagem(c)),
    !diesel ? el('span', { class: 'sub', style: 'display:block' }, c.sugestaoId ? `No cadastro: ${c.sugestaoNome}${c.dicionario ? ' (já confirmado antes)' : ' (confira)'}` : 'Produto ainda não cadastrado') : null,
    c.lote ? el('span', { class: 'sub', style: 'display:block' }, `Lote ${c.lote}${c.validade ? ' · validade ' + c.validade : ''}`) : null,
    el('div', { class: 'duplo', style: 'margin-top:10px' }, rapido, el('button', { type: 'button', class: 'btn sec', onclick: () => { painel.hidden = !painel.hidden; } }, 'Ajustar…')),
    recusar, painel);
}
// lê o arquivo do DANFE View (acentos em Latin-1; se vier em UTF-8, lê de novo assim)
function lerArquivoTexto(f, cod) { return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsText(f, cod); }); }
async function importarRelatorioNfe(arquivos, status, redesenhar) {
  try {
    status.textContent = 'Lendo os arquivos…';
    const lista = [];
    for (const f of arquivos) {
      const xml = /\.xml$/i.test(f.name);
      let texto = await lerArquivoTexto(f, xml ? 'UTF-8' : 'ISO-8859-1');
      if (!xml && /Ã[§£©ª³µ]/.test(texto)) texto = await lerArquivoTexto(f, 'UTF-8');   // o CSV do DANFE View vem em Latin-1; se vier em UTF-8, lê assim
      lista.push({ nome: f.name, texto });
    }
    const r = await api({ acao: 'nfe_importar', arquivos: lista });
    if (!r.sucesso) throw new Error(r.erro || 'Não foi possível importar');
    S.dados.chegadas = await ajustarChegadasComFila(r.chegadas || []);
    try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
    const x = r.resumo;
    const msg = `${arquivos.length} arquivo(s) lido(s): ${x.novos || 0} produto(s) novo(s) para aprovar · ${x.repetidos || 0} já importado(s) · ${x.foraDoEstoque || 0} item(ns) fora do estoque agrícola${x.outrosDocumentos ? ' · ' + x.outrosDocumentos + ' documento(s) que não são compra do sítio' : ''}${x.cancelados ? ' · ' + x.cancelados + ' cancelado(s)' : ''}${x.antigos ? ' · ' + x.antigos + ' compra(s) antiga(s) ignorada(s)' : ''}.`;
    toast(x.novos ? `${x.novos} produto(s) para aprovar ✔` : 'Nenhum produto novo nestes arquivos'); renderAlertaReceitas(); redesenhar(msg);
  } catch (e) { status.textContent = ''; toast(/fetch|Failed|network/i.test(e.message) ? 'Sem internet: importe de novo quando conectar.' : e.message, 'erro'); }
}
function renderChegou(root, msg) {
  root.replaceChildren();
  const lista = chegadas();
  root.append(el('h3', { class: 'secao' }, lista.length ? `Para aprovar (${lista.length})` : 'Para aprovar'));
  if (lista.length) lista.forEach(c => root.append(cartaoChegada(c, () => { renderChegou(root); renderAlertaReceitas(); })));
  else root.append(el('p', { class: 'sub' }, 'Nenhum produto esperando aprovação. Quando um relatório do DANFE View for importado, os produtos que chegaram aparecem aqui.'));
  const status = el('p', { class: 'sub' }, msg || '');
  const arq = el('input', { type: 'file', accept: '.xml,.csv,text/xml,application/xml,text/csv', multiple: true, hidden: true, onchange: ev => { const fs = [...ev.target.files]; if (fs.length) importarRelatorioNfe(fs, status, m => renderChegou(root, m)); ev.target.value = ''; } });
  root.append(el('h3', { class: 'secao' }, 'Importar as notas do DANFE View'),
    el('p', { class: 'sub' }, 'Escolha os arquivos XML das notas (pode marcar vários) ou o relatório em CSV. Só entram defensivos, adubos, feromônios e diesel; o resto é ignorado. Se a pasta do Drive já está ligada, isso é automático e você só aprova aqui.'),
    el('label', { class: 'btn sec', style: 'display:block;text-align:center;cursor:pointer' }, 'Escolher arquivos (.xml ou .csv)', arq), status);
  root.append(el('h3', { class: 'secao' }, 'Chegou sem relatório?'), el('p', { class: 'sub' }, 'Tire a foto da nota fiscal.'));
  const cx = el('div'); root.append(cx);
  montarForm(formNota(null), cx, () => { abrirEstoque('posicao'); });
}

/* =========================================================
   BOOK DE PRODUTOS: ficha técnica de cada produto (nome, princípio ativo, classificação toxicológica, concentração, cuidados com a calda)
   ========================================================= */
let bookApenasSem = false, bookBusca = '', bookAbrir = null, bookNovo = false;
const bookTmp = [];   // produto criado no Book que o servidor ainda não confirmou (some quando a lista é atualizada)
const bookNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
const fichaDe = id => (S.dados.fichas || []).find(f => f.id === id) || null;
const temFicha = p => { const f = fichaDe(p.id); return !!(f && f.cuidados); };
const produtosBook = () => { const reais = S.dados.produtos || []; return reais.concat(bookTmp.filter(t => !reais.some(o => bookNorm(o.nome) === bookNorm(t.nome)))).sort((a, b) => a.nome.localeCompare(b.nome)); };
const resumoCalda = t => { const x = String(t).replace(/\s+/g, ' ').trim(); return x.length > 140 ? x.slice(0, 140) + '…' : x; };

// depois de aprovar a chegada de um produto que ainda não tem ficha, oferece preencher agora
function lembrarFicha(pid) {
  const p = (S.dados.produtos || []).find(o => o.id === pid);
  if (p && !temFicha(p) && confirm(`${p.nome} ainda não tem ficha técnica no Book.\n\nPreencher agora?`)) { bookAbrir = p.id; bookBusca = ''; bookApenasSem = false; bookNovo = false; abrirEstoque('book'); }
}

function painelFicha(p, depois) {
  const novo = !p, f = p ? fichaDe(p.id) : null;
  const nome = el('input', { type: 'text', value: p ? p.nome : '', placeholder: 'Nome comercial (ex.: Vertimec 84 SC)', autocomplete: 'off', readonly: p ? true : null });
  const pa = el('input', { type: 'text', value: p ? p.principio : '', placeholder: 'Princípio ativo (ex.: Abamectina)', autocomplete: 'off' });
  const classe = el('input', { type: 'text', list: 'dl-classes-book', value: p ? p.classe : '', placeholder: 'Classificação toxicológica (ex.: Cat 3)', autocomplete: 'off' });
  const conc = el('input', { type: 'text', value: p ? p.concentracao : '', placeholder: 'Concentração (ex.: 84 SC)', autocomplete: 'off' });
  const calda = el('textarea', { rows: '7', placeholder: 'Ordem de mistura, pH ideal, produtos que não podem ir juntos, agitação, tempo de espera, o que fazer com a sobra…' }, f ? f.cuidados : '');
  const copia = el('div');
  // outro produto com o mesmo princípio ativo e ficha pronta: dá para copiar os cuidados e só ajustar
  const atualizaCopia = () => {
    copia.replaceChildren();
    const alvo = bookNorm(pa.value); if (!alvo) return;
    const outros = produtosBook().filter(o => (!p || o.id !== p.id) && bookNorm(o.principio) === alvo && temFicha(o));
    if (!outros.length) return;
    const sel = el('select', {}, outros.map(o => el('option', { value: o.id }, o.nome)));
    copia.append(el('label', { class: 'rot' }, 'Já existe ficha de outro produto com o mesmo princípio ativo'),
      el('div', { class: 'duplo' }, sel, el('button', { type: 'button', onclick: () => { calda.value = fichaDe(sel.value).cuidados; toast('Cuidados copiados: ajuste o que for diferente neste produto.'); } }, 'Copiar')));
  };
  pa.addEventListener('input', atualizaCopia); atualizaCopia();
  const salvar = el('button', { type: 'button', class: 'btn' }, 'Salvar ficha');
  salvar.onclick = async () => {
    const n = nome.value.trim();
    if (novo && !n) return toast('Escreva o nome do produto.', 'erro');
    if (novo) {   // produto que já está no book não é criado de novo: abre a ficha dele
      const ja = produtosBook().find(o => bookNorm(o.nome) === bookNorm(n));
      if (ja) { bookAbrir = ja.id; bookNovo = false; toast('Esse produto já está no Book: abri a ficha dele.'); return depois(); }
    }
    if (calda.value.trim().length > 3000) return toast('O texto dos cuidados está grande demais (máximo de 3000 letras).', 'erro');
    salvar.disabled = true;
    const id = uid(), pid = p && !String(p.id).startsWith('tmp_') ? p.id : 'NOVO';
    const dados = { produtoId: pid, nome: p ? p.nome : n, principio: pa.value.trim(), classe: classe.value.trim(), concentracao: conc.value.trim(), cuidados: calda.value.trim() };
    const payload = { acao: 'salvar', modulo: 'ficha_tecnica', id_transacao: id, dados, novasListas: [] };
    if (!(await guardar({ id_transacao: id, payload, criado: Date.now(), titulo: `Ficha técnica: ${dados.nome}` }))) { salvar.disabled = false; return; }
    let prod = p;   // já aparece na tela; o servidor confirma depois
    if (!prod) { prod = { id: 'tmp_' + id, tipo: 'Outros', nome: n, principio: '', classe: '', concentracao: '' }; bookTmp.push(prod); }
    ['principio', 'classe', 'concentracao'].forEach(k => { if (dados[k]) prod[k] = dados[k]; });
    const lista = S.dados.fichas = S.dados.fichas || [], ex = lista.find(x => x.id === prod.id);
    if (ex) ex.cuidados = dados.cuidados; else lista.push({ id: prod.id, cuidados: dados.cuidados, por: '', em: hoje(), pdf: '' });
    try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
    bookAbrir = null; bookNovo = false; toast('Ficha guardada ✔ O PDF é gerado quando enviar'); sincronizar(); depois();
  };
  return el('div', { class: 'painel-prod' },
    el('datalist', { id: 'dl-classes-book' }, (S.dados.classes || []).map(c => el('option', { value: c }))),
    el('label', { class: 'rot' }, 'Nome do produto'), nome,
    el('label', { class: 'rot' }, 'Princípio ativo'), pa,
    el('label', { class: 'rot' }, 'Classificação toxicológica'), classe,
    el('label', { class: 'rot' }, 'Concentração'), conc,
    el('label', { class: 'rot' }, 'Cuidados com a calda'), calda, copia, salvar);
}

function cartaoBook(p, redesenhar) {
  const f = fichaDe(p.id), ok = !!(f && f.cuidados), aberto = bookAbrir === p.id;
  const painel = painelFicha(p, redesenhar); painel.hidden = !aberto;
  const dados = [p.principio && `Princípio ativo: ${p.principio}`, p.classe && `Classe: ${p.classe}`, p.concentracao && `Conc.: ${p.concentracao}`].filter(Boolean).join(' · ');
  const card = el('div', { class: 'cartao' },
    el('div', { class: 'linha-book' }, el('strong', {}, p.nome), el('span', { class: 'chip ' + (ok ? 'chip-ok' : 'chip-falta') }, ok ? 'Ficha pronta' : 'Falta a ficha')),
    el('span', { class: 'sub', style: 'display:block' }, dados || 'Sem princípio ativo, classe ou concentração'),
    ok ? el('span', { class: 'sub', style: 'display:block;margin-top:4px' }, 'Calda: ' + resumoCalda(f.cuidados)) : null,
    el('div', { class: 'duplo', style: 'margin-top:10px' },
      el('button', { type: 'button', onclick: () => { painel.hidden = !painel.hidden; } }, ok ? 'Editar a ficha' : 'Criar a ficha'),
      f && f.pdf ? el('a', { href: f.pdf, target: '_blank', rel: 'noopener', class: 'btn-link' }, 'Ver o PDF') : el('span', { class: 'sub', style: 'align-self:center;text-align:center' }, ok ? 'PDF a caminho' : '')),
    painel);
  if (aberto) setTimeout(() => card.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
  return card;
}

function renderBook(root) {
  root.replaceChildren();
  const todos = produtosBook(), feitos = todos.filter(temFicha).length;
  root.append(el('p', { class: 'sub' }, todos.length ? `${feitos} de ${todos.length} produtos com a ficha técnica preenchida.` : 'Ainda não há produtos. Crie o primeiro no botão abaixo.'));
  const redesenhar = () => renderBook(root);
  const busca = el('input', { type: 'text', placeholder: 'Buscar por nome ou princípio ativo', value: bookBusca, autocomplete: 'off' });
  const lista = el('div');
  const desenhaLista = () => {
    lista.replaceChildren();
    const q = bookNorm(bookBusca);
    const vistos = todos.filter(p => (!bookApenasSem || !temFicha(p)) && (!q || bookNorm(p.nome).includes(q) || bookNorm(p.principio).includes(q)));
    if (!vistos.length) lista.append(el('p', { class: 'sub' }, bookApenasSem && !q ? 'Todas as fichas estão preenchidas.' : 'Nenhum produto encontrado.'));
    vistos.forEach(p => lista.append(cartaoBook(p, redesenhar)));
  };
  busca.addEventListener('input', () => { bookBusca = busca.value; desenhaLista(); });
  const filtro = el('button', { type: 'button', class: 'btn sec', style: 'margin-top:10px', onclick: () => { bookApenasSem = !bookApenasSem; redesenhar(); } }, bookApenasSem ? 'Mostrar todos os produtos' : 'Mostrar só os que faltam');
  const status = el('p', { class: 'sub' });
  const gerar = el('button', { type: 'button', class: 'btn sec', style: 'margin-top:10px' }, 'Gerar o book completo (PDF para imprimir)');
  gerar.onclick = async () => {
    gerar.disabled = true; status.textContent = 'Gerando o PDF…';
    try {
      const r = await api({ acao: 'book_gerar' });
      if (!r.sucesso) throw new Error(r.erro || 'Não foi possível gerar o book');
      status.replaceChildren(`Book pronto, com ${r.total} ficha(s): `, el('a', { href: r.url, target: '_blank', rel: 'noopener' }, 'abrir o PDF'));
    } catch (e) { status.textContent = ''; toast(/fetch|Failed|network/i.test(e.message) ? 'Sem internet: tente de novo quando conectar.' : e.message, 'erro'); }
    gerar.disabled = false;
  };
  const novo = el('button', { type: 'button', class: 'btn', style: 'margin-top:14px', onclick: () => { bookNovo = !bookNovo; bookAbrir = null; redesenhar(); } }, bookNovo ? 'Cancelar' : 'Novo produto no Book');
  root.append(busca, filtro, novo);
  if (bookNovo) { const p = painelFicha(null, redesenhar); p.style.marginTop = '8px'; root.append(el('div', { class: 'cartao' }, el('strong', {}, 'Novo produto'), p)); }
  root.append(lista, gerar, status);
  desenhaLista();
}

/* =========================================================
   DIESEL: saldo do tanque, avisos (200 L amarelo, 100 L vermelho) e pedido pelo WhatsApp
   ========================================================= */
const DIESEL_AMARELO = 200, DIESEL_VERMELHO = 100, DIESEL_WHATSAPP = '5514997730252';   // (14) 99773-0252
const dieselVazio = () => ({ temBase: false, baseData: '', baseLitros: null, entradas: 0, saidas: 0, litros: 0 });
const nivelDiesel = d => (!d || !d.temBase) ? 'sem-base' : d.litros <= DIESEL_VERMELHO ? 'vermelho' : d.litros <= DIESEL_AMARELO ? 'amarelo' : 'ok';
const dieselEmAlerta = () => ['amarelo', 'vermelho'].includes(nivelDiesel(S.dados.diesel));
// aplica um movimento ao saldo (medição, chegada ou abastecimento). Só conta o que é depois do dia da medição, como no servidor.
function aplicaDiesel(d, tipo, v, data) {
  const l = numero(v); if (l == null) return d;
  if (tipo === 'medicao') Object.assign(d, { temBase: true, baseData: String(data), baseLitros: l, entradas: 0, saidas: 0, litros: l });
  else if (!d.temBase || String(data) > d.baseData) { if (tipo === 'entrada') { d.entradas += l; d.litros += l; } else { d.saidas += l; d.litros -= l; } }
  ['litros', 'entradas', 'saidas'].forEach(k => { d[k] = Math.round(d[k] * 10) / 10; });
  return d;
}
function ajustarDieselLocal(tipo, v, data) {
  S.dados.diesel = aplicaDiesel(S.dados.diesel || dieselVazio(), tipo, v, data);
  try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
  renderAlertaReceitas();
}
// o saldo do servidor mais o que está na fila do celular (abastecimentos, chegadas e medições ainda não enviados)
async function dieselComFila(d) {
  const c = d ? JSON.parse(JSON.stringify(d)) : dieselVazio();
  (await DB.todos()).forEach(i => {
    if (i.status === 'erro' || !i.payload) return;
    const m = i.payload.modulo, x = i.payload.dados || {};
    if (m === 'abastecimento') aplicaDiesel(c, 'saida', x.litros, x.data);
    else if (m === 'diesel') aplicaDiesel(c, 'entrada', x.litros, x.data);
    else if (m === 'diesel_medicao') aplicaDiesel(c, 'medicao', x.litros, x.data);
  });
  return c;
}
function linkDiesel(qtd) {
  const d = S.dados.diesel || dieselVazio(), n = numero(qtd);
  const linhas = ['Olá! Pedido de diesel para o Sítio Santa Izabel.', `Saldo atual no tanque: ${fmt(d.litros, 1)} litros (${fmtData(hoje())}).`, n > 0 ? `Quantidade desejada: ${fmt(n, 0)} litros.` : null, 'Obrigado!'].filter(Boolean);
  return `https://wa.me/${DIESEL_WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`;
}
function renderAlertaDiesel() {
  const box = $('#alerta-diesel'); if (!box) return;
  const n = nivelDiesel(S.dados.diesel);
  if ((n !== 'amarelo' && n !== 'vermelho') || !podeVer('estoque')) { box.hidden = true; return; }
  const d = S.dados.diesel;
  box.hidden = false; box.className = 'alerta-rec ' + (n === 'vermelho' ? 'prio-0' : 'prio-2');
  box.replaceChildren(el('span', { class: 'alerta-txt' },
    el('b', {}, n === 'vermelho' ? `Diesel crítico: restam ${fmt(d.litros, 0)} L` : `Diesel baixo: restam ${fmt(d.litros, 0)} L`),
    el('small', {}, 'Toque para pedir diesel pelo WhatsApp')),
    el('span', { class: 'prio' }, n === 'vermelho' ? 'Crítico' : 'Atenção'));
}
function renderDiesel(root) {
  root.replaceChildren();
  const d = S.dados.diesel, n = nivelDiesel(d);
  if (n === 'sem-base') {
    root.append(el('div', { class: 'cartao' }, el('strong', {}, 'Ainda não há medição do tanque'),
      el('p', { class: 'sub' }, 'Para o saldo de diesel ficar certo, meça quanto há no tanque agora. A partir daí o app soma as chegadas e desconta os abastecimentos.'),
      el('button', { type: 'button', class: 'btn', onclick: () => { dieselMedindo = true; abrirEstoque('diesel'); } }, 'Medir o tanque agora')));
    root.append(el('p', { class: 'sub' }, `Sem a medição, os avisos de diesel baixo (${DIESEL_AMARELO} L amarelo e ${DIESEL_VERMELHO} L vermelho) ficam desligados.`));
    return;
  }
  const msg = { ok: `Diesel suficiente. O aviso amarelo começa em ${DIESEL_AMARELO} L e o vermelho em ${DIESEL_VERMELHO} L.`,
    amarelo: `Atenção: ${DIESEL_AMARELO} L ou menos no tanque. Hora de pedir diesel.`, vermelho: `Crítico: ${DIESEL_VERMELHO} L ou menos no tanque. Peça diesel agora.` }[n];
  root.append(el('div', { class: 'diesel-card nivel-' + n },
    el('div', { class: 'diesel-num' }, `${fmt(d.litros, 1)} L`), el('div', { class: 'diesel-msg' }, msg),
    el('small', {}, `Medido em ${fmtData(d.baseData)}: ${fmt(d.baseLitros, 1)} L · entraram ${fmt(d.entradas, 1)} L · saíram ${fmt(d.saidas, 1)} L`)));
  const qtd = el('input', { type: 'number', inputmode: 'decimal', min: '0', placeholder: 'Quantos litros pedir? (opcional)', autocomplete: 'off' });
  const zap = el('a', { class: 'btn zap', href: linkDiesel(''), target: '_blank', rel: 'noopener' }, 'Pedir diesel no WhatsApp');
  qtd.addEventListener('input', () => { zap.href = linkDiesel(qtd.value); });
  root.append(el('h3', { class: 'secao' }, 'Pedir diesel'), qtd, zap,
    el('p', { class: 'sub' }, 'O WhatsApp abre com a mensagem pronta para o (14) 99773-0252. Confira e envie.'));
  root.append(el('button', { type: 'button', class: 'btn sec', onclick: () => { dieselMedindo = true; abrirEstoque('diesel'); } }, 'Medir o tanque (acertar o saldo)'));
}

/* =========================================================
   LEITURA MENSAL DO HIDRÔMETRO: lembrete que aparece quando o mês vira e some quando as duas leituras são lançadas
   ========================================================= */
const ROTULO_HID = { A: 'A - Poço 1', B: 'B - Poço 2' };   // o que fica gravado na planilha continua sendo A e B
// null = nada a lembrar. Caso contrário: quais hidrômetros ainda não têm leitura NESTE mês.
function hidrometroPendente(hojeStr) {
  hojeStr = hojeStr || hoje();
  const mes = hojeStr.slice(0, 7), est = (S.dados.estado || {}).hidro || {};
  const faltam = ['A', 'B'].filter(h => !(est[h] && String(est[h].data).slice(0, 7) === mes));
  return faltam.length ? { mes, faltam } : null;
}
const moduloHidrometro = () => MODULOS.find(m => m.id === 'hidrometro');
function renderAlertaHidrometro() {
  const box = $('#alerta-hidrometro'); if (!box) return;
  const p = recebeAviso() ? hidrometroPendente() : null;
  if (!p) { box.hidden = true; const m = $('#aviso-hidrometro'); if (m && !m.hidden) { m.hidden = true; m.replaceChildren(); } return; }
  box.hidden = false; box.className = 'alerta-rec prio-1';
  box.replaceChildren(el('span', { class: 'alerta-txt' },
    el('b', {}, 'Lance a leitura do hidrômetro deste mês'),
    el('small', {}, `Falta: ${p.faltam.map(h => ROTULO_HID[h]).join(' e ')}`)),
    el('span', { class: 'prio' }, 'Do mês'));
}
// cartão de lembrete: uma vez por mês, na primeira vez que o app abre depois da virada do mês. Depois fica só a faixa no menu.
function verificarAvisoHidrometro() {
  const modal = $('#aviso-hidrometro');
  if (!modal || !modal.hidden || !S.codigo || S.tela === 'tela-acesso' || !recebeAviso() || !S.dadosFrescos) return;   // espera os dados do servidor: não cobra com informação velha
  const p = hidrometroPendente(); if (!p) return;
  if (localStorage.getItem('sitio_hidro_avisado') === p.mes) return;
  try { localStorage.setItem('sitio_hidro_avisado', p.mes); } catch (e) {}
  const fechar = () => { modal.hidden = true; modal.replaceChildren(); };
  modal.className = 'modal-rec prio-1';
  modal.replaceChildren(el('div', { class: 'cx' },
    el('span', { class: 'prio grande-prio' }, 'Do mês'),
    el('h2', {}, 'Leitura mensal do hidrômetro'),
    el('p', { class: 'cx-linha' }, el('b', {}, 'Começou um novo mês: lance as leituras.')),
    el('p', { class: 'cx-sub' }, `Falta lançar: ${p.faltam.map(h => ROTULO_HID[h]).join(' e ')}. A faixa de lembrete fica no menu até as leituras serem lançadas.`),
    el('button', { type: 'button', class: 'btn', onclick: () => { if (S.emFormulario && !confirm('Sair do lançamento atual? O que você digitou aqui será perdido.')) return; fechar(); abrirModulo(moduloHidrometro()); } }, 'Lançar a leitura agora'),
    el('button', { type: 'button', class: 'btn sec', onclick: fechar }, 'Depois')));
  modal.hidden = false; bip(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
}

/* =========================================================
   LAVAGEM DA ROUPA (hidrorrepelente) depois de cada aplicação
   ========================================================= */
const lavagens = () => S.dados.lavagens || [];
const lavagemSel = V => lavagens().find(l => l.idExec === V.refExec);
const lavagensDe = aplicador => lavagens().filter(l => l.aplicador === aplicador);
const lavagensDoUsuario = () => lavagens().filter(l => S.nome && normTxt(l.aplicador).includes(normTxt(S.nome)));   // "Ocimar" casa com "OCIMAR DONIZETE ZANIBONI"
const rotuloLavagem = l => `${l.aplicador.split(' ')[0]} · ${String(l.aplicacao).toLowerCase()} · fim ${fmtData(l.data)} ${String(l.fim).slice(11, 16)} · ${l.talhoes.map(t => t.replace('TALHÃO ', 'T')).join(', ')}`;
const moduloHidrorep = () => MODULOS.find(m => m.id === 'hidrorepelente');

// pendência montada a partir de uma aplicação que ainda não saiu do celular (o servidor só a conhece depois do envio)
function lavagemDeEnvio(dados, idTransacao) {
  if (!dados || !dados.aplicador || !dados.tipoAplicacao || dados.tipoAplicacao === 'MANEJO OPERACIONAL') return null;
  const pares = [];
  Object.keys(dados.itens || {}).forEach(t => Object.keys((dados.itens[t] || {}).areas || {}).forEach(a => { const p = dados.itens[t].areas[a]; pares.push({ talhao: t, fim: p.fim || p.inicio }); }));
  if (!pares.length) return null;
  const ult = pares.reduce((m, p) => String(p.fim) > String(m.fim) ? p : m);
  return { idExec: 'local:' + idTransacao, aplicador: dados.aplicador, aplicacao: dados.tipoAplicacao, fim: ult.fim, data: String(ult.fim).slice(0, 10), talhao: ult.talhao, talhoes: [...new Set(pares.map(p => p.talhao))].sort() };
}
// a lista vem do servidor; o que está na fila do celular (aplicações e lavagens ainda não enviadas) é aplicado por cima
async function ajustarLavagensComFila(lista) {
  const fila = await DB.todos();   // a aplicação que está na fila não gera pendência: a lavagem é lançada sozinha quando ela chega ao servidor
  fila.forEach(i => {
    if (i.status === 'erro' || !i.payload || i.payload.modulo !== 'hidrorepelente' || !i.payload.dados.refExec) return;
    const k = lista.findIndex(x => x.idExec === i.payload.dados.refExec); if (k >= 0) lista.splice(k, 1);
  });
  return lista;
}

function renderAlertaLavagem() {
  const box = $('#alerta-lavagem'); if (!box) return;
  const pend = recebeAviso() ? lavagensDoUsuario() : [];
  if (!pend.length) { box.hidden = true; return; }
  box.hidden = false;
  box.replaceChildren(el('span', { class: 'alerta-txt' },
    el('b', {}, pend.length > 1 ? `${pend.length} lavagens da roupa pendentes` : 'Lave a roupa e lance a lavagem'),
    el('small', {}, `${rotuloLavagem(pend[0])}. Sem isso, não dá para lançar outra aplicação.`)),
    el('span', { class: 'prio' }, 'Obrigatória'));
}
// mesma regra do servidor: no mesmo dia, mesma roupa e mesmo número; em outro dia, troca de roupa e soma 1 (depois da 30ª volta para 1)
function proximaLavagemJS(h, dia) {
  dia = String(dia || hoje()).slice(0, 10);
  if (!h || !h.conjunto) return { conjunto: 'Conjunto 1', n: 1 };
  const nDe = c => (h.n || {})[c] || 0;
  if (h.data && h.data === dia) return { conjunto: h.conjunto, n: nDe(h.conjunto) || 1, mesmoDia: true };
  const conjunto = h.conjunto === 'Conjunto 1' ? 'Conjunto 2' : 'Conjunto 1', u = nDe(conjunto);
  return { conjunto, n: u ? (u >= 30 ? 1 : u + 1) : 1 };
}
function registrarLavagemLocal(resp, dia) {
  const E = S.dados.estado = S.dados.estado || {}; E.hidrorep = E.hidrorep || {};
  const h = E.hidrorep[resp] = E.hidrorep[resp] || { conjunto: '', n: {}, data: '' };
  const p = proximaLavagemJS(h, dia); if (h.data && String(dia) < h.data) return;
  h.conjunto = p.conjunto; h.data = String(dia).slice(0, 10); h.n = h.n || {}; h.n[p.conjunto] = p.n;
  try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
}
function previaLavagemLocal(V) { const l = lavagemDeEnvio(V, 'x'); if (l) registrarLavagemLocal(l.aplicador, l.data); }
function lembrarLavagem(l) {
  const modal = $('#aviso-lavagem'); if (!modal || !l) return;
  const fechar = () => { modal.hidden = true; modal.replaceChildren(); };
  modal.className = 'modal-rec prio-0';
  modal.replaceChildren(el('div', { class: 'cx' },
    el('span', { class: 'prio grande-prio' }, 'Obrigatória'),
    el('h2', {}, 'Lembrete: lave a roupa'),
    el('p', { class: 'cx-linha' }, el('b', {}, `${l.aplicacao} terminada em ${fmtData(l.data)} às ${String(l.fim).slice(11, 16)}`)),
    el('p', { class: 'cx-sub' }, 'Lance a lavagem do hidrorrepelente com a data do fim da aplicação. Enquanto não lançar, o app não deixa começar outra aplicação.'),
    el('button', { type: 'button', class: 'btn', onclick: () => { fechar(); abrirModulo(moduloHidrorep()); } }, 'Lançar a lavagem agora'),
    el('button', { type: 'button', class: 'btn sec', onclick: fechar }, 'Depois')));
  modal.hidden = false; bip(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
}
function mostrarBloqueioLavagem(l) {
  mostrar('tela-form'); S.tela = 'lavagem-bloqueio'; $('#form-titulo').textContent = 'Lavagem pendente'; $('#form-ultimos').hidden = true;
  $('#form-root').replaceChildren(
    el('div', { class: 'cartao erro' },
      el('strong', {}, 'Antes de uma nova aplicação, lance a lavagem da roupa'),
      el('p', {}, rotuloLavagem(l)),
      el('p', { class: 'sub' }, 'A lavagem do hidrorrepelente entra com a data do fim da última aplicação.'),
      el('button', { type: 'button', class: 'btn', onclick: () => abrirModulo(moduloHidrorep()) }, 'Lançar a lavagem agora')),
    el('button', { type: 'button', class: 'link', onclick: abrirAplicar }, '← Voltar às receitas'));
}
const classeAlertaModulo = m => ((m.id === 'estoque' && (dieselEmAlerta() || chegadas().length)) || (m.id === 'hidrometro' && recebeAviso() && hidrometroPendente()) || (m.id === 'aplicar' && recebeAviso() && (S.dados.receitas || []).length) || (m.id === 'hidrorepelente' && recebeAviso() && lavagensDoUsuario().length)) ? ' alerta' : '';

/* =========================================================
   RECEITA (técnico) E APLICAÇÃO (aplicador)
   ========================================================= */
const recebeAviso = () => !['tecnico', 'agronomo'].includes(S.perfil);   // o técnico lança as receitas: não precisa do aviso de "nova receita"
const receitasOrdenadas = () => [...(S.dados.receitas || [])].sort((a, b) => ORDEM_PRIO.indexOf(a.prioridade) - ORDEM_PRIO.indexOf(b.prioridade) || String(a.prazo).localeCompare(String(b.prazo)));
// o aviso de "nova receita" também vale quando o técnico EDITA uma receita: a chave muda a cada edição (a receita sem edição mantém a chave antiga: o id)
const chaveVista = r => r.versao ? `${r.id}#${r.versao}` : r.id;
const receitasVistas = () => { try { return JSON.parse(localStorage.getItem('sitio_receitas_vistas')) || []; } catch (e) { return []; } };
const atrasada = r => String(r.prazo) < hoje();
function marcarReceitasVistas() { try { localStorage.setItem('sitio_receitas_vistas', JSON.stringify((S.dados.receitas || []).map(chaveVista))); } catch (e) {} renderAlertaReceitas(); }

// faixa no topo do menu: avisa que há receita e mostra a prioridade
function renderAlertaReceitas() {
  renderAlertaChegadas();
  renderAlertaDiesel();
  renderAlertaHidrometro();
  renderAlertaLavagem();
  const lista = receitasOrdenadas(), vistas = receitasVistas(), novas = lista.filter(r => !vistas.includes(chaveVista(r))), topo = lista[0];
  document.title = lista.length && recebeAviso() ? `(${lista.length}) Sítio Santa Izabel` : 'Sítio Santa Izabel';   // o número aparece até na aba do navegador
  if (!recebeAviso()) { const b = $('#alerta-receitas'), sn = $('#sino-receitas'); if (b) b.hidden = true; if (sn) sn.hidden = true; return; }

  const box = $('#alerta-receitas');
  if (box) {
    if (!lista.length) box.hidden = true;
    else {
      box.hidden = false; box.className = 'alerta-rec prio-' + Math.max(0, ORDEM_PRIO.indexOf(topo.prioridade));
      box.replaceChildren(
        el('span', { class: 'alerta-txt' },
          el('b', {}, novas.length ? (novas.every(r => r.versao) ? (novas.length === 1 ? 'Receita editada pelo técnico' : `${novas.length} receitas editadas pelo técnico`) : novas.length === 1 ? 'Nova receita para aplicar' : `${novas.length} novas receitas para aplicar`) : `${lista.length} ${lista.length === 1 ? 'receita' : 'receitas'} para aplicar`),
          el('small', {}, `${topo.aplicacao} · prazo ${fmtData(topo.prazo)}${atrasada(topo) ? ' (atrasada)' : ''}`)),
        el('span', { class: 'prio' }, rotuloPrio(topo.prioridade)));
    }
  }
  // sino flutuante: nas outras telas, enquanto houver receita aberta
  const sino = $('#sino-receitas');
  if (sino) {
    const mostrarSino = lista.length && S.codigo && !['tela-menu', 'tela-acesso', 'aplicar-lista', 'aplicar-receita', 'receitas-abertas'].includes(S.tela);
    sino.hidden = !mostrarSino;
    if (mostrarSino) { sino.className = 'sino prio-' + Math.max(0, ORDEM_PRIO.indexOf(topo.prioridade)); sino.textContent = `${lista.length} ${lista.length === 1 ? 'receita' : 'receitas'} · ${rotuloPrio(topo.prioridade)}`; }
  }
}
const marcaVista = id => { const v = receitasVistas(); if (!v.includes(id)) { v.push(id); try { localStorage.setItem('sitio_receitas_vistas', JSON.stringify(v)); } catch (e) {} } renderAlertaReceitas(); };

// som curto (sem arquivo de áudio) e vibração
function bip() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = new AC(), g = c.createGain(); g.connect(c.destination);
    [880, 1175].forEach((freq, i) => {
      const o = c.createOscillator(), t = c.currentTime + i * 0.28; o.type = 'sine'; o.frequency.value = freq; o.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.start(t); o.stop(t + 0.26);
    });
  } catch (e) { /* sem som: o aviso na tela continua */ }
}

// cartão de aviso: aparece uma vez para cada receita nova, em qualquer tela, com o app aberto
const receitasAvisadas = () => { try { return JSON.parse(localStorage.getItem('sitio_receitas_avisadas')) || []; } catch (e) { return []; } };
function verificarAvisoReceitas() {
  const modal = $('#aviso-receita');
  if (!modal || !modal.hidden || !S.codigo || S.tela === 'tela-acesso' || !recebeAviso()) return;
  const avisadas = receitasAvisadas(), novas = receitasOrdenadas().filter(r => !avisadas.includes(chaveVista(r)));
  if (!novas.length) return;
  const r = novas[0];
  try { localStorage.setItem('sitio_receitas_avisadas', JSON.stringify([...avisadas, ...novas.map(chaveVista)].slice(-200))); } catch (e) {}
  const talh = [...new Set(r.pendentes.map(p => p.talhao.replace('TALHÃO ', '')))].join(', ');
  const fechar = () => { modal.hidden = true; modal.replaceChildren(); };
  const abrir = () => {
    if (S.emFormulario && !confirm('Você está preenchendo outro lançamento. Sair dele e abrir a receita? O que você digitou aqui será perdido.')) return;
    fechar(); abrirReceita(r);
  };
  modal.className = 'modal-rec prio-' + Math.max(0, ORDEM_PRIO.indexOf(r.prioridade));
  modal.replaceChildren(el('div', { class: 'cx' },
    el('span', { class: 'prio grande-prio' }, rotuloPrio(r.prioridade)),
    el('h2', {}, r.versao ? 'Receita editada pelo técnico' : novas.length > 1 ? `${novas.length} novas receitas para aplicar` : 'Nova receita para aplicar'),
    el('p', { class: 'cx-linha' }, el('b', {}, `${r.aplicacao}${r.tipo ? ' · ' + r.tipo : ''}`)),
    el('p', { class: 'cx-linha' }, `Talhão ${talh} · prazo ${fmtData(r.prazo)}${atrasada(r) ? ' (atrasada)' : ''}`),
    r.versao && r.editada ? el('p', { class: 'cx-sub' }, 'O que mudou: ' + r.editada.mudancas.slice(0, 4).join(' · ') + (r.editada.mudancas.length > 4 ? ' …' : '')) : null,
    r.justificativa ? el('p', { class: 'cx-sub' }, r.justificativa) : null,
    novas.length > 1 ? el('p', { class: 'cx-sub' }, `Esta é a mais urgente. Há mais ${novas.length - 1} aguardando.`) : null,
    el('button', { type: 'button', class: 'btn', onclick: abrir }, 'Abrir receita'),
    novas.length > 1 ? el('button', { type: 'button', class: 'btn sec', onclick: () => { if (S.emFormulario && !confirm('Sair do lançamento atual? O que você digitou aqui será perdido.')) return; fechar(); abrirAplicar(); } }, 'Ver todas as receitas') : null,
    el('button', { type: 'button', class: 'btn sec', onclick: fechar }, 'Depois')));
  modal.hidden = false;
  bip(); if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
}

// tira da lista os talhões/áreas que este aparelho já aplicou mas ainda não enviou
function descontarPares(lista, dados) {
  const rec = (lista || []).find(x => x.id === dados.idReceita); if (!rec) return;
  Object.keys(dados.itens || {}).forEach(t => Object.keys((dados.itens[t] || {}).areas || {}).forEach(a => {
    rec.pendentes = rec.pendentes.filter(p => !(p.talhao === t && p.area === a));
  }));
  if (!rec.pendentes.length) lista.splice(lista.indexOf(rec), 1);
}
async function descontarFilaReceitas(lista) {
  (await DB.todos()).forEach(i => {
    if (!i.payload) return;
    if (i.payload.modulo === 'aplicacao_execucao') descontarPares(lista, i.payload.dados);
    else if (i.payload.modulo === 'receita_cancelar') aplicarCancelamentoLocal(lista, i.payload.dados);
    else if (i.payload.modulo === 'receita_editar' && i.status !== 'erro') { const rec = lista.find(x => x.id === i.payload.dados.idReceita); if (rec) rec.edicaoPendente = true; }
  });
}

let receitasAnteriores = null;
async function atualizarReceitas() {
  if (!navigator.onLine || !S.codigo) return;
  try {
    const r = await apiGet({ acao: 'receitas' });
    if (r.codigo === 'AUTH') { pedirAcesso('Seu acesso foi encerrado. Entre com usuário e senha.'); return; }
    if (!r.sucesso) return;
    const lista = r.receitas || [];
    await descontarFilaReceitas(lista);
    if (Array.isArray(r.lavagens)) S.dados.lavagens = await ajustarLavagensComFila(r.lavagens.slice());
    if (r.diesel) S.dados.diesel = await dieselComFila(r.diesel);
    if (Array.isArray(r.chegadas)) S.dados.chegadas = await ajustarChegadasComFila(r.chegadas.slice());
    if (r.hidro) {   // mantém a leitura mais nova (a de outro celular ou a que ainda está na fila deste)
      const est = S.dados.estado = S.dados.estado || {}; est.hidro = est.hidro || {};
      Object.keys(r.hidro).forEach(h => { if (!est.hidro[h] || String(r.hidro[h].data) >= String(est.hidro[h].data)) est.hidro[h] = r.hidro[h]; });
      S.dadosFrescos = true;
    }
    const antes = receitasAnteriores; receitasAnteriores = lista.map(x => x.id);
    S.dados.receitas = lista;
    if (S.tela === 'aplicar-receita' && S.receitaAberta && !S.receitaAberta.avisou) {   // o técnico editou a receita que este aplicador está preenchendo
      const atual = lista.find(x => x.id === S.receitaAberta.id);
      if (atual && (atual.versao || 0) !== S.receitaAberta.versao) { S.receitaAberta.avisou = true; toast('O técnico editou esta receita. Volte às receitas e abra de novo para ver o que mudou.', 'erro'); }
    }
    try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {}
    if (!$('#tela-menu').hidden) montarMenu(); else renderAlertaReceitas();
    if (document.visibilityState === 'visible') { verificarAvisoReceitas(); verificarAvisoHidrometro(); }
  } catch (e) { /* sem sinal: mantém a lista guardada */ }
}


// ---- o técnico acompanha e cancela receitas ----
function aplicarCancelamentoLocal(lista, dados) {
  const i = (lista || []).findIndex(x => x.id === dados.idReceita); if (i < 0) return;
  if (!dados.talhao) { lista.splice(i, 1); return; }
  lista[i].pendentes = lista[i].pendentes.filter(p => p.talhao !== dados.talhao);
  if (!lista[i].pendentes.length) lista.splice(i, 1);
}
function abrirReceitasAbertas() {
  mostrar('tela-form'); S.tela = 'receitas-abertas'; $('#form-titulo').textContent = 'Receitas em aberto'; $('#form-ultimos').hidden = true;
  const root = $('#form-root'); root.replaceChildren();
  const lista = receitasOrdenadas();
  if (!lista.length) { root.append(el('p', { class: 'sub' }, 'Nenhuma receita em aberto. Todas foram aplicadas ou canceladas.')); return; }
  root.append(el('p', { class: 'sub' }, S.perfil === 'aplicador' ? 'Receitas que ainda têm talhão para aplicar. Toque em "Abrir para aplicar" para lançar a aplicação.'
    : 'Receitas que ainda têm talhão para aplicar. Você pode editar a receita (produtos, doses, talhões, método, prioridade...) ou cancelá-la, inteira ou só um talhão. O aplicador é avisado de tudo.'));
  lista.forEach(r => root.append(cartaoCancelavel(r)));
}
function cartaoCancelavel(r) {
  const porTalhao = {}; r.pendentes.forEach(p => (porTalhao[p.talhao] = porTalhao[p.talhao] || []).push(p.area));
  const talhoes = Object.keys(porTalhao).sort();
  const escopo = el('select', {}, el('option', { value: '' }, 'A receita inteira'), ...talhoes.map(t => el('option', { value: t }, `Só o ${t}`)));
  const motivo = el('textarea', { rows: '2', placeholder: 'Motivo do cancelamento (obrigatório)' });
  const confirmar = el('button', { type: 'button', class: 'btn perigo' }, 'Confirmar cancelamento');
  const painel = el('div', { class: 'painel-prod', hidden: true, style: 'width:100%' },
    el('label', { class: 'rot' }, 'O que cancelar'), escopo, el('label', { class: 'rot' }, 'Motivo'), motivo, confirmar);
  confirmar.onclick = async () => {
    const m = motivo.value.trim();
    if (m.length < 3) return toast('Escreva o motivo do cancelamento.', 'erro');
    const alvo = escopo.value ? `só o ${escopo.value}` : 'a receita inteira';
    if (!confirm(`Cancelar ${alvo} (${r.id})?\n\nMotivo: ${m}\n\nO aplicador deixa de ver o que for cancelado.`)) return;
    confirmar.disabled = true;
    const id = uid();
    const payload = { acao: 'salvar', modulo: 'receita_cancelar', id_transacao: id, dados: { idReceita: r.id, talhao: escopo.value, motivo: m }, novasListas: [] };
    if (!(await guardar({ id_transacao: id, payload, criado: Date.now(), titulo: 'Cancelamento ' + r.id }))) { confirmar.disabled = false; return; }
    aplicarCancelamentoLocal(S.dados.receitas, payload.dados);
    toast('Cancelamento guardado ✔ Envia sozinho quando tiver internet'); sincronizar();
    abrirReceitasAbertas(); renderAlertaReceitas();
  };
  return el('div', { class: 'cartao-rec prio-' + Math.max(0, ORDEM_PRIO.indexOf(r.prioridade)), style: 'cursor:default' },
    el('span', { class: 'prio' }, rotuloPrio(r.prioridade)),
    el('strong', {}, `${r.aplicacao}${r.tipo ? ' · ' + r.tipo : ''}`),
    el('span', { class: 'sub' }, `Falta aplicar: ${talhoes.map(t => `${t} (${porTalhao[t].sort().join(', ')})`).join(' · ')}`),
    el('span', { class: 'sub' }, `Prazo ${fmtData(r.prazo)}${atrasada(r) ? ' (atrasada)' : ''} · ${r.id}`),
    r.editada ? el('details', { style: 'margin-top:6px' }, el('summary', {}, `Editada em ${r.editada.em} por ${r.editada.por}`), el('div', { class: 'sub' }, r.editada.mudancas.map(m => el('div', {}, '• ' + m)))) : null,
    (() => { const box = el('div', { hidden: true, style: 'width:100%' }); const b = el('button', { type: 'button', class: 'btn sec', style: 'margin-top:8px' }, 'Ver receituário (produtos e doses)');
      b.onclick = () => { if (!box.firstChild) box.append(receituarioCard(r)); box.hidden = !box.hidden; b.textContent = box.hidden ? 'Ver receituário (produtos e doses)' : 'Fechar receituário'; };
      return el('div', { style: 'width:100%' }, b, box); })(),
    r.edicaoPendente ? el('span', { class: 'sub', style: 'display:block;margin-top:6px' }, 'Edição guardada: a receita aparece atualizada quando o envio terminar.') : null,
    S.perfil === 'aplicador'
      ? el('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: () => abrirReceita(r) }, 'Abrir para aplicar')
      : el('div', { class: 'duplo', style: 'margin-top:8px' },
          el('button', { type: 'button', class: 'btn', disabled: r.edicaoPendente ? true : null, onclick: () => abrirEdicaoReceita(r) }, 'Editar receita'),
          el('button', { type: 'button', class: 'btn sec', onclick: () => { painel.hidden = !painel.hidden; } }, 'Cancelar…')),
    S.perfil === 'aplicador' ? null : painel);
}


// ---- o técnico edita uma receita em aberto: o mesmo formulário da Visita técnica, já preenchido ----
function iniReceita(r) {
  const talhoes = {}; r.talhoes.forEach(t => { talhoes[t.talhao] = { avaliacao: t.avaliacao, fase: t.fase, previsao: t.previsao }; });
  const areas = {}; r.areas.forEach(a => { areas[a] = true; });
  return { datahora: String(r.dataHora).slice(0, 16), talhoes, aplicacao: r.aplicacao, tipo: r.tipo, areas, justificativa: r.justificativa, metodo: r.metodo,
    volume: r.volume, ph: r.ph, vazao: r.vazao, reentrada: r.reentrada, carencia: r.carencia,
    produtos: (r.produtos || []).map(p => ({ id: p.id, concentracao: p.concentracao, dosagem: p.dose, dosePlanta: p.dosePlanta, unidade: p.unidade })),
    prioridade: r.prioridade, dataProgramada: r.prioridade === 'PROGRAMADO' ? String(r.prazo).slice(0, 10) : '' };
}
function moduloEditarReceita(r) {
  const base = MODULOS.find(m => m.id === 'receita'), aplicados = r.aplicados || [];
  const rotuloAp = a => a.replace('|', ', área ');
  const aviso = { t: 'info', show: () => `Editando ${r.id}${r.versao ? ` (já foi editada ${r.versao} ${r.versao === 1 ? 'vez' : 'vezes'})` : ''}.\nVocê pode mudar qualquer campo, acrescentar e retirar produtos. A assinatura do agrônomo continua a original, e o aplicador é avisado do que mudou.`
    + (aplicados.length ? `\n⚠ Já aplicado: ${aplicados.map(rotuloAp).join('; ')}. Esses talhões e áreas não podem sair da receita, e o tipo de aplicação não muda. O que já foi aplicado não é alterado.` : '') };
  const campos = base.campos.filter(c => c.k !== 'assinatura').map(c => c.t === 'secao' && c.l === 'Prioridade e assinatura' ? { ...c, l: 'Prioridade' } : c);
  return { ...base, id: 'receita_editar', nome: 'Editar receita', campos: [aviso, ...campos], inicial: iniReceita(r), extraDados: { idReceita: r.id, versao: r.versao || 0 }, rotuloSalvar: 'Salvar alterações da receita',
    validar: V => {
      if (!aplicados.length) return null;
      if (V.aplicacao !== r.aplicacao) return `Esta receita já teve aplicação: o tipo de aplicação (${r.aplicacao}) não pode mudar.`;
      const fora = aplicados.find(a => { const [t, ar] = a.split('|'); return !(V.talhoes || {})[t] || !(V.areas || {})[ar]; });
      return fora ? `${rotuloAp(fora)} já foi aplicado: não pode sair da receita.` : null;
    },
    aoSalvar: () => { const rec = (S.dados.receitas || []).find(x => x.id === r.id); if (rec) rec.edicaoPendente = true; try { localStorage.setItem('sitio_dados', JSON.stringify(S.dados)); } catch (e) {} } };
}
function abrirEdicaoReceita(r) {
  mostrar('tela-form'); S.tela = 'receita-editar'; $('#form-titulo').textContent = 'Editar receita'; $('#form-ultimos').hidden = true;
  const root = $('#form-root');
  montarForm(moduloEditarReceita(r), root, () => { abrirReceitasAbertas(); renderAlertaReceitas(); });
  root.prepend(el('button', { type: 'button', class: 'link', onclick: abrirReceitasAbertas }, '← Voltar às receitas em aberto'));
}

// ---- tela do aplicador: o receituário com todas as receitas; toca em "Aplicar esta receita" ----
function abrirAplicar() {
  mostrar('tela-form'); S.tela = 'aplicar-lista'; S.receitaAberta = null; $('#form-titulo').textContent = 'Receituário de aplicação'; $('#form-ultimos').hidden = true;
  marcarReceitasVistas();
  const root = $('#form-root'); root.replaceChildren();
  const lista = receitasOrdenadas();
  if (!lista.length) { root.append(el('p', { class: 'sub' }, 'Nenhuma receita para aplicar agora. Quando o agrônomo lançar uma, ela aparece aqui e o aviso surge no menu.')); return; }
  if (lavagensDoUsuario().length) root.append(el('div', { class: 'cartao erro' }, el('strong', {}, 'Lavagem da roupa pendente'), el('p', {}, rotuloLavagem(lavagensDoUsuario()[0])),
    el('button', { type: 'button', class: 'btn', onclick: () => abrirModulo(moduloHidrorep()) }, 'Lançar a lavagem agora')));
  const pdf = el('button', { type: 'button', class: 'btn sec' }, '📄 PDF para imprimir');
  pdf.onclick = () => baixarReceituarioPdf('', pdf);
  root.append(el('div', { class: 'receituario' },
    el('h3', {}, 'Receituário de Aplicação'), el('div', { class: 'sub' }, `${lista.length} ${lista.length === 1 ? 'receita em aberto' : 'receitas em aberto'} · as mais urgentes primeiro`),
    cabecalhoRec(lista), ...lista.map(r => secaoReceita(r, true)),
    lista.length > 1 ? el('h4', { class: 'rec-soma' }, 'Total de produtos — soma de todas as receitas') : null,
    lista.length > 1 ? somaProdutos(lista) : null,
    el('p', { class: 'sub' }, 'Total: soma de 1 tanque de cada receita (adubação: pés do talhão × dose por planta).'),
    botaoWhats(lista, 'Receituario ' + hoje(), '📲 Enviar no WhatsApp (uma imagem por talhão)', true), pdf));
}
function abrirReceita(r) {
  if (r.aplicacao !== 'MANEJO OPERACIONAL' && lavagensDoUsuario().length) return mostrarBloqueioLavagem(lavagensDoUsuario()[0]);   // lavar a roupa antes de nova aplicação
  mostrar('tela-form'); S.tela = 'aplicar-receita'; $('#form-ultimos').hidden = true;
  marcaVista(chaveVista(r)); S.receitaAberta = { id: r.id, versao: r.versao || 0 };
  const root = $('#form-root'); $('#form-titulo').textContent = r.id;
  montarForm(moduloAplicar(r), root, () => irMenu());
  root.prepend(el('button', { type: 'button', class: 'link', onclick: abrirAplicar }, '← Voltar às receitas'), receituarioCard(r));
}

const normTxt = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// produto "da mesma família": mesmo princípio ativo e mesma concentração. O que está no estoque aparece com o saldo.
function equivalentes(p) {
  const pa = normTxt(p.principio), conc = normTxt(p.concentracao);
  const saldo = {}; (S.dados.estoque || []).forEach(e => { saldo[e.id] = e; });
  const lista = [{ v: p.id, l: `${p.nome} (o da receita)` }];
  (S.dados.produtos || []).forEach(c => {
    if (c.id !== p.id && pa && conc && normTxt(c.principio) === pa && normTxt(c.concentracao) === conc) {
      const e = saldo[c.id];
      lista.push({ v: c.id, l: `${c.nome} (equivalente${e ? ` · estoque ${fmt(e.saldo)} ${e.un}` : ''})` });
    }
  });
  return lista;
}
// Opções do "Produto usado": o da receita, os equivalentes (mesmo princípio ativo e concentração), os outros produtos que têm saldo no estoque
// e "Outro produto (digitar um novo)". Escolhendo um que não é o da receita nem equivalente, o aplicador informa a dose que realmente usou.
const ehEquivalente = (p, c) => { const pa = normTxt(p.principio), conc = normTxt(p.concentracao); return !!pa && !!conc && normTxt(c.principio) === pa && normTxt(c.concentracao) === conc; };
function opcoesProdutoUsado(p) {
  const saldo = {}; (S.dados.estoque || []).forEach(e => { saldo[e.id] = e; });
  const eq = [], outros = [];
  (S.dados.produtos || []).forEach(c => {
    if (c.id === p.id) return;
    const e = saldo[c.id], est = e ? ` · estoque ${fmt(e.saldo)} ${e.un}` : '';
    if (ehEquivalente(p, c)) eq.push({ v: c.id, l: `${c.nome} (equivalente${est})` });
    else if (e && e.saldo > 0) outros.push({ v: c.id, l: `${c.nome} (outro produto${est})` });
  });
  outros.sort((a, b) => a.l.localeCompare(b.l));
  return [{ v: p.id, l: `${p.nome} (o da receita)` }, ...eq, ...outros, { v: 'NOVO', l: '➕ Outro produto (digitar um novo)' }];
}
const totalTxt = (v, un) => { un = String(un).toUpperCase(); if (un === 'ML' && v >= 1000) return `${fmt(v / 1000, 3)} L`; if (un === 'G' && v >= 1000) return `${fmt(v / 1000, 3)} KG`; return `${fmt(v, 3)} ${un}`; };
const doseTxt = p => p.porTalhao ? `${Object.keys(p.porTalhao).sort().map(t => `${t.replace('TALHÃO ', 'T')}: ${fmt(p.porTalhao[t].dose, 3)} ${p.unidade}`).join(' · ')} (dose por planta: ${fmt(p.dosePlanta, 3)} ${p.unidade})` : p.pes ? `${fmt(p.dose, 3)} ${p.unidade} por talhão (${fmt(p.pes)} pés × ${fmt(p.dosePlanta, 3)})` : `${fmt(p.dose, 3)} ${p.unidade}`;
function resumoReceita(r) {
  const linhas = [`${r.aplicacao}${r.tipo ? ' · ' + r.tipo : ''}  |  ${rotuloPrio(r.prioridade)}  |  prazo ${fmtData(r.prazo)}${atrasada(r) ? ' (atrasada)' : ''}`,
    `Justificativa: ${r.justificativa}`, `Método: ${r.metodo}${r.volume ? ' · calda ' + r.volume : ''}${r.ph ? ' · pH ' + r.ph : ''}${r.vazao ? ' · vazão ' + r.vazao + (/^n/i.test(r.vazao) ? '' : ' L/ha') : ''}`];
  if (r.carencia) linhas.push(`Carência: ${r.carencia} · Reentrada: ${r.reentrada || '24 Horas'}`);
  if (r.aplicacao === 'MANEJO OPERACIONAL' && r.dataRealizacao) linhas.push(`Realizar em: ${fmtData(r.dataRealizacao)} ${String(r.dataRealizacao).slice(11, 16)}`);
  if (r.editada) linhas.unshift(`⚠ RECEITA EDITADA em ${r.editada.em} por ${r.editada.por}. O que mudou:\n${r.editada.mudancas.map(x => '• ' + x).join('\n')}\n`);
  const vistos = new Set();
  r.talhoes.forEach(t => { if (r.pendentes.some(p => p.talhao === t.talhao) && !vistos.has(t.talhao)) { vistos.add(t.talhao); linhas.push(`${t.talhao}: ${t.avaliacao}${t.fase ? ' (' + t.fase + ')' : ''}`); } });
  return linhas.join('\n');
}

/* ---------- receituário (o mesmo do PDF): todas as receitas juntas, por talhão, e a soma dos produtos ---------- */
const recNumJS = v => { const m = String(v ?? '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };
const recNA = v => !String(v || '').trim() || /^n\s*\/?\s*a$/i.test(String(v).trim());
function recTxtBase(v, g) {
  const f = n => fmt(Math.round(n * 1000) / 1000, 3);
  if (g === 'vol') return Math.abs(v) >= 1000 ? `${f(v / 1000)} L` : `${f(v)} mL`;
  if (g === 'mass') return Math.abs(v) >= 1000 ? `${f(v / 1000)} kg` : `${f(v)} g`;
  return `${f(v)} un`;
}
const recQtdJS = (q, un) => { const b = paraBaseJS(q, un); return recTxtBase(b.v, b.g); };
function recTalhoesTxt(pares) {
  const t = [...new Set(pares.map(p => p.talhao.replace('TALHÃO ', '')))].sort();
  return (t.length > 1 ? 'Talhões ' : 'Talhão ') + t.join(', ').replace(/, ([^,]*)$/, ' e $1');
}
function recAreasTxt(pares) {
  const por = {}; pares.forEach(p => (por[p.talhao] = por[p.talhao] || []).push(p.area));
  const ts = Object.keys(por).sort(), ch = t => por[t].slice().sort().join(' e ');
  if (ts.length && ts.every(t => ch(t) === ch(ts[0]))) return `${recTalhoesTxt(pares)} (área${por[ts[0]].length > 1 ? 's' : ''} ${ch(ts[0])})`;
  return ts.map(t => `${t.replace('TALHÃO', 'Talhão')} (${ch(t)})`).join(', ');
}
function receituarioDados(r) {
  const adub = r.aplicacao === 'ADUBAÇÃO', vol = recNumJS(r.volume), vazao = recNumJS(r.vazao);
  const pares = r.pendentes || [];
  const ha = pares.reduce((t, p) => t + (infoTalhao(p.talhao).ha || 0) / 2, 0);   // cada área (A ou B) conta como metade do talhão
  const tanques = null;   // a soma conta 1 tanque de cada receita
  const linhas = (r.produtos || []).map(p => {
    const cad = (S.dados.produtos || []).find(x => x.id === p.id) || {}, tipo = cad.tipo && cad.tipo !== 'Outros' ? cad.tipo : '', pa = p.principio || cad.principio || '';
    const l = { id: p.id, nome: cad.nome || p.nome, classif: tipo && pa ? `${tipo} (${pa})` : (tipo || pa || '') };
    if (adub) {
      const ts = Object.keys(p.porTalhao || {}).filter(t => pares.some(x => x.talhao === t)).sort();
      const tot = ts.reduce((s2, t) => s2 + (Number(p.porTalhao[t].dose) || 0), 0);
      l.a = `${recQtdJS(p.dosePlanta, p.unidade)} / planta`; l.b = ts.map(t => `${t.replace('TALHÃO ', 'T')}: ${recQtdJS(p.porTalhao[t].dose, p.unidade)}`).join('\n');
      l.base = paraBaseJS(tot, p.unidade);
    } else {
      l.a = recQtdJS(p.dose, p.unidade); l.b = vol > 0 ? recQtdJS(p.dose * 100 / vol, p.unidade) : '-';
      l.base = paraBaseJS(p.dose, p.unidade);   // 1 tanque
      if (vol > 0) l.base100 = paraBaseJS(p.dose * 100 / vol, p.unidade);
    }
    l.total = l.base ? recTxtBase(l.base.v, l.base.g) : '-';
    return l;
  });
  return { adub, vol, ha, tanques, linhas };
}
// estoque x quanto vai usar
function estoqueVsUso(id, base) {
  const e = saldoDe(id);
  if (!e || !(e.saldo > 0)) return { txt: base ? `sem estoque · falta ${recTxtBase(base.v, base.g)}` : 'sem estoque', falta: true, estoque: '0' };
  const tem = paraBaseJS(e.saldo, e.un), est = recTxtBase(tem.v, tem.g);
  if (base && tem.g === base.g && base.v > tem.v) return { txt: `estoque ${est} · falta ${recTxtBase(base.v - tem.v, base.g)}`, falta: true, estoque: est, faltaTxt: recTxtBase(base.v - tem.v, base.g) };
  return { txt: `estoque ${est}`, falta: false, estoque: est, faltaTxt: base && tem.g === base.g ? 'não falta' : '-' };
}
const tabelaRec = (cab, linhas) => el('table', { class: 'rec-prod' }, el('tr', {}, cab.map(h => el('th', {}, h))), linhas.map(l => el('tr', {}, l.map((c, i) => el('td', i < 2 ? {} : { style: i < 4 ? 'white-space:pre' : 'white-space:pre-line' }, c)))));
const cabecalhoRec = (lista) => {
  const pares = lista.flatMap(r => r.pendentes || []), porVol = new Map();   // qual talhão usa qual tanque
  lista.filter(r => r.aplicacao !== 'ADUBAÇÃO' && recNumJS(r.volume) > 0).forEach(r => { const v = recNumJS(r.volume); porVol.set(v, (porVol.get(v) || []).concat(r.pendentes || [])); });
  const vols = [...porVol.entries()].map(([v, ps]) => `${recTalhoesTxt(ps)}: tanque de ${fmt(v, 0)} L`);
  const linha = (rot, v) => el('tr', {}, el('td', { class: 'r' }, rot), el('td', {}, v));
  return el('table', { class: 'rec-cab' }, linha('Produtora', 'Flávia Freitas Pinto Ferreira'), linha('Contato', 'Gustavo'), linha('Propriedade', 'Sítio Santa Izabel — Ibitinga/SP'),
    linha('Cultura', 'Lima Ácida Tahiti'), linha('Área', pares.length ? recTalhoesTxt(pares) : '-'), linha('Volume de calda', vols.length ? vols.join('\n') : '-'));
};
// uma receita: título com os talhões, detalhes, tabela de produtos (com o estoque embaixo do nome)
function secaoReceita(r, aplicar) {
  const c = receituarioDados(r), pares = r.pendentes || [];
  const det = [r.id, r.tipo ? r.tipo.charAt(0) + r.tipo.slice(1).toLowerCase() : '', `aplicar até ${fmtData(r.prazo)}${atrasada(r) ? ' (atrasada)' : ''}`,
    c.adub ? '' : (!recNA(r.vazao) ? `vazão ${r.vazao} L/ha` : ''), c.adub ? '' : (!recNA(r.ph) ? `pH ${r.ph}` : ''),
    c.adub ? '' : `carência ${r.carencia || '-'} · reentrada ${r.reentrada || '24 Horas'}`, r.metodo, r.justificativa].filter(Boolean).join(' · ');
  const nomeCel = l => { const e = estoqueVsUso(l.id, l.base); return [el('b', {}, l.nome), el('small', { class: e.falta ? 'falta' : 'tem' }, (e.falta ? '⚠ ' : '') + e.txt)]; };
  const tab = c.adub
    ? tabelaRec(['Produto', 'Classificação', 'Dose', 'Por talhão', 'Total'], c.linhas.map(l => [nomeCel(l), l.classif || '-', l.a, l.b, l.total]))
    : tabelaRec(['Produto', 'Classificação', `Por tanque${c.vol ? ` (${fmt(c.vol, 0)} L)` : ''}`, 'Por 100 L'], c.linhas.map(l => [nomeCel(l), l.classif || '-', l.a, l.b]));
  const avaliacoes = (r.talhoes || []).filter(t => pares.some(p => p.talhao === t.talhao) && t.avaliacao).map(t => el('div', {}, el('b', {}, t.talhao + ': '), t.avaliacao + (t.fase ? ` (${t.fase})` : '')));
  return el('section', { class: 'rec-secao prio-borda-' + Math.max(0, ORDEM_PRIO.indexOf(r.prioridade)) },
    el('div', { class: 'rec-titulo' }, el('h4', {}, `${r.aplicacao.charAt(0)}${r.aplicacao.slice(1).toLowerCase()} — ${recAreasTxt(pares)}`, !c.adub && c.vol ? el('span', { class: 'rec-tanque' }, `Tanque de ${fmt(c.vol, 0)} L`) : null), el('span', { class: 'prio prio-' + Math.max(0, ORDEM_PRIO.indexOf(r.prioridade)) }, rotuloPrio(r.prioridade))),
    el('p', { class: 'sub rec-det' }, det),
    r.editada ? el('div', { class: 'dica aviso' }, `⚠ Editada em ${r.editada.em} por ${r.editada.por}:\n${r.editada.mudancas.map(x => '• ' + x).join('\n')}`) : null,
    tab,
    avaliacoes.length ? el('details', {}, el('summary', {}, 'Avaliação técnica'), avaliacoes) : null,
    aplicar ? el('button', { type: 'button', class: 'btn', onclick: () => abrirReceita(r) }, `Aplicar esta receita (${recTalhoesTxt(pares)})`) : null);
}
// soma de cada produto em todas as receitas (1 tanque de cada; adubação: o total da receita)
function somaProdutos(lista) {
  const m = {}, ordem = [];
  lista.forEach(r => receituarioDados(r).linhas.forEach(l => {
    const k = l.id || normTxt(l.nome);
    if (!m[k]) { m[k] = { id: l.id, nome: l.nome, classif: l.classif, v: 0, v100: 0, tem100: false, g: l.base ? l.base.g : null, outra: false }; ordem.push(k); }
    if (l.base && (!m[k].g || m[k].g === l.base.g)) { m[k].v += l.base.v; m[k].g = l.base.g; } else m[k].outra = true;
    if (l.base100 && m[k].g === l.base100.g) { m[k].v100 += l.base100.v; m[k].tem100 = true; }
  }));
  const linhas = ordem.map(k => m[k]).sort((a, b) => a.nome.localeCompare(b.nome)).map(x => {
    const base = x.g ? { v: x.v, g: x.g } : null, e = estoqueVsUso(x.id, base);
    const falta = !base ? '-' : e.falta ? (e.faltaTxt || recTxtBase(x.v, x.g)) : (e.faltaTxt || '-');
    return [el('b', {}, x.nome), x.classif || '-', base ? recTxtBase(x.v, x.g) + (x.outra ? ' +' : '') : '-', x.tem100 ? recTxtBase(x.v100, x.g) : '-', e.estoque, e.falta && base ? el('b', { class: 'txt-erro' }, falta) : falta];
  });
  return tabelaRec(['Produto', 'Classificação', 'Por tanque', 'Por 100 L', 'Em estoque', 'Falta comprar'], linhas);
}
async function baixarReceituarioPdf(id, btn) {
  if (!navigator.onLine) return toast('Sem internet agora. O PDF é gerado pela planilha.', 'erro');
  const txt = btn.textContent; btn.disabled = true; btn.textContent = 'Gerando o PDF…';
  try {
    const x = await api({ acao: 'receituario_pdf', id: id || '' });
    if (!x.sucesso) throw new Error(x.erro || 'Não foi possível gerar o PDF');
    const bin = atob(x.pdf), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    opcoesPdf(new File([bytes], x.nome || 'Receituario.pdf', { type: 'application/pdf' }));
  } catch (e) { toast(/fetch|Failed|abort/i.test(e.message) ? 'Sem internet agora.' : e.message, 'erro'); }
  btn.disabled = false; btn.textContent = txt;
}
// PDF pronto: compartilhar (WhatsApp, e-mail…) ou baixar. Um toque novo é preciso para o celular deixar abrir o compartilhamento.
function opcoesPdf(arquivo) {
  const fundo = el('div', { class: 'modal-rec' }), fechar = () => fundo.remove();
  const podeCompartilhar = !!(navigator.canShare && navigator.canShare({ files: [arquivo] }));
  const compartilhar = el('button', { type: 'button', class: 'btn zap' }, 'Compartilhar (WhatsApp)');
  compartilhar.onclick = async () => {
    try { await navigator.share({ files: [arquivo], title: arquivo.name, text: 'Receituário de Aplicação — Sítio Santa Izabel' }); fechar(); }
    catch (e) { if (e && e.name !== 'AbortError') toast('Não consegui abrir o compartilhamento. Use "Baixar o PDF" e envie pelo WhatsApp.', 'erro'); }
  };
  const baixar = el('button', { type: 'button', class: 'btn sec' }, 'Baixar o PDF (para imprimir)');
  baixar.onclick = () => {
    const url = URL.createObjectURL(arquivo), a = el('a', { href: url, download: arquivo.name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('PDF baixado ✔ Também está salvo na pasta de receituários'); fechar();
  };
  fundo.append(el('div', { class: 'cx' }, el('h2', {}, 'PDF pronto'), el('p', { class: 'cx-sub' }, arquivo.name),
    podeCompartilhar ? compartilhar : el('p', { class: 'cx-sub' }, 'Este aparelho não compartilha arquivos direto: baixe o PDF e envie pelo WhatsApp.'),
    baixar, el('button', { type: 'button', class: 'link', style: 'display:block;margin:12px auto 0', onclick: fechar }, 'Fechar')));
  document.body.append(fundo);
}
/* ---------- receituário em IMAGEM (desenhado no próprio celular: funciona sem internet e vai direto para o WhatsApp) ---------- */
const LOGO_IMG = new Image(); LOGO_IMG.src = 'logo.png';
const COR_REC = { verde: '#0e4a26', folha: '#509424', lima: '#8cca23', limaClaro: '#eaf6c8', listra: '#f5faeb', ouro: '#bb8a24', cinza: '#5b6b61', tinta: '#1b2b1b', erro: '#b42318' };
function quebraTexto(g, txt, maxW) {
  const out = [];
  String(txt ?? '').split('\n').forEach(par => {
    let linha = '';
    par.split(' ').forEach(p => {
      const t = linha ? linha + ' ' + p : p;
      if (g.measureText(t).width <= maxW || !linha) linha = t; else { out.push(linha); linha = p; }
    });
    out.push(linha);
  });
  return out;
}
// desenha (ou só mede, se desenhar = false) e devolve a altura usada
function pintarReceituario(g, lista, desenhar, opc) {
  opc = opc || {};
  const W = 1080, M = 36, IN = W - 2 * M, fonte = (px, b) => { g.font = `${b ? '700 ' : ''}${px}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`; };
  let y = 30;
  const texto = (t, x, yy, cor, alinhar) => { if (!desenhar) return; g.fillStyle = cor; g.textAlign = alinhar || 'left'; g.fillText(t, x, yy); };
  const caixa = (x, yy, w, h, cor, borda) => { if (!desenhar) return; if (cor) { g.fillStyle = cor; g.fillRect(x, yy, w, h); } if (borda) { g.strokeStyle = borda; g.lineWidth = 2; g.strokeRect(x + 1, yy + 1, w - 2, h - 2); } };
  // logo e título
  if (LOGO_IMG.complete && LOGO_IMG.naturalWidth) { const lw = 360, lh = lw * LOGO_IMG.naturalHeight / LOGO_IMG.naturalWidth; if (desenhar) g.drawImage(LOGO_IMG, (W - lw) / 2, y, lw, lh); y += lh + 6; }
  fonte(42, true); texto('Receituário de Aplicação', W / 2, y + 40, COR_REC.verde, 'center'); y += 54;
  fonte(22); texto(`${fmtData(hoje())} · ${opc.sub || (lista.length === 1 ? (lista[0].id || 'receita') : lista.length + ' receitas em aberto')}`, W / 2, y + 22, COR_REC.cinza, 'center'); y += 40;
  // tabela genérica: colunas em frações da largura; células podem ser texto ou { t, cor, b }
  const tabela = (cab, linhas, fracs, corCab) => {
    const ws = fracs.map(f => f * IN), pad = 10;
    const celula = c => (c && typeof c === 'object') ? c : { t: c };
    const linhaAlt = (cels, px, negrito0) => Math.max(...cels.map((c, i) => { fonte(px, (i === 0 && negrito0) || celula(c).b); return quebraTexto(g, celula(c).t, ws[i] - 2 * pad).length; })) * (px + 8) + 2 * pad - 4;
    const pinta = (cels, px, yy, h, bg, corTxt, negrito0) => {
      caixa(M, yy, IN, h, bg);
      let x = M;
      cels.forEach((c0, i) => { const c = celula(c0); fonte(px, (i === 0 && negrito0) || c.b); quebraTexto(g, c.t, ws[i] - 2 * pad).forEach((l, k) => texto(l, x + pad, yy + pad + px + k * (px + 8) - 2, c.cor || corTxt)); x += ws[i]; });
    };
    const hc = linhaAlt(cab, 21, false); pinta(cab, 21, y, hc, corCab, '#ffffff', false); fonte(21, true); y += hc;
    linhas.forEach((l, n) => { const h = linhaAlt(l, 24, true); pinta(l, 24, y, h, n % 2 ? '#ffffff' : COR_REC.listra, COR_REC.tinta, true); if (desenhar) { g.fillStyle = '#dde9c9'; g.fillRect(M, y + h - 1, IN, 1); } y += h; });
  };
  const CORES_PRIO = ['#b42318', '#c2570c', '#a87414', '#3b7d2c', '#4b6a58', '#536471'];
  const faixa = (titulo, sub, cor, destaque, prio) => {
    // balão da prioridade (mesma cor do app), no canto direito da faixa
    let balao = null;
    if (prio) { fonte(21, true); const t = rotuloPrio(prio).toUpperCase(), w = g.measureText(t).width + 36; balao = { t, w, cor: CORES_PRIO[Math.max(0, ORDEM_PRIO.indexOf(prio))] }; }
    fonte(30, true); const lt = quebraTexto(g, titulo, IN - 30 - (balao ? balao.w + 16 : 0));
    fonte(20); const ls = sub ? quebraTexto(g, sub, IN - 30) : [];
    const h = 18 + lt.length * 38 + (destaque ? 34 : 0) + ls.length * 28 + 10;
    caixa(M, y, IN, h, cor);
    if (balao && desenhar) {
      const bx = M + IN - balao.w - 14, by = y + 14, bh = 40;
      g.fillStyle = balao.cor; g.beginPath(); if (g.roundRect) g.roundRect(bx, by, balao.w, bh, 20); else g.rect(bx, by, balao.w, bh); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
      fonte(21, true); texto(balao.t, bx + balao.w / 2, by + 28, '#ffffff', 'center');
    }
    let yy = y + 44; fonte(30, true); lt.forEach(l => { texto(l, M + 15, yy, '#ffffff'); yy += 38; });
    if (destaque) { fonte(26, true); texto(destaque, M + 15, yy - 4, COR_REC.lima); yy += 34; }
    fonte(20); ls.forEach(l => { texto(l, M + 15, yy - 6, '#e8f1e0'); yy += 28; });
    y += h;
  };
  // cabeçalho
  const pares = lista.flatMap(r => r.pendentes || []), porVol = new Map();
  lista.filter(r => r.aplicacao !== 'ADUBAÇÃO' && recNumJS(r.volume) > 0).forEach(r => { const v = recNumJS(r.volume); porVol.set(v, (porVol.get(v) || []).concat(r.pendentes || [])); });
  const cab = [['Produtora', 'Flávia Freitas Pinto Ferreira'], ['Contato', 'Gustavo'], ['Propriedade', 'Sítio Santa Izabel — Ibitinga/SP'], ['Cultura', 'Lima Ácida Tahiti'],
    ['Área', pares.length ? recTalhoesTxt(pares) : '-'], ['Volume de calda', porVol.size ? [...porVol.entries()].map(([v, ps]) => `${recTalhoesTxt(ps)}: tanque de ${fmt(v, 0)} L`).join('\n') : '-']];
  const y0 = y; let yc = y + 12; fonte(25);
  const alts = cab.map(([, v]) => quebraTexto(g, v, IN - 290).length * 34);
  caixa(M, y0, IN, alts.reduce((a, b2) => a + b2, 0) + 24, COR_REC.limaClaro, COR_REC.lima);
  cab.forEach(([r, v], i) => { fonte(25, true); texto(r + ':', M + 18, yc + 28, COR_REC.tinta); fonte(25); quebraTexto(g, v, IN - 290).forEach((l, k) => texto(l, M + 280, yc + 28 + k * 34, COR_REC.tinta)); yc += alts[i]; });
  y = yc + 12;
  // cada receita
  (opc.soSoma ? [] : lista).forEach(r => {
    const c = receituarioDados(r), pr = r.pendentes || [];
    const det = [r.id, r.tipo ? r.tipo.charAt(0) + r.tipo.slice(1).toLowerCase() : '', `prioridade ${String(r.prioridade || '').toLowerCase()}`, `aplicar até ${fmtData(r.prazo)}`,
      c.adub ? '' : (!recNA(r.vazao) ? `vazão ${r.vazao} L/ha` : ''), c.adub ? '' : (!recNA(r.ph) ? `pH ${r.ph}` : ''),
      c.adub ? '' : `carência ${r.carencia || '-'} · reentrada ${r.reentrada || '24 Horas'}`, r.justificativa].filter(Boolean).join('  ·  ');
    y += 22;
    faixa(`${r.aplicacao.charAt(0)}${r.aplicacao.slice(1).toLowerCase()} — ${recAreasTxt(pr)}`, det, COR_REC.verde, !c.adub && c.vol ? `Tanque de ${fmt(c.vol, 0)} L` : '', r.prioridade);
    if (c.adub) tabela(['Produto', 'Classificação', 'Dose', 'Por talhão', 'Total'], c.linhas.map(l => [l.nome, l.classif || '-', l.a, l.b, l.total]), [.24, .28, .16, .17, .15], COR_REC.folha);
    else tabela(['Produto', 'Classificação', `Por tanque${c.vol ? ` (${fmt(c.vol, 0)} L)` : ''}`, 'Por 100 L'], c.linhas.map(l => [l.nome, l.classif || '-', l.a, l.b]), [.27, .39, .19, .15], COR_REC.folha);
  });
  // soma
  if (opc.soSoma || (lista.length > 1 && !opc.semSoma)) {
    const m = {}, ordem = [];
    lista.forEach(r => receituarioDados(r).linhas.forEach(l => {
      const k = l.id || normTxt(l.nome);
      if (!m[k]) { m[k] = { id: l.id, nome: l.nome, classif: l.classif, v: 0, v100: 0, tem100: false, g: l.base ? l.base.g : null }; ordem.push(k); }
      if (l.base && (!m[k].g || m[k].g === l.base.g)) { m[k].v += l.base.v; m[k].g = l.base.g; }
      if (l.base100 && m[k].g === l.base100.g) { m[k].v100 += l.base100.v; m[k].tem100 = true; }
    }));
    y += opc.soSoma ? 6 : 26;
    faixa('Total de produtos — soma de todas as receitas', 'Soma de 1 tanque de cada receita (adubação: o total da receita)', COR_REC.ouro, '');
    tabela(['Produto', 'Classificação', 'Por tanque', 'Por 100 L', 'Em estoque', 'Falta comprar'], ordem.map(k => m[k]).sort((a, b2) => a.nome.localeCompare(b2.nome)).map(x => {
      const base = x.g ? { v: x.v, g: x.g } : null, e = estoqueVsUso(x.id, base), falta = !base ? '-' : e.falta ? (e.faltaTxt || recTxtBase(x.v, x.g)) : (e.faltaTxt || '-');
      return [x.nome, x.classif || '-', base ? recTxtBase(x.v, x.g) : '-', x.tem100 ? recTxtBase(x.v100, x.g) : '-', e.estoque, e.falta && base ? { t: falta, cor: COR_REC.erro, b: true } : falta];
    }), [.2, .24, .14, .12, .14, .16], COR_REC.ouro);
  }
  y += 16; fonte(19); quebraTexto(g, 'Sítio Santa Izabel · Receituário de Aplicação', IN).forEach(l => { texto(l, W / 2, y + 22, COR_REC.cinza, 'center'); y += 26; });
  return y + 24;
}
function imagemReceituario(lista, opc) {
  const medir = document.createElement('canvas').getContext('2d');
  const h = Math.ceil(pintarReceituario(medir, lista, false, opc));
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = h;
  const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height);
  pintarReceituario(g, lista, true, opc);
  return cv;
}
const arquivoDoCanvas = (cv, nome) => {
  const bin = atob(cv.toDataURL('image/png').split(',')[1]), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], nome + '.png', { type: 'image/png' });
};
// Uma imagem por talhão (com todas as receitas daquele talhão) + uma com o total de produtos.
// Imagens curtas: o WhatsApp não comprime tanto e as letras ficam nítidas.
function imagensPorTalhao(lista) {
  const talhoes = [...new Set(lista.flatMap(r => (r.pendentes || []).map(p => p.talhao)))].sort();
  const arqs = talhoes.map(t => {
    const doTalhao = lista.filter(r => (r.pendentes || []).some(p => p.talhao === t)).map(r => ({ ...r, pendentes: r.pendentes.filter(p => p.talhao === t) }));
    const n = doTalhao.length;
    return arquivoDoCanvas(imagemReceituario(doTalhao, { semSoma: true, sub: `${t.replace('TALHÃO', 'Talhão')} · ${n} ${n === 1 ? 'receita' : 'receitas'}` }), `Receituario ${t.replace('TALHÃO ', 'Talhao ')}`);
  });
  if (lista.length > 1) arqs.push(arquivoDoCanvas(imagemReceituario(lista, { soSoma: true, sub: 'total de produtos' }), 'Receituario total de produtos'));
  return arqs;
}
// gera as imagens e abre o compartilhar do celular (WhatsApp). Tudo no mesmo toque: o celular só deixa compartilhar logo depois do toque.
function enviarImagemReceituario(lista, nome, porTalhao) {
  try {
    const arqs = porTalhao ? imagensPorTalhao(lista) : [arquivoDoCanvas(imagemReceituario(lista), nome || 'Receituario')];
    if (navigator.canShare && navigator.canShare({ files: arqs })) {
      navigator.share({ files: arqs, title: 'Receituário de Aplicação', text: 'Receituário de Aplicação — Sítio Santa Izabel' })
        .catch(e => { if (e && e.name !== 'AbortError') toast('Não consegui abrir o compartilhamento.', 'erro'); });
    } else {
      arqs.forEach(arq => { const url = URL.createObjectURL(arq), a = el('a', { href: url, download: arq.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); });
      toast(arqs.length > 1 ? `${arqs.length} imagens baixadas ✔ Envie pelo WhatsApp pela galeria` : 'Imagem baixada ✔ Envie pelo WhatsApp pela galeria');
    }
  } catch (e) { toast('Não consegui gerar a imagem: ' + e.message, 'erro'); }
}
const botaoWhats = (lista, nome, rotulo, porTalhao) => el('button', { type: 'button', class: 'btn zap', onclick: () => enviarImagemReceituario(lista, nome, porTalhao) }, rotulo || '📲 Enviar imagem no WhatsApp');

// receita que acabou de ser digitada na Visita técnica (antes de ir para a planilha)
function receitaDoFormulario(V, id) {
  const ts = Object.keys(V.talhoes || {}).sort(), as = Object.keys(V.areas || {}).sort(), pend = [];
  ts.forEach(t => as.forEach(a => pend.push({ talhao: t, area: a })));
  const dias = { 'URGENTE': 1, 'ALTA': 2, 'MÉDIA': 3, 'BAIXA': 5, 'MUITO BAIXA': 7 }, dv = parseDH(V.datahora) || new Date();
  const prazo = V.prioridade === 'PROGRAMADO' ? V.dataProgramada : (() => { const d = new Date(dv); d.setDate(d.getDate() + (dias[V.prioridade] || 0)); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; })();
  const adub = V.aplicacao === 'ADUBAÇÃO';
  const produtos = (V.produtos || []).map(it => {
    const p = produtosLista().find(x => x.id === it.id) || {}, dp = numero(it.dosePlanta);
    const o = { id: it.id === 'NOVO' ? '' : it.id, nome: it.id === 'NOVO' ? it.nome : (p.nome || ''), principio: it.id === 'NOVO' ? it.principio : p.principio, dose: numero(it.dosagem), dosePlanta: dp, unidade: it.unidade };
    if (adub) { o.porTalhao = {}; ts.forEach(t => { o.porTalhao[t] = { pes: pesDe(t), dose: pesDe(t) * (dp || 0) }; }); }
    return o;
  });
  return { id: id || 'Nova receita', aplicacao: V.aplicacao, tipo: V.tipo, volume: V.volume, vazao: V.vazao, ph: V.ph, carencia: V.carencia, reentrada: V.reentrada,
    prioridade: V.prioridade, prazo, justificativa: V.justificativa, metodo: V.metodo, pendentes: pend, produtos };
}
function avisoWhatsReceita(V, id) {
  const r = receitaDoFormulario(V, id);
  const fundo = el('div', { class: 'modal-rec' }), fechar = () => fundo.remove();
  fundo.append(el('div', { class: 'cx' }, el('h2', {}, id ? 'Receita editada ✔' : 'Receita guardada ✔'),
    el('p', { class: 'cx-sub' }, `${r.aplicacao} · ${recAreasTxt(r.pendentes)} · ${rotuloPrio(r.prioridade)}. Envie o receituário em imagem para o grupo do WhatsApp.`),
    el('button', { type: 'button', class: 'btn zap', onclick: () => { enviarImagemReceituario([r], 'Receituario ' + (id || 'nova receita')); fechar(); } }, '📲 Enviar imagem no WhatsApp'),
    el('button', { type: 'button', class: 'btn sec', onclick: fechar }, 'Agora não')));
  document.body.append(fundo);
}

// uma receita sozinha (no topo da tela de aplicação e em "Receitas em aberto")
function receituarioCard(r) {
  const pdf = el('button', { type: 'button', class: 'btn sec' }, '📄 PDF desta receita (imprimir)');
  pdf.onclick = () => baixarReceituarioPdf(r.id, pdf);
  return el('div', { class: 'receituario' }, el('h3', {}, 'Receituário de Aplicação'), cabecalhoRec([r]), secaoReceita(r, false), botaoWhats([r], 'Receituario ' + r.id), pdf);
}

// monta o formulário do aplicador para uma receita
function moduloAplicar(r) {
  const manejo = r.aplicacao === 'MANEJO OPERACIONAL';
  const bombas = !manejo && r.aplicacao !== 'ADUBAÇÃO';   // a dose da receita é por bomba; adubação baixa a dose por talhão
  const talhoes = [...new Set(r.pendentes.map(p => p.talhao))];
  const areasDe = t => r.pendentes.filter(p => p.talhao === t).map(p => p.area);
  const campos = [
    { k: 'idReceita', t: 'text', l: 'Receita', def: r.id, ro: true, showIf: () => false },
    { k: 'versaoReceita', t: 'text', l: 'Versão da receita', def: String(r.versao || 0), ro: true, showIf: () => false },   // o servidor só aceita a aplicação da versão que o aplicador abriu
    { k: 'tipoAplicacao', t: 'text', l: 'Aplicação', def: r.aplicacao, ro: true, showIf: () => false },
    { t: 'secao', l: 'Confirmação da aplicação' },
    { t: 'info', show: () => 'Confira o receituário acima. Abaixo, confirme os produtos que você usou, onde aplicou e o restante.' }
  ];
  // produto realmente usado (o da receita, um equivalente, qualquer outro do estoque ou um novo digitado)
  const produtoDe = id => (S.dados.produtos || []).find(x => x.id === id);
  const diferenteDe = (p, i, V) => { const sel = V['prod' + i]; if (!sel || sel === p.id) return false; if (sel === 'NOVO') return true; const c = produtoDe(sel); return !(c && ehEquivalente(p, c)); };
  const nomeUsado = (p, i, V) => { const sel = V['prod' + i]; return !sel || sel === p.id ? p.nome : sel === 'NOVO' ? (String(V['nome' + i] || '').trim() || 'o produto novo') : ((produtoDe(sel) || {}).nome || p.nome); };
  const doseUsada = (p, i, V) => diferenteDe(p, i, V) ? { dose: numero(V['dose' + i]) || 0, unidade: V['unid' + i] || p.unidade } : { dose: p.dose, unidade: p.unidade };
  if (!manejo) {
    campos.push({ t: 'secao', l: '1. Confirme os produtos' });
    const adubo = r.aplicacao === 'ADUBAÇÃO';
    r.produtos.forEach((p, i) => {
      const novoP = V => V['prod' + i] === 'NOVO', diferente = V => diferenteDe(p, i, V);
      campos.push(
        { t: 'info', show: () => `Produto ${i + 1} da receita: ${p.nome}\nPrincípio ativo: ${p.principio || '-'} · Concentração: ${p.concentracao}\nDose: ${doseTxt(p)}${p.pes || p.porTalhao ? '' : ' por bomba'}` },
        { k: 'prod' + i, t: 'select', l: `Produto usado (${i + 1})`, def: p.id, opts: () => opcoesProdutoUsado(p) },
        { k: 'nome' + i, t: 'text', l: 'Nome do produto usado', showIf: novoP },
        { k: 'principio' + i, t: 'text', l: 'Princípio ativo', showIf: novoP },
        { k: 'classe' + i, t: 'select', l: 'Classe toxicológica', outro: true, opts: () => S.dados.classes, showIf: novoP },
        { k: 'concentracao' + i, t: 'text', l: 'Concentração (ex.: 18 EC, 250 g/L)', showIf: novoP },
        { t: 'info', showIf: diferente, show: V => `⚠ ${nomeUsado(p, i, V)} não é o produto da receita (${p.nome}) nem tem o mesmo princípio ativo e a mesma concentração. A dose da receita não vale para ele: informe a dose que você realmente usou. A troca aparece na ficha.` },
        adubo ? { k: 'dosePlanta' + i, t: 'number', l: 'Dose usada por planta', positivo: true, showIf: diferente }
              : { k: 'dose' + i, t: 'number', l: 'Dosagem usada (por bomba)', positivo: true, showIf: diferente },
        { k: 'unid' + i, t: 'select', l: 'Unidade da dose', def: p.unidade, opts: UNID, showIf: diferente });
    });
  }
  campos.push({ t: 'secao', l: manejo ? 'Onde foi feito' : '2. Onde foi aplicado' },
    { k: 'itens', t: 'multi', l: 'Talhões (marque os que você aplicou)', opts: talhoes, subTitle: v => v, sub: [
      { k: 'areas', t: 'multi', l: 'Áreas deste talhão', opts: st => areasDe(st.__opt), subTitle: v => 'Área ' + v,
        sub: manejo ? [{ k: 'inicio', t: 'datetime', l: 'Data e hora da realização', now: true }]
                    : [{ k: 'inicio', t: 'datetime', l: 'Início', now: true }, { k: 'fim', t: 'datetime', l: 'Fim', now: true },
                       ...(bombas ? [
                         { k: 'bombas', t: 'number', l: 'Bombas aplicadas', positivo: true },
                         { t: 'info', show: (V, st) => { const b = numero(st.bombas); return b > 0 ? 'Baixa no estoque:\n' + r.produtos.map((p, i) => { const u = doseUsada(p, i, V), n = nomeUsado(p, i, V); return u.dose > 0 ? `${n}: ${fmt(u.dose, 3)} ${u.unidade} × ${fmt(b, 3)} bombas = ${totalTxt(u.dose * b, u.unidade)}` : `${n}: informe a dose usada`; }).join('\n') : ''; } }
                       ] : [])] }
    ] });
  if (!manejo) campos.push(
    { t: 'secao', l: '3. Máquina' },
    { k: 'trator', t: 'select', l: 'Trator', outro: true, opts: TRATORES },
    { k: 'marcha', t: 'text', l: 'Marcha', def: '2° Reduzida', ro: true }, { k: 'rpm', t: 'number', l: 'RPM', def: '2200', ro: true },
    { k: 'implemento', t: 'text', l: 'Implemento', def: 'Jacto 4000l', ro: true },
    { k: 'pressao', t: 'text', l: 'Pressão', def: '200lb', ro: true }, { k: 'bico', t: 'text', l: 'Bico', def: '5 difusor 3 e 2', ro: true },
    { t: 'secao', l: '4. Condições' },
    { k: 'condicoes', t: 'select', l: 'Condições meteorológicas', opts: ['Chuvoso', 'Ensolarado', 'Úmido', 'Condições Normais'] },
    { k: 'vento', t: 'select', l: 'Velocidade do vento', opts: ['Forte', 'Fraco'] },
    { t: 'secao', l: '5. Segurança' },
    { k: 'epi', t: 'textarea', l: 'EPI', def: EPI_TXT },
    { k: 'descarte', t: 'textarea', l: 'Cuidados com o descarte', def: DESCARTE_TXT },
    { k: 'sobra', t: 'text', l: 'Sobra de calda', def: 'Não', ro: true });
  campos.push({ t: 'secao', l: 'Fechamento' },
    { k: 'aplicador', t: 'select', l: 'Aplicador', opts: RESP },
    { k: 'assinatura', t: 'assinatura', l: 'Assinatura do aplicador' });
  return { id: 'aplicacao_execucao', nome: 'Aplicação ' + r.id, campos,
    // quem tem lavagem da roupa pendente não lança outra aplicação
    validar: V => { const atual = (S.dados.receitas || []).find(x => x.id === r.id); if (atual && (atual.versao || 0) !== (r.versao || 0)) return 'O técnico editou esta receita depois que você a abriu. Volte às receitas e abra de novo.';
      if (manejo) return null; const p = lavagensDe(V.aplicador); return p.length ? `${V.aplicador.split(' ')[0]} tem lavagem da roupa pendente (${rotuloLavagem(p[0])}). Lance a lavagem no Hidrorrepelente antes de uma nova aplicação.` : null; },
    msgSalvo: manejo ? null : 'Guardado ✔ A lavagem do hidrorrepelente é lançada sozinha quando a aplicação for enviada',
    aoSalvar: V => {
      descontarPares(S.dados.receitas, V);
      if (!manejo) previaLavagemLocal(V);   // a próxima lavagem já aparece com a roupa certa, mesmo antes de enviar
      renderAlertaReceitas();
    } };
}

/* ---------- estoque ---------- */
let abaEstoque = 'menu', produtoEntrada = null, dieselMedindo = false;
// Telas do estoque: aparecem como blocos, iguais aos do menu principal
const SECOES_ESTOQUE = [
  { id: 'posicao', nome: 'Estoque atual', icone: 'package', sub: () => { const n = (S.dados.estoque || []).length; return n ? `${n} ${n === 1 ? 'produto' : 'produtos'}` : ''; } },
  { id: 'resumo', nome: 'Relatório do mês', icone: 'file', sub: () => 'Uso por talhão e relatório Word' },
  { id: 'entrada', nome: 'Aprovação de notas', icone: 'list-check', sub: () => { const n = chegadas().length; return n ? `${n} para aprovar` : 'Nada para aprovar'; }, alerta: () => chegadas().length > 0 },
  { id: 'diesel', nome: 'Estoque diesel', icone: 'gas-pump', sub: () => nivelDiesel(S.dados.diesel) === 'sem-base' ? 'Tanque sem medição' : `${fmt(S.dados.diesel.litros, 0)} L no tanque`, alerta: dieselEmAlerta },
  { id: 'caixas', nome: 'Caixas', icone: 'boxes', sub: () => S.dados.caixas ? `${S.dados.caixas.naFazenda} na fazenda` : '' },
  { id: 'book', nome: 'Book', icone: 'book', sub: () => { const t = produtosBook(), f = t.filter(temFicha).length; return t.length ? `${f} de ${t.length} com ficha` : ''; } }
];
function abrirEstoque(aba) {
  if (aba) abaEstoque = aba;
  mostrar('tela-estoque');
  const sec = SECOES_ESTOQUE.find(x => x.id === abaEstoque);
  $('#tela-estoque .topo strong').textContent = sec ? sec.nome : 'Estoque';
  $('#tela-estoque [data-voltar]').onclick = () => { if (abaEstoque !== 'menu') { produtoEntrada = null; dieselMedindo = false; subCaixas = null; abrirEstoque('menu'); } else irMenu(); };
  const abas = $('#estoque-abas'); abas.replaceChildren(); abas.hidden = true;
  const root = $('#estoque-root');
  root.replaceChildren();
  if (abaEstoque === 'menu') {
    root.append(el('div', { class: 'menu menu-estoque' }, SECOES_ESTOQUE.map(x => el('button', { class: 'mod' + (x.alerta && x.alerta() ? ' alerta' : ''), onclick: () => abrirEstoque(x.id) },
      el('span', { class: 'ic' }, ico(x.icone)), el('b', {}, x.nome), el('small', {}, x.sub() || '')))));
    return;
  }
  root.append(el('button', { type: 'button', class: 'link', onclick: () => { produtoEntrada = null; dieselMedindo = false; subCaixas = null; abrirEstoque('menu'); } }, '← Voltar ao estoque'));
  const corpo = el('div'); root.append(corpo);
  if (abaEstoque === 'entrada') { if (produtoEntrada) montarForm(formNota(produtoEntrada), corpo, () => { produtoEntrada = null; abrirEstoque('posicao'); }); else renderChegou(corpo); }
  else if (abaEstoque === 'diesel') { if (dieselMedindo) montarForm(FORM_MEDICAO_DIESEL, corpo, () => { dieselMedindo = false; abrirEstoque('diesel'); }); else renderDiesel(corpo); }
  else if (abaEstoque === 'caixas') renderCaixas(corpo);
  else if (abaEstoque === 'book') renderBook(corpo);
  else if (abaEstoque === 'resumo') renderResumo(corpo);
  else renderPosicao(corpo);
}

// unidades: tudo é comparado na unidade-base (mL, g, un). Estoque em L e uso em mL se compensam.
const FATOR_UN = { L: 1000, ML: 1, KG: 1000, G: 1, UN: 1 }, GRUPO_UN = { L: 'vol', ML: 'vol', KG: 'mass', G: 'mass', UN: 'un' };
const paraBaseJS = (q, u) => ({ v: q * (FATOR_UN[String(u).toUpperCase()] || 1), g: GRUPO_UN[String(u).toUpperCase()] || String(u).toLowerCase() });
function exibirBaseJS(v, g) {
  g = String(g).toLowerCase();
  if (g === 'vol') return Math.abs(v) >= 1000 ? { q: v / 1000, un: 'L' } : { q: v, un: 'ML' };
  if (g === 'mass') return Math.abs(v) >= 1000 ? { q: v / 1000, un: 'KG' } : { q: v, un: 'G' };
  return { q: v, un: 'UN' };
}
const qtdTxt = (v, g) => { const e = exibirBaseJS(v, g); return `${fmt(e.q)} ${e.un}`; };
const NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const nomeMes = ym => { const [a, m] = String(ym).split('-'); return `${NOMES_MES[+m - 1]} de ${a}`; };

let subCaixas = null;
function renderCaixas(root) {
  root.replaceChildren();
  const voltar = () => { subCaixas = null; abrirEstoque('caixas'); };
  if (subCaixas) {
    montarForm(subCaixas === 'retorno' ? FORM_CX_RETORNO : FORM_CX_CONTAGEM, root, voltar);
    root.prepend(el('button', { type: 'button', class: 'link', onclick: voltar }, '← Voltar para as caixas'));
    return;
  }
  const c = S.dados.caixas;
  if (!c) { root.append(el('p', { class: 'sub' }, 'O controle de caixas ainda não está disponível. Abra o app com internet para carregar.')); return; }
  root.append(el('div', { class: 'cartao' + (c.naFazenda < 0 ? ' erro' : '') },
    el('span', { class: 'sub' }, 'Caixas na fazenda agora'), el('div', { class: 'grande' + (c.naFazenda < 0 ? ' neg' : '') }, String(c.naFazenda)),
    el('span', { class: 'sub' }, c.temContagem ? `Última contagem: ${fmtData(c.contagemData)} (${c.contagemQtd} caixas${c.contagemQuebradas ? `, ${c.contagemQuebradas} quebradas` : ''})` : 'Ainda não houve contagem. Conte as caixas e lance a contagem para o saldo ficar certo.')));
  root.append(el('button', { type: 'button', class: 'btn', onclick: () => { subCaixas = 'retorno'; abrirEstoque('caixas'); } }, 'Lançar retorno de caixas'));
  root.append(el('button', { type: 'button', class: 'btn sec', onclick: () => { subCaixas = 'contagem'; abrirEstoque('caixas'); } }, 'Contar as caixas da fazenda'));

  root.append(el('h3', { class: 'secao' }, 'Em poder dos clientes'));
  if (!c.porDestino.length) root.append(el('p', { class: 'sub' }, 'Nenhuma caixa saiu ainda.'));
  c.porDestino.forEach(o => root.append(el('div', { class: 'item' },
    el('div', {}, o.destino || '(sem destino)', el('span', { class: 'sub' }, `Saíram ${o.saiu} · voltaram ${o.voltou}`)),
    el('span', { class: 'val' + (o.falta > 0 ? ' neg' : '') }, o.falta > 0 ? `faltam ${o.falta}` : o.falta < 0 ? `voltaram ${-o.falta} a mais` : 'em dia'))));

  if ((c.movimentos || []).length) {
    root.append(el('h3', { class: 'secao' }, 'Últimos movimentos'));
    c.movimentos.slice(0, 12).forEach(m => root.append(el('div', { class: 'item' },
      el('div', {}, `${m.tipo === 'SAÍDA' ? 'Saída' : m.tipo === 'RETORNO' ? 'Retorno' : 'Contagem'}${m.destino ? ' · ' + m.destino : ''}`, el('span', { class: 'sub' }, fmtData(m.data) + (m.quebradas ? ` · ${m.quebradas} quebradas` : ''))),
      el('span', { class: 'val' }, (m.tipo === 'SAÍDA' ? '− ' : m.tipo === 'RETORNO' ? '+ ' : '= ') + m.qtd))));
  }
}

function renderPosicao(root) {
  root.replaceChildren();
  const sem = S.dados.entradasSemNota || [];
  if (sem.length) {
    root.append(el('h3', { class: 'secao' }, 'Entradas sem foto da nota'));
    sem.forEach(e => root.append(el('div', { class: 'cartao' },
      el('strong', {}, e.produto), el('span', { class: 'sub', style: 'display:block' }, `${fmt(Number(e.qtd))} ${e.un} · ${fmtData(e.data)}`),
      el('label', { class: 'btn-foto sec', style: 'margin-top:10px' }, ico('camera'), 'Anexar foto da nota',
        el('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: async ev => {
          const arq = ev.target.files[0]; if (!arq) return;
          const id = uid(), foto = await comprimir(arq);
          if (!(await guardar({ id_transacao: id, payload: { acao: 'estoque_anexar_nota', id_transacao: id, id_entrada: e.id, foto }, criado: Date.now(), titulo: 'Nota de ' + e.produto }))) return;
          S.dados.entradasSemNota = sem.filter(x => x.id !== e.id); toast('Foto guardada ✔'); renderPosicao(root); sincronizar();
        } })))));
  }
  root.append(el('h3', { class: 'secao' }, 'Produtos em estoque'));
  root.append(el('p', { class: 'sub' }, 'Toque em um produto para conferir a quantidade (contagem) ou dar entrada quando chegar mais.'));
  const busca = el('input', { type: 'search', placeholder: 'Buscar produto…', autocomplete: 'off' });
  const lista = el('div');
  root.append(busca, lista);
  let aberto = null;   // chave do produto aberto (código ou nome): os objetos da lista são trocados quando os dados atualizam
  const chave = p => String(p.id || p.nome);
  const desenhar = () => {
    const q = busca.value.trim().toLowerCase();
    const itens = (S.dados.estoque || []).filter(p => p.nome.toLowerCase().includes(q));
    lista.replaceChildren(...(itens.length ? itens.map(p => {
      const cab = el('button', { type: 'button', class: 'prod-cab', 'aria-expanded': String(aberto === chave(p)), onclick: () => { aberto = aberto === chave(p) ? null : chave(p); desenhar(); } },
        el('div', {}, el('strong', {}, p.nome), el('span', { class: 'sub' }, p.contagem ? `Última contagem: ${p.contagem}` : 'Nunca foi contado')),
        el('span', { class: 'val' + (p.negativo ? ' neg' : '') }, `${fmt(p.saldo)} ${p.un}`));
      const card = el('div', { class: 'cartao-prod' + (aberto === chave(p) ? ' aberto' : '') }, cab);
      if (aberto === chave(p)) card.append(painelProduto(p, desenhar));
      return card;
    }) : [el('p', { class: 'sub' }, 'Nenhum produto encontrado.')]));
  };
  busca.addEventListener('input', desenhar); desenhar();
  root.append(el('p', { class: 'sub' }, 'Saldo = última contagem + entradas − o que foi usado desde então. Em vermelho: usou-se mais do que entrou; falta registrar uma entrada ou fazer a contagem.'));
  root.append(el('button', { type: 'button', class: 'btn sec', onclick: () => pedirRelatorio(new Date().toISOString().slice(0, 7)) }, 'Gerar relatório deste mês (Word)'));
}

function painelProduto(p, redesenhar) {
  const painel = el('div', { class: 'painel-prod' });
  if (p.negativo) painel.append(el('div', { class: 'dica aviso' }, '⚠ Foi usado mais do que o registrado como estoque. Faça a contagem abaixo para acertar o saldo.'));
  if (p.conflito) painel.append(el('div', { class: 'dica aviso' }, '⚠ Este produto tem registros em unidades diferentes (por exemplo, L e KG). O saldo pode estar errado: conte de novo.'));
  if (!p.id) { painel.append(el('div', { class: 'dica' }, 'Este produto não está no cadastro, então não dá para contar por aqui.')); return painel; }

  painel.append(el('div', { class: 'dica' }, `No sistema: ${fmt(p.saldo)} ${p.un}`));
  const qtd = el('input', { type: 'number', inputmode: 'decimal', step: 'any', min: '0', placeholder: 'Quanto tem agora?', autocomplete: 'off' });
  const un = el('select', {}, UNID.map(u => el('option', { value: u, selected: u === p.un ? true : null }, u)));
  const resultado = el('div', { class: 'dica', hidden: true });
  const comparar = () => {
    const q = numero(qtd.value); resultado.hidden = q == null;
    if (q == null) return null;
    const cont = paraBaseJS(q, un.value), sis = paraBaseJS(p.saldo, p.un);
    if (cont.g !== sis.g && p.saldo !== 0) { resultado.textContent = `⚠ Unidade diferente do sistema (${p.un}). A contagem vai valer na unidade que você escolheu.`; resultado.classList.add('aviso'); return { q, dif: null }; }
    const dif = (cont.v - sis.v) / (FATOR_UN[un.value] || 1);
    resultado.classList.toggle('aviso', Math.abs(dif) > 1e-9);
    resultado.textContent = Math.abs(dif) < 1e-9 ? 'Confere com o sistema.' : `Diferença: ${dif > 0 ? '+' : '−'}${fmt(Math.abs(dif))} ${un.value} em relação ao sistema.`;
    return { q, dif };
  };
  qtd.addEventListener('input', comparar); un.addEventListener('change', comparar);
  painel.append(el('label', { class: 'rot' }, 'Contagem: quanto tem agora'), el('div', { class: 'duplo' }, qtd, un), resultado);

  const confirmar = el('button', { type: 'button', class: 'btn', style: 'margin-top:12px' }, 'Confirmar contagem');
  confirmar.onclick = async () => {
    const r = comparar(); if (!r || r.q < 0) return toast('Digite quanto tem em estoque.', 'erro');
    const dif = r.dif == null ? '' : (Math.abs(r.dif) < 1e-9 ? 'Confere com o sistema.' : `Diferença: ${r.dif > 0 ? '+' : '−'}${fmt(Math.abs(r.dif))} ${un.value}.`);
    if (!confirm(`Confirmar a contagem de ${p.nome}?\n\nContado: ${fmt(r.q)} ${un.value}\nNo sistema: ${fmt(p.saldo)} ${p.un}\n${dif}\n\nA partir de agora este passa a ser o estoque.`)) return;
    confirmar.disabled = true;
    const id = uid();
    const payload = { acao: 'salvar', modulo: 'estoque_contagem', id_transacao: id, dados: { data: hoje(), produtoId: p.id, qtd: String(r.q), unidade: un.value }, novasListas: [] };
    if (!(await guardar({ id_transacao: id, payload, criado: Date.now(), titulo: 'Contagem de ' + p.nome }))) { confirmar.disabled = false; return; }
    const b = paraBaseJS(r.q, un.value), e = exibirBaseJS(b.v, b.g);
    p.saldo = Math.round(e.q * 100) / 100; p.un = e.un; p.contagem = fmtData(hoje()); p.negativo = false; p.conflito = false; p.mov = true;
    toast('Contagem guardada ✔ Envia sozinha quando tiver internet'); redesenhar(); sincronizar();
  };
  painel.append(confirmar);
  painel.append(el('button', { type: 'button', class: 'btn sec', onclick: () => { produtoEntrada = p; abrirEstoque('entrada'); } }, 'Chegou mais (foto da nota)'));
  return painel;
}

// Resumo do mês: o que foi usado em cada talhão
let mesResumo = null;
function renderResumo(root) {
  root.replaceChildren();
  const uso = S.dados.usoMensal || [], atual = new Date().toISOString().slice(0, 7);
  const meses = [...new Set([atual, ...uso.map(u => u.mes)])].sort().reverse();
  if (!mesResumo || !meses.includes(mesResumo)) mesResumo = meses[0];
  const sel = el('select', { onchange: e => { mesResumo = e.target.value; renderResumo(root); } },
    meses.map(m => el('option', { value: m, selected: m === mesResumo ? true : null }, nomeMes(m))));
  root.append(el('div', { class: 'campo' }, el('label', { class: 'rot' }, 'Mês'), sel));

  const doMes = uso.filter(u => u.mes === mesResumo);
  if (!doMes.length) root.append(el('p', { class: 'sub' }, 'Nenhum uso de produto registrado neste mês.'));
  else {
    const porTalhao = {};
    doMes.forEach(u => (porTalhao[u.talhao] = porTalhao[u.talhao] || []).push(u));
    root.append(el('h3', { class: 'secao' }, 'Usado em cada talhão'));
    Object.keys(porTalhao).sort().forEach(t => root.append(el('div', { class: 'cartao' }, el('strong', {}, t),
      porTalhao[t].sort((a, b) => a.produto.localeCompare(b.produto)).map(u => el('div', { class: 'item' },
        el('div', {}, u.produto, el('span', { class: 'sub' }, `${u.n} ${u.n === 1 ? 'uso' : 'usos'}`)), el('span', { class: 'val' }, qtdTxt(u.v, u.g)))))));
    const tot = {};
    doMes.forEach(u => { const k = u.produto.toUpperCase(); const o = tot[k] || (tot[k] = { produto: u.produto, v: 0, g: u.g }); o.v += u.v; });
    root.append(el('h3', { class: 'secao' }, 'Total do mês, por produto'));
    Object.keys(tot).sort().forEach(k => root.append(el('div', { class: 'item' }, el('div', {}, tot[k].produto), el('span', { class: 'val' }, qtdTxt(tot[k].v, tot[k].g)))));
  }
  root.append(el('button', { type: 'button', class: 'btn', onclick: () => pedirRelatorio(mesResumo) }, `Gerar relatório de ${nomeMes(mesResumo)} (Word)`));
  root.append(el('p', { class: 'sub' }, 'O relatório traz a posição do estoque no fim do mês e este resumo por talhão. Ele é salvo na pasta de relatórios, em 1 a 2 minutos.'));
}

async function pedirRelatorio(mes) {
  const id = uid();
  if (!(await guardar({ id_transacao: id, payload: { acao: 'estoque_relatorio', id_transacao: id, mes }, criado: Date.now(), titulo: 'Relatório de estoque ' + mes }))) return;
  toast(`Pedido guardado ✔ O relatório de ${nomeMes(mes)} aparece na pasta em 1 a 2 minutos.`); sincronizar();
}

/* ---------- envios ---------- */
async function abrirPendencias() {
  mostrar('tela-pendencias');
  const root = $('#pendencias-root'); root.replaceChildren();
  const todos = (await DB.todos()).sort((a, b) => a.criado - b.criado);
  const esperando = todos.filter(i => i.status !== 'erro');
  root.append(el('p', { class: 'sub' }, 'Tudo o que você salva fica guardado no celular. Só sai daqui depois que a planilha confirma o recebimento.'));
  if (esperando.length) root.append(el('button', { class: 'btn', onclick: async () => { toast(navigator.onLine ? 'Enviando…' : 'Sem internet agora'); await sincronizar(); abrirPendencias(); } }, `Enviar agora (${esperando.length})`));
  todos.forEach(i => {
    const c = el('div', { class: 'cartao' + (i.status === 'erro' ? ' erro' : '') }, el('strong', {}, i.titulo || 'Lançamento'),
      el('span', { class: 'sub', style: 'display:block' }, new Date(i.criado).toLocaleString('pt-BR')),
      i.status === 'erro' ? el('p', { class: 'erro-msg' }, i.erro) : el('p', { class: 'sub' }, 'Guardado no celular, aguardando envio.'));
    if (i.status === 'erro') {
      c.append(el('button', { class: 'btn sec mini', onclick: async () => { delete i.status; delete i.erro; await DB.put(i); await sincronizar(); abrirPendencias(); } }, 'Tentar de novo'),
        ' ', el('button', { class: 'btn perigo mini', onclick: async () => { if (confirm('Descartar este lançamento? Ele não será enviado.')) { await DB.del(i.id_transacao); abrirPendencias(); renderStatus(); } } }, 'Descartar'));
    }
    root.append(c);
  });
  const env = lerEnviados();
  if (env.length) {
    root.append(el('h3', { class: 'secao' }, 'Já enviados (últimos)'));
    env.slice(0, 25).forEach(e => root.append(el('div', { class: 'item' }, el('div', {}, e.titulo, el('span', { class: 'sub' }, 'Lançado em ' + new Date(e.criado).toLocaleString('pt-BR'))), el('span', { class: 'val' }, '✔'))));
  }
}

/* ---------- início ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('#status-sync').onclick = abrirPendencias;
  $('#btn-acesso').onclick = entrarComCodigo;
  $('#campo-usuario').addEventListener('keydown', e => { if (e.key === 'Enter') $('#campo-senha').focus(); });
  $('#campo-senha').addEventListener('keydown', e => { if (e.key === 'Enter') entrarComCodigo(); });
  document.querySelectorAll('[data-voltar]').forEach(b => b.onclick = irMenu);
  window.addEventListener('online', () => sincronizar()); window.addEventListener('offline', renderStatus);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); });
  setInterval(() => sincronizar(), 20000);
  setInterval(() => atualizarReceitas(), 30000);   // alerta de receita nova para o aplicador (consulta leve a cada 30 s)
  $('#sino-receitas').onclick = () => { if (S.emFormulario && !confirm('Sair do lançamento atual? O que você digitou aqui será perdido.')) return; abrirAplicar(); };
  window.addEventListener('online', () => atualizarReceitas());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') atualizarReceitas(); });
  $('#alerta-receitas').onclick = () => abrirAplicar();
  $('#alerta-lavagem').onclick = () => abrirModulo(moduloHidrorep());
  $('#alerta-hidrometro').onclick = () => abrirModulo(moduloHidrometro());
  $('#alerta-diesel').onclick = () => { dieselMedindo = false; abrirEstoque('diesel'); };
  $('#alerta-chegadas').onclick = () => { produtoEntrada = null; abrirEstoque('entrada'); };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();   // pede ao navegador para não apagar os dados guardados
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});   // permite abrir o app sem internet
  iniciarApp();
});
