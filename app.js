const letters = [
  {
    kind: 'CARTA DE LUZ',
    glyph: '✧',
    title: 'A luz que você traz',
    message: 'Feliz aniversário, meu amor! Hoje é um dia especial porque é o dia em que nasceu alguém que se tornou tão importante na minha vida. Espero que seu dia seja tão bonito quanto o sorriso que você consegue colocar no meu rosto. Você merece todas as coisas boas desse mundo.'
  },
  {
    kind: 'CARTA DE AFETO',
    glyph: '❋',
    title: 'Meu lugar favorito',
    message: 'Às vezes, é difícil encontrar palavras para explicar o quanto alguém significa para nós. Mas eu quero que você saiba que sua presença faz diferença nos meus dias. Conversar com você, rir com você e compartilhar momentos, até os mais simples, são coisas que eu valorizo muito.'
  },
  {
    kind: 'CARTA DE PROMESSA',
    glyph: '☾',
    title: 'Entre a luz e a escuridão',
    message: 'Assim como existem a luz e a escuridão, existem diferentes momentos na vida. Nem todos os dias são perfeitos, mas uma coisa que eu quero é continuar compartilhando momentos com você. Quero estar ao seu lado nos dias felizes e também naqueles em que tudo parecer mais difícil. Você não precisa ser perfeita para ser especial para mim.'
  },
  {
    kind: 'CARTA DE DESEJO',
    glyph: '✳',
    title: 'Meu maior desejo',
    message: 'Meu desejo para você é que nunca faltem motivos para sorrir, sonhos para realizar e pessoas que te façam bem. Quero que você conquiste tudo aquilo que deseja e que nunca esqueça o quanto é incrível. E, se depender de mim, quero continuar fazendo parte da sua história, criando lembranças e te mostrando o quanto você é amada.'
  }
];

const cards = [...document.querySelectorAll('.letter-card')];
const dialog = document.querySelector('#letter-dialog');
const dialogKind = document.querySelector('#dialog-kind');
const dialogGlyph = document.querySelector('#dialog-glyph');
const dialogTitle = document.querySelector('#dialog-title');
const dialogMessage = document.querySelector('#dialog-message');
const dialogCounter = document.querySelector('#dialog-counter');
const dialogNext = document.querySelector('#dialog-next');
const openedCount = document.querySelector('#opened-count');
const finale = document.querySelector('#finale');
const finaleLocked = document.querySelector('#finale-locked');
const finaleUnlocked = document.querySelector('#finale-unlocked');
const lockCounter = document.querySelector('#lock-counter');
const lockProgressFill = document.querySelector('#lock-progress-fill');
const announcement = document.querySelector('#announcement');
const openedLetters = new Set();
let currentLetter = 0;

function openLetter(index) {
  currentLetter = index;
  const letter = letters[index];
  openedLetters.add(index);
  cards[index].classList.add('is-opened');
  cards[index].setAttribute('aria-label', `Carta aberta: ${letter.title}. Abrir novamente`);
  cards[index].querySelector('.card-glyph').textContent = letter.glyph;
  cards[index].querySelector('.card-kind').textContent = letter.kind;
  cards[index].querySelector('.card-title').textContent = letter.title;
  openedCount.textContent = String(openedLetters.size);
  lockCounter.textContent = `${openedLetters.size} DE 4 CARTAS`;
  lockProgressFill.style.width = `${openedLetters.size * 25}%`;
  dialogKind.textContent = letter.kind;
  dialogGlyph.textContent = letter.glyph;
  dialogTitle.textContent = letter.title;
  dialogMessage.textContent = letter.message;
  dialogCounter.textContent = `CONSTELAÇÃO ${String(index + 1).padStart(2, '0')} / 04`;
  dialogNext.hidden = openedLetters.size === 4;
  dialogNext.querySelector('span').textContent = '↗';
  dialogNext.firstChild.textContent = index === 3 ? 'RELER PRIMEIRA CARTA ' : 'PRÓXIMA CARTA ';
  if (!dialog.open) dialog.showModal();
  announcement.textContent = `Carta ${index + 1} de 4 aberta: ${letter.title}. ${openedLetters.size} de 4 cartas abertas.`;
  if (openedLetters.size === letters.length) unlockFinale();
}

function unlockFinale() {
  finaleLocked.hidden = true;
  finaleUnlocked.hidden = false;
  requestAnimationFrame(() => finale.classList.add('final-show'));
  announcement.textContent = 'As quatro cartas foram abertas. A surpresa final está revelada.';
}

cards.forEach((card) => card.addEventListener('click', () => openLetter(Number(card.dataset.letter))));

dialogNext.addEventListener('click', () => {
  const next = (currentLetter + 1) % letters.length;
  openLetter(next);
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, .section-heading').forEach((item) => revealObserver.observe(item));

const canvas = document.querySelector('.starfield');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let stars = [];
let pointerX = 0;
let pointerY = 0;
let animationFrame = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const amount = Math.min(115, Math.max(42, Math.round(width * height / 11500)));
  stars = Array.from({ length: amount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.25 + .25,
    phase: Math.random() * Math.PI * 2,
    drift: Math.random() * .28 + .04,
    tone: Math.random()
  }));
}

function drawStars(time = 0) {
  ctx.clearRect(0, 0, width, height);
  const t = time / 1000;
  for (const star of stars) {
    const twinkle = reducedMotion ? .6 : .22 + (Math.sin(t * star.drift + star.phase) + 1) * .28;
    const parallax = reducedMotion ? 0 : pointerX * star.radius * 1.4;
    ctx.beginPath();
    ctx.fillStyle = star.tone > .82 ? `rgba(246,218,172,${twinkle})` : `rgba(224,218,255,${twinkle})`;
    ctx.arc(star.x + parallax, star.y + pointerY * star.radius, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!reducedMotion) animationFrame = requestAnimationFrame(drawStars);
}

resizeCanvas();
drawStars();
window.addEventListener('resize', resizeCanvas, { passive: true });
window.addEventListener('pointermove', (event) => {
  pointerX = (event.clientX / window.innerWidth - .5) * 2;
  pointerY = (event.clientY / window.innerHeight - .5) * 2;
}, { passive: true });

document.querySelector('#replay-button').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

window.addEventListener('pagehide', () => {
  cancelAnimationFrame(animationFrame);
});
