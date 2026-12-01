const WHATSAPP_LOJA = '5511916684443';

const htmlElement = document.documentElement;

const widgetAcess = document.getElementById('widget-acessibilidade');
const btnAbrirAcess = document.getElementById('btn-abrir-acessibilidade');
const painelAcess = document.getElementById('painel-acessibilidade');

if (btnAbrirAcess && painelAcess) {
  btnAbrirAcess.addEventListener('click', (e) => {
    e.stopPropagation();
    const estaAberto = !painelAcess.hidden;
    painelAcess.hidden = estaAberto;
    btnAbrirAcess.setAttribute('aria-expanded', String(!estaAberto));
  });

  document.addEventListener('click', (e) => {
    if (widgetAcess && !widgetAcess.contains(e.target) && !painelAcess.hidden) {
      painelAcess.hidden = true;
      btnAbrirAcess.setAttribute('aria-expanded', 'false');
    }
  });
}

const btnAumentar = document.getElementById('btn-aumentar-fonte');
const btnDiminuir = document.getElementById('btn-diminuir-fonte');
const btnResetar = document.getElementById('btn-resetar-fonte');

const limiteMax = window.innerWidth <= 640 ? 115 : 125;
let escalaAtual = parseInt(localStorage.getItem('seja-diva-fonte'), 10) || 100;

function aplicarEscala(novaEscala) {
  escalaAtual = Math.min(limiteMax, Math.max(85, novaEscala));

  const areas = document.querySelectorAll('header, main, footer, .menu-navegacao');
  areas.forEach((el) => {
    el.style.zoom = `${escalaAtual}%`;
  });

  localStorage.setItem('seja-diva-fonte', escalaAtual);
}

aplicarEscala(escalaAtual);

if (btnAumentar) btnAumentar.addEventListener('click', () => aplicarEscala(escalaAtual + 10));
if (btnDiminuir) btnDiminuir.addEventListener('click', () => aplicarEscala(escalaAtual - 10));
if (btnResetar) btnResetar.addEventListener('click', () => aplicarEscala(100));

const btnTema = document.getElementById('btn-tema');
const iconeTema = document.getElementById('icone-tema');
const textoTema = document.getElementById('texto-tema');

function aplicarTema(tema) {
  if (tema === 'dark') {
    htmlElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('seja-diva-tema', 'dark');
    if (iconeTema) iconeTema.textContent = '☀️';
    if (textoTema) textoTema.textContent = 'Modo Claro';
  } else {
    htmlElement.removeAttribute('data-theme');
    localStorage.setItem('seja-diva-tema', 'light');
    if (iconeTema) iconeTema.textContent = '🌙';
    if (textoTema) textoTema.textContent = 'Modo Escuro';
  }
}

aplicarTema(localStorage.getItem('seja-diva-tema') || 'light');

if (btnTema) {
  btnTema.addEventListener('click', () => {
    const isDark = htmlElement.getAttribute('data-theme') === 'dark';
    aplicarTema(isDark ? 'light' : 'dark');
  });
}

const btnToggleMenu = document.getElementById('btn-toggle-menu');
const menuNav = document.getElementById('menu-navegacao');

if (btnToggleMenu && menuNav) {
  btnToggleMenu.addEventListener('click', () => {
    menuNav.classList.toggle('recolhido');
    btnToggleMenu.textContent = menuNav.classList.contains('recolhido') ? '▼' : '▲';
  });
}

// ===== FILTROS DE PEÇAS =====
let categoriaAtiva = 'todas';

function aplicarFiltroPecas() {
  const cardsPecas = document.querySelectorAll('.card-peca');
  cardsPecas.forEach((card) => {
    const categoriaCard = card.getAttribute('data-categoria');
    if (categoriaAtiva === 'todas' || categoriaCard === categoriaAtiva) {
      card.classList.remove('oculto');
    } else {
      card.classList.add('oculto');
    }
  });
}

const botoesFiltro = document.querySelectorAll('.btn-filtro');
botoesFiltro.forEach((botao) => {
  botao.addEventListener('click', () => {
    botoesFiltro.forEach((b) => b.classList.remove('ativo'));
    botao.classList.add('ativo');
    categoriaAtiva = botao.getAttribute('data-categoria') || 'todas';
    aplicarFiltroPecas();
  });
});

// ===== CONTATO =====
const formContato = document.getElementById('form-contato');
const feedbackContato = document.getElementById('feedback-contato');

function obterUsuarioIdBigInt(usuario) {
  if (!usuario || usuario.id === undefined || usuario.id === null) return null;
  const valor = String(usuario.id).trim();
  if (/^\d+$/.test(valor)) {
    return Number(valor);
  }
  return null;
}

if (formContato && feedbackContato) {
  formContato.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = document.getElementById('contato-nome').value.trim();
    const contato = document.getElementById('contato-whatsapp').value.trim();
    const assuntoEl = document.getElementById('contato-assunto');
    const assunto = assuntoEl ? assuntoEl.value.trim() : '';
    const mensagem = document.getElementById('contato-mensagem').value.trim();
    const btnEnviar = formContato.querySelector('button[type="submit"]');

    if (!nome || !contato || !mensagem) {
      feedbackContato.textContent = 'Por favor, preencha seu nome, contato e mensagem antes de enviar.';
      return;
    }

    const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
    const usuarioIdBigInt = obterUsuarioIdBigInt(usuario);

    if (btnEnviar) {
      btnEnviar.disabled = true;
      btnEnviar.textContent = 'Enviando...';
    }
    feedbackContato.textContent = '';

    if (typeof db !== 'undefined') {
      const payloadMensagem = {
        nome,
        contato,
        assunto: assunto || null,
        mensagem,
        usuario_id: usuarioIdBigInt
      };

      const { error } = await db
        .from('mensagens_contato')
        .insert([payloadMensagem]);

      if (error) {
        console.warn('Erro ao salvar mensagem no Supabase:', error.message);
        if (btnEnviar) {
          btnEnviar.disabled = false;
          btnEnviar.textContent = 'Enviar Mensagem';
        }
        feedbackContato.textContent = 'Não foi possível enviar agora. Tente novamente em instantes.';
        return;
      }
    }

    if (btnEnviar) {
      btnEnviar.disabled = false;
      btnEnviar.textContent = 'Enviar Mensagem';
    }

    feedbackContato.textContent = `Obrigada, ${nome}! Recebemos sua mensagem e responderemos com carinho em breve.`;
    formContato.reset();

    if (usuario) {
      preencherFormularioContatoComUsuario(usuario, true);
    }

    if (modalCentralAdminOverlay && !modalCentralAdminOverlay.hidden) {
      await carregarCentralAdmin();
    }
  });
}

// ===== CARROSSEL DE VÍDEOS =====
const trilhoVideos = document.getElementById('carrossel-trilho');
const indicadoresContainer = document.getElementById('carrossel-indicadores');
const btnVideoPrev = document.getElementById('btn-video-prev');
const btnVideoNext = document.getElementById('btn-video-next');

let indiceVideoAtual = 0;
let cacheVideosAdmin = [];

function atualizarCarrosselVideos(novoIndice) {
  const slidesVideos = document.querySelectorAll('.slide-video');
  const indicadoresVideos = document.querySelectorAll('.indicador');

  if (!trilhoVideos || slidesVideos.length === 0) return;

  slidesVideos.forEach((slide) => {
    const video = slide.querySelector('video');
    if (video && !video.paused) {
      video.pause();
    }
  });

  if (novoIndice < 0) {
    indiceVideoAtual = slidesVideos.length - 1;
  } else if (novoIndice >= slidesVideos.length) {
    indiceVideoAtual = 0;
  } else {
    indiceVideoAtual = novoIndice;
  }

  trilhoVideos.style.transform = `translateX(-${indiceVideoAtual * 100}%)`;

  slidesVideos.forEach((slide, i) => {
    const ativo = i === indiceVideoAtual;
    slide.classList.toggle('ativo', ativo);
    slide.setAttribute('aria-hidden', String(!ativo));
  });

  indicadoresVideos.forEach((dot, i) => {
    const ativo = i === indiceVideoAtual;
    dot.classList.toggle('ativo', ativo);
    dot.setAttribute('aria-selected', String(ativo));
  });
}

