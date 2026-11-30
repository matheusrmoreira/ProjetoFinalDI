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

// No celular limita até 115% para não quebrar; no PC vai até 125%
const limiteMax = window.innerWidth <= 640 ? 115 : 125;
let escalaAtual = parseInt(localStorage.getItem('seja-diva-fonte')) || 100;

function aplicarEscala(novaEscala) {
  escalaAtual = Math.min(limiteMax, Math.max(85, novaEscala));

  // Aplica escala proporcional no cabeçalho, conteúdo principal e rodapé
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

const botoesFiltro = document.querySelectorAll('.btn-filtro');
const cardsPecas = document.querySelectorAll('.card-peca');

botoesFiltro.forEach((botao) => {
  botao.addEventListener('click', () => {
    botoesFiltro.forEach((b) => b.classList.remove('ativo'));
    botao.classList.add('ativo');

    const categoriaSelecionada = botao.getAttribute('data-categoria');

    cardsPecas.forEach((card) => {
      const categoriaCard = card.getAttribute('data-categoria');
      if (categoriaSelecionada === 'todas' || categoriaCard === categoriaSelecionada) {
        card.classList.remove('oculto');
      } else {
        card.classList.add('oculto');
      }
    });
  });
});

const formContato = document.getElementById('form-contato');
const feedbackContato = document.getElementById('feedback-contato');

if (formContato && feedbackContato) {
  formContato.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = document.getElementById('contato-nome').value.trim();
    const contato = document.getElementById('contato-whatsapp').value.trim();
    const mensagem = document.getElementById('contato-mensagem').value.trim();

    if (!nome || !contato || !mensagem) {
      feedbackContato.textContent = 'Por favor, preencha seu nome, contato e mensagem antes de enviar.';
      return;
    }

    feedbackContato.textContent = `Obrigada, ${nome}! Recebemos sua mensagem e responderemos com carinho em breve.`;
    formContato.reset();

    const usuario = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
    if (usuario) {
      preencherFormularioContatoComUsuario(usuario, true);
    }
  });
}

const trilhoVideos = document.getElementById('carrossel-trilho');
const slidesVideos = document.querySelectorAll('.slide-video');
const indicadoresVideos = document.querySelectorAll('.indicador');
const btnVideoPrev = document.getElementById('btn-video-prev');
const btnVideoNext = document.getElementById('btn-video-next');

if (trilhoVideos && slidesVideos.length > 0) {
  let indiceAtual = 0;

  function atualizarCarrossel(novoIndice) {
    slidesVideos.forEach((slide) => {
      const video = slide.querySelector('video');
      if (video && !video.paused) {
        video.pause();
      }
    });

    if (novoIndice < 0) {
      indiceAtual = slidesVideos.length - 1;
    } else if (novoIndice >= slidesVideos.length) {
      indiceAtual = 0;
    } else {
      indiceAtual = novoIndice;
    }

    trilhoVideos.style.transform = `translateX(-${indiceAtual * 100}%)`;

    slidesVideos.forEach((slide, i) => {
      const ativo = i === indiceAtual;
      slide.classList.toggle('ativo', ativo);
      slide.setAttribute('aria-hidden', String(!ativo));
    });

    indicadoresVideos.forEach((dot, i) => {
      const ativo = i === indiceAtual;
      dot.classList.toggle('ativo', ativo);
      dot.setAttribute('aria-selected', String(ativo));
    });
  }

  btnVideoPrev?.addEventListener('click', () => atualizarCarrossel(indiceAtual - 1));
  btnVideoNext?.addEventListener('click', () => atualizarCarrossel(indiceAtual + 1));

  indicadoresVideos.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-index'));
      atualizarCarrossel(idx);
    });
  });

  let toqueInicioX = 0;

  trilhoVideos.addEventListener('touchstart', (e) => {
    toqueInicioX = e.changedTouches[0].screenX;
  }, { passive: true });

  trilhoVideos.addEventListener('touchend', (e) => {
    const toqueFimX = e.changedTouches[0].screenX;
    const diferenca = toqueInicioX - toqueFimX;

    if (Math.abs(diferenca) > 50) {
      if (diferenca > 0) {
        atualizarCarrossel(indiceAtual + 1);
      } else {
        atualizarCarrossel(indiceAtual - 1);
      }
    }
  }, { passive: true });
}

