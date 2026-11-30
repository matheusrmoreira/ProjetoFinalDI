const htmlElement = document.documentElement;

const widgetAcess = document.getElementById('widget-acessibilidade');
const btnAbrirAcess = document.getElementById('btn-abrir-acessibilidade') || document.getElementById('btn-toggle-acess');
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
  const areas = document.querySelectorAll('header, main, footer');
  areas.forEach((el) => {
    el.style.zoom = `${escalaAtual}%`;
  });
  localStorage.setItem('seja-diva-fonte', escalaAtual);
}

aplicarEscala(escalaAtual);

if (btnAumentar) btnAumentar.addEventListener('click', () => aplicarEscala(escalaAtual + 10));
if (btnDiminuir) btnDiminuir.addEventListener('click', () => aplicarEscala(escalaAtual - 10));
if (btnResetar) btnResetar.addEventListener('click', () => aplicarEscala(100));

const btnTema = document.getElementById('btn-tema') || document.getElementById('btn-alternar-tema');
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

let notaSelecionada = 5;

const legendas = {
  1: 'Ruim (1/5)',
  2: 'Regular (2/5)',
  3: 'Bom (3/5)',
  4: 'Muito bom (4/5)',
  5: 'Excelente! (5/5)'
};

const inputNome = document.getElementById('avaliacao-nome');
const statusLogin = document.getElementById('status-login-avaliacao');
const usuarioSalvo = JSON.parse(localStorage.getItem('sejaDivaUsuario'));

if (usuarioSalvo && usuarioSalvo.nome) {
  inputNome.value = usuarioSalvo.nome;
  statusLogin.textContent = `Logado como ${usuarioSalvo.nome.split(' ')[0]}`;
}

const botoesEstrela = document.querySelectorAll('.btn-estrela');
const legendaNota = document.getElementById('legenda-nota');

function pintarEstrelas(valor) {
  botoesEstrela.forEach((btn) => {
    const v = Number(btn.getAttribute('data-valor'));
    btn.classList.toggle('ativa', v <= valor);
  });
  legendaNota.textContent = legendas[valor];
}

botoesEstrela.forEach((btn) => {
  btn.addEventListener('mouseenter', () => {
    pintarEstrelas(Number(btn.getAttribute('data-valor')));
  });

  btn.addEventListener('click', () => {
    notaSelecionada = Number(btn.getAttribute('data-valor'));
    pintarEstrelas(notaSelecionada);
  });
});

document.getElementById('estrelas-interativas').addEventListener('mouseleave', () => {
  pintarEstrelas(notaSelecionada);
});

document.getElementById('form-avaliacao').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = inputNome.value.trim();
  const comentario = document.getElementById('avaliacao-comentario').value.trim();
  const feedback = document.getElementById('feedback-avaliacao');
  const btnEnviar = e.target.querySelector('button[type="submit"]');

  if (!nome || !comentario) return;

  if (btnEnviar) btnEnviar.disabled = true;

  const { error } = await db
    .from('avaliacoes')
    .insert([{ nome, nota: notaSelecionada, comentario }]);

  if (btnEnviar) btnEnviar.disabled = false;

  if (error) {
    console.error('Erro ao salvar avaliação:', error);
    feedback.innerHTML = '<span>Não foi possível enviar sua avaliação agora. Tente novamente em instantes.</span>';
    return;
  }

  document.getElementById('avaliacao-comentario').value = '';
  notaSelecionada = 5;
  pintarEstrelas(5);
  feedback.innerHTML = `
    <span>Obrigada! Sua avaliação foi enviada para a administração da Seja Diva.</span>
    <a href="index.html" class="link-retorno-feedback">Voltar para a loja virtual</a>
  `;
});