function vincularEventosCarrossel() {
  const indicadoresVideos = document.querySelectorAll('.indicador');

  if (btnVideoPrev && !btnVideoPrev.dataset.bound) {
    btnVideoPrev.dataset.bound = 'true';
    btnVideoPrev.addEventListener('click', () => atualizarCarrosselVideos(indiceVideoAtual - 1));
  }

  if (btnVideoNext && !btnVideoNext.dataset.bound) {
    btnVideoNext.dataset.bound = 'true';
    btnVideoNext.addEventListener('click', () => atualizarCarrosselVideos(indiceVideoAtual + 1));
  }

  indicadoresVideos.forEach((dot) => {
    if (dot.dataset.bound) return;
    dot.dataset.bound = 'true';
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-index'));
      atualizarCarrosselVideos(idx);
    });
  });

  if (trilhoVideos && !trilhoVideos.dataset.boundTouch) {
    trilhoVideos.dataset.boundTouch = 'true';
    let toqueInicioX = 0;

    trilhoVideos.addEventListener('touchstart', (e) => {
      toqueInicioX = e.changedTouches[0].screenX;
    }, { passive: true });

    trilhoVideos.addEventListener('touchend', (e) => {
      const toqueFimX = e.changedTouches[0].screenX;
      const diferenca = toqueInicioX - toqueFimX;

      if (Math.abs(diferenca) > 50) {
        if (diferenca > 0) {
          atualizarCarrosselVideos(indiceVideoAtual + 1);
        } else {
          atualizarCarrosselVideos(indiceVideoAtual - 1);
        }
      }
    }, { passive: true });
  }
}

vincularEventosCarrossel();

// ===== CARRINHO (SINCRONIZADO COM SUPABASE + LOCALSTORAGE) =====
const modalCarrinhoOverlay = document.getElementById('modal-carrinho-overlay');
const btnAbrirCarrinho = document.getElementById('btn-abrir-carrinho');
const btnFecharCarrinho = document.getElementById('btn-fechar-carrinho');

const modalPecaOverlay = document.getElementById('modal-peca-overlay');
const btnFecharPeca = document.getElementById('btn-fechar-peca');

const modalConfirmarOverlay = document.getElementById('modal-confirmar-overlay');
const btnFecharConfirmar = document.getElementById('btn-fechar-confirmar');
const btnConfirmarSim = document.getElementById('btn-confirmar-sim');
const btnConfirmarNao = document.getElementById('btn-confirmar-nao');
const textoConfirmarItem = document.getElementById('texto-confirmar-item');

let carrinho = JSON.parse(localStorage.getItem('seja-diva-carrinho')) || [];
let pecaAtualModal = null;
let itemPendenteConfirmacao = null;
let cachePecasAdmin = [];

function obterChaveUsuarioCarrinho(usuario) {
  if (!usuario) return '';
  const bruto = usuario.email || usuario.whatsapp || usuario.contato || '';
  return normalizarIdentificador(bruto);
}

async function sincronizarCarrinhoComSupabase() {
  if (typeof db === 'undefined') return;
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  const chaveUsuario = obterChaveUsuarioCarrinho(usuario);
  if (!chaveUsuario) return;

  const { error: erroDel } = await db
    .from('carrinho_itens')
    .delete()
    .eq('usuario_contato', chaveUsuario);

  if (erroDel) {
    console.warn('Erro ao limpar carrinho antigo no Supabase:', erroDel.message);
    return;
  }

  if (carrinho.length === 0) return;

  const registros = carrinho.map((item) => ({
    usuario_contato: chaveUsuario,
    peca_nome: item.nome,
    preco_unitario: Number(item.preco) || 0,
    quantidade: item.quantidade || 1
  }));

  const { error: erroIns } = await db.from('carrinho_itens').insert(registros);
  if (erroIns) {
    console.warn('Erro ao salvar itens do carrinho no Supabase:', erroIns.message);
  }
}

async function carregarCarrinhoDoSupabase(mesclarComLocal = false) {
  if (typeof db === 'undefined') return;
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  const chaveUsuario = obterChaveUsuarioCarrinho(usuario);
  if (!chaveUsuario) return;

  const { data, error } = await db
    .from('carrinho_itens')
    .select('*')
    .eq('usuario_contato', chaveUsuario)
    .order('id', { ascending: true });

  if (error) {
    console.warn('Erro ao carregar carrinho do Supabase:', error.message);
    return;
  }

  const itensNuvem = (data || []).map((row) => ({
    nome: row.peca_nome,
    preco: Number(row.preco_unitario) || 0,
    quantidade: Number(row.quantidade) || 1
  }));

  if (mesclarComLocal && carrinho.length > 0) {
    const mapa = new Map();
    itensNuvem.forEach((it) => mapa.set(it.nome, { ...it }));
    carrinho.forEach((localIt) => {
      if (mapa.has(localIt.nome)) {
        mapa.get(localIt.nome).quantidade += localIt.quantidade || 1;
      } else {
        mapa.set(localIt.nome, { ...localIt });
      }
    });
    carrinho = Array.from(mapa.values());
    localStorage.setItem('seja-diva-carrinho', JSON.stringify(carrinho));
    renderizarCarrinho();
    await sincronizarCarrinhoComSupabase();
  } else if (itensNuvem.length > 0 || !mesclarComLocal) {
    carrinho = itensNuvem;
    localStorage.setItem('seja-diva-carrinho', JSON.stringify(carrinho));
    renderizarCarrinho();
  }
}

function salvarCarrinho() {
  localStorage.setItem('seja-diva-carrinho', JSON.stringify(carrinho));
  sincronizarCarrinhoComSupabase();
}

function executarAdicaoCarrinho(nome, preco) {
  const existente = carrinho.find((item) => item.nome === nome);
  if (existente) {
    existente.quantidade = (existente.quantidade || 1) + 1;
  } else {
    carrinho.push({ nome, preco, quantidade: 1 });
  }
  salvarCarrinho();
  renderizarCarrinho();
  abrirCarrinho();
}

function solicitarAdicaoCarrinho(nome, preco) {
  if (!nome) return;
  const existente = carrinho.find((item) => item.nome === nome);

  if (existente && modalConfirmarOverlay) {
    itemPendenteConfirmacao = { nome, preco };
    const qtdAtual = existente.quantidade || 1;
    if (textoConfirmarItem) {
      textoConfirmarItem.textContent = `Você já tem "${nome}" (${qtdAtual} un.) no seu carrinho. Deseja adicionar mais uma unidade?`;
    }
    if (modalPecaOverlay) modalPecaOverlay.hidden = true;
    modalConfirmarOverlay.hidden = false;
  } else {
    executarAdicaoCarrinho(nome, preco);
  }
}

function fecharModalConfirmar() {
  if (!modalConfirmarOverlay) return;
  modalConfirmarOverlay.hidden = true;
  itemPendenteConfirmacao = null;
}

function abrirDetalhesPecaPorCard(card) {
  if (!card || !modalPecaOverlay) return;

  const img = card.querySelector('.card-peca-img-box img');
  const badge = card.querySelector('.badge-peca');
  const meta = card.querySelector('.card-peca-meta');
  const titulo = card.querySelector('.card-peca-titulo');
  const desc = card.querySelector('.card-peca-desc');
  const precoTexto = card.querySelector('.card-peca-preco');
  const btnAdd = card.querySelector('.btn-add-carrinho');
  const linkWpp = card.querySelector('.btn-whatsapp-peca');

  const nomePeca = titulo ? titulo.textContent.trim() : '';
  const precoNum = btnAdd ? parseFloat(btnAdd.getAttribute('data-preco')) : 0;
  pecaAtualModal = { nome: nomePeca, preco: precoNum };

  const detalheImg = document.getElementById('detalhe-peca-img');
  if (detalheImg && img) {
    detalheImg.src = img.getAttribute('src');
    detalheImg.alt = img.getAttribute('alt') || nomePeca;
  }

  const detalheBadge = document.getElementById('detalhe-peca-badge');
  if (detalheBadge) {
    detalheBadge.textContent = badge ? badge.textContent : '';
    detalheBadge.hidden = !badge || !badge.textContent.trim();
  }

  const detalheMeta = document.getElementById('detalhe-peca-meta');
  if (detalheMeta && meta) {
    detalheMeta.innerHTML = meta.innerHTML;
  }

  const detalheTitulo = document.getElementById('detalhe-peca-titulo');
  if (detalheTitulo) detalheTitulo.textContent = nomePeca;

  const detalheDesc = document.getElementById('detalhe-peca-desc');
  if (detalheDesc && desc) detalheDesc.textContent = desc.textContent;

  const detalhePreco = document.getElementById('detalhe-peca-preco');
  if (detalhePreco && precoTexto) detalhePreco.textContent = precoTexto.textContent;

  const detalheWpp = document.getElementById('detalhe-btn-wpp');
  if (detalheWpp && linkWpp) detalheWpp.href = linkWpp.href;

  if (modalCarrinhoOverlay) modalCarrinhoOverlay.hidden = true;
  modalPecaOverlay.hidden = false;
}