// ===== CARRINHO, QUANTIDADE & VISUALIZAÇÃO AMPLIADA DA PEÇA =====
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

function salvarCarrinho() {
  localStorage.setItem('seja-diva-carrinho', JSON.stringify(carrinho));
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
    detalheBadge.hidden = !badge;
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
    btnFinalizarWpp.href = `https://wa.me/5561993733731?text=${encodeURIComponent(texto)}`;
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

document.querySelectorAll('.card-peca').forEach((card) => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    abrirDetalhesPecaPorCard(card);
  });
});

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
  }
});

document.getElementById('btn-limpar-carrinho')?.addEventListener('click', () => {
  carrinho = [];
  salvarCarrinho();
  renderizarCarrinho();
});

document.querySelectorAll('.btn-add-carrinho').forEach((btn) => {
  if (btn.id === 'detalhe-btn-carrinho') return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const nome = btn.getAttribute('data-nome');
    const preco = parseFloat(btn.getAttribute('data-preco'));
    solicitarAdicaoCarrinho(nome, preco);
  });
});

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

function obterContasCadastradas() {
  const contas = JSON.parse(localStorage.getItem('sejaDivaContas')) || [];
  // Garante compatibilidade com contas criadas antes da separação email/whatsapp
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
  // Para telefone/WhatsApp, compara apenas os dígitos para evitar erro com parênteses/traços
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
    const primeiroNome = usuario.nome.trim().split(' ')[0];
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

btnSairConta?.addEventListener('click', (e) => {
  e.stopPropagation();
  localStorage.removeItem('sejaDivaUsuario');
  atualizarInterfaceUsuario(true);
});

document.addEventListener('click', (e) => {
  if (dropdownUsuario && !dropdownUsuario.hidden && usuarioLogadoBox && !usuarioLogadoBox.contains(e.target)) {
    dropdownUsuario.hidden = true;
    btnUsuarioLogado?.setAttribute('aria-expanded', 'false');
  }
});

// Login (Entrar por WhatsApp OU E-mail)
formModalEntrar?.addEventListener('submit', (e) => {
  e.preventDefault();
  const identificador = document.getElementById('entrar-contato').value.trim();
  const senha = document.getElementById('entrar-senha').value;

  const contas = obterContasCadastradas();
  const contaEncontrada = contas.find((c) => contaCorrespondeAoIdentificador(c, identificador));

  if (!contaEncontrada) {
    if (feedbackEntrar) {
      feedbackEntrar.textContent = 'Não existe uma conta cadastrada com esse número ou e-mail. Clique em "Criar conta" abaixo.';
    }
    return;
  }

  if (contaEncontrada.senha !== senha) {
    if (feedbackEntrar) {
      feedbackEntrar.textContent = 'Senha incorreta. Tente novamente.';
    }
    return;
  }

  localStorage.setItem('sejaDivaUsuario', JSON.stringify({
    nome: contaEncontrada.nome,
    whatsapp: contaEncontrada.whatsapp || '',
    email: contaEncontrada.email || '',
    contato: contaEncontrada.whatsapp || contaEncontrada.email || contaEncontrada.contato || ''
  }));

  formModalEntrar.reset();
  atualizarInterfaceUsuario(true);
  fecharModalLogin();
});

// Cadastro (Criar Conta com WhatsApp ou E-mail)
formModalCadastrar?.addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = document.getElementById('cadastro-nome').value.trim();
  const contatoDigitado = document.getElementById('cadastro-contato').value.trim();
  const senha = document.getElementById('cadastro-senha').value;
  const confirmarSenha = document.getElementById('cadastro-confirmar-senha').value;

  if (!nome || !contatoDigitado || !senha) return;

  if (senha !== confirmarSenha) {
    if (feedbackCadastrar) {
      feedbackCadastrar.textContent = 'As senhas não coincidem. Verifique e tente novamente.';
    }
    return;
  }

  const contas = obterContasCadastradas();
  const jaExiste = contas.some((c) => contaCorrespondeAoIdentificador(c, contatoDigitado));

  if (jaExiste) {
    if (feedbackCadastrar) {
      feedbackCadastrar.textContent = 'Já existe uma conta com esse número ou e-mail. Faça login.';
    }
    return;
  }

  const isEmail = contatoDigitado.includes('@');
  const novaConta = {
    nome,
    email: isEmail ? contatoDigitado : '',
    whatsapp: isEmail ? '' : contatoDigitado,
    contato: contatoDigitado,
    senha
  };

  contas.push(novaConta);
  salvarContasCadastradas(contas);

  localStorage.setItem('sejaDivaUsuario', JSON.stringify({
    nome: novaConta.nome,
    whatsapp: novaConta.whatsapp,
    email: novaConta.email,
    contato: novaConta.contato
  }));

  formModalCadastrar.reset();
  atualizarInterfaceUsuario(true);
  fecharModalLogin();
});