function abrirDetalhesPecaPorNome(nomePeca) {
  const cards = document.querySelectorAll('.card-peca');
  for (const card of cards) {
    const titulo = card.querySelector('.card-peca-titulo')?.textContent.trim();
    if (titulo === nomePeca) {
      abrirDetalhesPecaPorCard(card);
      return;
    }
  }
}

function fecharDetalhesPeca() {
  if (!modalPecaOverlay) return;
  modalPecaOverlay.hidden = true;
}

function abrirCarrinho() {
  if (!modalCarrinhoOverlay) return;
  if (modalPecaOverlay) modalPecaOverlay.hidden = true;
  modalCarrinhoOverlay.hidden = false;
  renderizarCarrinho();
}

function fecharCarrinho() {
  if (!modalCarrinhoOverlay) return;
  modalCarrinhoOverlay.hidden = true;
}

function renderizarCarrinho() {
  const contadorTopo = document.getElementById('contador-carrinho');
  const listaEl = document.getElementById('lista-itens-carrinho');
  const rodapeEl = document.getElementById('rodape-carrinho');
  const totalEl = document.getElementById('valor-total-carrinho');
  const btnFinalizarWpp = document.getElementById('btn-finalizar-wpp');

  const totalUnidades = carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0);

  if (contadorTopo) {
    contadorTopo.textContent = String(totalUnidades);
    contadorTopo.hidden = totalUnidades === 0;
  }
  if (!listaEl) return;

  if (carrinho.length === 0) {
    listaEl.innerHTML = '<div class="carrinho-vazio">Seu carrinho está vazio no momento. Explore a vitrine para escolher suas peças!</div>';
    if (rodapeEl) rodapeEl.hidden = true;
    return;
  }

  if (rodapeEl) rodapeEl.hidden = false;
  listaEl.innerHTML = '';

  let soma = 0;
  carrinho.forEach((item, index) => {
    const qtd = item.quantidade || 1;
    const precoUnit = Number(item.preco) || 0;
    const subtotal = precoUnit * qtd;
    soma += subtotal;

    const div = document.createElement('div');
    div.className = 'item-carrinho';
    div.innerHTML = `
      <div class="item-carrinho-info item-carrinho-clicavel" title="Ver detalhes da peça">
        <div class="item-carrinho-titulo-linha">
          <strong></strong>
          ${qtd > 1 ? `<span class="badge-qtd-carrinho">${qtd}x</span>` : ''}
        </div>
        <span>R$ ${subtotal.toFixed(2).replace('.', ',')} • Toque para ver</span>
      </div>
      <button type="button" class="btn-remover-item" data-index="${index}">Remover</button>
    `;
    div.querySelector('strong').textContent = item.nome;

    div.querySelector('.item-carrinho-clicavel').addEventListener('click', () => {
      abrirDetalhesPecaPorNome(item.nome);
    });

    listaEl.appendChild(div);
  });

  if (totalEl) totalEl.textContent = `R$ ${soma.toFixed(2).replace('.', ',')}`;

  if (btnFinalizarWpp) {
    const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
    const saudacao = usuario && usuario.nome
      ? `Olá Fátima! Sou ${usuario.nome} e gostaria de encomendar pelo site da Seja Diva:`
      : 'Olá Fátima! Gostaria de encomendar pelo site da Seja Diva:';

    const resumo = carrinho
      .map((i) => {
        const qtd = i.quantidade || 1;
        const subtotal = (Number(i.preco) || 0) * qtd;
        return `• ${qtd}x ${i.nome} (R$ ${subtotal.toFixed(2).replace('.', ',')})`;
      })
      .join('\n');
    const texto = `${saudacao}\n\n${resumo}\n\nTotal: R$ ${soma.toFixed(2).replace('.', ',')}`;
    btnFinalizarWpp.href = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(texto)}`;
  }

  listaEl.querySelectorAll('.btn-remover-item').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-index'));
      const item = carrinho[idx];
      if (!item) return;

      if ((item.quantidade || 1) > 1) {
        item.quantidade -= 1;
      } else {
        carrinho.splice(idx, 1);
      }
      salvarCarrinho();
      renderizarCarrinho();
    });
  });
}

function vincularEventosPecas() {
  document.querySelectorAll('.card-peca').forEach((card) => {
    if (card.dataset.boundClick) return;
    card.dataset.boundClick = 'true';
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return;
      abrirDetalhesPecaPorCard(card);
    });
  });

  document.querySelectorAll('.btn-add-carrinho').forEach((btn) => {
    if (btn.id === 'detalhe-btn-carrinho' || btn.dataset.boundAdd) return;
    btn.dataset.boundAdd = 'true';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nome = btn.getAttribute('data-nome');
      const preco = parseFloat(btn.getAttribute('data-preco'));
      solicitarAdicaoCarrinho(nome, preco);
    });
  });

  document.querySelectorAll('.btn-admin-editar-peca').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      abrirModalAdminPecaPorId(id);
    });
  });

  document.querySelectorAll('.btn-admin-remover-peca').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (!id || typeof db === 'undefined') return;
      const { error } = await db.from('pecas').delete().eq('id', id);
      if (error) {
        console.warn('Erro ao remover peça:', error.message);
        return;
      }
      await carregarPecasDoSupabase();
    });
  });
}

vincularEventosPecas();

document.getElementById('detalhe-btn-carrinho')?.addEventListener('click', () => {
  if (!pecaAtualModal) return;
  solicitarAdicaoCarrinho(pecaAtualModal.nome, pecaAtualModal.preco);
});

btnConfirmarSim?.addEventListener('click', () => {
  if (!itemPendenteConfirmacao) return;
  const { nome, preco } = itemPendenteConfirmacao;
  fecharModalConfirmar();
  executarAdicaoCarrinho(nome, preco);
});

btnConfirmarNao?.addEventListener('click', fecharModalConfirmar);
btnFecharConfirmar?.addEventListener('click', fecharModalConfirmar);

btnAbrirCarrinho?.addEventListener('click', abrirCarrinho);
btnFecharCarrinho?.addEventListener('click', fecharCarrinho);
btnFecharPeca?.addEventListener('click', fecharDetalhesPeca);

modalCarrinhoOverlay?.addEventListener('click', (e) => {
  if (e.target === modalCarrinhoOverlay) fecharCarrinho();
});

modalPecaOverlay?.addEventListener('click', (e) => {
  if (e.target === modalPecaOverlay) fecharDetalhesPeca();
});

modalConfirmarOverlay?.addEventListener('click', (e) => {
  if (e.target === modalConfirmarOverlay) fecharModalConfirmar();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modalConfirmarOverlay && !modalConfirmarOverlay.hidden) fecharModalConfirmar();
    if (modalPecaOverlay && !modalPecaOverlay.hidden) fecharDetalhesPeca();
    if (modalCarrinhoOverlay && !modalCarrinhoOverlay.hidden) fecharCarrinho();
    if (modalAdminPecaOverlay && !modalAdminPecaOverlay.hidden) modalAdminPecaOverlay.hidden = true;
    if (modalAdminVideoOverlay && !modalAdminVideoOverlay.hidden) modalAdminVideoOverlay.hidden = true;
    if (modalCentralAdminOverlay && !modalCentralAdminOverlay.hidden) modalCentralAdminOverlay.hidden = true;
  }
});

document.getElementById('btn-limpar-carrinho')?.addEventListener('click', () => {
  carrinho = [];
  salvarCarrinho();
  renderizarCarrinho();
});

// ===== BUSCAR PEÇAS E VÍDEOS NO SUPABASE =====
function escaparHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderizarControlesAdminEmTela() {
  const ativoAdmin = estaEmVisaoAdmin();
  document.querySelectorAll('.admin-controles-card, .admin-controles-video').forEach((el) => {
    el.hidden = !ativoAdmin;
  });
}

async function carregarPecasDoSupabase() {
  if (typeof db === 'undefined') return;
  const gradeEl = document.getElementById('grade-pecas');
  if (!gradeEl) return;

  const { data, error } = await db
    .from('pecas')
    .select('*')
    .eq('ativo', true)
    .order('criado_em', { ascending: false });

  if (error) {
    console.warn('Erro ao buscar peças no Supabase:', error.message);
    return;
  }

  cachePecasAdmin = data || [];
  if (!data || data.length === 0) return;

  gradeEl.innerHTML = data.map((peca) => {
    const precoNum = Number(peca.preco) || 0;
    const precoFmt = `R$ ${precoNum.toFixed(2).replace('.', ',')}`;
    const msgWpp = encodeURIComponent(`Olá! Tenho interesse na peça: ${peca.titulo} (${precoFmt})`);
    const badgeHtml = peca.badge ? `<span class="badge-peca">${escaparHtml(peca.badge)}</span>` : '';
    const detalhe1 = peca.detalhe_1 ? `<span class="tag-tamanho">${escaparHtml(peca.detalhe_1)}</span>` : '';
    const detalhe2 = peca.detalhe_2 ? `<span class="tag-cor">${escaparHtml(peca.detalhe_2)}</span>` : '';

    return `
      <article class="card-peca" data-categoria="${escaparHtml(peca.categoria || 'todas')}">
        <div class="card-peca-img-box">
          ${badgeHtml}
          <img src="${escaparHtml(peca.imagem_url)}" alt="${escaparHtml(peca.titulo)}" loading="lazy">
        </div>
        <div class="card-peca-corpo">
          <div class="card-peca-meta">
            ${detalhe1}
            ${detalhe2}
          </div>
          <h3 class="card-peca-titulo">${escaparHtml(peca.titulo)}</h3>
          <p class="card-peca-desc">${escaparHtml(peca.descricao || '')}</p>
          <div class="card-peca-rodape">
            <span class="card-peca-preco">${precoFmt}</span>
            <div class="card-peca-acoes">
              <button type="button" class="btn-add-carrinho" data-nome="${escaparHtml(peca.titulo)}" data-preco="${precoNum}">+ Carrinho</button>
              <a href="https://wa.me/${WHATSAPP_LOJA}?text=${msgWpp}" target="_blank" rel="noopener" class="btn-whatsapp-peca">
                Tenho Interesse
              </a>
            </div>
          </div>
          <div class="admin-controles-card" hidden>
            <button type="button" class="btn-admin-mini btn-admin-editar-peca" data-id="${escaparHtml(peca.id)}">✏️ Editar</button>
            <button type="button" class="btn-admin-mini perigo btn-admin-remover-peca" data-id="${escaparHtml(peca.id)}">🗑️ Remover</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  vincularEventosPecas();
  aplicarFiltroPecas();
  renderizarControlesAdminEmTela();
}

async function carregarVideosDoSupabase() {
  if (typeof db === 'undefined' || !trilhoVideos) return;

  const { data, error } = await db
    .from('videos')
    .select('*')
    .eq('ativo', true)
    .order('ordem', { ascending: true });

  if (error) {
    console.warn('Erro ao buscar vídeos no Supabase:', error.message);
    return;
  }

  cacheVideosAdmin = data || [];
  if (!data || data.length === 0) return;

  const capaLogoSejaDiva = 'arquivos/Logo Seja Diva 2.0.png';

  const textosPadraoPorOrdem = {
    1: {
      titulo: 'Catálogo • Novembro 2026',
      descricao: 'Seleção especial de vestidos e conjuntos disponíveis neste período.'
    },
    2: {
      titulo: 'Catálogo • Outubro 2026',
      descricao: 'Peças variadas da nossa curadoria de primavera em São Paulo.'
    },
    3: {
      titulo: 'Catálogo • Maio 2026',
      descricao: 'Destaques que fizeram sucesso entre nossas clientes.'
    }
  };

  trilhoVideos.innerHTML = data.map((vid, idx) => {
    const ativo = idx === 0;
    const tagAutomatica = idx === 0 ? 'Remessa Atual' : 'Coleção Anterior';
    const padrao = textosPadraoPorOrdem[vid.ordem] || {};
    const tituloFinal = (vid.titulo && vid.titulo.trim()) || padrao.titulo || 'Catálogo Seja Diva';
    const descricaoFinal = (vid.descricao && vid.descricao.trim()) || padrao.descricao || '';

    return `
      <article class="slide-video${ativo ? ' ativo' : ''}" aria-hidden="${String(!ativo)}">
        <div class="video-moldura">
          <video controls playsinline preload="metadata" poster="${capaLogoSejaDiva}">
            <source src="${escaparHtml(vid.video_url)}" type="video/mp4">
            Seu navegador não suporta a reprodução de vídeos.
          </video>
        </div>
        <div class="slide-video-info">
          <span class="tag-cor">${escaparHtml(tagAutomatica)}</span>
          <h3>${escaparHtml(tituloFinal)}</h3>
          <p>${escaparHtml(descricaoFinal)}</p>
          <div class="admin-controles-video" hidden>
            <button type="button" class="btn-admin-mini btn-admin-editar-video" data-id="${escaparHtml(vid.id)}">✏️ Editar Textos</button>
            <button type="button" class="btn-admin-mini perigo btn-admin-remover-video" data-id="${escaparHtml(vid.id)}">🗑️ Remover</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (indicadoresContainer) {
    indicadoresContainer.innerHTML = data.map((_, idx) => `
      <button type="button" class="indicador${idx === 0 ? ' ativo' : ''}" data-index="${idx}"
        aria-label="Ir para o vídeo ${idx + 1}" aria-selected="${String(idx === 0)}"></button>
    `).join('');
  }

  trilhoVideos.style.transform = 'translateX(0%)';
  indiceVideoAtual = 0;
  vincularEventosCarrossel();
  vincularEventosVideosAdmin();
  renderizarControlesAdminEmTela();
}

carregarPecasDoSupabase();
carregarVideosDoSupabase();

// ===== LOGIN E CADASTRO EM MODAL (COM SENHA, WHATSAPP E E-MAIL) =====
const modalLoginOverlay = document.getElementById('modal-login-overlay');
const btnAbrirLogin = document.getElementById('btn-abrir-login');
const btnFecharLogin = document.getElementById('btn-fechar-login');
const tituloModalLogin = document.getElementById('titulo-modal-login');

const viewModalEntrar = document.getElementById('view-modal-entrar');
const viewModalCadastrar = document.getElementById('view-modal-cadastrar');
const viewModalEditar = document.getElementById('view-modal-editar');

const formModalEntrar = document.getElementById('form-modal-entrar');
const formModalCadastrar = document.getElementById('form-modal-cadastrar');
const formModalEditar = document.getElementById('form-modal-editar');

const feedbackEntrar = document.getElementById('feedback-modal-entrar');
const feedbackCadastrar = document.getElementById('feedback-modal-cadastrar');
const feedbackEditar = document.getElementById('feedback-modal-editar');

const usuarioLogadoBox = document.getElementById('usuario-logado-box');
const btnUsuarioLogado = document.getElementById('btn-usuario-logado');
const textoBoasVindas = document.getElementById('texto-boas-vindas');
const dropdownUsuario = document.getElementById('dropdown-usuario');
const btnEditarPerfil = document.getElementById('btn-editar-perfil');
const btnSairConta = document.getElementById('btn-sair-conta');

// ===== ETAPA 6: CONTROLE ADMIN =====
const EMAIL_ADMIN_OFICIAL = 'admin@sejadiva.com';

const barraAdminSuperiorEsq = document.getElementById('barra-admin-superior-esq');
const btnAlternarVisaoAdmin = document.getElementById('btn-alternar-visao-admin');
const btnAbrirCentralAdmin = document.getElementById('btn-abrir-central-admin');
const adminBarraPecas = document.getElementById('admin-barra-pecas');
const adminBarraVideos = document.getElementById('admin-barra-videos');

const modalAdminPecaOverlay = document.getElementById('modal-admin-peca-overlay');
const formAdminPeca = document.getElementById('form-admin-peca');
const feedbackAdminPeca = document.getElementById('feedback-admin-peca');

const modalAdminVideoOverlay = document.getElementById('modal-admin-video-overlay');
const formAdminVideo = document.getElementById('form-admin-video');
const feedbackAdminVideo = document.getElementById('feedback-admin-video');

const modalCentralAdminOverlay = document.getElementById('modal-central-admin-overlay');

let visaoAdminAtiva = sessionStorage.getItem('seja-diva-visao-admin') === 'true';

function normalizarIdentificadorAdmin(valor) {
  const limpo = (valor || '').trim().toLowerCase();
  if (limpo === 'admin' || limpo === 'sejadiva.adm' || limpo === EMAIL_ADMIN_OFICIAL) {
    return EMAIL_ADMIN_OFICIAL;
  }
  return limpo;
}

function usuarioEhAdmin(usuario) {
  if (!usuario) return false;
  const emailNorm = (usuario.email || '').trim().toLowerCase();
  const contatoNorm = (usuario.contato || '').trim().toLowerCase();
  return usuario.role === 'admin' || emailNorm === EMAIL_ADMIN_OFICIAL || contatoNorm === EMAIL_ADMIN_OFICIAL;
}

function estaEmVisaoAdmin() {
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  return usuarioEhAdmin(usuario) && visaoAdminAtiva;
}

function sincronizarBarraAdmin() {
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  const ehAdmin = usuarioEhAdmin(usuario);

  if (!ehAdmin) {
    visaoAdminAtiva = false;
    sessionStorage.setItem('seja-diva-visao-admin', 'false');
    if (barraAdminSuperiorEsq) barraAdminSuperiorEsq.hidden = true;
    if (btnAbrirCentralAdmin) btnAbrirCentralAdmin.hidden = true;
    if (adminBarraPecas) adminBarraPecas.hidden = true;
    if (adminBarraVideos) adminBarraVideos.hidden = true;
    renderizarControlesAdminEmTela();
    return;
  }

  if (barraAdminSuperiorEsq) barraAdminSuperiorEsq.hidden = false;

  if (btnAlternarVisaoAdmin) {
    btnAlternarVisaoAdmin.classList.toggle('ativo', visaoAdminAtiva);
    btnAlternarVisaoAdmin.setAttribute('aria-pressed', String(visaoAdminAtiva));
    btnAlternarVisaoAdmin.textContent = visaoAdminAtiva ? '👁️ Visão Usuário' : '🛡️ Visão Admin';
  }

  if (btnAbrirCentralAdmin) btnAbrirCentralAdmin.hidden = !visaoAdminAtiva;
  if (adminBarraPecas) adminBarraPecas.hidden = !visaoAdminAtiva;
  if (adminBarraVideos) adminBarraVideos.hidden = !visaoAdminAtiva;

  renderizarControlesAdminEmTela();
}

btnAlternarVisaoAdmin?.addEventListener('click', () => {
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  if (!usuarioEhAdmin(usuario)) return;
  visaoAdminAtiva = !visaoAdminAtiva;
  sessionStorage.setItem('seja-diva-visao-admin', String(visaoAdminAtiva));
  sincronizarBarraAdmin();
});

async function uploadArquivoStorage(bucket, arquivo) {
  if (!arquivo || typeof db === 'undefined') return null;
  const extensao = arquivo.name.split('.').pop() || 'bin';
  const caminho = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`;

  const { error } = await db.storage.from(bucket).upload(caminho, arquivo, {
    cacheControl: '3600',
    upsert: false
  });

  if (error) {
    console.warn(`Erro no upload para ${bucket}:`, error.message);
    return null;
  }

  const { data } = db.storage.from(bucket).getPublicUrl(caminho);
  return data?.publicUrl || null;
}

function abrirModalAdminPecaPorId(id = null) {
  if (!modalAdminPecaOverlay || !formAdminPeca) return;
  formAdminPeca.reset();
  if (feedbackAdminPeca) feedbackAdminPeca.textContent = '';

  const tituloModal = document.getElementById('titulo-admin-peca');
  document.getElementById('admin-peca-id').value = '';

  if (id) {
    const peca = cachePecasAdmin.find((p) => String(p.id) === String(id));
    if (peca) {
      if (tituloModal) tituloModal.textContent = 'Editar Peça';
      document.getElementById('admin-peca-id').value = peca.id;
      document.getElementById('admin-peca-titulo').value = peca.titulo || '';
      document.getElementById('admin-peca-preco').value = peca.preco ?? '';
      document.getElementById('admin-peca-categoria').value = peca.categoria || 'vestidos';
      document.getElementById('admin-peca-badge').value = peca.badge || '';
      document.getElementById('admin-peca-detalhe1').value = peca.detalhe_1 || '';
      document.getElementById('admin-peca-detalhe2').value = peca.detalhe_2 || '';
      document.getElementById('admin-peca-desc').value = peca.descricao || '';
      document.getElementById('admin-peca-imagem-url').value = peca.imagem_url || '';
    }
  } else if (tituloModal) {
    tituloModal.textContent = 'Nova Peça';
  }

  modalAdminPecaOverlay.hidden = false;
}

document.getElementById('btn-nova-peca')?.addEventListener('click', () => abrirModalAdminPecaPorId(null));
document.getElementById('btn-fechar-admin-peca')?.addEventListener('click', () => {
  if (modalAdminPecaOverlay) modalAdminPecaOverlay.hidden = true;
});

formAdminPeca?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (typeof db === 'undefined') return;

  const id = document.getElementById('admin-peca-id').value.trim();
  const titulo = document.getElementById('admin-peca-titulo').value.trim();
  const preco = parseFloat(document.getElementById('admin-peca-preco').value);
  const categoria = document.getElementById('admin-peca-categoria').value;
  const badge = document.getElementById('admin-peca-badge').value.trim() || null;
  const detalhe_1 = document.getElementById('admin-peca-detalhe1').value.trim() || null;
  const detalhe_2 = document.getElementById('admin-peca-detalhe2').value.trim() || null;
  const descricao = document.getElementById('admin-peca-desc').value.trim() || null;
  const arquivo = document.getElementById('admin-peca-arquivo').files[0];
  let imagem_url = document.getElementById('admin-peca-imagem-url').value.trim();

  if (arquivo) {
    const urlUpload = await uploadArquivoStorage('pecas-imagens', arquivo);
    if (urlUpload) imagem_url = urlUpload;
  }

  if (!imagem_url) {
    imagem_url = 'arquivos/vestido vermelho.png';
  }

  const payload = {
    titulo,
    preco: Number.isNaN(preco) ? 0 : preco,
    categoria,
    badge,
    detalhe_1,
    detalhe_2,
    descricao,
    imagem_url,
    ativo: true
  };

  const resp = id
    ? await db.from('pecas').update(payload).eq('id', id)
    : await db.from('pecas').insert([payload]);

  if (resp.error) {
    if (feedbackAdminPeca) feedbackAdminPeca.textContent = `Erro ao salvar: ${resp.error.message}`;
    return;
  }

  await carregarPecasDoSupabase();
  modalAdminPecaOverlay.hidden = true;
});