// Edição (Alterar Dados — permite manter/adicionar WhatsApp e E-mail juntos)
formModalEditar?.addEventListener('submit', (e) => {
  e.preventDefault();
  const usuarioAtual = JSON.parse(localStorage.getItem('sejaDivaUsuario'));
  if (!usuarioAtual) return;

  const novoNome = document.getElementById('editar-nome').value.trim();
  const novoWhatsapp = document.getElementById('editar-whatsapp').value.trim();
  const novoEmail = document.getElementById('editar-email').value.trim();
  const novaSenha = document.getElementById('editar-senha').value;

  if (!novoNome) return;

  if (!novoWhatsapp && !novoEmail) {
    if (feedbackEditar) {
      feedbackEditar.classList.add('feedback-erro-login');
      feedbackEditar.textContent = 'Informe pelo menos um WhatsApp ou E-mail para sua conta.';
    }
    return;
  }

  const contas = obterContasCadastradas();
  const idx = contas.findIndex(
    (c) =>
      contaCorrespondeAoIdentificador(c, usuarioAtual.email) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.whatsapp) ||
      contaCorrespondeAoIdentificador(c, usuarioAtual.contato)
  );

  // Verifica se o novo WhatsApp ou E-mail já pertence a outra conta
  const conflito = contas.some((c, i) => {
    if (i === idx) return false;
    const bateWpp = novoWhatsapp && contaCorrespondeAoIdentificador(c, novoWhatsapp);
    const bateEmail = novoEmail && contaCorrespondeAoIdentificador(c, novoEmail);
    return bateWpp || bateEmail;
  });

  if (conflito) {
    if (feedbackEditar) {
      feedbackEditar.classList.add('feedback-erro-login');
      feedbackEditar.textContent = 'Esse WhatsApp ou E-mail já está cadastrado em outra conta.';
    }
    return;
  }

  const contatoPrincipal = novoWhatsapp || novoEmail;

  if (idx !== -1) {
    contas[idx].nome = novoNome;
    contas[idx].whatsapp = novoWhatsapp;
    contas[idx].email = novoEmail;
    contas[idx].contato = contatoPrincipal;
    if (novaSenha) contas[idx].senha = novaSenha;
    salvarContasCadastradas(contas);
  }

  localStorage.setItem('sejaDivaUsuario', JSON.stringify({
    nome: novoNome,
    whatsapp: novoWhatsapp,
    email: novoEmail,
    contato: contatoPrincipal
  }));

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
    // Se tiver letras ou @, trata como e-mail sem interferir
    if (/[a-zA-Z@]/.test(valor)) {
      input.removeAttribute('maxlength');
      return;
    }

    // Se tiver apenas números/símbolos de telefone, formata no padrão (DD) XXXXX-XXXX
    const apenasDigitos = valor.replace(/\D/g, '');
    if (apenasDigitos.length > 0) {
      input.setAttribute('maxlength', '15');
      input.value = formatarTelefoneBR(apenasDigitos);
    }
  });
}

// Campos exclusivos de WhatsApp
aplicarMascaraTelefoneExclusiva(document.getElementById('contato-whatsapp'));
aplicarMascaraTelefoneExclusiva(document.getElementById('editar-whatsapp'));

// Campos mistos (WhatsApp ou E-mail)
aplicarMascaraMistaEmailOuTelefone(document.getElementById('entrar-contato'));
aplicarMascaraMistaEmailOuTelefone(document.getElementById('cadastro-contato'));