function abrirModalAdminVideoPorId(id = null) {
  if (!modalAdminVideoOverlay || !formAdminVideo) return;
  formAdminVideo.reset();
  if (feedbackAdminVideo) feedbackAdminVideo.textContent = '';

  const tituloModal = document.getElementById('titulo-admin-video');
  document.getElementById('admin-video-id').value = '';
  document.getElementById('admin-video-ordem').value = '1';

  if (id) {
    const vid = cacheVideosAdmin.find((v) => String(v.id) === String(id));
    if (vid) {
      if (tituloModal) tituloModal.textContent = 'Editar Vídeo de Catálogo';
      document.getElementById('admin-video-id').value = vid.id;
      document.getElementById('admin-video-titulo').value = vid.titulo || '';
      document.getElementById('admin-video-ordem').value = vid.ordem ?? 1;
      document.getElementById('admin-video-desc').value = vid.descricao || '';
      document.getElementById('admin-video-url').value = vid.video_url || '';
    }
  } else if (tituloModal) {
    tituloModal.textContent = 'Novo Vídeo de Catálogo';
  }

  modalAdminVideoOverlay.hidden = false;
}

function vincularEventosVideosAdmin() {
  document.querySelectorAll('.btn-admin-editar-video').forEach((btn) => {
    btn.addEventListener('click', () => abrirModalAdminVideoPorId(btn.getAttribute('data-id')));
  });

  document.querySelectorAll('.btn-admin-remover-video').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      if (!id || typeof db === 'undefined') return;
      const { error } = await db.from('videos').delete().eq('id', id);
      if (error) {
        console.warn('Erro ao remover vídeo:', error.message);
        return;
      }
      await carregarVideosDoSupabase();
    });
  });
}

document.getElementById('btn-novo-video')?.addEventListener('click', () => abrirModalAdminVideoPorId(null));
document.getElementById('btn-fechar-admin-video')?.addEventListener('click', () => {
  if (modalAdminVideoOverlay) modalAdminVideoOverlay.hidden = true;
});

formAdminVideo?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (typeof db === 'undefined') return;

  const id = document.getElementById('admin-video-id').value.trim();
  const titulo = document.getElementById('admin-video-titulo').value.trim();
  const ordem = parseInt(document.getElementById('admin-video-ordem').value, 10) || 1;
  const descricao = document.getElementById('admin-video-desc').value.trim() || null;
  const arquivo = document.getElementById('admin-video-arquivo').files[0];
  let video_url = document.getElementById('admin-video-url').value.trim();

  if (arquivo) {
    const urlUpload = await uploadArquivoStorage('catalogo-videos', arquivo);
    if (urlUpload) video_url = urlUpload;
  }

  if (!video_url) {
    video_url = 'arquivos/catalogo 19.11.2026.mp4';
  }

  const payload = { titulo, ordem, descricao, video_url, ativo: true };

  const resp = id
    ? await db.from('videos').update(payload).eq('id', id)
    : await db.from('videos').insert([payload]);

  if (resp.error) {
    if (feedbackAdminVideo) feedbackAdminVideo.textContent = `Erro ao salvar: ${resp.error.message}`;
    return;
  }

  await carregarVideosDoSupabase();
  modalAdminVideoOverlay.hidden = true;
});

async function carregarCentralAdmin() {
  if (typeof db === 'undefined') return;
  const listaMsgs = document.getElementById('admin-lista-mensagens');
  const listaAvais = document.getElementById('admin-lista-avaliacoes');

  if (listaMsgs) {
    listaMsgs.innerHTML = '<p>Carregando mensagens...</p>';
    let { data: msgs, error: errMsg } = await db
      .from('mensagens_contato')
      .select('*')
      .order('criado_em', { ascending: false });

    if (errMsg && /criado_em/i.test(errMsg.message)) {
      const fallback = await db
        .from('mensagens_contato')
        .select('*')
        .order('id', { ascending: false });
      msgs = fallback.data;
      errMsg = fallback.error;
    }

    if (errMsg) {
      listaMsgs.innerHTML = `<p>Erro ao carregar mensagens: ${escaparHtml(errMsg.message)}</p>`;
    } else if (!msgs || msgs.length === 0) {
      listaMsgs.innerHTML = '<div class="admin-item-registro">Nenhuma mensagem recebida até o momento.</div>';
    } else {
      listaMsgs.innerHTML = msgs.map((m) => `
        <article class="admin-item-registro">
          <div class="admin-item-topo">
            <strong>${escaparHtml(m.nome)}</strong>
            <span>${escaparHtml(m.contato || '')}</span>
          </div>
          ${m.assunto ? `<div><strong>Assunto:</strong> ${escaparHtml(m.assunto)}</div>` : ''}
          <div>${escaparHtml(m.mensagem)}</div>
        </article>
      `).join('');
    }
  }

  if (listaAvais) {
    listaAvais.innerHTML = '<p>Carregando avaliações...</p>';
    const { data: avs, error: errAv } = await db
      .from('avaliacoes')
      .select('*')
      .order('id', { ascending: false });

    if (errAv) {
      listaAvais.innerHTML = `<p>Erro ao carregar avaliações: ${escaparHtml(errAv.message)}</p>`;
    } else if (!avs || avs.length === 0) {
      listaAvais.innerHTML = '<div class="admin-item-registro">Nenhuma avaliação registrada até o momento.</div>';
    } else {
      listaAvais.innerHTML = avs.map((a) => {
        const nomeAval = a.nome || a.cliente_nome || 'Cliente';
        const notaAval = a.nota || a.estrelas || '';
        const textoAval = a.comentario || a.avaliacao || a.mensagem || '';
        return `
          <article class="admin-item-registro">
            <div class="admin-item-topo">
              <strong>${escaparHtml(nomeAval)}</strong>
              <span>${notaAval ? `⭐ ${escaparHtml(notaAval)}` : ''}</span>
            </div>
            <div>${escaparHtml(textoAval)}</div>
          </article>
        `;
      }).join('');
    }
  }
}

btnAbrirCentralAdmin?.addEventListener('click', async () => {
  if (!modalCentralAdminOverlay) return;
  modalCentralAdminOverlay.hidden = false;
  await carregarCentralAdmin();
});

document.getElementById('btn-fechar-central-admin')?.addEventListener('click', () => {
  if (modalCentralAdminOverlay) modalCentralAdminOverlay.hidden = true;
});

document.querySelectorAll('.btn-aba-admin').forEach((btn) => {
  btn.addEventListener('click', () => {
    const aba = btn.getAttribute('data-aba-admin');
    document.querySelectorAll('.btn-aba-admin').forEach((b) => b.classList.toggle('ativo', b === btn));
    document.getElementById('admin-lista-mensagens').hidden = aba !== 'mensagens';
    document.getElementById('admin-lista-avaliacoes').hidden = aba !== 'avaliacoes';
  });
});

function obterContasCadastradas() {
  const contas = JSON.parse(localStorage.getItem('sejaDivaContas')) || [];
  return contas.map((c) => {
    if (c.email !== undefined || c.whatsapp !== undefined) return c;
    const contatoAntigo = (c.contato || '').trim();
    const isEmail = contatoAntigo.includes('@');
    return {
      ...c,
      email: isEmail ? contatoAntigo : '',
      whatsapp: isEmail ? '' : contatoAntigo
    };
  });
}

function salvarContasCadastradas(contas) {
  localStorage.setItem('sejaDivaContas', JSON.stringify(contas));
}

function normalizarIdentificador(valor) {
  const limpo = (valor || '').trim().toLowerCase();
  if (!limpo) return '';
  if (limpo.includes('@')) return limpo;
  const digitos = limpo.replace(/\D/g, '');
  return digitos || limpo;
}

function contaCorrespondeAoIdentificador(conta, identificadorDigitado) {
  const alvo = normalizarIdentificador(identificadorDigitado);
  if (!alvo) return false;

  const emailNorm = normalizarIdentificador(conta.email);
  const wppNorm = normalizarIdentificador(conta.whatsapp);
  const contatoLegacyNorm = normalizarIdentificador(conta.contato);

  return alvo === emailNorm || alvo === wppNorm || alvo === contatoLegacyNorm;
}

function preencherFormularioContatoComUsuario(usuario, forcar = false) {
  const inputContatoNome = document.getElementById('contato-nome');
  const inputContatoWpp = document.getElementById('contato-whatsapp');

  if (!usuario) {
    if (forcar) {
      if (inputContatoNome) inputContatoNome.value = '';
      if (inputContatoWpp) inputContatoWpp.value = '';
    }
    return;
  }

  if (inputContatoNome && (forcar || !inputContatoNome.value.trim())) {
    inputContatoNome.value = usuario.nome || '';
  }

  if (inputContatoWpp && (forcar || !inputContatoWpp.value.trim())) {
    const wppSalvo = (usuario.whatsapp || '').trim();
    const contatoFallback = (usuario.contato || '').trim();
    const telefone = wppSalvo || (!contatoFallback.includes('@') ? contatoFallback : '');
    inputContatoWpp.value = telefone;
  }
}

function mostrarTelaAuth(tela) {
  if (!viewModalEntrar || !viewModalCadastrar || !viewModalEditar) return;

  viewModalEntrar.hidden = tela !== 'entrar';
  viewModalCadastrar.hidden = tela !== 'cadastrar';
  viewModalEditar.hidden = tela !== 'editar';

  if (feedbackEntrar) feedbackEntrar.textContent = '';
  if (feedbackCadastrar) feedbackCadastrar.textContent = '';
  if (feedbackEditar) {
    feedbackEditar.textContent = '';
    feedbackEditar.classList.remove('feedback-erro-login');
  }

  if (tituloModalLogin) {
    if (tela === 'entrar') tituloModalLogin.textContent = 'Entrar na Conta';
    if (tela === 'cadastrar') tituloModalLogin.textContent = 'Criar Conta';
    if (tela === 'editar') tituloModalLogin.textContent = 'Alterar Dados';
  }
}

function abrirModalLogin(tela = 'entrar') {
  if (!modalLoginOverlay) return;
  mostrarTelaAuth(tela);

  if (tela === 'editar') {
    const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
    if (usuario) {
      const contas = obterContasCadastradas();
      const contaCompleta = contas.find(
        (c) =>
          (usuario.id && c.id === usuario.id) ||
          contaCorrespondeAoIdentificador(c, usuario.email) ||
          contaCorrespondeAoIdentificador(c, usuario.whatsapp) ||
          contaCorrespondeAoIdentificador(c, usuario.contato)
      ) || usuario;

      const inputNome = document.getElementById('editar-nome');
      const inputWpp = document.getElementById('editar-whatsapp');
      const inputEmail = document.getElementById('editar-email');
      const inputSenha = document.getElementById('editar-senha');

      if (inputNome) inputNome.value = contaCompleta.nome || '';
      if (inputWpp) inputWpp.value = contaCompleta.whatsapp || '';
      if (inputEmail) inputEmail.value = contaCompleta.email || '';
      if (inputSenha) inputSenha.value = '';
    }
  }

  if (dropdownUsuario) dropdownUsuario.hidden = true;
  btnUsuarioLogado?.setAttribute('aria-expanded', 'false');
  modalLoginOverlay.hidden = false;
}

function fecharModalLogin() {
  if (!modalLoginOverlay) return;
  modalLoginOverlay.hidden = true;
}

function atualizarInterfaceUsuario(forcarPreenchimento = false) {
  const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));

  if (usuario && usuario.nome) {
    const ehAdmin = usuarioEhAdmin(usuario);
    const primeiroNome = ehAdmin ? 'Admin' : usuario.nome.trim().split(' ')[0];
    if (btnAbrirLogin) btnAbrirLogin.hidden = true;
    if (usuarioLogadoBox) usuarioLogadoBox.hidden = false;
    if (textoBoasVindas) textoBoasVindas.textContent = `Olá, ${primeiroNome}`;
    preencherFormularioContatoComUsuario(usuario, forcarPreenchimento);
  } else {
    if (btnAbrirLogin) btnAbrirLogin.hidden = false;
    if (usuarioLogadoBox) usuarioLogadoBox.hidden = true;
    if (dropdownUsuario) dropdownUsuario.hidden = true;
    preencherFormularioContatoComUsuario(null, forcarPreenchimento);
  }

  sincronizarBarraAdmin();
  renderizarCarrinho();
}

btnAbrirLogin?.addEventListener('click', () => abrirModalLogin('entrar'));
btnFecharLogin?.addEventListener('click', fecharModalLogin);

document.getElementById('btn-ir-para-cadastro')?.addEventListener('click', () => {
  const contatoDigitado = document.getElementById('entrar-contato')?.value.trim();
  mostrarTelaAuth('cadastrar');
  if (contatoDigitado) {
    const campoCadastroContato = document.getElementById('cadastro-contato');
    if (campoCadastroContato) campoCadastroContato.value = contatoDigitado;
  }
});

document.getElementById('btn-ir-para-entrar')?.addEventListener('click', () => {
  mostrarTelaAuth('entrar');
});

modalLoginOverlay?.addEventListener('click', (e) => {
  if (e.target === modalLoginOverlay) fecharModalLogin();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalLoginOverlay && !modalLoginOverlay.hidden) {
    fecharModalLogin();
  }
});

btnUsuarioLogado?.addEventListener('click', (e) => {
  e.stopPropagation();
  const aberto = !dropdownUsuario.hidden;
  dropdownUsuario.hidden = aberto;
  btnUsuarioLogado.setAttribute('aria-expanded', String(!aberto));
});

btnEditarPerfil?.addEventListener('click', (e) => {
  e.stopPropagation();
  abrirModalLogin('editar');
});

btnSairConta?.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (typeof db !== 'undefined' && db.auth) {
    await db.auth.signOut();
  }
  localStorage.removeItem('sejaDivaUsuario');
  visaoAdminAtiva = false;
  sessionStorage.setItem('seja-diva-visao-admin', 'false');
  carrinho = [];
  localStorage.removeItem('seja-diva-carrinho');
  atualizarInterfaceUsuario(true);
});

document.addEventListener('click', (e) => {
  if (dropdownUsuario && !dropdownUsuario.hidden && usuarioLogadoBox && !usuarioLogadoBox.contains(e.target)) {
    dropdownUsuario.hidden = true;
    btnUsuarioLogado?.setAttribute('aria-expanded', 'false');
  }
});

// Login (Entrar por WhatsApp OU E-mail)
formModalEntrar?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const identificadorDigitado = document.getElementById('entrar-contato').value.trim();
  const senha = document.getElementById('entrar-senha').value;
  const possivelAdmin = normalizarIdentificadorAdmin(identificadorDigitado);

  if (possivelAdmin === EMAIL_ADMIN_OFICIAL && typeof db !== 'undefined' && db.auth) {
    const { data, error } = await db.auth.signInWithPassword({
      email: EMAIL_ADMIN_OFICIAL,
      password: senha
    });

    if (error || !data?.user) {
      if (feedbackEntrar) {
        feedbackEntrar.textContent = 'E-mail ou senha administrativa incorretos.';
      }
      return;
    }

    const adminUsuario = {
      id: data.user.id,
      nome: 'Admin Seja Diva',
      whatsapp: '',
      email: EMAIL_ADMIN_OFICIAL,
      contato: EMAIL_ADMIN_OFICIAL,
      role: 'admin'
    };

    localStorage.setItem('sejaDivaUsuario', JSON.stringify(adminUsuario));
    visaoAdminAtiva = true;
    sessionStorage.setItem('seja-diva-visao-admin', 'true');

    formModalEntrar.reset();
    atualizarInterfaceUsuario(true);
    fecharModalLogin();
    return;
  }

  const contas = obterContasCadastradas();
  let contaLocal = contas.find((c) => contaCorrespondeAoIdentificador(c, identificadorDigitado));
  let contaDb = null;

  if (typeof db !== 'undefined') {
    const { data: perfisDb } = await db.from('perfis').select('*');
    if (perfisDb && perfisDb.length > 0) {
      contaDb = perfisDb.find((c) => contaCorrespondeAoIdentificador(c, identificadorDigitado));
    }
  }

  const contaEncontrada = contaDb || contaLocal;

  if (!contaEncontrada) {
    if (feedbackEntrar) {
      feedbackEntrar.textContent = 'Não existe uma conta cadastrada com esse número ou e-mail. Clique em "Criar conta" abaixo.';
    }
    return;
  }

  if (contaEncontrada.senha && contaEncontrada.senha !== senha) {
    if (feedbackEntrar) {
      feedbackEntrar.textContent = 'Senha incorreta. Tente novamente.';
    }
    return;
  }

  const contaSincronizada = {
    id: contaEncontrada.id || contaLocal?.id || null,
    nome: contaEncontrada.nome,
    whatsapp: contaEncontrada.whatsapp || '',
    email: contaEncontrada.email || '',
    contato: contaEncontrada.whatsapp || contaEncontrada.email || contaEncontrada.contato || '',
    senha: contaEncontrada.senha || senha,
    role: 'cliente'
  };

  const idxLocal = contas.findIndex(
    (c) =>
      (contaSincronizada.id && c.id === contaSincronizada.id) ||
      contaCorrespondeAoIdentificador(c, contaSincronizada.email) ||
      contaCorrespondeAoIdentificador(c, contaSincronizada.whatsapp) ||
      contaCorrespondeAoIdentificador(c, identificadorDigitado)
  );
  if (idxLocal !== -1) {
    contas[idxLocal] = contaSincronizada;
  } else {
    contas.push(contaSincronizada);
  }
  salvarContasCadastradas(contas);

  localStorage.setItem('sejaDivaUsuario', JSON.stringify({
    id: contaSincronizada.id,
    nome: contaSincronizada.nome,
    whatsapp: contaSincronizada.whatsapp,
    email: contaSincronizada.email,
    contato: contaSincronizada.contato,
    role: 'cliente'
  }));

  formModalEntrar.reset();
  atualizarInterfaceUsuario(true);
  await carregarCarrinhoDoSupabase(true);
  fecharModalLogin();
});

// Cadastro (Criar Conta com WhatsApp ou E-mail)
formModalCadastrar?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = document.getElementById('cadastro-nome').value.trim();
  const contatoDigitado = document.getElementById('cadastro-contato').value.trim();
  const senha = document.getElementById('cadastro-senha').value;
  const confirmarSenha = document.getElementById('cadastro-confirmar-senha').value;
  const btnSubmit = formModalCadastrar.querySelector('button[type="submit"]');

  if (!nome || !contatoDigitado || !senha) return;

  if (senha !== confirmarSenha) {
    if (feedbackCadastrar) {
      feedbackCadastrar.textContent = 'As senhas não coincidem. Verifique e tente novamente.';
    }
    return;
  }

  if (btnSubmit) btnSubmit.disabled = true;

  const contas = obterContasCadastradas();
  let jaExiste = contas.some((c) => contaCorrespondeAoIdentificador(c, contatoDigitado));

  if (!jaExiste && typeof db !== 'undefined') {
    const { data: perfisDb, error: erroBusca } = await db.from('perfis').select('*');
    if (!erroBusca && perfisDb && perfisDb.length > 0) {
      jaExiste = perfisDb.some((c) => contaCorrespondeAoIdentificador(c, contatoDigitado));
    }
  }

  if (jaExiste) {
    if (btnSubmit) btnSubmit.disabled = false;
    if (feedbackCadastrar) {
      feedbackCadastrar.textContent = 'Já existe uma conta com esse número ou e-mail. Faça login.';
    }
    return;
  }

  const isEmail = contatoDigitado.includes('@');
  const emailVal = isEmail ? contatoDigitado.toLowerCase() : null;
  const wppVal = isEmail ? null : contatoDigitado;

  let idCriado = null;

  if (typeof db !== 'undefined') {
    const { data: inserido, error } = await db
      .from('perfis')
      .insert([{
        nome,
        email: emailVal,
        whatsapp: wppVal,
        senha,
        role: 'cliente'
      }])
      .select()
      .single();

    if (error) {
      console.warn('Erro ao salvar perfil no Supabase:', error.message);
    } else if (inserido) {
      idCriado = inserido.id;
    }
  }

  if (btnSubmit) btnSubmit.disabled = false;

  const novaConta = {
    id: idCriado,
    nome,
    email: emailVal || '',
    whatsapp: wppVal || '',
    contato: contatoDigitado,
    senha,
    role: 'cliente'
  };

  contas.push(novaConta);
  salvarContasCadastradas(contas);

  localStorage.setItem('sejaDivaUsuario', JSON.stringify({
    id: novaConta.id,
    nome: novaConta.nome,
    whatsapp: novaConta.whatsapp,
    email: novaConta.email,
    contato: novaConta.contato,
    role: 'cliente'
  }));

  formModalCadastrar.reset();
  atualizarInterfaceUsuario(true);
  await sincronizarCarrinhoComSupabase();
  fecharModalLogin();
});

// Edição (Alterar Dados)
formModalEditar?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const usuarioAtual = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  if (!usuarioAtual) return;

  const novoNome = document.getElementById('editar-nome').value.trim();
  const novoWhatsapp = document.getElementById('editar-whatsapp').value.trim();
  const novoEmail = document.getElementById('editar-email').value.trim().toLowerCase();
  const novaSenha = document.getElementById('editar-senha').value;

  if (!novoNome) return;

  if (!novoWhatsapp && !novoEmail) {
    if (feedbackEditar) {
      feedbackEditar.classList.add('feedback-erro-login');
      feedbackEditar.textContent = 'Informe pelo menos um WhatsApp ou E-mail para sua conta.';
    }
    return;
  }

  const chaveAntigaCarrinho = obterChaveUsuarioCarrinho(usuarioAtual);

  const contas = obterContasCadastradas();
  const idx = contas.findIndex(
    (c) =>
      (usuarioAtual.id && c.id === usuarioAtual.id) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.email) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.whatsapp) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.contato)
  );

  let perfisDb = [];
  if (typeof db !== 'undefined') {
    const { data } = await db.from('perfis').select('*');
    perfisDb = data || [];
  }

  const perfilDbAtual = perfisDb.find(
    (c) =>
      (usuarioAtual.id && c.id === usuarioAtual.id) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.email) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.whatsapp) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.contato)
  );

  const conflitoDb = perfisDb.some((c) => {
    if (perfilDbAtual && c.id === perfilDbAtual.id) return false;
    const bateWpp = novoWhatsapp && contaCorrespondeAoIdentificador(c, novoWhatsapp);
    const bateEmail = novoEmail && contaCorrespondeAoIdentificador(c, novoEmail);
    return bateWpp || bateEmail;
  });

  const conflitoLocal = contas.some((c, i) => {
    if (i === idx) return false;
    const bateWpp = novoWhatsapp && contaCorrespondeAoIdentificador(c, novoWhatsapp);
    const bateEmail = novoEmail && contaCorrespondeAoIdentificador(c, novoEmail);
    return bateWpp || bateEmail;
  });

  if (conflitoDb || conflitoLocal) {
    if (feedbackEditar) {
      feedbackEditar.classList.add('feedback-erro-login');
      feedbackEditar.textContent = 'Esse WhatsApp ou E-mail já está cadastrado em outra conta.';
    }
    return;
  }

  const contatoPrincipal = novoWhatsapp || novoEmail;

  const payloadUpdate = {
    nome: novoNome,
    whatsapp: novoWhatsapp || null,
    email: novoEmail || null
  };
  if (novaSenha) payloadUpdate.senha = novaSenha;

  let idFinal = perfilDbAtual?.id || usuarioAtual.id || null;

  if (typeof db !== 'undefined') {
    if (perfilDbAtual && perfilDbAtual.id) {
      const { error } = await db
        .from('perfis')
        .update(payloadUpdate)
        .eq('id', perfilDbAtual.id);

      if (error) console.warn('Erro ao atualizar perfil no Supabase:', error.message);
    } else {
      const { data: inserido, error } = await db
        .from('perfis')
        .insert([{
          ...payloadUpdate,
          senha: novaSenha || (idx !== -1 ? contas[idx].senha : ''),
          role: usuarioAtual.role || 'cliente'
        }])
        .select()
        .single();

      if (error) {
        console.warn('Erro ao inserir perfil atualizado no Supabase:', error.message);
      } else if (inserido) {
        idFinal = inserido.id;
      }
    }
  }

  if (idx !== -1) {
    contas[idx].id = idFinal;
    contas[idx].nome = novoNome;
    contas[idx].whatsapp = novoWhatsapp;
    contas[idx].email = novoEmail;
    contas[idx].contato = contatoPrincipal;
    if (novaSenha) contas[idx].senha = novaSenha;
  } else {
    contas.push({
      id: idFinal,
      nome: novoNome,
      whatsapp: novoWhatsapp,
      email: novoEmail,
      contato: contatoPrincipal,
      senha: novaSenha || perfilDbAtual?.senha || '',
      role: usuarioAtual.role || 'cliente'
    });
  }
  salvarContasCadastradas(contas);

  const novoUsuarioObj = {
    id: idFinal,
    nome: novoNome,
    whatsapp: novoWhatsapp,
    email: novoEmail,
    contato: contatoPrincipal,
    role: usuarioAtual.role || 'cliente'
  };

  localStorage.setItem('sejaDivaUsuario', JSON.stringify(novoUsuarioObj));

  const chaveNovaCarrinho = obterChaveUsuarioCarrinho(novoUsuarioObj);
  if (typeof db !== 'undefined' && chaveAntigaCarrinho && chaveNovaCarrinho && chaveAntigaCarrinho !== chaveNovaCarrinho) {
    await db
      .from('carrinho_itens')
      .update({ usuario_contato: chaveNovaCarrinho })
      .eq('usuario_contato', chaveAntigaCarrinho);
  }

  atualizarInterfaceUsuario(true);

  if (feedbackEditar) {
    feedbackEditar.classList.remove('feedback-erro-login');
    feedbackEditar.textContent = 'Dados atualizados com sucesso!';
  }

  setTimeout(() => {
    fecharModalLogin();
  }, 600);
});

atualizarInterfaceUsuario(false);
carregarCarrinhoDoSupabase(false);

// ===== MOSTRAR / OCULTAR SENHA =====
document.querySelectorAll('.btn-toggle-senha').forEach((btn) => {
  btn.addEventListener('click', () => {
    const idAlvo = btn.getAttribute('data-alvo');
    const inputSenha = document.getElementById(idAlvo);
    if (!inputSenha) return;

    const vaiMostrar = inputSenha.type === 'password';
    inputSenha.type = vaiMostrar ? 'text' : 'password';

    const iconeAberto = btn.querySelector('.icone-olho-aberto');
    const iconeFechado = btn.querySelector('.icone-olho-fechado');
    if (iconeAberto) iconeAberto.hidden = !vaiMostrar;
    if (iconeFechado) iconeFechado.hidden = vaiMostrar;
    btn.setAttribute('aria-label', vaiMostrar ? 'Ocultar senha' : 'Mostrar senha');
  });
});

// ===== MÁSCARA AUTOMÁTICA DE TELEFONE / WHATSAPP (10 OU 11 DÍGITOS) =====
function formatarTelefoneBR(valor) {
  const digitos = (valor || '').replace(/\D/g, '').slice(0, 11);

  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function aplicarMascaraTelefoneExclusiva(input) {
  if (!input) return;
  input.setAttribute('maxlength', '15');

  input.addEventListener('input', () => {
    input.value = formatarTelefoneBR(input.value);
  });

  if (input.value) {
    input.value = formatarTelefoneBR(input.value);
  }
}

function aplicarMascaraMistaEmailOuTelefone(input) {
  if (!input) return;

  input.addEventListener('input', () => {
    const valor = input.value;
    if (/[a-zA-Z@]/.test(valor)) {
      input.removeAttribute('maxlength');
      return;
    }

    const apenasDigitos = valor.replace(/\D/g, '');
    if (apenasDigitos.length > 0) {
      input.setAttribute('maxlength', '15');
      input.value = formatarTelefoneBR(apenasDigitos);
    }
  });
}

aplicarMascaraTelefoneExclusiva(document.getElementById('contato-whatsapp'));
aplicarMascaraTelefoneExclusiva(document.getElementById('editar-whatsapp'));
aplicarMascaraMistaEmailOuTelefone(document.getElementById('entrar-contato'));
aplicarMascaraMistaEmailOuTelefone(document.getElementById('cadastro-contato'));