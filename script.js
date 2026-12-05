// =========================================================
// 0. CONFIGURAÇÃO DO SUPABASE (COLE SUAS 2 CHAVES AQUI)
// =========================================================
const RAW_SUPABASE_URL = 'https://gcfhytakhwwjgquhqtzi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_7SkmcdhYGzYCDEzcpqQL_w_Kh-G5HDn';

const SUPABASE_URL = RAW_SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '');
const MAX_CAMPAIGN_IMAGES = 30;
const GRID_SIZE = 28; // Cada quadrado do tabuleiro = 28px (1,5 m / 5 pés)

const supabaseClient =
  window.supabase &&
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('SEU-PROJETO') &&
  !SUPABASE_ANON_KEY.includes('SUA_PUBLISHABLE')
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY.trim())
    : null;

const urlParams = new URLSearchParams(window.location.search);
let pendingInviteCodeFromUrl = (urlParams.get('invite') || '').trim().toUpperCase();

// =========================================================
// 1. CURSOR, TOCHA DO AVENTUREIRO & RUNAS OCULTAS
// =========================================================
const mouse = {
  x: window.innerWidth * 0.65,
  y: window.innerHeight * 0.45,
  moving: false,
  timer: null,
};

let isScrolling = false;
let scrollTimer = null;
let tick = 0;

const torchAura = document.getElementById('torchAura');
const secretRunes = document.querySelectorAll('.secret-rune');

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.moving = true;

  torchAura.style.left = `${e.clientX}px`;
  torchAura.style.top = `${e.clientY}px`;

  secretRunes.forEach((rune) => {
    const rect = rune.getBoundingClientRect();
    const dist = Math.hypot(
      e.clientX - (rect.left + rect.width / 2),
      e.clientY - (rect.top + rect.height / 2)
    );
    rune.classList.toggle('lit', dist < 175);
  });

  clearTimeout(mouse.timer);
  mouse.timer = setTimeout(() => {
    mouse.moving = false;
  }, 1800);
});

window.addEventListener('scroll', () => {
  isScrolling = true;
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    isScrolling = false;
  }, 180);
  updateNavHighlightOnScroll();
});

// =========================================================
// 2. NAVEGAÇÃO ATIVA (HOME / SOBRE / CONTATO / MEU PERFIL)
// =========================================================
const navLinks = document.querySelectorAll('.nav-link');
const openLoginBtn = document.getElementById('openLoginBtn');
const logoHomeBtn = document.getElementById('logoHomeBtn');
const mainEl = document.getElementById('mainContainer');
const profileHub = document.getElementById('profileHub');
const floatingD20 = document.getElementById('floatingD20');
const vttWorkspace = document.getElementById('vttWorkspace');
const mainHeader = document.getElementById('mainHeader');
const worldCanvas = document.getElementById('worldCanvas');

function setActiveNavTarget(targetName) {
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === targetName);
  });
  openLoginBtn.classList.toggle('btn-profile-active', targetName === 'perfil');
}

function goToLandingSection(sectionId) {
  profileHub.classList.add('hidden');
  vttWorkspace.classList.add('hidden');
  mainHeader.classList.remove('hidden');
  worldCanvas.classList.remove('hidden');
  mainEl.classList.remove('hidden');
  floatingD20.classList.remove('hidden');

  setActiveNavTarget(sectionId);
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    goToLandingSection(el.dataset.nav);
  });
});

logoHomeBtn.addEventListener('click', () => goToLandingSection('home'));

function updateNavHighlightOnScroll() {
  if (mainEl.classList.contains('hidden')) return;
  const scrollPos = window.scrollY + 240;
  let current = 'home';
  for (const id of ['home', 'sobre', 'contato']) {
    const sec = document.getElementById(id);
    if (sec && scrollPos >= sec.offsetTop) current = id;
  }
  setActiveNavTarget(current);
}

// =========================================================
// 3. COVIL DO DRAGÃO & MONTANHA DE OURO
// =========================================================
const dragonCanvas = document.getElementById('dragonCanvas');
const dCtx = dragonCanvas.getContext('2d');
dCtx.imageSmoothingEnabled = false;

const PX = 3;
const GW = Math.floor(dragonCanvas.width / PX);
const GH = Math.floor(dragonCanvas.height / PX);

let fireTimer = 0;
const flyingCoins = [];
const embers = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 19) % GW,
  y: GH - ((i * 7) % 80),
  speed: 0.25 + (i % 5) * 0.12,
  size: i % 3 === 0 ? 2 : 1,
}));

function pRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * PX, Math.round(y) * PX, Math.round(w) * PX, Math.round(h) * PX);
}

const hoardItems = [];
for (let y = 84; y < GH; y += 2) {
  for (let x = 2; x < GW - 2; x += 2) {
    const hill1 = 36 * Math.exp(-Math.pow((x - 135) / 62, 2));
    const hill2 = 25 * Math.exp(-Math.pow((x - 58) / 48, 2));
    const surfaceY = 128 - (hill1 + hill2);

    if (y >= surfaceY) {
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const r = hash - Math.floor(hash);
      const depth = y - surfaceY;

      let color = '#c98a1e';
      if (depth < 4) color = r > 0.45 ? '#ffe680' : '#f4b41a';
      else if (depth < 14) color = r > 0.6 ? '#f4b41a' : r > 0.25 ? '#c98a1e' : '#966111';
      else color = r > 0.5 ? '#8f5b10' : '#5e3907';

      if (r > 0.985) color = '#e63946';
      else if (r > 0.972 && r <= 0.985) color = '#2ec4b6';
      else if (r > 0.962 && r <= 0.972) color = '#4cc9f0';

      hoardItems.push({ x, y, color, glint: r > 0.92 });
    }
  }
}

dragonCanvas.addEventListener('mousemove', (e) => {
  const rect = dragonCanvas.getBoundingClientRect();
  const gx = ((e.clientX - rect.left) / rect.width) * GW;
  const gy = ((e.clientY - rect.top) / rect.height) * GH;

  if (gy > 86 && Math.random() < 0.45) {
    flyingCoins.push({
      x: gx,
      y: gy,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -1.8 - Math.random() * 1.8,
      life: 24,
    });
  }
});

dragonCanvas.addEventListener('click', () => triggerDragonRoar());

function triggerDragonRoar() {
  fireTimer = 55;
  mouse.moving = true;
  mainEl.classList.remove('shake-screen');
  void mainEl.offsetWidth;
  mainEl.classList.add('shake-screen');
}

function drawDragonHoardScene() {
  tick++;
  dCtx.clearRect(0, 0, dragonCanvas.width, dragonCanvas.height);

  const awake = mouse.moving || fireTimer > 0;
  const breath = Math.sin(tick * 0.05) * 1.1;

  pRect(dCtx, 0, 0, GW, 24, '#08050c');
  for (let sx = 8; sx < GW; sx += 26) {
    const sh = 10 + (sx % 14);
    pRect(dCtx, sx, 0, 8, sh, '#140e1c');
    pRect(dCtx, sx + 2, sh, 4, 6, '#1c1426');
  }

  pRect(dCtx, 15, 96, 190, 35, '#2b1b09');
  pRect(dCtx, 45, 86, 130, 15, '#3b250c');

  for (let i = 0; i < hoardItems.length; i++) {
    const item = hoardItems[i];
    let c = item.color;
    if (item.glint && (tick + i) % 45 < 6) c = '#ffffff';
    pRect(dCtx, item.x, item.y, 2, 2, c);
  }

  pRect(dCtx, 46, 86, 2, 16, '#d8e2dc');
  pRect(dCtx, 47, 86, 1, 16, '#ffffff');
  pRect(dCtx, 42, 85, 10, 2, '#f4b41a');
  pRect(dCtx, 46, 80, 2, 5, '#7a0c12');
  pRect(dCtx, 46, 78, 2, 2, '#ffe680');

  pRect(dCtx, 98, 126, 6, 3, '#ffe680');
  pRect(dCtx, 100, 129, 2, 4, '#c98a1e');
  pRect(dCtx, 98, 133, 6, 2, '#f4b41a');

  pRect(dCtx, 156, 122, 14, 14, '#8d99ae');
  pRect(dCtx, 158, 124, 10, 10, '#2b2d42');
  pRect(dCtx, 162, 128, 2, 2, '#f4b41a');

  pRect(dCtx, 174, 88, 24, 10, '#6e0d16');
  pRect(dCtx, 190, 76, 16, 14, '#8f1420');
  pRect(dCtx, 198, 64, 10, 14, '#b81d2c');
  pRect(dCtx, 203, 56, 6, 9, '#d62839');
  pRect(dCtx, 195, 72, 3, 4, '#f4b41a');
  pRect(dCtx, 201, 60, 3, 4, '#f4b41a');

  pRect(dCtx, 118, 42 + breath, 56, 34, '#590a12');
  pRect(dCtx, 126, 34 + breath, 42, 12, '#7a101b');
  pRect(dCtx, 134, 28 + breath, 24, 8, '#9e1725');
  pRect(dCtx, 122, 40 + breath, 4, 34, '#3d060b');
  pRect(dCtx, 146, 32 + breath, 4, 42, '#3d060b');
  pRect(dCtx, 132, 25 + breath, 5, 4, '#ffe680');

  pRect(dCtx, 102, 66 + breath, 66, 34, '#8f1420');
  pRect(dCtx, 108, 72 + breath, 52, 24, '#b81d2c');
  for (let vx = 104; vx < 148; vx += 6) {
    pRect(dCtx, vx, 92 + breath, 5, 7, awake ? '#ff9f1c' : '#c96a1b');
  }

  pRect(dCtx, 80, 62 + breath, 28, 26, '#9e1725');
  pRect(dCtx, 84, 66 + breath, 20, 18, '#c81d25');
  pRect(dCtx, 52, 54 + breath, 34, 24, '#b81d2c');
  pRect(dCtx, 56, 56 + breath, 26, 18, '#d62839');
  pRect(dCtx, 34, 62 + breath, 20, 14, '#c81d25');
  pRect(dCtx, 32, 65 + breath, 4, 8, '#9e1725');
  pRect(dCtx, 37, 64 + breath, 3, 2, '#240407');

  pRect(dCtx, 76, 44 + breath, 16, 10, '#3b2820');
  pRect(dCtx, 88, 38 + breath, 14, 8, '#593d31');
  pRect(dCtx, 98, 34 + breath, 10, 5, '#7a5545');
  pRect(dCtx, 84, 42 + breath, 3, 9, '#f4b41a');
  pRect(dCtx, 66, 49 + breath, 4, 5, '#f4b41a');
  pRect(dCtx, 74, 50 + breath, 4, 5, '#f4b41a');

  pRect(dCtx, 82, 92, 20, 10, '#8f1420');
  pRect(dCtx, 76, 99, 6, 4, '#ffe680');
  pRect(dCtx, 84, 100, 5, 4, '#ffe680');
  pRect(dCtx, 92, 100, 5, 4, '#ffe680');

  pRect(dCtx, 94, 102, 74, 12, '#f4b41a');
  pRect(dCtx, 104, 99, 54, 6, '#ffe680');

  const eyeX = 60;
  const eyeY = 61 + breath;

  if (awake) {
    pRect(dCtx, eyeX, eyeY, 9, 6, '#ff9f1c');
    pRect(dCtx, eyeX + 1, eyeY + 1, 7, 4, '#ffe680');

    const rect = dragonCanvas.getBoundingClientRect();
    const worldEyeX = rect.left + ((eyeX + 4.5) / GW) * rect.width;
    const worldEyeY = rect.top + ((eyeY + 3) / GH) * rect.height;
    const dx = mouse.x - worldEyeX;
    const dy = mouse.y - worldEyeY;

    const pxOff = dx > 60 ? 5 : dx < -60 ? 2 : 3;
    const pyOff = dy > 50 ? 2 : dy < -50 ? 0 : 1;
    pRect(dCtx, eyeX + pxOff, eyeY + pyOff, 2, 4, '#090203');
  } else {
    pRect(dCtx, eyeX, eyeY + 2, 9, 2, '#4a060d');
    pRect(dCtx, eyeX + 1, eyeY + 3, 7, 1, '#240205');

    const smokeY = 61 - (tick % 50) * 0.45;
    const smokeX = 36 + Math.sin(tick * 0.1) * 2;
    dCtx.fillStyle = `rgba(180, 170, 190, ${1 - (tick % 50) / 50})`;
    pRect(dCtx, smokeX, smokeY, 3, 3, dCtx.fillStyle);
  }

  if (fireTimer > 0) {
    fireTimer--;
    pRect(dCtx, 34, 73 + breath, 18, 5, '#4a060d');
    pRect(dCtx, 36, 71 + breath, 2, 3, '#ffffff');
    pRect(dCtx, 42, 71 + breath, 2, 3, '#ffffff');

    const palette = ['#ffffff', '#ffe680', '#ff9f1c', '#e63946'];
    for (let i = 0; i < 34; i++) {
      const dist = i * 1.15 + Math.random() * 3;
      const spread = i * 0.45 + 2;
      const fx = 31 - dist;
      const fy = 69 + breath + (Math.random() - 0.5) * spread;
      const size = i < 10 ? 3 : 2;
      const col = palette[Math.min(palette.length - 1, Math.floor(i / 8))];
      if (fx > 0) pRect(dCtx, fx, fy, size, size, col);
    }
  }

  for (let i = flyingCoins.length - 1; i >= 0; i--) {
    const c = flyingCoins[i];
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.18;
    c.life--;
    pRect(dCtx, c.x, c.y, 2, 2, c.life % 2 === 0 ? '#ffe680' : '#f4b41a');
    if (c.life <= 0) flyingCoins.splice(i, 1);
  }

  embers.forEach((em, idx) => {
    em.y -= em.speed;
    em.x += Math.sin(tick * 0.03 + idx) * 0.25;
    if (em.y < 10) {
      em.y = GH - 15;
      em.x = (idx * 23 + tick) % GW;
    }
    pRect(dCtx, em.x, em.y, em.size, em.size, idx % 2 === 0 ? '#ff9f1c' : '#ffe680');
  });
}

// =========================================================
// 4. ÁRVORE ÉLFICA + COBRA COM Z-ORDER + SALTO AO CONTATO
// =========================================================
const wCtx = worldCanvas.getContext('2d');
wCtx.imageSmoothingEnabled = false;

function resizeWorld() {
  worldCanvas.width = window.innerWidth;
  worldCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeWorld);
resizeWorld();

const fireflies = Array.from({ length: 30 }, (_, i) => ({
  x: 18 + (i % 9) * 14,
  y: (i * 53) % window.innerHeight,
  size: i % 3 === 0 ? 4 : 3,
  phase: i * 0.7,
}));

const snakeCurrent = { x: 52, y: 150 };

function drawElvenWorld() {
  wCtx.clearRect(0, 0, worldCanvas.width, worldCanvas.height);

  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

  const trunkX = 40;
  const trunkW = 30;
  const trunkCenter = trunkX + trunkW / 2;

  const contactCard = document.getElementById('contactCard');
  const cardRect = contactCard.getBoundingClientRect();
  const mainVisible = !mainEl.classList.contains('hidden');
  const perchedOnContact = mainVisible && progress > 0.85 && cardRect.top < worldCanvas.height - 90;

  let targetHeadX, targetHeadY;
  if (perchedOnContact) {
    targetHeadX = cardRect.left + cardRect.width * 0.5;
    targetHeadY = cardRect.top + 16;
  } else {
    const waveOffset = Math.sin(scrollY * 0.03) * 20;
    targetHeadX = trunkCenter + waveOffset;
    targetHeadY = 140 + progress * (worldCanvas.height - 220);
  }

  snakeCurrent.x += (targetHeadX - snakeCurrent.x) * 0.14;
  snakeCurrent.y += (targetHeadY - snakeCurrent.y) * 0.14;

  const segments = [];
  const totalSegs = 14;
  for (let i = totalSegs; i >= 1; i--) {
    if (perchedOnContact) {
      const coilX = snakeCurrent.x - 36 + i * 5;
      const coilY = snakeCurrent.y + 8 + Math.sin(i * 0.7 + tick * 0.05) * 3;
      segments.push({ x: coilX, y: coilY, inFront: true, idx: i });
    } else {
      const phase = scrollY * 0.03 - i * 0.42;
      const segX = trunkCenter + Math.sin(phase) * 21;
      const segY = snakeCurrent.y - i * 9;
      const inFront = Math.cos(phase) >= 0;
      segments.push({ x: segX, y: segY, inFront, idx: i });
    }
  }

  segments.filter((s) => !s.inFront).forEach((s) => drawSnakeSegment(s));

  wCtx.fillStyle = '#261b2e';
  wCtx.fillRect(trunkX, 0, trunkW, worldCanvas.height);
  wCtx.fillStyle = '#3d2c4a';
  wCtx.fillRect(trunkX + 6, 0, 8, worldCanvas.height);
  wCtx.fillStyle = '#5c446e';
  wCtx.fillRect(trunkX + 10, 0, 3, worldCanvas.height);
  wCtx.fillStyle = '#261b2e';
  wCtx.fillRect(trunkX - 14, worldCanvas.height - 26, 58, 26);

  wCtx.fillStyle = '#261b2e';
  wCtx.fillRect(trunkX + 24, 92, 64, 12);
  wCtx.fillRect(trunkX + 74, 80, 32, 10);
  wCtx.fillStyle = '#134e4a';
  wCtx.fillRect(6, 62, 128, 26);
  wCtx.fillStyle = '#2ec4b6';
  wCtx.fillRect(20, 56, 98, 14);

  const lanternSwing = Math.sin(tick * 0.04) * 3;
  const lx = trunkX + 78 + lanternSwing;
  wCtx.fillStyle = '#f4b41a';
  wCtx.fillRect(lx + 3, 104, 2, 10);
  wCtx.fillStyle = '#ffe680';
  wCtx.fillRect(lx, 114, 8, 10);

  segments.filter((s) => s.inFront).forEach((s) => drawSnakeSegment(s));
  drawSnakeHead(snakeCurrent.x, snakeCurrent.y);

  fireflies.forEach((f, idx) => {
    const fy = (f.y + scrollY * 0.4 + tick * 0.35) % worldCanvas.height;
    let fx = f.x + Math.sin(tick * 0.03 + f.phase) * 10;

    const dist = Math.hypot(mouse.x - fx, mouse.y - fy);
    if (dist < 90) fx += (fx - mouse.x) * 0.15;

    const pulse = 0.4 + Math.sin(tick * 0.08 + idx) * 0.45;
    wCtx.fillStyle =
      idx % 2 === 0
        ? `rgba(46, 196, 182, ${pulse})`
        : `rgba(255, 230, 128, ${pulse})`;
    wCtx.fillRect(Math.round(fx), Math.round(fy), f.size, f.size);
  });
}

function drawSnakeSegment(s) {
  const size = Math.max(8, 15 - Math.floor(s.idx * 0.45));
  wCtx.fillStyle = s.idx % 2 === 0 ? '#2ec4b6' : '#1b8a7f';
  wCtx.fillRect(Math.round(s.x - size / 2), Math.round(s.y - size / 2), size, size - 2);
  wCtx.fillStyle = '#f4b41a';
  wCtx.fillRect(Math.round(s.x - 2), Math.round(s.y - 2), 4, 3);
}

function drawSnakeHead(hx, hy) {
  const x = Math.round(hx);
  const y = Math.round(hy);

  wCtx.fillStyle = '#2ec4b6';
  wCtx.fillRect(x - 10, y - 7, 20, 14);
  wCtx.fillStyle = '#56cfe1';
  wCtx.fillRect(x - 8, y - 6, 16, 5);
  wCtx.fillStyle = '#f4b41a';
  wCtx.fillRect(x - 9, y - 10, 3, 3);
  wCtx.fillRect(x + 6, y - 10, 3, 3);

  if (tick % 48 < 14) {
    const dir = mouse.x >= x ? 1 : -1;
    wCtx.fillStyle = '#e63946';
    wCtx.fillRect(x + dir * 10, y + 1, dir * 8, 2);
  }

  const lookX = isScrolling ? 0 : mouse.x > x + 15 ? 3 : mouse.x < x - 15 ? -3 : 0;
  const lookY = isScrolling ? 2 : mouse.y > y + 15 ? 1 : mouse.y < y - 15 ? -2 : 0;

  wCtx.fillStyle = '#ffe680';
  wCtx.fillRect(x - 6 + lookX, y - 3 + lookY, 4, 4);
  wCtx.fillRect(x + 2 + lookX, y - 3 + lookY, 4, 4);

  wCtx.fillStyle = '#09060d';
  wCtx.fillRect(x - 5 + lookX, y - 2 + lookY, 2, 3);
  wCtx.fillRect(x + 3 + lookX, y - 2 + lookY, 2, 3);
}

function mainLoop() {
  drawDragonHoardScene();
  drawElvenWorld();
  requestAnimationFrame(mainLoop);
}
mainLoop();

// =========================================================
// 5. TOMO ILUSTRADO (SEÇÃO SOBRE)
// =========================================================
const tomePages = [
  {
    chapter: 'CAPÍTULO I • PÁGINA 1 DE 3',
    title: 'Tabuleiro Tático em Pixel Art',
    text: 'Crie seus personagens no seu perfil antes da sessão. Ao entrar na campanha do Mestre, aguarde sua aprovação na guilda e posicione seu herói nos quadrados do mapa.',
    art: 'map',
  },
  {
    chapter: 'CAPÍTULO II • PÁGINA 2 DE 3',
    title: 'Efeitos, Testes de CD e Régua',
    text: 'Escolha entre 17 efeitos e condições ilustradas, desafie alvos com CD, vantagem ou desvantagem e meça distâncias em linha, círculo ou cubo.',
    art: 'poison',
  },
  {
    chapter: 'CAPÍTULO III • PÁGINA 3 DE 3',
    title: 'Grimório Arcano do Mestre',
    text: 'Organize toda a sua campanha em um bloco de notas integrado de até 200 páginas (500 caracteres por página) com histórico completo de anotações salvas.',
    art: 'grimoire',
  },
];

let pageIndex = 0;
const pageIndicator = document.getElementById('pageIndicator');
const parchmentTitle = document.getElementById('parchmentTitle');
const parchmentText = document.getElementById('parchmentText');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const pageDots = document.getElementById('pageDots');
const pageArtCanvas = document.getElementById('pageArtCanvas');
const pArtCtx = pageArtCanvas.getContext('2d');
pArtCtx.imageSmoothingEnabled = false;

function drawPageIllustration(type) {
  pArtCtx.clearRect(0, 0, 180, 180);
  const s = 6;
  pArtCtx.fillStyle = '#181122';
  pArtCtx.fillRect(0, 0, 180, 180);
  pArtCtx.fillStyle = '#261c36';
  for (let gx = 0; gx < 30; gx += 5) {
    pArtCtx.fillRect(gx * s, 0, 1, 180);
    pArtCtx.fillRect(0, gx * s, 180, 1);
  }

  if (type === 'map') {
    pArtCtx.fillStyle = '#2ec4b6';
    pArtCtx.fillRect(6 * s, 16 * s, 6 * s, 6 * s);
    pArtCtx.fillStyle = '#ffe680';
    pArtCtx.fillRect(7 * s, 14 * s, 4 * s, 2 * s);
    pArtCtx.fillStyle = '#f4b41a';
    pArtCtx.fillRect(14 * s, 18 * s, 4 * s, 2 * s);
    pArtCtx.fillRect(18 * s, 14 * s, 2 * s, 6 * s);
    pArtCtx.fillStyle = '#e63946';
    pArtCtx.fillRect(18 * s, 6 * s, 6 * s, 6 * s);
  } else if (type === 'poison') {
    pArtCtx.fillStyle = '#1b4332';
    pArtCtx.fillRect(9 * s, 10 * s, 12 * s, 14 * s);
    pArtCtx.fillStyle = '#40916c';
    pArtCtx.fillRect(10 * s, 13 * s, 10 * s, 10 * s);
    pArtCtx.fillStyle = '#95d5b2';
    pArtCtx.fillRect(12 * s, 6 * s, 6 * s, 4 * s);
    pArtCtx.fillStyle = '#d99116';
    pArtCtx.fillRect(13 * s, 4 * s, 4 * s, 2 * s);
    pArtCtx.fillStyle = '#80ed99';
    pArtCtx.fillRect(8 * s, 6 * s, 2 * s, 2 * s);
    pArtCtx.fillRect(21 * s, 8 * s, 2 * s, 2 * s);
  } else {
    pArtCtx.fillStyle = '#7a0c12';
    pArtCtx.fillRect(4 * s, 7 * s, 22 * s, 16 * s);
    pArtCtx.fillStyle = '#e7d3a7';
    pArtCtx.fillRect(6 * s, 8 * s, 8 * s, 13 * s);
    pArtCtx.fillRect(16 * s, 8 * s, 8 * s, 13 * s);
    pArtCtx.fillStyle = '#3b170b';
    pArtCtx.fillRect(7 * s, 10 * s, 6 * s, 1 * s);
    pArtCtx.fillRect(7 * s, 13 * s, 5 * s, 1 * s);
    pArtCtx.fillRect(17 * s, 10 * s, 6 * s, 1 * s);
    pArtCtx.fillStyle = '#f4b41a';
    pArtCtx.fillRect(18 * s, 14 * s, 4 * s, 4 * s);
  }
}

function renderTome() {
  const page = tomePages[pageIndex];
  pageIndicator.textContent = page.chapter;
  parchmentTitle.textContent = page.title;
  parchmentText.textContent = page.text;
  prevPageBtn.disabled = pageIndex === 0;
  nextPageBtn.disabled = pageIndex === tomePages.length - 1;

  pageDots.innerHTML = tomePages
    .map((_, idx) => `<span class="page-dot ${idx === pageIndex ? 'active' : ''}"></span>`)
    .join('');

  drawPageIllustration(page.art);
}

prevPageBtn.addEventListener('click', () => {
  if (pageIndex > 0) {
    pageIndex--;
    renderTome();
  }
});

nextPageBtn.addEventListener('click', () => {
  if (pageIndex < tomePages.length - 1) {
    pageIndex++;
    renderTome();
  }
});
renderTome();

// =========================================================
// 6. DADO d20 FLUTUANTE INTERATIVO
// =========================================================
const d20Shape = floatingD20.querySelector('.d20-shape');
const d20Label = document.getElementById('d20Label');

floatingD20.addEventListener('click', () => {
  floatingD20.classList.remove('rolling');
  void floatingD20.offsetWidth;
  floatingD20.classList.add('rolling');

  const roll = Math.floor(Math.random() * 20) + 1;
  d20Shape.textContent = roll;

  if (roll === 20) {
    d20Label.textContent = 'CRÍTICO! 20';
    d20Label.style.color = '#ffe680';
    triggerDragonRoar();
  } else if (roll === 1) {
    d20Label.textContent = 'FALHA! 1';
    d20Label.style.color = '#e63946';
    mainEl.classList.remove('shake-screen');
    void mainEl.offsetWidth;
    mainEl.classList.add('shake-screen');
  } else {
    d20Label.textContent = `TIROU ${roll}`;
    d20Label.style.color = '#2ec4b6';
  }
});

// =========================================================
// 7. AUTENTICAÇÃO & DASHBOARD DO PERFIL
// =========================================================
const loginModal = document.getElementById('loginModal');
const heroStartBtn = document.getElementById('heroStartBtn');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const loginForm = document.getElementById('loginForm');

const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const authModalTitle = document.getElementById('authModalTitle');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
const authConfirmPasswordInput = document.getElementById('authConfirmPasswordInput');

const logoutBtn = document.getElementById('logoutBtn');
const profileAvatarImg = document.getElementById('profileAvatarImg');
const profileAvatarFallback = document.getElementById('profileAvatarFallback');
const profileNameDisplay = document.getElementById('profileNameDisplay');
const profileEmailLabel = document.getElementById('profileEmailLabel');

const toggleEditProfileBtn = document.getElementById('toggleEditProfileBtn');
const closeEditProfileBtn = document.getElementById('closeEditProfileBtn');
const editProfileDrawer = document.getElementById('editProfileDrawer');
const profileDisplayNameInput = document.getElementById('profileDisplayNameInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const profileAvatarInput = document.getElementById('profileAvatarInput');

const dashTabCampaigns = document.getElementById('dashTabCampaigns');
const dashTabCharacters = document.getElementById('dashTabCharacters');
const campaignsModuleView = document.getElementById('campaignsModuleView');
const charactersModuleView = document.getElementById('charactersModuleView');

const openCreateCampaignDrawerBtn = document.getElementById('openCreateCampaignDrawerBtn');
const closeCreateCampaignBtn = document.getElementById('closeCreateCampaignBtn');
const createCampaignDrawer = document.getElementById('createCampaignDrawer');
const createCampaignForm = document.getElementById('createCampaignForm');

const openJoinCampaignDrawerBtn = document.getElementById('openJoinCampaignDrawerBtn');
const closeJoinCampaignBtn = document.getElementById('closeJoinCampaignBtn');
const joinCampaignDrawer = document.getElementById('joinCampaignDrawer');
const joinCampaignForm = document.getElementById('joinCampaignForm');

const joinCharSelect = document.getElementById('joinCharSelect');
const myCampaignsList = document.getElementById('myCampaignsList');
const campaignsCountBadge = document.getElementById('campaignsCountBadge');

const openCreateCharDrawerBtn = document.getElementById('openCreateCharDrawerBtn');
const closeCreateCharBtn = document.getElementById('closeCreateCharBtn');
const createCharacterDrawer = document.getElementById('createCharacterDrawer');
const createCharacterForm = document.getElementById('createCharacterForm');

const myCharactersList = document.getElementById('myCharactersList');
const charsCountBadge = document.getElementById('charsCountBadge');

let authMode = 'login';
let currentUser = null;
let userProfile = { display_name: 'Aventureiro', avatar_url: null };
let userCharacters = [];
let userMembershipsCache = [];
let selectedCampaign = null;

function openAuthOrProfile() {
  if (currentUser) {
    showProfileHub(currentUser);
    return;
  }
  loginModal.classList.remove('hidden');
}

openLoginBtn.addEventListener('click', openAuthOrProfile);
heroStartBtn.addEventListener('click', openAuthOrProfile);
closeLoginBtn.addEventListener('click', () => loginModal.classList.add('hidden'));

loginModal.addEventListener('click', (e) => {
  if (e.target === loginModal) loginModal.classList.add('hidden');
});

tabLoginBtn.addEventListener('click', () => {
  authMode = 'login';
  tabLoginBtn.classList.add('active');
  tabRegisterBtn.classList.remove('active');
  authModalTitle.textContent = 'ENTRAR NA MESA';
  authSubmitBtn.textContent = 'Entrar na Taverna';
  confirmPasswordGroup.classList.add('hidden');
  authConfirmPasswordInput.required = false;
  authConfirmPasswordInput.value = '';
});

tabRegisterBtn.addEventListener('click', () => {
  authMode = 'register';
  tabRegisterBtn.classList.add('active');
  tabLoginBtn.classList.remove('active');
  authModalTitle.textContent = 'NOVO AVENTUREIRO';
  authSubmitBtn.textContent = 'Criar Conta e Entrar';
  confirmPasswordGroup.classList.remove('hidden');
  authConfirmPasswordInput.required = true;
});

function validatePasswordRule(password) {
  return password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmailInput').value.trim();
  const password = document.getElementById('authPasswordInput').value;
  const confirmPassword = authConfirmPasswordInput.value;

  if (authMode === 'register') {
    if (!validatePasswordRule(password)) {
      alert('A senha precisa ter no mínimo 8 caracteres, com pelo menos uma letra maiúscula e uma minúscula.');
      return;
    }
    if (password !== confirmPassword) {
      alert('As senhas digitadas não coincidem.');
      return;
    }
  }

  if (!supabaseClient) {
    await showProfileHub({ id: 'local-user', email });
    return;
  }

  if (authMode === 'register') {
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) {
      alert(`Erro ao criar conta: ${error.message}`);
      return;
    }
    if (data?.session && data?.user) {
      await showProfileHub(data.user);
    } else {
      alert('Conta criada! Agora entre com seu e-mail e senha.');
    }
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    alert(`Erro ao entrar: ${error.message}`);
    return;
  }
  if (data?.user) {
    await showProfileHub(data.user);
  }
});

async function showProfileHub(user) {
  currentUser = user;
  mainEl.classList.add('hidden');
  vttWorkspace.classList.add('hidden');
  mainHeader.classList.remove('hidden');
  worldCanvas.classList.remove('hidden');
  floatingD20.classList.add('hidden');
  loginModal.classList.add('hidden');
  profileHub.classList.remove('hidden');

  setActiveNavTarget('perfil');
  openLoginBtn.innerHTML = `<span class="btn-icon">🧙</span> Meu Perfil`;
  profileEmailLabel.textContent = user.email || '';

  editProfileDrawer.classList.add('hidden');
  createCampaignDrawer.classList.add('hidden');
  joinCampaignDrawer.classList.add('hidden');
  createCharacterDrawer.classList.add('hidden');

  await loadUserProfile();
  await loadUserCharacters();
  await loadUserCampaigns();

  if (pendingInviteCodeFromUrl) {
    switchDashboardModule('campaigns');
    document.getElementById('joinCodeInput').value = pendingInviteCodeFromUrl;
    joinCampaignDrawer.classList.remove('hidden');
    pendingInviteCodeFromUrl = '';
  }
}

function showLandingPage() {
  currentUser = null;
  selectedCampaign = null;
  openLoginBtn.innerHTML = `<span class="btn-icon">⚔</span> Entrar`;
  profileHub.classList.add('hidden');
  vttWorkspace.classList.add('hidden');
  floatingD20.classList.remove('hidden');
  mainEl.classList.remove('hidden');
  setActiveNavTarget('home');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

logoutBtn.addEventListener('click', async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  showLandingPage();
});

function switchDashboardModule(moduleName) {
  const isCamp = moduleName === 'campaigns';
  dashTabCampaigns.classList.toggle('active', isCamp);
  dashTabCharacters.classList.toggle('active', !isCamp);
  campaignsModuleView.classList.toggle('hidden', !isCamp);
  charactersModuleView.classList.toggle('hidden', isCamp);
}

dashTabCampaigns.addEventListener('click', () => switchDashboardModule('campaigns'));
dashTabCharacters.addEventListener('click', () => switchDashboardModule('characters'));

toggleEditProfileBtn.addEventListener('click', () => editProfileDrawer.classList.toggle('hidden'));
closeEditProfileBtn.addEventListener('click', () => editProfileDrawer.classList.add('hidden'));

openCreateCampaignDrawerBtn.addEventListener('click', () => {
  joinCampaignDrawer.classList.add('hidden');
  createCampaignDrawer.classList.toggle('hidden');
});
closeCreateCampaignBtn.addEventListener('click', () => createCampaignDrawer.classList.add('hidden'));

openJoinCampaignDrawerBtn.addEventListener('click', () => {
  createCampaignDrawer.classList.add('hidden');
  joinCampaignDrawer.classList.toggle('hidden');
});
closeJoinCampaignBtn.addEventListener('click', () => joinCampaignDrawer.classList.add('hidden'));

openCreateCharDrawerBtn.addEventListener('click', () => {
  createCharacterDrawer.classList.toggle('hidden');
});
closeCreateCharBtn.addEventListener('click', () => createCharacterDrawer.classList.add('hidden'));

// =========================================================
// 8. PERFIL DO JOGADOR
// =========================================================
async function loadUserProfile() {
  const defaultName = currentUser.email ? currentUser.email.split('@')[0] : 'Aventureiro';
  if (!supabaseClient) {
    const saved = JSON.parse(localStorage.getItem('rp_profile') || 'null');
    userProfile = saved || { display_name: defaultName, avatar_url: null };
    renderProfileHeader();
    return;
  }

  const { data } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', currentUser.id)
    .maybeSingle();

  if (data) {
    userProfile = data;
  } else {
    userProfile = { id: currentUser.id, display_name: defaultName, avatar_url: null };
    await supabaseClient.from('profiles').upsert([userProfile]);
  }
  renderProfileHeader();
}

function renderProfileHeader() {
  const name = userProfile.display_name || 'Aventureiro';
  profileNameDisplay.textContent = name;
  profileDisplayNameInput.value = name;

  if (userProfile.avatar_url && !userProfile.avatar_url.startsWith('blob:')) {
    profileAvatarImg.src = userProfile.avatar_url;
    profileAvatarImg.classList.remove('hidden');
    profileAvatarFallback.classList.add('hidden');
  } else {
    profileAvatarImg.classList.add('hidden');
    profileAvatarFallback.classList.remove('hidden');
  }
}

async function syncProfileToCampaignMembers() {
  if (!supabaseClient || !currentUser) return;
  await supabaseClient
    .from('campaign_members')
    .update({
      character_name: userProfile.display_name,
      avatar_url: userProfile.avatar_url,
    })
    .eq('user_id', currentUser.id)
    .is('character_id', null);
}

saveProfileBtn.addEventListener('click', async () => {
  const newName = profileDisplayNameInput.value.trim() || 'Aventureiro';
  userProfile.display_name = newName;
  renderProfileHeader();

  if (!supabaseClient) {
    notifyIfOfflineStorage();
    localStorage.setItem(`rp_profile_${currentUser.id}`, JSON.stringify(userProfile));
    editProfileDrawer.classList.add('hidden');
    return;
  }

  const { error } = await supabaseClient.from('profiles').upsert([
    {
      id: currentUser.id,
      display_name: newName,
      avatar_url: userProfile.avatar_url,
      updated_at: new Date().toISOString(),
    },
  ]);

  if (error) {
    alert(`Erro ao salvar perfil: ${error.message}`);
  } else {
    await syncProfileToCampaignMembers();
    editProfileDrawer.classList.add('hidden');
  }
});

profileAvatarInput.addEventListener('change', async () => {
  const file = profileAvatarInput.files[0];
  if (!file) return;

  const url = await uploadGenericFile(file, `profiles/${currentUser.id}`);
  if (!url) return;

  userProfile.avatar_url = url;
  renderProfileHeader();

  if (!supabaseClient) {
    localStorage.setItem(`rp_profile_${currentUser.id}`, JSON.stringify(userProfile));
    return;
  }

  const { error } = await supabaseClient.from('profiles').upsert([
    {
      id: currentUser.id,
      display_name: userProfile.display_name,
      avatar_url: url,
      updated_at: new Date().toISOString(),
    },
  ]);

  if (!error) {
    await syncProfileToCampaignMembers();
  }
});

// =========================================================
// 9. PERSONAGENS
// =========================================================
const editCharacterModal = document.getElementById('editCharacterModal');
const closeEditCharModalBtn = document.getElementById('closeEditCharModalBtn');
const editCharacterForm = document.getElementById('editCharacterForm');
let editingCharId = null;

closeEditCharModalBtn.addEventListener('click', () => editCharacterModal.classList.add('hidden'));

async function loadUserCharacters() {
  if (!supabaseClient) {
    userCharacters = JSON.parse(localStorage.getItem('rp_characters') || '[]');
    renderCharactersList();
    return;
  }

  const { data } = await supabaseClient
    .from('player_characters')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: false });

  userCharacters = data || [];
  renderCharactersList();
}

function renderCharactersList() {
  charsCountBadge.textContent = userCharacters.length;

  joinCharSelect.innerHTML =
    `<option value="">Usar nome do perfil (${escapeHtml(userProfile.display_name)})</option>` +
    userCharacters
      .map((ch) => `<option value="${ch.id}">${escapeHtml(ch.name)} (${escapeHtml(ch.char_class)})</option>`)
      .join('');

  if (!userCharacters.length) {
    myCharactersList.innerHTML = `<span class="perch-hint">Nenhum personagem criado ainda. Clique em "+ Novo Personagem" acima.</span>`;
    return;
  }

  myCharactersList.innerHTML = userCharacters
    .map(
      (ch) => `
      <div class="hub-item-card">
        <div class="hub-item-info">
          <div class="hub-thumb">
            ${
              ch.avatar_url && !ch.avatar_url.startsWith('blob:')
                ? `<img src="${escapeHtml(ch.avatar_url)}" alt="${escapeHtml(ch.name)}" />`
                : escapeHtml(ch.name.slice(0, 2).toUpperCase())
            }
          </div>
          <div>
            <strong class="hub-item-title">${escapeHtml(ch.name)}</strong>
            <span class="hub-item-meta">${escapeHtml(ch.char_class)}</span>
          </div>
        </div>
        <div class="hub-item-actions">
          <button type="button" class="pixel-btn btn-ghost" onclick="openEditCharacterModal('${ch.id}')">✏ Editar</button>
          <button type="button" class="pixel-btn btn-crimson" onclick="deleteCharacter('${ch.id}')">🗑</button>
        </div>
      </div>
    `
    )
    .join('');
}

createCharacterForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('newCharNameInput').value.trim();
  const char_class = document.getElementById('newCharClassInput').value.trim();
  const file = document.getElementById('newCharAvatarInput').files[0];

  const avatar_url = file ? await uploadGenericFile(file, `chars/${currentUser.id}`) : null;

  if (!supabaseClient) {
    userCharacters.unshift({ id: crypto.randomUUID(), user_id: currentUser.id, name, char_class, avatar_url });
    localStorage.setItem('rp_characters', JSON.stringify(userCharacters));
    renderCharactersList();
    createCharacterForm.reset();
    createCharacterDrawer.classList.add('hidden');
    return;
  }

  const { error } = await supabaseClient
    .from('player_characters')
    .insert([{ user_id: currentUser.id, name, char_class, avatar_url }]);

  if (error) {
    alert(`Erro ao criar personagem: ${error.message}`);
    return;
  }

  createCharacterForm.reset();
  createCharacterDrawer.classList.add('hidden');
  await loadUserCharacters();
});

window.openEditCharacterModal = function (charId) {
  const ch = userCharacters.find((c) => c.id === charId);
  if (!ch) return;
  editingCharId = charId;
  document.getElementById('editCharNameInput').value = ch.name;
  document.getElementById('editCharClassInput').value = ch.char_class || '';
  document.getElementById('editCharAvatarInput').value = '';
  editCharacterModal.classList.remove('hidden');
};

editCharacterForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!editingCharId) return;

  const ch = userCharacters.find((c) => c.id === editingCharId);
  const name = document.getElementById('editCharNameInput').value.trim();
  const char_class = document.getElementById('editCharClassInput').value.trim();
  const file = document.getElementById('editCharAvatarInput').files[0];

  let avatar_url = ch?.avatar_url || null;
  if (file) {
    const uploaded = await uploadGenericFile(file, `chars/${currentUser.id}`);
    if (uploaded) avatar_url = uploaded;
  }

  if (!supabaseClient) {
    if (ch) {
      ch.name = name;
      ch.char_class = char_class;
      ch.avatar_url = avatar_url;
      localStorage.setItem('rp_characters', JSON.stringify(userCharacters));
      renderCharactersList();
    }
    editCharacterModal.classList.add('hidden');
    return;
  }

  const { error } = await supabaseClient
    .from('player_characters')
    .update({ name, char_class, avatar_url })
    .eq('id', editingCharId);

  if (error) {
    alert(`Erro ao editar personagem: ${error.message}`);
    return;
  }

  editCharacterModal.classList.add('hidden');
  await loadUserCharacters();
});

window.deleteCharacter = async function (charId) {
  if (!confirm('Apagar este personagem permanentemente?')) return;
  if (!supabaseClient) {
    userCharacters = userCharacters.filter((c) => c.id !== charId);
    localStorage.setItem('rp_characters', JSON.stringify(userCharacters));
    renderCharactersList();
    return;
  }
  await supabaseClient.from('player_characters').delete().eq('id', charId);
  await loadUserCharacters();
};

// =========================================================
// 10. CAMPANHAS
// =========================================================
const campaignOptionsModal = document.getElementById('campaignOptionsModal');
const closeCampaignOptionsBtn = document.getElementById('closeCampaignOptionsBtn');
const optCampaignModalTitle = document.getElementById('optCampaignModalTitle');
const editCampaignForm = document.getElementById('editCampaignForm');
const editCampNameInput = document.getElementById('editCampNameInput');
const editCampDescInput = document.getElementById('editCampDescInput');
const saveEditCampBtn = document.getElementById('saveEditCampBtn');
const optCopyLinkBtn = document.getElementById('optCopyLinkBtn');
const optDeleteCampBtn = document.getElementById('optDeleteCampBtn');

let managingCampaign = null;

closeCampaignOptionsBtn.addEventListener('click', () => campaignOptionsModal.classList.add('hidden'));

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function buildInviteLink(code) {
  return `${window.location.origin}${window.location.pathname}?invite=${code}`;
}

async function loadUserCampaigns() {
  if (!supabaseClient) {
    const local = JSON.parse(localStorage.getItem('realmpixel_campaigns') || '[]');
    userMembershipsCache = local.map((c) => ({
      role: 'gm',
      status: 'approved',
      character_name: userProfile.display_name,
      campaigns: c,
    }));
    renderMyCampaigns(userMembershipsCache);
    return;
  }

  const { data, error } = await supabaseClient
    .from('campaign_members')
    .select('id, role, status, character_name, character_id, campaigns(*)')
    .eq('user_id', currentUser.id)
    .order('joined_at', { ascending: false });

  if (error) {
    myCampaignsList.innerHTML = `<span class="perch-hint">Erro: ${escapeHtml(error.message)}</span>`;
    return;
  }

  userMembershipsCache = (data || []).filter((row) => row.campaigns);
  renderMyCampaigns(userMembershipsCache);
}

function renderMyCampaigns(memberships) {
  campaignsCountBadge.textContent = memberships.length;

  if (!memberships.length) {
    myCampaignsList.innerHTML = `<span class="perch-hint">Nenhuma campanha ainda. Clique em "+ Nova Campanha" ou "Entrar por Código".</span>`;
    return;
  }

  myCampaignsList.innerHTML = memberships
    .map((m) => {
      const camp = m.campaigns;
      const isGM = m.role === 'gm' || camp.created_by === currentUser.id;
      const status = isGM ? 'approved' : m.status || 'pending';

      const statusBadge = isGM
        ? `<span class="status-pill status-gm">MESTRE</span>`
        : status === 'approved'
        ? `<span class="status-pill status-approved">APROVADO</span>`
        : `<span class="status-pill status-pending">AGUARDANDO MESTRE</span>`;

      const enterBtnHtml =
        status === 'approved'
          ? `<button type="button" class="pixel-btn btn-crimson" onclick="enterCampaignById('${camp.id}', '${isGM ? 'gm' : 'player'}', '${escapeHtml(m.character_name || '')}')">▶ Jogar</button>`
          : `<button type="button" class="pixel-btn btn-ghost" disabled>Aguardando</button>`;

      return `
        <div class="hub-item-card">
          <div>
            <strong class="hub-item-title">${escapeHtml(camp.name)}</strong>
            <div class="hub-item-meta">
              ${statusBadge} Código: <strong>${escapeHtml(camp.invite_code)}</strong>
              ${camp.description ? ` • ${escapeHtml(camp.description)}` : ''}
            </div>
          </div>
          <div class="hub-item-actions">
            <button type="button" class="pixel-btn btn-ghost" onclick="openCampaignOptions('${camp.id}', ${isGM})">⚙ Opções</button>
            ${enterBtnHtml}
          </div>
        </div>
      `;
    })
    .join('');
}

window.openCampaignOptions = function (campaignId, isGM) {
  const entry = userMembershipsCache.find((m) => m.campaigns.id === campaignId);
  if (!entry) return;
  managingCampaign = { ...entry.campaigns, isGM, membershipId: entry.id };

  optCampaignModalTitle.textContent = managingCampaign.name;
  editCampNameInput.value = managingCampaign.name;
  editCampDescInput.value = managingCampaign.description || '';

  editCampNameInput.disabled = !isGM;
  editCampDescInput.disabled = !isGM;
  saveEditCampBtn.classList.toggle('hidden', !isGM);
  optDeleteCampBtn.textContent = isGM ? '🗑 Apagar Campanha Permanentemente' : '🚪 Sair desta Campanha';

  campaignOptionsModal.classList.remove('hidden');
};

editCampaignForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!managingCampaign || !managingCampaign.isGM) return;

  const newName = editCampNameInput.value.trim();
  const newDesc = editCampDescInput.value.trim();

  if (!supabaseClient) {
    const local = JSON.parse(localStorage.getItem('realmpixel_campaigns') || '[]');
    const idx = local.findIndex((c) => c.id === managingCampaign.id);
    if (idx !== -1) {
      local[idx].name = newName;
      local[idx].description = newDesc;
      localStorage.setItem('realmpixel_campaigns', JSON.stringify(local));
    }
    campaignOptionsModal.classList.add('hidden');
    await loadUserCampaigns();
    return;
  }

  const { error } = await supabaseClient
    .from('campaigns')
    .update({ name: newName, description: newDesc })
    .eq('id', managingCampaign.id);

  if (error) {
    alert(`Erro ao editar campanha: ${error.message}`);
    return;
  }

  campaignOptionsModal.classList.add('hidden');
  await loadUserCampaigns();
});

optCopyLinkBtn.addEventListener('click', () => {
  if (!managingCampaign) return;
  copyTextLink(managingCampaign.invite_code);
});

optDeleteCampBtn.addEventListener('click', async () => {
  if (!managingCampaign) return;

  if (managingCampaign.isGM) {
    if (!confirm(`Tem certeza que deseja apagar "${managingCampaign.name}" permanentemente?`)) return;

    if (!supabaseClient) {
      const local = JSON.parse(localStorage.getItem('realmpixel_campaigns') || '[]');
      localStorage.setItem(
        'realmpixel_campaigns',
        JSON.stringify(local.filter((c) => c.id !== managingCampaign.id))
      );
      campaignOptionsModal.classList.add('hidden');
      await loadUserCampaigns();
      return;
    }

    const { error } = await supabaseClient.from('campaigns').delete().eq('id', managingCampaign.id);
    if (error) {
      alert(`Erro ao apagar campanha: ${error.message}`);
      return;
    }
  } else {
    if (!confirm(`Sair da campanha "${managingCampaign.name}"?`)) return;
    if (supabaseClient) {
      await supabaseClient.from('campaign_members').delete().eq('id', managingCampaign.membershipId);
    }
  }

  campaignOptionsModal.classList.add('hidden');
  await loadUserCampaigns();
});

window.copyTextLink = function (code) {
  navigator.clipboard?.writeText(buildInviteLink(code));
  alert(`Link de convite copiado!\n${buildInviteLink(code)}`);
};

createCampaignForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('campaignNameInput').value.trim();
  const description = document.getElementById('campaignDescInput').value.trim();
  const invite_code = generateInviteCode();

  if (!supabaseClient) {
    const newCamp = { id: crypto.randomUUID(), name, description, invite_code, created_by: currentUser.id };
    const existing = JSON.parse(localStorage.getItem('realmpixel_campaigns') || '[]');
    existing.unshift(newCamp);
    localStorage.setItem('realmpixel_campaigns', JSON.stringify(existing));
    createCampaignForm.reset();
    createCampaignDrawer.classList.add('hidden');
    await loadUserCampaigns();
    return;
  }

  const { data: camp, error } = await supabaseClient
    .from('campaigns')
    .insert([{ name, description, invite_code, created_by: currentUser.id }])
    .select()
    .single();

  if (error) {
    alert(`Erro ao criar campanha: ${error.message}`);
    return;
  }

  await supabaseClient.from('campaign_members').insert([
    {
      campaign_id: camp.id,
      user_id: currentUser.id,
      role: 'gm',
      status: 'approved',
      character_name: userProfile.display_name || 'Mestre',
      avatar_url: userProfile.avatar_url || null,
    },
  ]);

  createCampaignForm.reset();
  createCampaignDrawer.classList.add('hidden');
  await loadUserCampaigns();
});

joinCampaignForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = document.getElementById('joinCodeInput').value.trim();
  const code = raw.includes('invite=') ? raw.split('invite=')[1].split('&')[0].toUpperCase() : raw.toUpperCase();
  const chosenCharId = joinCharSelect.value || null;
  const chosenChar = userCharacters.find((c) => c.id === chosenCharId);

  const charName = chosenChar ? chosenChar.name : userProfile.display_name || 'Aventureiro';
  const charAvatar = chosenChar?.avatar_url || userProfile.avatar_url || null;

  if (!supabaseClient) {
    alert('Solicitação enviada (modo local).');
    return;
  }

  const { data: camp, error } = await supabaseClient
    .from('campaigns')
    .select('*')
    .eq('invite_code', code)
    .single();

  if (error || !camp) {
    alert('Campanha não encontrada com esse código ou link.');
    return;
  }

  const isOwner = camp.created_by === currentUser.id;

  const { error: joinErr } = await supabaseClient.from('campaign_members').upsert(
    [
      {
        campaign_id: camp.id,
        user_id: currentUser.id,
        role: isOwner ? 'gm' : 'player',
        status: isOwner ? 'approved' : 'pending',
        character_id: chosenCharId,
        character_name: charName,
        avatar_url: charAvatar,
      },
    ],
    { onConflict: 'campaign_id,user_id' }
  );

  if (joinErr) {
    alert(`Erro ao solicitar entrada: ${joinErr.message}`);
    return;
  }

  joinCampaignForm.reset();
  joinCampaignDrawer.classList.add('hidden');
  alert(
    isOwner
      ? 'Você é o Mestre desta campanha! Já pode jogar.'
      : `Solicitação enviada para "${camp.name}"! Aguarde o Mestre autorizar sua entrada.`
  );
  await loadUserCampaigns();
});

window.enterCampaignById = async function (campaignId, role, charName) {
  if (!supabaseClient) {
    const local = JSON.parse(localStorage.getItem('realmpixel_campaigns') || '[]');
    const camp = local.find((c) => c.id === campaignId);
    if (camp) {
      selectedCampaign = { ...camp, role, myCharName: charName };
      await openVttTable(selectedCampaign);
    }
    return;
  }

  const { data: camp } = await supabaseClient
    .from('campaigns')
    .select('*')
    .eq('id', campaignId)
    .single();

  if (!camp) return;

  if (role !== 'gm') {
    const { data: member } = await supabaseClient
      .from('campaign_members')
      .select('status')
      .eq('campaign_id', campaignId)
      .eq('user_id', currentUser.id)
      .single();

    if (!member || member.status !== 'approved') {
      alert('O Mestre ainda não autorizou sua entrada nesta mesa.');
      await loadUserCampaigns();
      return;
    }
  }

  selectedCampaign = { ...camp, role, myCharName: charName };
  await openVttTable(selectedCampaign);
};

// =========================================================
// 11. CATÁLOGO DE 15 CONDIÇÕES COM ILUSTRAÇÕES
// =========================================================
const EFFECTS_CATALOG = [
  {
    id: 'AGARRADO',
    name: 'Agarrado',
    category: 'Condição',
    defaultAttr: 'Força',
    icon: '✊',
    color: '#ff9f1c',
    desc: 'Deslocamento vira 0 e há desvantagem em ataques contra outros alvos.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="3" y="4" width="2" height="5" fill="#ff9f1c"/>
      <rect x="6" y="2" width="2" height="6" fill="#f4b41a"/>
      <rect x="9" y="2" width="2" height="6" fill="#ff9f1c"/>
      <rect x="12" y="4" width="2" height="5" fill="#f4b41a"/>
      <rect x="4" y="8" width="9" height="4" fill="#d97706"/>
      <rect x="5" y="12" width="7" height="3" fill="#92400e"/>
    </svg>`,
  },
  {
    id: 'AMEDRONTADO',
    name: 'Amedrontado',
    category: 'Condição',
    defaultAttr: 'Sabedoria',
    icon: '😱',
    color: '#a855f7',
    desc: 'Não pode se aproximar da fonte e tem desvantagem em testes e ataques enquanto ela estiver à vista.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="4" y="2" width="8" height="2" fill="#c084fc"/>
      <rect x="3" y="4" width="10" height="6" fill="#9333ea"/>
      <rect x="5" y="6" width="2" height="2" fill="#09060d"/>
      <rect x="9" y="6" width="2" height="2" fill="#09060d"/>
      <rect x="6" y="10" width="4" height="3" fill="#c084fc"/>
      <rect x="7" y="11" width="2" height="3" fill="#09060d"/>
    </svg>`,
  },
  {
    id: 'ATORDOADO',
    name: 'Atordoado',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '💫',
    color: '#ffe680',
    desc: 'Fica incapacitado, não se move, fala com dificuldade, falha automaticamente em testes de resistência de Força e Destreza, e ataques contra o alvo têm vantagem.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="3" y="3" width="2" height="2" fill="#ffe680"/>
      <rect x="11" y="2" width="2" height="2" fill="#f4b41a"/>
      <rect x="7" y="5" width="2" height="2" fill="#ffffff"/>
      <rect x="2" y="8" width="12" height="1" fill="#f4b41a"/>
      <rect x="4" y="11" width="2" height="2" fill="#ffe680"/>
      <rect x="10" y="10" width="2" height="2" fill="#f4b41a"/>
    </svg>`,
  },
  {
    id: 'CAÍDO',
    name: 'Caído',
    category: 'Condição',
    defaultAttr: 'Destreza',
    icon: '⬇️',
    color: '#fb7185',
    desc: 'Só pode se mover rastejando (ou gastar metade do deslocamento para levantar); tem desvantagem nos próprios ataques; ataques corpo a corpo a 1,5 m têm vantagem e à distância têm desvantagem.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="7" y="2" width="2" height="6" fill="#fb7185"/>
      <rect x="5" y="6" width="6" height="2" fill="#e63946"/>
      <rect x="6" y="8" width="4" height="2" fill="#e63946"/>
      <rect x="2" y="12" width="12" height="2" fill="#94a3b8"/>
    </svg>`,
  },
  {
    id: 'CEGO',
    name: 'Cego',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '🙈',
    color: '#64748b',
    desc: 'Não enxerga, falha em testes que dependem de visão, tem desvantagem nos ataques e sofre vantagem em ataques contra si.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="3" y="6" width="10" height="4" fill="#94a3b8"/>
      <rect x="6" y="6" width="4" height="4" fill="#1e293b"/>
      <rect x="2" y="3" width="2" height="2" fill="#e63946"/>
      <rect x="5" y="5" width="2" height="2" fill="#e63946"/>
      <rect x="8" y="8" width="2" height="2" fill="#e63946"/>
      <rect x="11" y="11" width="2" height="2" fill="#e63946"/>
    </svg>`,
  },
  {
    id: 'ENFEITIÇADO',
    name: 'Enfeitiçado',
    category: 'Condição',
    defaultAttr: 'Sabedoria',
    icon: '💖',
    color: '#f472b6',
    desc: 'Não pode atacar ou causar efeitos nocivos a quem o encantou, e o encantador tem vantagem em interações sociais.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="3" y="4" width="3" height="2" fill="#f472b6"/>
      <rect x="10" y="4" width="3" height="2" fill="#f472b6"/>
      <rect x="2" y="6" width="12" height="3" fill="#ec4899"/>
      <rect x="4" y="9" width="8" height="2" fill="#db2777"/>
      <rect x="6" y="11" width="4" height="2" fill="#be185d"/>
      <rect x="7" y="13" width="2" height="1" fill="#be185d"/>
    </svg>`,
  },
  {
    id: 'ENVENENADO',
    name: 'Envenenado',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '☠️',
    color: '#40916c',
    desc: 'Desvantagem em rolagens de ataque e testes de habilidade.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="6" y="2" width="4" height="2" fill="#d97706"/>
      <rect x="5" y="4" width="6" height="2" fill="#95d5b2"/>
      <rect x="4" y="6" width="8" height="7" fill="#2d6a4f"/>
      <rect x="5" y="7" width="6" height="5" fill="#52b788"/>
      <rect x="7" y="9" width="2" height="2" fill="#081c15"/>
    </svg>`,
  },
  {
    id: 'EXAUSTÃO',
    name: 'Exaustão',
    category: 'Condição Cumulativa (1–6)',
    defaultAttr: 'Constituição',
    icon: '🪫',
    color: '#f97316',
    desc: 'Nível cumulativo (até 6) de cansaço extremo que piora o desempenho — no nível 6 resulta em morte.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="4" y="2" width="8" height="2" fill="#cbd5e1"/>
      <rect x="5" y="4" width="6" height="2" fill="#64748b"/>
      <rect x="7" y="6" width="2" height="3" fill="#f97316"/>
      <rect x="5" y="9" width="6" height="3" fill="#ea580c"/>
      <rect x="4" y="12" width="8" height="2" fill="#cbd5e1"/>
    </svg>`,
  },
  {
    id: 'IMPEDIDO',
    name: 'Impedido',
    category: 'Condição',
    defaultAttr: 'Força',
    icon: '⛓️',
    color: '#94a3b8',
    desc: 'Deslocamento 0, desvantagem em ataques e em testes de Destreza, e ataques contra o alvo têm vantagem.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="2" y="3" width="4" height="3" fill="#94a3b8"/>
      <rect x="5" y="5" width="4" height="3" fill="#cbd5e1"/>
      <rect x="8" y="7" width="4" height="3" fill="#94a3b8"/>
      <rect x="11" y="9" width="3" height="4" fill="#cbd5e1"/>
      <rect x="3" y="10" width="4" height="3" fill="#64748b"/>
    </svg>`,
  },
  {
    id: 'INCAPACITADO',
    name: 'Incapacitado',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '🚫',
    color: '#ef4444',
    desc: 'Não pode realizar ações, ações bônus ou reações (e não mantém concentração).',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="4" y="2" width="8" height="2" fill="#ef4444"/>
      <rect x="2" y="4" width="2" height="8" fill="#ef4444"/>
      <rect x="12" y="4" width="2" height="8" fill="#ef4444"/>
      <rect x="4" y="12" width="8" height="2" fill="#ef4444"/>
      <rect x="5" y="5" width="2" height="2" fill="#fca5a5"/>
      <rect x="7" y="7" width="2" height="2" fill="#fca5a5"/>
      <rect x="9" y="9" width="2" height="2" fill="#fca5a5"/>
    </svg>`,
  },
  {
    id: 'INCONSCIENTE',
    name: 'Inconsciente',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '💤',
    color: '#38bdf8',
    desc: 'Fica incapacitado e caído, solta o que segura, deslocamento 0, falha em resistências de Força/Destreza e ataques a 1,5 m têm vantagem e crítico automático.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="8" y="2" width="5" height="1" fill="#7dd3fc"/>
      <rect x="10" y="3" width="2" height="1" fill="#7dd3fc"/>
      <rect x="8" y="4" width="5" height="1" fill="#7dd3fc"/>
      <rect x="3" y="7" width="4" height="1" fill="#38bdf8"/>
      <rect x="4" y="8" width="2" height="1" fill="#38bdf8"/>
      <rect x="3" y="9" width="4" height="1" fill="#38bdf8"/>
      <rect x="6" y="11" width="3" height="3" fill="#0284c7"/>
    </svg>`,
  },
  {
    id: 'INVISÍVEL',
    name: 'Invisível',
    category: 'Condição',
    defaultAttr: 'Sabedoria',
    icon: '👻',
    color: '#4cc9f0',
    desc: 'Ataques contra o alvo têm desvantagem, seus ataques têm vantagem e ele pode se esconder com mais facilidade.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="5" y="2" width="6" height="1" fill="#4cc9f0"/>
      <rect x="3" y="4" width="1" height="4" fill="#4cc9f0"/>
      <rect x="12" y="4" width="1" height="4" fill="#4cc9f0"/>
      <rect x="6" y="6" width="1" height="2" fill="#bde0fe"/>
      <rect x="9" y="6" width="1" height="2" fill="#bde0fe"/>
      <rect x="3" y="10" width="1" height="3" fill="#4cc9f0"/>
      <rect x="12" y="10" width="1" height="3" fill="#4cc9f0"/>
      <rect x="5" y="13" width="2" height="1" fill="#4cc9f0"/>
      <rect x="9" y="13" width="2" height="1" fill="#4cc9f0"/>
    </svg>`,
  },
  {
    id: 'PARALISADO',
    name: 'Paralisado',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '⚡',
    color: '#facc15',
    desc: 'Fica incapacitado, deslocamento 0, falha automática em resistências de Força/Destreza e ataques a 1,5 m têm vantagem e acerto crítico automático.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="8" y="1" width="3" height="3" fill="#fef08a"/>
      <rect x="6" y="4" width="4" height="3" fill="#facc15"/>
      <rect x="5" y="7" width="6" height="2" fill="#ffffff"/>
      <rect x="7" y="9" width="3" height="3" fill="#facc15"/>
      <rect x="5" y="12" width="3" height="3" fill="#eab308"/>
    </svg>`,
  },
  {
    id: 'PETRIFICADO',
    name: 'Petrificado',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '🗿',
    color: '#9ca3af',
    desc: 'Vira pedra/substância inanimada, ganha resistência a dano, fica imune a veneno e incapacitado.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="5" y="2" width="6" height="4" fill="#9ca3af"/>
      <rect x="4" y="6" width="8" height="6" fill="#6b7280"/>
      <rect x="7" y="4" width="1" height="4" fill="#1f2937"/>
      <rect x="8" y="8" width="2" height="2" fill="#1f2937"/>
      <rect x="3" y="12" width="10" height="2" fill="#4b5563"/>
    </svg>`,
  },
  {
    id: 'SURDO',
    name: 'Surdo',
    category: 'Condição',
    defaultAttr: 'Constituição',
    icon: '🔇',
    color: '#f87171',
    desc: 'Não ouve e falha automaticamente em testes que dependem de audição.',
    svg: `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges">
      <rect x="4" y="3" width="4" height="2" fill="#fbbf24"/>
      <rect x="3" y="5" width="2" height="5" fill="#fbbf24"/>
      <rect x="5" y="6" width="2" height="3" fill="#d97706"/>
      <rect x="4" y="10" width="3" height="3" fill="#fbbf24"/>
      <rect x="10" y="5" width="2" height="2" fill="#ef4444"/>
      <rect x="12" y="7" width="2" height="2" fill="#ef4444"/>
      <rect x="10" y="9" width="2" height="2" fill="#ef4444"/>
    </svg>`,
  },
];

function getEffectById(id) {
  return EFFECTS_CATALOG.find((ef) => ef.id === id) || EFFECTS_CATALOG[0];
}

// =========================================================
// 12. TABULEIRO TÁTICO VTT (GRADE, EFEITOS, RÉGUA, DESENHO & SELEÇÃO)
// =========================================================
const vttRoleTag = document.getElementById('vttRoleTag');
const vttCampaignName = document.getElementById('vttCampaignName');
const vttCodeDisplay = document.getElementById('vttCodeDisplay');
const topPlayersStrip = document.getElementById('topPlayersStrip');

const openMesaMenuBtn = document.getElementById('openMesaMenuBtn');
const pendingBadgeDot = document.getElementById('pendingBadgeDot');
const gmDockGroup = document.getElementById('gmDockGroup');
const openGrimoireBtn = document.getElementById('openGrimoireBtn');
const leaveTableBtn = document.getElementById('leaveTableBtn');

const dockTabTokens = document.getElementById('dockTabTokens');
const dockTabEffects = document.getElementById('dockTabEffects');
const dockTabRuler = document.getElementById('dockTabRuler');
const dockTabDraw = document.getElementById('dockTabDraw');

const sidebarTokensView = document.getElementById('sidebarTokensView');
const sidebarEffectsView = document.getElementById('sidebarEffectsView');
const sidebarRulerView = document.getElementById('sidebarRulerView');
const sidebarDrawView = document.getElementById('sidebarDrawView');

const gmMapBox = document.getElementById('gmMapBox');
const assetQuotaMini = document.getElementById('assetQuotaMini');
const mapFileInput = document.getElementById('mapFileInput');
const uploadMapBtn = document.getElementById('uploadMapBtn');
const vttMapImage = document.getElementById('vttMapImage');
const emptyMapPlaceholder = document.getElementById('emptyMapPlaceholder');

const quickSpawnCharsList = document.getElementById('quickSpawnCharsList');
const tokenNameInput = document.getElementById('tokenNameInput');
const tokenFileInput = document.getElementById('tokenFileInput');
const addTokenBtn = document.getElementById('addTokenBtn');
const tokensLayer = document.getElementById('tokensLayer');
const vttBoard = document.getElementById('vttBoard');
const gridSnapPreview = document.getElementById('gridSnapPreview');
const selectionBox = document.getElementById('selectionBox');

const effectSearchInput = document.getElementById('effectSearchInput');
const effectsCatalogList = document.getElementById('effectsCatalogList');
const gmActiveConditionsBox = document.getElementById('gmActiveConditionsBox');
const activeTokenConditionsList = document.getElementById('activeTokenConditionsList');
const targetingHintBanner = document.getElementById('targetingHintBanner');
const targetingHintText = document.getElementById('targetingHintText');
const cancelTargetingBtn = document.getElementById('cancelTargetingBtn');

const targetModal = document.getElementById('targetModal');
const closeTargetModalBtn = document.getElementById('closeTargetModalBtn');
const targetEffectForm = document.getElementById('targetEffectForm');
const targetTokenNameEl = document.getElementById('targetTokenName');
const targetEffectPreview = document.getElementById('targetEffectPreview');
const effectTypeSelect = document.getElementById('effectTypeSelect');
const saveAttrSelect = document.getElementById('saveAttrSelect');
const effectDcInput = document.getElementById('effectDcInput');
const senderDisadvantageCheck = document.getElementById('senderDisadvantageCheck');

const saveCheckModal = document.getElementById('saveCheckModal');
const saveCheckTitle = document.getElementById('saveCheckTitle');
const saveCheckDesc = document.getElementById('saveCheckDesc');
const incomingEffectPreview = document.getElementById('incomingEffectPreview');
const disadvantageAlertBox = document.getElementById('disadvantageAlertBox');
const saveModInput = document.getElementById('saveModInput');
const targetAdvantageCheck = document.getElementById('targetAdvantageCheck');
const rollModeIndicator = document.getElementById('rollModeIndicator');
const rollSaveBtn = document.getElementById('rollSaveBtn');

const globalAlertBanner = document.getElementById('globalAlertBanner');
const globalAlertIcon = document.getElementById('globalAlertIcon');
const globalAlertTitle = document.getElementById('globalAlertTitle');
const globalAlertSub = document.getElementById('globalAlertSub');
const diceLogList = document.getElementById('diceLogList');
const clearChatBtn = document.getElementById('clearChatBtn');
const tableChatForm = document.getElementById('tableChatForm');
const tableChatInput = document.getElementById('tableChatInput');

let vttTokens = [];
let selectedTokenIds = new Set();
let campaignMembersCache = [];
let campaignAssetsCache = [];
let realtimeChannel = null;

let isTargeting = false;
let selectedEffectId = 'AGARRADO';
let targetedToken = null;
let pendingSavePayload = null;
let alertTimeout = null;

let isRulerActive = false;
let rulerShape = 'line';
let rulerDrawing = false;
let rulerStart = null;
let rulerEnd = null;

let isDrawingActive = false;

function switchLeftSidebarTab(tabName) {
  dockTabTokens.classList.toggle('dock-active', tabName === 'tokens');
  dockTabEffects.classList.toggle('dock-active', tabName === 'effects');
  dockTabRuler.classList.toggle('dock-active', tabName === 'ruler');
  if (dockTabDraw) dockTabDraw.classList.toggle('dock-active', tabName === 'draw');

  sidebarTokensView.classList.toggle('hidden', tabName !== 'tokens');
  sidebarEffectsView.classList.toggle('hidden', tabName !== 'effects');
  sidebarRulerView.classList.toggle('hidden', tabName !== 'ruler');
  if (sidebarDrawView) sidebarDrawView.classList.toggle('hidden', tabName !== 'draw');

  if (tabName !== 'ruler' && isRulerActive) setRulerActive(false);
  if (tabName !== 'draw' && isDrawingActive) setDrawActive(false);
  if (tabName !== 'effects' && isTargeting) cancelTargetingMode();
}

dockTabTokens.addEventListener('click', () => switchLeftSidebarTab('tokens'));
dockTabEffects.addEventListener('click', () => switchLeftSidebarTab('effects'));
dockTabRuler.addEventListener('click', () => switchLeftSidebarTab('ruler'));
if (dockTabDraw) dockTabDraw.addEventListener('click', () => switchLeftSidebarTab('draw'));

leaveTableBtn.addEventListener('click', async () => {
  if (realtimeChannel && supabaseClient) {
    await supabaseClient.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  cancelTargetingMode();
  setRulerActive(false);
  setDrawActive(false);
  selectedTokenIds.clear();
  vttWorkspace.classList.add('hidden');
  mainHeader.classList.remove('hidden');
  worldCanvas.classList.remove('hidden');
  profileHub.classList.remove('hidden');
  await loadUserCampaigns();
});

vttCodeDisplay.addEventListener('click', () => {
  if (selectedCampaign) copyTextLink(selectedCampaign.invite_code);
});

async function openVttTable(campaign) {
  profileHub.classList.add('hidden');
  mainHeader.classList.add('hidden');
  worldCanvas.classList.add('hidden');
  vttWorkspace.classList.remove('hidden');

  const isGM = campaign.role === 'gm';
  vttRoleTag.textContent = isGM ? 'MESTRE' : 'JOGADOR';
  vttCampaignName.textContent = campaign.name;
  vttCodeDisplay.textContent = `CÓDIGO: ${campaign.invite_code}`;

  gmMapBox.classList.toggle('hidden', !isGM);
  gmDockGroup.classList.toggle('hidden', !isGM);
  if (gmActiveConditionsBox) gmActiveConditionsBox.classList.toggle('hidden', !isGM);
  document.getElementById('tabGrimoireHistoryBtn').classList.toggle('hidden', !isGM);
  document.getElementById('gmGalleryUploadRow').classList.toggle('hidden', !isGM);

  selectedTokenIds.clear();
  drawStrokes = [];
  switchLeftSidebarTab('tokens');
  renderEffectsCatalog();
  populateEffectSelect();
  renderQuickSpawnCharacters();
  resizeBoardCanvases();

  if (campaign.map_url) {
    setBoardMap(campaign.map_url);
  } else {
    vttMapImage.classList.add('hidden');
    emptyMapPlaceholder.classList.remove('hidden');
  }

  await loadCampaignMembers();
  await loadCampaignAssets();
  await loadTokensFromDb();

  if (supabaseClient) {
    subscribeRealtimeTable(campaign.id);
  }
}

function renderQuickSpawnCharacters() {
  if (!userCharacters.length) {
    quickSpawnCharsList.innerHTML = `<span class="tool-tip">Crie heróis no Perfil para invocá-los aqui.</span>`;
    return;
  }

  quickSpawnCharsList.innerHTML = userCharacters
    .map(
      (ch) => `
      <div class="quick-char-row">
        <span title="${escapeHtml(ch.name)}">${escapeHtml(ch.name)}</span>
        <button type="button" class="pixel-btn btn-gold" style="padding: 4px 7px; font-size: 7px;" onclick="spawnSavedCharacter('${ch.id}')">
          + Mapa
        </button>
      </div>
    `
    )
    .join('');
}

window.spawnSavedCharacter = async function (charId) {
  const ch = userCharacters.find((c) => c.id === charId);
  if (!ch || !selectedCampaign) return;
  await createTokenOnBoard(ch.name, ch.avatar_url || null);
};

// =========================================================
// 13. CATÁLOGO VISUAL DE CONDIÇÕES, MIRA & REMOÇÃO PELO MESTRE
// =========================================================
function populateEffectSelect() {
  effectTypeSelect.innerHTML = EFFECTS_CATALOG.map(
    (ef) => `<option value="${ef.id}">${ef.icon} ${ef.name}</option>`
  ).join('');
}

function renderEffectsCatalog(filterTerm = '') {
  const q = filterTerm.trim().toLowerCase();
  const list = EFFECTS_CATALOG.filter(
    (ef) =>
      ef.name.toLowerCase().includes(q) ||
      ef.desc.toLowerCase().includes(q) ||
      ef.category.toLowerCase().includes(q)
  );

  effectsCatalogList.innerHTML = list
    .map(
      (ef) => `
      <div class="effect-card ${selectedEffectId === ef.id ? 'selected-effect' : ''}">
        <div class="effect-card-top">
          <div class="effect-art-box">${ef.svg}</div>
          <div>
            <strong class="effect-card-title">${ef.icon} ${escapeHtml(ef.name)}</strong>
            <span class="effect-card-tag">${escapeHtml(ef.category)}</span>
          </div>
        </div>
        <p class="effect-card-desc">${escapeHtml(ef.desc)}</p>
        <button type="button" class="pixel-btn btn-crimson full-width" style="padding: 7px 8px; font-size: 8px;" onclick="startEffectTargeting('${ef.id}')">
          🎯 Aplicar no Alvo
        </button>
      </div>
    `
    )
    .join('');
}

function renderActiveConditionsManager() {
  if (!activeTokenConditionsList) return;
  const isGM = selectedCampaign?.role === 'gm';
  if (gmActiveConditionsBox) gmActiveConditionsBox.classList.toggle('hidden', !isGM);
  if (!isGM) return;

  const affected = vttTokens.filter((t) => Array.isArray(t.conditions) && t.conditions.length > 0);
  if (!affected.length) {
    activeTokenConditionsList.innerHTML = `<span class="tool-tip">Nenhum token com condição ativa no momento.</span>`;
    return;
  }

  activeTokenConditionsList.innerHTML = affected
    .map(
      (tok) => `
      <div style="background:#130d1d; border:1px solid #3d2c4a; padding:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <strong style="font-size:9px; color:#f4b41a;">${escapeHtml(tok.name)}</strong>
          <button type="button" class="pixel-btn btn-ghost" style="padding:2px 5px; font-size:7px;" onclick="clearAllConditionsFromToken('${tok.id}')">
            Limpar
          </button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:4px;">
          ${tok.conditions
            .map(
              (c) => `
              <button type="button" class="pixel-btn btn-crimson" style="padding:3px 6px; font-size:7px;" onclick="removeConditionFromToken('${tok.id}', '${escapeHtml(c)}')">
                ${escapeHtml(c)} ✖
              </button>
            `
            )
            .join('')}
        </div>
      </div>
    `
    )
    .join('');
}

window.removeConditionFromToken = async function (tokenId, condName) {
  const token = vttTokens.find((t) => t.id === tokenId);
  if (!token) return;
  token.conditions = (token.conditions || []).filter((c) => c !== condName);
  renderTokens();
  appendLog(`✨ Mestre removeu [${condName}] de ${token.name}.`, true);
  if (supabaseClient) {
    await supabaseClient
      .from('campaign_tokens')
      .update({ conditions: token.conditions })
      .eq('id', token.id);
  }
};

window.clearAllConditionsFromToken = async function (tokenId) {
  const token = vttTokens.find((t) => t.id === tokenId);
  if (!token) return;
  token.conditions = [];
  renderTokens();
  appendLog(`✨ Mestre removeu todas as condições de ${token.name}.`, true);
  if (supabaseClient) {
    await supabaseClient
      .from('campaign_tokens')
      .update({ conditions: [] })
      .eq('id', token.id);
  }
};

effectSearchInput.addEventListener('input', () => {
  renderEffectsCatalog(effectSearchInput.value);
});

window.startEffectTargeting = function (effectId) {
  if (isRulerActive) setRulerActive(false);
  if (isDrawingActive) setDrawActive(false);
  selectedEffectId = effectId;
  isTargeting = true;
  const ef = getEffectById(effectId);

  renderEffectsCatalog(effectSearchInput.value);
  vttBoard.classList.add('targeting-cursor');
  targetingHintText.textContent = `🎯 Condição [${ef.name}]: clique sobre o token alvo no tabuleiro!`;
  targetingHintBanner.classList.remove('hidden');
};

function cancelTargetingMode() {
  isTargeting = false;
  vttBoard.classList.remove('targeting-cursor');
  targetingHintBanner.classList.add('hidden');
}

cancelTargetingBtn.addEventListener('click', cancelTargetingMode);
closeTargetModalBtn.addEventListener('click', () => targetModal.classList.add('hidden'));

function updateTargetModalPreview(effectId) {
  const ef = getEffectById(effectId);
  targetEffectPreview.innerHTML = `
    <div class="effect-art-box">${ef.svg}</div>
    <div>
      <strong>${ef.icon} ${escapeHtml(ef.name)}</strong>
      <p>${escapeHtml(ef.desc)}</p>
    </div>
  `;
  saveAttrSelect.value = ef.defaultAttr || 'Constituição';
}

effectTypeSelect.addEventListener('change', () => {
  selectedEffectId = effectTypeSelect.value;
  updateTargetModalPreview(selectedEffectId);
});

function openTargetModalForToken(token) {
  targetedToken = token;
  cancelTargetingMode();

  targetTokenNameEl.textContent = token.name;
  effectTypeSelect.value = selectedEffectId;
  senderDisadvantageCheck.checked = false;
  updateTargetModalPreview(selectedEffectId);

  targetModal.classList.remove('hidden');
}

targetEffectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!targetedToken || !selectedCampaign) return;

  const effectId = effectTypeSelect.value;
  const ef = getEffectById(effectId);
  const saveAttr = saveAttrSelect.value;
  const dc = Math.max(1, Math.min(35, parseInt(effectDcInput.value, 10) || 13));
  const hasDisadvantage = senderDisadvantageCheck.checked;

  const senderName = selectedCampaign.myCharName || userProfile.display_name || 'Aventureiro';

  const payload = {
    type: 'save_request',
    targetTokenId: targetedToken.id,
    targetTokenName: targetedToken.name,
    targetOwnerId: targetedToken.owner_id || null,
    senderUserId: currentUser.id,
    senderName,
    effectId: ef.id,
    effectName: ef.name,
    saveAttr,
    dc,
    disadvantage: hasDisadvantage,
  };

  targetModal.classList.add('hidden');
  appendLog(
    `🎯 ${senderName} aplicou [${ef.name}] em ${targetedToken.name} (CD ${dc} ${saveAttr}${hasDisadvantage ? ' • COM DESVANTAGEM' : ''}).`,
    true
  );

  await broadcastTableEvent(payload);

  if (!supabaseClient || !targetedToken.owner_id || targetedToken.owner_id === currentUser.id) {
    openIncomingSaveModal(payload);
  }
});

function openIncomingSaveModal(payload) {
  pendingSavePayload = payload;
  const ef = getEffectById(payload.effectId);

  saveCheckTitle.textContent = `CD ${payload.dc} — ${payload.saveAttr.toUpperCase()}`;
  incomingEffectPreview.innerHTML = `
    <div class="effect-art-box">${ef.svg}</div>
    <div>
      <strong>${ef.icon} ${escapeHtml(ef.name)}</strong>
      <p>${escapeHtml(ef.desc)}</p>
    </div>
  `;

  saveCheckDesc.innerHTML = `<strong>${escapeHtml(payload.senderName)}</strong> desafiou <strong>${escapeHtml(payload.targetTokenName)}</strong> com <strong>${escapeHtml(ef.name)}</strong>! Faça o teste obrigatório de <strong>${escapeHtml(payload.saveAttr)}</strong> contra <strong>CD ${payload.dc}</strong>.`;

  disadvantageAlertBox.classList.toggle('hidden', !payload.disadvantage);
  saveModInput.value = 0;
  targetAdvantageCheck.checked = false;
  updateSaveRollModeLabel();

  saveCheckModal.classList.remove('hidden');
}

function updateSaveRollModeLabel() {
  if (!pendingSavePayload) return;
  const hasDisadv = Boolean(pendingSavePayload.disadvantage);
  const hasAdv = Boolean(targetAdvantageCheck.checked);

  if (hasDisadv && hasAdv) {
    rollModeIndicator.innerHTML = `Modo de rolagem: <strong>Normal (1d20 — Vantagem anula Desvantagem)</strong>`;
  } else if (hasDisadv) {
    rollModeIndicator.innerHTML = `Modo de rolagem: <strong>DESVANTAGEM (gira 2d20 e pega o MENOR)</strong>`;
  } else if (hasAdv) {
    rollModeIndicator.innerHTML = `Modo de rolagem: <strong>VANTAGEM (gira 2d20 e pega o MAIOR)</strong>`;
  } else {
    rollModeIndicator.innerHTML = `Modo de rolagem: <strong>Normal (1d20)</strong>`;
  }
}

targetAdvantageCheck.addEventListener('change', updateSaveRollModeLabel);

rollSaveBtn.addEventListener('click', async () => {
  if (!pendingSavePayload) return;

  const mod = parseInt(saveModInput.value, 10) || 0;
  const hasDisadv = Boolean(pendingSavePayload.disadvantage);
  const hasAdv = Boolean(targetAdvantageCheck.checked);

  const d1 = Math.floor(Math.random() * 20) + 1;
  const d2 = Math.floor(Math.random() * 20) + 1;

  let chosenDie = d1;
  let rollDetail = `1d20(${d1})`;

  if (hasDisadv && !hasAdv) {
    chosenDie = Math.min(d1, d2);
    rollDetail = `2d20 Desvantagem [${d1}, ${d2}] → ${chosenDie}`;
  } else if (hasAdv && !hasDisadv) {
    chosenDie = Math.max(d1, d2);
    rollDetail = `2d20 Vantagem [${d1}, ${d2}] → ${chosenDie}`;
  }

  const total = chosenDie + mod;
  const passed = total >= pendingSavePayload.dc;
  const ef = getEffectById(pendingSavePayload.effectId);

  saveCheckModal.classList.add('hidden');

  const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
  const resultText = `${pendingSavePayload.targetTokenName} rolou ${rollDetail} ${modStr} = ${total} vs CD ${pendingSavePayload.dc} (${passed ? 'RESISTIU!' : `FALHOU! Sofreu ${ef.name}`})`;

  appendLog(`🎲 ${resultText}`, !passed);

  const targetTok = vttTokens.find((t) => t.id === pendingSavePayload.targetTokenId);
  if (targetTok) {
    triggerTokenVfx(targetTok, ef.id);
    if (!passed) {
      await applyConditionToToken(targetTok, ef.name);
    }
  }

  await broadcastTableEvent({
    type: 'save_result',
    tokenId: pendingSavePayload.targetTokenId,
    tokenName: pendingSavePayload.targetTokenName,
    effectId: ef.id,
    effectName: ef.name,
    passed,
    summary: resultText,
  });

  pendingSavePayload = null;
});

async function applyConditionToToken(token, conditionName) {
  const current = Array.isArray(token.conditions) ? [...token.conditions] : [];

  if (conditionName === 'Exaustão') {
    const idx = current.findIndex((c) => c.startsWith('Exaustão'));
    if (idx !== -1) {
      const prevLevel = parseInt(current[idx].replace(/\D/g, ''), 10) || 1;
      const nextLevel = Math.min(6, prevLevel + 1);
      current[idx] = `Exaustão ${nextLevel}`;
    } else {
      current.push('Exaustão 1');
    }
  } else if (!current.includes(conditionName)) {
    current.push(conditionName);
  }

  token.conditions = current;
  renderTokens();

  if (supabaseClient) {
    await supabaseClient
      .from('campaign_tokens')
      .update({ conditions: current })
      .eq('id', token.id);
  }
}

function showGlobalAlert(icon, title, subtitle) {
  globalAlertIcon.textContent = icon;
  globalAlertTitle.textContent = title;
  globalAlertSub.textContent = subtitle;
  globalAlertBanner.classList.remove('hidden');

  clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    globalAlertBanner.classList.add('hidden');
  }, 5000);
}

// =========================================================
// 14. EFEITOS VISUAIS NO CANVAS DO TABULEIRO (VFX)
// =========================================================
const vfxCanvas = document.getElementById('vfxCanvas');
const vfxCtx = vfxCanvas.getContext('2d');
const drawCanvas = document.getElementById('drawCanvas');
const drawCtx = drawCanvas ? drawCanvas.getContext('2d') : null;
const activeVfx = [];

function resizeBoardCanvases() {
  const w = vttBoard.clientWidth || 800;
  const h = vttBoard.clientHeight || 560;
  vfxCanvas.width = w;
  vfxCanvas.height = h;
  rulerCanvas.width = w;
  rulerCanvas.height = h;
  if (drawCanvas) {
    drawCanvas.width = w;
    drawCanvas.height = h;
    redrawAllStrokes();
  }
  drawRulerOverlay();
}

window.addEventListener('resize', () => {
  if (!vttWorkspace.classList.contains('hidden')) {
    resizeBoardCanvases();
  }
});

function triggerTokenVfx(token, effectId) {
  const sizePx = (token.grid_units || 1) * GRID_SIZE;
  const cx = token.x + sizePx / 2;
  const cy = token.y + sizePx / 2;
  const ef = getEffectById(effectId);

  activeVfx.push({
    cx,
    cy,
    sizePx,
    color: ef.color,
    frame: 0,
    maxFrames: 36,
  });
}

function renderVfxLoop() {
  if (vfxCanvas.width > 0 && vfxCanvas.height > 0) {
    vfxCtx.clearRect(0, 0, vfxCanvas.width, vfxCanvas.height);

    for (let i = activeVfx.length - 1; i >= 0; i--) {
      const fx = activeVfx[i];
      fx.frame++;
      const t = fx.frame / fx.maxFrames;

      vfxCtx.save();
      vfxCtx.globalAlpha = 1 - t;
      vfxCtx.strokeStyle = fx.color;
      vfxCtx.lineWidth = 3;
      const radius = fx.sizePx * 0.4 + t * 24;
      vfxCtx.beginPath();
      vfxCtx.arc(fx.cx, fx.cy, radius, 0, Math.PI * 2);
      vfxCtx.stroke();
      vfxCtx.restore();

      if (fx.frame >= fx.maxFrames) {
        activeVfx.splice(i, 1);
      }
    }
  }
  requestAnimationFrame(renderVfxLoop);
}
renderVfxLoop();

// =========================================================
// 15. RÉGUA TÁTICA (DE CIMA DO TOKEN & TRAVA OUTRAS AÇÕES)
// =========================================================
const toggleRulerBtn = document.getElementById('toggleRulerBtn');
const rulerShapeBtns = document.querySelectorAll('.ruler-shape-btn');
const rulerDistanceText = document.getElementById('rulerDistanceText');
const rulerSubText = document.getElementById('rulerSubText');
const shareRulerCheck = document.getElementById('shareRulerCheck');
const clearRulerBtn = document.getElementById('clearRulerBtn');
const rulerCanvas = document.getElementById('rulerCanvas');
const rCtx = rulerCanvas.getContext('2d');

function setRulerActive(active) {
  isRulerActive = active;
  if (active) {
    cancelTargetingMode();
    if (isDrawingActive) setDrawActive(false);
    selectedTokenIds.clear();
    updateSelectionVisuals();
  }
  vttBoard.classList.toggle('ruler-cursor', active);
  toggleRulerBtn.textContent = active ? '🟢 Régua Ativa (Arraste de Qualquer Lugar)' : '📏 Ativar Régua';
  toggleRulerBtn.classList.toggle('btn-crimson', active);
  toggleRulerBtn.classList.toggle('btn-gold', !active);
}

toggleRulerBtn.addEventListener('click', () => {
  setRulerActive(!isRulerActive);
});

rulerShapeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    rulerShapeBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    rulerShape = btn.dataset.rulershape;
    drawRulerOverlay();
  });
});

clearRulerBtn.addEventListener('click', async () => {
  rulerStart = null;
  rulerEnd = null;
  rulerDistanceText.textContent = '0,0 m (0 quad.)';
  rulerSubText.textContent = 'Selecione o formato e arraste sobre o tabuleiro.';
  drawRulerOverlay();
  if (shareRulerCheck.checked) {
    await broadcastTableEvent({ type: 'ruler_clear' });
  }
});

function snapPointToGridCenter(px, py) {
  const gx = Math.floor(px / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2;
  const gy = Math.floor(py / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2;
  return { x: gx, y: gy };
}

function drawRulerOverlay(remoteData = null) {
  if (!rulerCanvas.width) return;
  rCtx.clearRect(0, 0, rulerCanvas.width, rulerCanvas.height);

  const shape = remoteData ? remoteData.shape : rulerShape;
  const start = remoteData ? remoteData.start : rulerStart;
  const end = remoteData ? remoteData.end : rulerEnd;

  if (!start || !end) return;

  const dxSquares = Math.abs(Math.round((end.x - start.x) / GRID_SIZE));
  const dySquares = Math.abs(Math.round((end.y - start.y) / GRID_SIZE));
  const squares = Math.max(dxSquares, dySquares);
  const meters = (squares * 1.5).toFixed(1).replace('.', ',');

  if (!remoteData) {
    const labelMap = {
      line: `Distância em linha: ${meters} m (${squares} quad.)`,
      circle: `Raio da área circular: ${meters} m (${squares} quad.)`,
      cube: `Lado do cubo: ${meters} m (${squares} × ${squares} quad.)`,
    };
    rulerDistanceText.textContent = `${meters} m (${squares} quad.)`;
    rulerSubText.textContent = labelMap[shape] || '';
  }

  rCtx.save();
  rCtx.strokeStyle = remoteData ? '#4cc9f0' : '#f4b41a';
  rCtx.fillStyle = remoteData ? 'rgba(76, 201, 240, 0.18)' : 'rgba(244, 180, 26, 0.2)';
  rCtx.lineWidth = 3;

  if (shape === 'line') {
    rCtx.beginPath();
    rCtx.moveTo(start.x, start.y);
    rCtx.lineTo(end.x, end.y);
    rCtx.stroke();

    rCtx.fillStyle = '#ffe680';
    rCtx.fillRect(start.x - 4, start.y - 4, 8, 8);
    rCtx.fillRect(end.x - 4, end.y - 4, 8, 8);
  } else if (shape === 'circle') {
    const radiusPx = Math.hypot(end.x - start.x, end.y - start.y);
    rCtx.beginPath();
    rCtx.arc(start.x, start.y, Math.max(GRID_SIZE / 2, radiusPx), 0, Math.PI * 2);
    rCtx.fill();
    rCtx.stroke();
  } else if (shape === 'cube') {
    const sidePx = Math.max(GRID_SIZE, (squares + 1) * GRID_SIZE);
    const minX = Math.min(start.x, end.x) - GRID_SIZE / 2;
    const minY = Math.min(start.y, end.y) - GRID_SIZE / 2;
    rCtx.fillRect(minX, minY, sidePx, sidePx);
    rCtx.strokeRect(minX, minY, sidePx, sidePx);
  }

  const tagText = remoteData ? `${remoteData.author}: ${meters}m` : `${meters} m (${squares}q)`;
  rCtx.font = 'bold 12px monospace';
  const tw = rCtx.measureText(tagText).width + 12;
  const tx = Math.min(rulerCanvas.width - tw - 6, Math.max(6, end.x + 8));
  const ty = Math.max(22, end.y - 10);

  rCtx.fillStyle = 'rgba(9, 6, 13, 0.92)';
  rCtx.fillRect(tx, ty - 15, tw, 20);
  rCtx.strokeStyle = '#f4b41a';
  rCtx.lineWidth = 1.5;
  rCtx.strokeRect(tx, ty - 15, tw, 20);
  rCtx.fillStyle = '#ffe680';
  rCtx.fillText(tagText, tx + 6, ty - 1);

  rCtx.restore();
}

// =========================================================
// 15B. DESENHO LIVRE NO MAPA COM CORES
// =========================================================
const toggleDrawBtn = document.getElementById('toggleDrawBtn');
const drawColorPicker = document.getElementById('drawColorPicker');
const drawSwatches = document.querySelectorAll('.draw-swatch');
const drawSizeBtns = document.querySelectorAll('.draw-size-btn');
const undoDrawBtn = document.getElementById('undoDrawBtn');
const clearDrawBtn = document.getElementById('clearDrawBtn');

let drawColor = '#f4b41a';
let drawBrushSize = 4;
let drawStrokes = [];
let currentStroke = null;

function setDrawActive(active) {
  isDrawingActive = active;
  if (active) {
    cancelTargetingMode();
    if (isRulerActive) setRulerActive(false);
    selectedTokenIds.clear();
    updateSelectionVisuals();
  }
  vttBoard.classList.toggle('draw-cursor', active);
  if (toggleDrawBtn) {
    toggleDrawBtn.textContent = active ? '🟢 Pincel Ativo (Arraste no Mapa)' : '🖌️ Ativar Pincel';
    toggleDrawBtn.classList.toggle('btn-crimson', active);
    toggleDrawBtn.classList.toggle('btn-gold', !active);
  }
}

if (toggleDrawBtn) {
  toggleDrawBtn.addEventListener('click', () => setDrawActive(!isDrawingActive));
}

if (drawColorPicker) {
  drawColorPicker.addEventListener('input', () => {
    drawColor = drawColorPicker.value;
    drawSwatches.forEach((s) => s.classList.toggle('active', s.dataset.color.toLowerCase() === drawColor.toLowerCase()));
  });
}

drawSwatches.forEach((btn) => {
  btn.addEventListener('click', () => {
    drawColor = btn.dataset.color;
    if (drawColorPicker) drawColorPicker.value = drawColor;
    drawSwatches.forEach((s) => s.classList.remove('active'));
    btn.classList.add('active');
  });
});

drawSizeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    drawBrushSize = parseInt(btn.dataset.brush, 10) || 4;
    drawSizeBtns.forEach((b) => {
      b.classList.remove('active', 'btn-gold');
      b.classList.add('btn-ghost');
    });
    btn.classList.add('active', 'btn-gold');
    btn.classList.remove('btn-ghost');
  });
});

function renderSingleStroke(stroke) {
  if (!drawCtx || !stroke || stroke.points.length < 1) return;
  drawCtx.save();
  drawCtx.strokeStyle = stroke.color;
  drawCtx.lineWidth = stroke.size;
  drawCtx.lineCap = 'round';
  drawCtx.lineJoin = 'round';
  drawCtx.beginPath();
  drawCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i++) {
    drawCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
  }
  drawCtx.stroke();
  drawCtx.restore();
}

function redrawAllStrokes() {
  if (!drawCtx || !drawCanvas) return;
  drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
  drawStrokes.forEach(renderSingleStroke);
  if (currentStroke) renderSingleStroke(currentStroke);
}

if (undoDrawBtn) {
  undoDrawBtn.addEventListener('click', async () => {
    if (!drawStrokes.length) return;
    drawStrokes.pop();
    redrawAllStrokes();
    await broadcastTableEvent({ type: 'draw_sync_all', strokes: drawStrokes });
  });
}

if (clearDrawBtn) {
  clearDrawBtn.addEventListener('click', async () => {
    drawStrokes = [];
    currentStroke = null;
    redrawAllStrokes();
    await broadcastTableEvent({ type: 'draw_clear' });
  });
}

// =========================================================
// 16. TOKENS NO TABULEIRO (SELEÇÃO EM CAIXA & MOVER EM GRUPO)
// =========================================================
let isSelectingMarquee = false;
let marqueeStart = null;

vttBoard.addEventListener('mousedown', (e) => {
  const rect = vttBoard.getBoundingClientRect();
  const relX = Math.max(0, Math.min(rect.width - 1, e.clientX - rect.left));
  const relY = Math.max(0, Math.min(rect.height - 1, e.clientY - rect.top));

  // 1. Modo Régua: funciona de qualquer lugar, inclusive em cima de tokens
  if (isRulerActive) {
    const pt = snapPointToGridCenter(relX, relY);
    rulerDrawing = true;
    rulerStart = pt;
    rulerEnd = pt;
    drawRulerOverlay();
    return;
  }

  // 2. Modo Desenho Livre
  if (isDrawingActive) {
    currentStroke = { color: drawColor, size: drawBrushSize, points: [{ x: relX, y: relY }] };
    renderSingleStroke(currentStroke);
    return;
  }

  // 3. Seleção múltipla em caixa no espaço vazio do tabuleiro
  if (isTargeting || e.target.closest('.map-token')) return;

  isSelectingMarquee = true;
  marqueeStart = { x: relX, y: relY };
  if (selectionBox) {
    selectionBox.style.left = `${relX}px`;
    selectionBox.style.top = `${relY}px`;
    selectionBox.style.width = '0px';
    selectionBox.style.height = '0px';
    selectionBox.classList.remove('hidden');
  }
});

window.addEventListener('mousemove', (e) => {
  const rect = vttBoard.getBoundingClientRect();
  const relX = Math.max(0, Math.min(rect.width - 1, e.clientX - rect.left));
  const relY = Math.max(0, Math.min(rect.height - 1, e.clientY - rect.top));

  if (rulerDrawing && isRulerActive) {
    rulerEnd = snapPointToGridCenter(relX, relY);
    drawRulerOverlay();
    return;
  }

  if (currentStroke && isDrawingActive) {
    currentStroke.points.push({ x: relX, y: relY });
    redrawAllStrokes();
    return;
  }

  if (isSelectingMarquee && marqueeStart) {
    const minX = Math.min(marqueeStart.x, relX);
    const minY = Math.min(marqueeStart.y, relY);
    const width = Math.abs(relX - marqueeStart.x);
    const height = Math.abs(relY - marqueeStart.y);

    if (selectionBox) {
      selectionBox.style.left = `${minX}px`;
      selectionBox.style.top = `${minY}px`;
      selectionBox.style.width = `${width}px`;
      selectionBox.style.height = `${height}px`;
    }

    const isGM = selectedCampaign?.role === 'gm';
    selectedTokenIds.clear();
    vttTokens.forEach((tok) => {
      const canManage = isGM || !tok.owner_id || tok.owner_id === currentUser?.id;
      if (!canManage) return;
      const sizePx = (tok.grid_units || 1) * GRID_SIZE;
      const intersects =
        tok.x < minX + width &&
        tok.x + sizePx > minX &&
        tok.y < minY + height &&
        tok.y + sizePx > minY;
      if (intersects) selectedTokenIds.add(tok.id);
    });
    updateSelectionVisuals();
  }
});

window.addEventListener('mouseup', async () => {
  if (rulerDrawing) {
    rulerDrawing = false;
    if (rulerStart && rulerEnd && shareRulerCheck.checked) {
      await broadcastTableEvent({
        type: 'ruler_sync',
        shape: rulerShape,
        start: rulerStart,
        end: rulerEnd,
        author: selectedCampaign?.myCharName || userProfile.display_name || 'Jogador',
      });
    }
  }

  if (currentStroke) {
    const finished = currentStroke;
    currentStroke = null;
    if (finished.points.length > 1) {
      drawStrokes.push(finished);
      await broadcastTableEvent({ type: 'draw_stroke', stroke: finished });
    }
  }

  if (isSelectingMarquee) {
    isSelectingMarquee = false;
    if (selectionBox) {
      const w = parseFloat(selectionBox.style.width) || 0;
      const h = parseFloat(selectionBox.style.height) || 0;
      if (w < 5 && h < 5) {
        selectedTokenIds.clear();
        updateSelectionVisuals();
      }
      selectionBox.classList.add('hidden');
    }
    marqueeStart = null;
  }
});

function updateSelectionVisuals() {
  document.querySelectorAll('.map-token').forEach((el) => {
    el.classList.toggle('token-selected', selectedTokenIds.has(el.dataset.tokenId));
  });
}

function snapCoordinateToGrid(rawPx, gridUnits, maxBoardPx) {
  const tokenPx = gridUnits * GRID_SIZE;
  const maxAllowed = Math.max(0, Math.floor((maxBoardPx - tokenPx) / GRID_SIZE) * GRID_SIZE);
  const snapped = Math.round(rawPx / GRID_SIZE) * GRID_SIZE;
  return Math.max(0, Math.min(maxAllowed, snapped));
}

async function loadTokensFromDb() {
  if (!supabaseClient || !selectedCampaign) {
    renderTokens();
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_tokens')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('created_at', { ascending: true });

  vttTokens = (data || []).map((t) => {
    const units = Math.max(1, Math.min(4, parseInt(t.size, 10) || 1));
    return {
      ...t,
      grid_units: units,
      x: snapCoordinateToGrid(t.x || 0, units, vttBoard.clientWidth || 800),
      y: snapCoordinateToGrid(t.y || 0, units, vttBoard.clientHeight || 560),
    };
  });
  renderTokens();
}

addTokenBtn.addEventListener('click', async () => {
  const name = tokenNameInput.value.trim() || 'Aventureiro';
  const file = tokenFileInput.files[0];
  let imageUrl = null;

  if (file) {
    imageUrl = await uploadCampaignAssetFile(file, 'token');
  }

  await createTokenOnBoard(name, imageUrl);
  tokenNameInput.value = '';
  tokenFileInput.value = '';
});

async function createTokenOnBoard(name, imageUrl) {
  if (!selectedCampaign) return;

  const startX = snapCoordinateToGrid(GRID_SIZE * 2, 1, vttBoard.clientWidth || 800);
  const startY = snapCoordinateToGrid(GRID_SIZE * 2, 1, vttBoard.clientHeight || 560);

  const newToken = {
    campaign_id: selectedCampaign.id,
    name,
    image_url: imageUrl,
    x: startX,
    y: startY,
    grid_units: 1,
    conditions: [],
    owner_id: currentUser.id,
  };

  if (!supabaseClient) {
    vttTokens.push({ id: crypto.randomUUID(), ...newToken });
    renderTokens();
    return;
  }

  let { data, error } = await supabaseClient
    .from('campaign_tokens')
    .insert([{ ...newToken, size: 1 }])
    .select()
    .single();

  if (error) {
    const fallbackInsert = await supabaseClient
      .from('campaign_tokens')
      .insert([
        {
          campaign_id: selectedCampaign.id,
          name,
          image_url: imageUrl,
          x: startX,
          y: startY,
          conditions: [],
        },
      ])
      .select()
      .single();
    data = fallbackInsert.data;
    error = fallbackInsert.error;
  }

  if (error) {
    alert(`Erro ao adicionar token: ${error.message}`);
    return;
  }

  if (data) {
    vttTokens.push({
      ...data,
      grid_units: Math.max(1, Math.min(4, parseInt(data.size, 10) || 1)),
      owner_id: data.owner_id || currentUser.id,
    });
    renderTokens();
  }
}

function renderTokens() {
  tokensLayer.innerHTML = '';
  const isGM = selectedCampaign?.role === 'gm';

  vttTokens.forEach((token) => {
    const units = Math.max(1, Math.min(4, token.grid_units || 1));
    const sizePx = units * GRID_SIZE;
    const conditions = Array.isArray(token.conditions) ? token.conditions : [];
    const canManageToken = isGM || !token.owner_id || token.owner_id === currentUser.id;

    const el = document.createElement('div');
    el.className = 'map-token';
    el.dataset.tokenId = token.id;
    if (selectedTokenIds.has(token.id)) el.classList.add('token-selected');
    if (conditions.length > 0) el.classList.add('has-condition');
    if (conditions.includes('Invisível')) el.classList.add('cond-invisivel');
    if (conditions.includes('Petrificado')) el.classList.add('cond-petrificado');
    if (conditions.includes('Caído') || conditions.includes('Inconsciente')) el.classList.add('cond-caido');

    el.style.left = `${token.x}px`;
    el.style.top = `${token.y}px`;
    el.style.width = `${sizePx}px`;
    el.style.height = `${sizePx}px`;
    el.title = `${token.name} (${units}×${units} quad.)`;

    const avatar = document.createElement('div');
    avatar.className = 'token-avatar';
    if (token.image_url && !token.image_url.startsWith('blob:')) {
      const img = document.createElement('img');
      img.src = token.image_url;
      img.alt = token.name;
      avatar.appendChild(img);
    } else {
      avatar.textContent = token.name.slice(0, 2).toUpperCase();
    }
    el.appendChild(avatar);

    const sizeControls = document.createElement('div');
    sizeControls.className = 'token-size-controls';

    const shrinkBtn = document.createElement('button');
    shrinkBtn.type = 'button';
    shrinkBtn.className = 'token-size-btn';
    shrinkBtn.textContent = '-';
    shrinkBtn.title = 'Diminuir token (mín. 1×1)';
    shrinkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      resizeTokenGridUnits(token, -1);
    });

    const growBtn = document.createElement('button');
    growBtn.type = 'button';
    growBtn.className = 'token-size-btn';
    growBtn.textContent = '+';
    growBtn.title = 'Aumentar token (máx. 4×4)';
    growBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      resizeTokenGridUnits(token, +1);
    });

    sizeControls.appendChild(shrinkBtn);
    sizeControls.appendChild(growBtn);
    el.appendChild(sizeControls);

    if (canManageToken) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'token-del-btn';
      delBtn.textContent = 'X';
      delBtn.title = 'Remover token do mapa';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteToken(token.id);
      });
      el.appendChild(delBtn);
    }

    if (conditions.length > 0) {
      const condBox = document.createElement('div');
      condBox.className = 'token-conditions';
      conditions.forEach((cond) => {
        const pill = document.createElement('span');
        pill.className = 'condition-pill';
        pill.textContent = cond;
        pill.title = canManageToken ? 'Clique para remover esta condição' : cond;
        if (canManageToken) {
          pill.addEventListener('click', async (e) => {
            e.stopPropagation();
            await removeConditionFromToken(token.id, cond);
          });
        }
        condBox.appendChild(pill);
      });
      el.appendChild(condBox);
    }

    el.addEventListener('click', (e) => {
      if (isTargeting) {
        e.stopPropagation();
        openTargetModalForToken(token);
      }
    });

    enableGridSnappedDrag(el, token);
    tokensLayer.appendChild(el);
  });

  renderActiveConditionsManager();
}

async function resizeTokenGridUnits(token, delta) {
  const currentUnits = Math.max(1, Math.min(4, token.grid_units || 1));
  const nextUnits = Math.max(1, Math.min(4, currentUnits + delta));
  if (nextUnits === currentUnits) return;

  token.grid_units = nextUnits;
  token.x = snapCoordinateToGrid(token.x, nextUnits, vttBoard.clientWidth || 800);
  token.y = snapCoordinateToGrid(token.y, nextUnits, vttBoard.clientHeight || 560);
  renderTokens();

  if (supabaseClient) {
    await supabaseClient
      .from('campaign_tokens')
      .update({ x: token.x, y: token.y, size: nextUnits })
      .eq('id', token.id);
  }
}

function enableGridSnappedDrag(el, token) {
  let dragging = false;
  let moved = false;
  let offsetX = 0;
  let offsetY = 0;
  let groupStartPositions = new Map();

  el.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') || e.target.closest('.condition-pill')) return;
    if (isTargeting || isRulerActive || isDrawingActive) return;

    dragging = true;
    moved = false;
    el.classList.add('dragging-now');

    if (!selectedTokenIds.has(token.id)) {
      selectedTokenIds.clear();
      updateSelectionVisuals();
    }

    groupStartPositions.clear();
    const idsToMove = selectedTokenIds.size > 1 ? Array.from(selectedTokenIds) : [token.id];
    idsToMove.forEach((id) => {
      const t = vttTokens.find((item) => item.id === id);
      if (t) groupStartPositions.set(id, { x: t.x, y: t.y });
    });

    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    const units = Math.max(1, Math.min(4, token.grid_units || 1));
    gridSnapPreview.style.width = `${units * GRID_SIZE}px`;
    gridSnapPreview.style.height = `${units * GRID_SIZE}px`;
    gridSnapPreview.style.left = `${token.x}px`;
    gridSnapPreview.style.top = `${token.y}px`;
    gridSnapPreview.classList.remove('hidden');
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    moved = true;
    const boardRect = vttBoard.getBoundingClientRect();
    const units = Math.max(1, Math.min(4, token.grid_units || 1));
    const sizePx = units * GRID_SIZE;

    const rawX = Math.max(0, Math.min(boardRect.width - sizePx, e.clientX - boardRect.left - offsetX));
    const rawY = Math.max(0, Math.min(boardRect.height - sizePx, e.clientY - boardRect.top - offsetY));

    const anchorStart = groupStartPositions.get(token.id) || { x: token.x, y: token.y };
    const deltaX = rawX - anchorStart.x;
    const deltaY = rawY - anchorStart.y;

    groupStartPositions.forEach((startPos, id) => {
      const domEl = tokensLayer.querySelector(`[data-token-id="${id}"]`);
      if (domEl) {
        domEl.style.left = `${Math.max(0, startPos.x + deltaX)}px`;
        domEl.style.top = `${Math.max(0, startPos.y + deltaY)}px`;
      }
    });

    const snapX = snapCoordinateToGrid(rawX, units, boardRect.width);
    const snapY = snapCoordinateToGrid(rawY, units, boardRect.height);
    gridSnapPreview.style.left = `${snapX}px`;
    gridSnapPreview.style.top = `${snapY}px`;
  });

  window.addEventListener('mouseup', async () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('dragging-now');
    gridSnapPreview.classList.add('hidden');

    if (!moved) return;

    const boardRect = vttBoard.getBoundingClientRect();
    const anchorStart = groupStartPositions.get(token.id) || { x: token.x, y: token.y };
    const currentRawX = parseFloat(el.style.left) || 0;
    const currentRawY = parseFloat(el.style.top) || 0;
    const deltaX = currentRawX - anchorStart.x;
    const deltaY = currentRawY - anchorStart.y;

    for (const [id, startPos] of groupStartPositions.entries()) {
      const tok = vttTokens.find((t) => t.id === id);
      if (!tok) continue;
      const units = Math.max(1, Math.min(4, tok.grid_units || 1));
      tok.x = snapCoordinateToGrid(startPos.x + deltaX, units, boardRect.width);
      tok.y = snapCoordinateToGrid(startPos.y + deltaY, units, boardRect.height);

      const domEl = tokensLayer.querySelector(`[data-token-id="${id}"]`);
      if (domEl) {
        domEl.style.left = `${tok.x}px`;
        domEl.style.top = `${tok.y}px`;
      }

      if (supabaseClient) {
        await supabaseClient
          .from('campaign_tokens')
          .update({ x: tok.x, y: tok.y })
          .eq('id', tok.id);
      }
    }
  });
}

async function deleteToken(tokenId) {
  selectedTokenIds.delete(tokenId);
  vttTokens = vttTokens.filter((t) => t.id !== tokenId);
  renderTokens();
  if (supabaseClient) {
    await supabaseClient.from('campaign_tokens').delete().eq('id', tokenId);
  }
}

// =========================================================
// 17. UPLOAD DE MAPAS & GALERIA (LIMITE 30 IMAGENS)
// =========================================================
function setBoardMap(url) {
  vttMapImage.src = url;
  vttMapImage.classList.remove('hidden');
  emptyMapPlaceholder.classList.add('hidden');
}

uploadMapBtn.addEventListener('click', async () => {
  const file = mapFileInput.files[0];
  if (!file || !selectedCampaign) {
    alert('Selecione uma imagem de mapa primeiro.');
    return;
  }

  const url = await uploadCampaignAssetFile(file, 'map');
  if (!url) return;

  setBoardMap(url);
  selectedCampaign.map_url = url;
  mapFileInput.value = '';

  if (supabaseClient) {
    await supabaseClient.from('campaigns').update({ map_url: url }).eq('id', selectedCampaign.id);
  }
});

async function loadCampaignAssets() {
  if (!supabaseClient || !selectedCampaign) {
    updateAssetsQuotaUI(0);
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_assets')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('created_at', { ascending: false });

  campaignAssetsCache = data || [];
  updateAssetsQuotaUI(campaignAssetsCache.length);
  renderCampaignGallery();
}

function updateAssetsQuotaUI(count) {
  const pct = Math.min(100, Math.round((count / MAX_CAMPAIGN_IMAGES) * 100));
  assetQuotaMini.textContent = `${count}/${MAX_CAMPAIGN_IMAGES} imgs`;
  document.getElementById('galleryCountTab').textContent = count;
  document.getElementById('galleryQuotaLabel').textContent = `${count} / ${MAX_CAMPAIGN_IMAGES} imagens`;
  document.getElementById('galleryQuotaFill').style.width = `${pct}%`;

  const locked = count >= MAX_CAMPAIGN_IMAGES;
  document.getElementById('galleryLockWarning').classList.toggle('hidden', !locked);
  uploadMapBtn.disabled = locked;
  document.getElementById('galleryUploadBtn').disabled = locked;
}

function renderCampaignGallery() {
  const grid = document.getElementById('campaignGalleryGrid');
  const isGM = selectedCampaign?.role === 'gm';

  if (!campaignAssetsCache.length) {
    grid.innerHTML = `<span class="perch-hint">Nenhuma imagem enviada ainda nesta campanha.</span>`;
    return;
  }

  grid.innerHTML = campaignAssetsCache
    .map(
      (asset) => `
      <div class="gallery-card">
        <img src="${escapeHtml(asset.url)}" alt="Asset" />
        <div class="gallery-card-actions">
          ${
            isGM
              ? `<button type="button" class="pixel-btn btn-gold" onclick="projectGalleryMap('${escapeHtml(asset.url)}')">Projetar</button>
                 <button type="button" class="pixel-btn btn-crimson" onclick="deleteCampaignAsset('${asset.id}', '${escapeHtml(asset.storage_path || '')}')">🗑</button>`
              : `<span class="tool-tip">${escapeHtml(asset.asset_type || 'imagem')}</span>`
          }
        </div>
      </div>
    `
    )
    .join('');
}

window.projectGalleryMap = async function (url) {
  if (!selectedCampaign) return;
  setBoardMap(url);
  selectedCampaign.map_url = url;
  if (supabaseClient) {
    await supabaseClient.from('campaigns').update({ map_url: url }).eq('id', selectedCampaign.id);
  }
  mesaMenuModal.classList.add('hidden');
};

window.deleteCampaignAsset = async function (assetId, storagePath) {
  if (!confirm('Apagar esta imagem da campanha?')) return;
  if (supabaseClient) {
    if (storagePath) {
      await supabaseClient.storage.from('rpg-assets').remove([storagePath]);
    }
    await supabaseClient.from('campaign_assets').delete().eq('id', assetId);
    await loadCampaignAssets();
  }
};

document.getElementById('galleryUploadBtn').addEventListener('click', async () => {
  const input = document.getElementById('galleryNewImageInput');
  const file = input.files[0];
  if (!file) return;
  await uploadCampaignAssetFile(file, 'gallery');
  input.value = '';
});

async function uploadGenericFile(file, folder) {
  if (!supabaseClient) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split('.').pop() || 'png';
  const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;

  const { error } = await supabaseClient.storage
    .from('rpg-assets')
    .upload(filePath, file, { upsert: true });

  if (error) {
    alert(`Erro no envio da imagem: ${error.message}`);
    return null;
  }

  const { data } = supabaseClient.storage.from('rpg-assets').getPublicUrl(filePath);
  return data.publicUrl;
}

async function uploadCampaignAssetFile(file, assetType) {
  if (!selectedCampaign) return null;

  if (campaignAssetsCache.length >= MAX_CAMPAIGN_IMAGES) {
    alert(`Limite de ${MAX_CAMPAIGN_IMAGES} imagens atingido nesta campanha! Apague alguma imagem no painel Mesa.`);
    return null;
  }

  if (!supabaseClient) {
    return uploadGenericFile(file, 'local');
  }

  const ext = file.name.split('.').pop() || 'png';
  const storagePath = `campaigns/${selectedCampaign.id}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;

  const { error } = await supabaseClient.storage
    .from('rpg-assets')
    .upload(storagePath, file, { upsert: true });

  if (error) {
    alert(`Erro ao enviar imagem: ${error.message}`);
    return null;
  }

  const { data } = supabaseClient.storage.from('rpg-assets').getPublicUrl(storagePath);
  const publicUrl = data.publicUrl;

  await supabaseClient.from('campaign_assets').insert([
    {
      campaign_id: selectedCampaign.id,
      uploaded_by: currentUser.id,
      asset_type: assetType,
      url: publicUrl,
      storage_path: storagePath,
    },
  ]);

  await loadCampaignAssets();
  return publicUrl;
}

// =========================================================
// 18. PAINEL "MESA" (JOGADORES, APROVAÇÕES, GALERIA, HISTÓRICO)
// =========================================================
const mesaMenuModal = document.getElementById('mesaMenuModal');
const closeMesaMenuBtn = document.getElementById('closeMesaMenuBtn');
const inviteLinkText = document.getElementById('inviteLinkText');
const copyInviteLinkBtn = document.getElementById('copyInviteLinkBtn');

openMesaMenuBtn.addEventListener('click', async () => {
  if (!selectedCampaign) return;
  inviteLinkText.textContent = buildInviteLink(selectedCampaign.invite_code);
  mesaMenuModal.classList.remove('hidden');
  await loadCampaignMembers();
  await loadCampaignAssets();
  await loadGrimoireHistory();
});

closeMesaMenuBtn.addEventListener('click', () => mesaMenuModal.classList.add('hidden'));
copyInviteLinkBtn.addEventListener('click', () => {
  if (selectedCampaign) copyTextLink(selectedCampaign.invite_code);
});

document.querySelectorAll('[data-mesatab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.mesatab;
    document.querySelectorAll('[data-mesatab]').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('mesaTabPlayers').classList.toggle('hidden', tab !== 'players');
    document.getElementById('mesaTabGallery').classList.toggle('hidden', tab !== 'gallery');
    document.getElementById('mesaTabGrimoireHistory').classList.toggle('hidden', tab !== 'grimoireHistory');
  });
});

async function loadCampaignMembers() {
  if (!supabaseClient || !selectedCampaign) {
    topPlayersStrip.innerHTML = `
      <div class="player-chip-slot is-gm">
        <div class="player-chip-avatar">GM</div>
        <span class="player-chip-name">${escapeHtml(userProfile.display_name)}</span>
      </div>
    `;
    return;
  }

  // Sincroniza sua linha na campanha com o perfil atual se não estiver usando ficha de personagem
  if (currentUser && userProfile) {
    await supabaseClient
      .from('campaign_members')
      .update({
        character_name: userProfile.display_name,
        avatar_url: userProfile.avatar_url,
      })
      .eq('campaign_id', selectedCampaign.id)
      .eq('user_id', currentUser.id)
      .is('character_id', null);
  }

  const { data } = await supabaseClient
    .from('campaign_members')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('joined_at', { ascending: true });

  campaignMembersCache = data || [];
  const approved = campaignMembersCache.filter((m) => m.status === 'approved').slice(0, 10);
  const pending = campaignMembersCache.filter((m) => m.status === 'pending');

  const isGM = selectedCampaign.role === 'gm';
  pendingBadgeDot.classList.toggle('hidden', !(isGM && pending.length > 0));

  topPlayersStrip.innerHTML = approved
    .map((m) => {
      const isMe = m.user_id === currentUser?.id && !m.character_id;
      const displayName = (isMe ? userProfile.display_name : m.character_name) || 'Aventureiro';
      const avatarUrl = isMe ? userProfile.avatar_url : m.avatar_url;
      return `
        <div class="player-chip-slot ${m.role === 'gm' ? 'is-gm' : ''}">
          <div class="player-chip-avatar">
            ${
              avatarUrl && !avatarUrl.startsWith('blob:')
                ? `<img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(displayName)}" />`
                : escapeHtml(displayName.slice(0, 2).toUpperCase())
            }
          </div>
          <span class="player-chip-name">${escapeHtml(displayName)}</span>
        </div>
      `;
    })
    .join('');

  const pendingSection = document.getElementById('pendingRequestsSection');
  const pendingList = document.getElementById('pendingPlayersList');
  const approvedList = document.getElementById('approvedPlayersList');

  if (isGM && pending.length > 0) {
    pendingSection.classList.remove('hidden');
    pendingList.innerHTML = pending
      .map(
        (m) => `
        <div class="hub-item-card">
          <div>
            <strong class="hub-item-title">${escapeHtml(m.character_name || 'Aventureiro')}</strong>
            <span class="hub-item-meta">Solicitando vaga na mesa</span>
          </div>
          <div class="hub-item-actions">
            <button type="button" class="pixel-btn btn-gold" onclick="decideMemberRequest('${m.id}', 'approved')">✔ Aprovar</button>
            <button type="button" class="pixel-btn btn-crimson" onclick="decideMemberRequest('${m.id}', 'rejected')">✖ Recusar</button>
          </div>
        </div>
      `
      )
      .join('');
  } else {
    pendingSection.classList.add('hidden');
  }

  approvedList.innerHTML = approved
    .map((m) => {
      const isMe = m.user_id === currentUser?.id && !m.character_id;
      const displayName = (isMe ? userProfile.display_name : m.character_name) || 'Aventureiro';
      const avatarUrl = isMe ? userProfile.avatar_url : m.avatar_url;
      return `
      <div class="hub-item-card">
        <div class="hub-item-info">
          <div class="hub-thumb">
            ${
              avatarUrl && !avatarUrl.startsWith('blob:')
                ? `<img src="${escapeHtml(avatarUrl)}" alt="" />`
                : escapeHtml(displayName.slice(0, 2).toUpperCase())
            }
          </div>
          <div>
            <strong class="hub-item-title">${escapeHtml(displayName)}</strong>
            <span class="hub-item-meta">${m.role === 'gm' ? 'Mestre da Mesa' : 'Aventureiro Autorizado'}</span>
          </div>
        </div>
        ${
          isGM && m.role !== 'gm'
            ? `<button type="button" class="pixel-btn btn-crimson" onclick="decideMemberRequest('${m.id}', 'rejected')">Remover</button>`
            : ''
        }
      </div>
    `;
    })
    .join('');
}

window.decideMemberRequest = async function (memberId, decision) {
  if (!supabaseClient) return;
  if (decision === 'rejected') {
    await supabaseClient.from('campaign_members').delete().eq('id', memberId);
  } else {
    await supabaseClient.from('campaign_members').update({ status: 'approved' }).eq('id', memberId);
  }
  await loadCampaignMembers();
};

// =========================================================
// 19. DADOS, CHAT & REALTIME
// =========================================================
document.querySelectorAll('.die-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const sides = parseInt(btn.dataset.die, 10);
    const roll = Math.floor(Math.random() * sides) + 1;
    const author = selectedCampaign?.myCharName || userProfile.display_name || 'Aventureiro';
    const msg = `🎲 ${author} rolou 1d${sides}: ${roll}${roll === sides ? ' (CRÍTICO!)' : ''}`;
    appendLog(msg);
    await broadcastTableEvent({ type: 'chat', text: msg });
  });
});

tableChatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = tableChatInput.value.trim();
  if (!raw) return;
  const author = selectedCampaign?.myCharName || userProfile.display_name || 'Aventureiro';
  const msg = `${author}: ${raw}`;
  tableChatInput.value = '';
  appendLog(msg);
  await broadcastTableEvent({ type: 'chat', text: msg });
});

clearChatBtn.addEventListener('click', () => {
  diceLogList.innerHTML = `<div class="log-entry">Chat limpo localmente.</div>`;
});

function appendLog(text, isStatus = false) {
  const div = document.createElement('div');
  div.className = `log-entry ${isStatus ? 'status-log' : ''}`;
  div.textContent = text;
  diceLogList.appendChild(div);
  diceLogList.scrollTop = diceLogList.scrollHeight;
}

async function broadcastTableEvent(payload) {
  if (!supabaseClient || !selectedCampaign) return;
  await supabaseClient.from('table_events').insert([
    {
      campaign_id: selectedCampaign.id,
      event_type: payload.type,
      payload,
    },
  ]);
}

function subscribeRealtimeTable(campaignId) {
  if (!supabaseClient) return;
  if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);

  realtimeChannel = supabaseClient
    .channel(`vtt-room-${campaignId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'campaigns', filter: `id=eq.${campaignId}` },
      (payload) => {
        if (payload.new?.map_url) {
          setBoardMap(payload.new.map_url);
        }
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_tokens', filter: `campaign_id=eq.${campaignId}` },
      async () => {
        await loadTokensFromDb();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_members', filter: `campaign_id=eq.${campaignId}` },
      async () => {
        await loadCampaignMembers();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_assets', filter: `campaign_id=eq.${campaignId}` },
      async () => {
        await loadCampaignAssets();
      }
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'table_events', filter: `campaign_id=eq.${campaignId}` },
      (payload) => {
        const ev = payload.new?.payload;
        if (!ev) return;

        if (ev.type === 'chat') {
          const author = selectedCampaign?.myCharName || userProfile.display_name || 'Aventureiro';
          if (!ev.text.startsWith(`${author}:`) && !ev.text.startsWith(`🎲 ${author} `)) {
            appendLog(ev.text);
          }
        } else if (ev.type === 'save_request') {
          if (ev.senderUserId !== currentUser.id) {
            appendLog(`🎯 ${ev.senderName} lançou [${ev.effectName}] em ${ev.targetTokenName} (CD ${ev.dc}).`, true);
          }
          if (ev.targetOwnerId === currentUser.id && ev.senderUserId !== currentUser.id) {
            openIncomingSaveModal(ev);
          }
        } else if (ev.type === 'save_result') {
          const ef = getEffectById(ev.effectId);
          const tok = vttTokens.find((t) => t.id === ev.tokenId);
          if (tok) triggerTokenVfx(tok, ev.effectId);
          showGlobalAlert(
            ef.icon,
            `${ev.tokenName.toUpperCase()} — ${ev.passed ? 'RESISTIU!' : ev.effectName.toUpperCase()}`,
            ev.summary
          );
          appendLog(`🎲 ${ev.summary}`, !ev.passed);
        } else if (ev.type === 'ruler_sync') {
          drawRulerOverlay(ev);
        } else if (ev.type === 'ruler_clear') {
          rCtx.clearRect(0, 0, rulerCanvas.width, rulerCanvas.height);
        } else if (ev.type === 'draw_stroke' && ev.stroke) {
          drawStrokes.push(ev.stroke);
          renderSingleStroke(ev.stroke);
        } else if (ev.type === 'draw_sync_all' && Array.isArray(ev.strokes)) {
          drawStrokes = ev.strokes;
          redrawAllStrokes();
        } else if (ev.type === 'draw_clear') {
          drawStrokes = [];
          redrawAllStrokes();
        }
      }
    )
    .subscribe();
}

// =========================================================
// 20. GRIMÓRIO DO MESTRE (200 PÁGINAS)
// =========================================================
const grimoireModal = document.getElementById('grimoireModal');
const closeGrimoireBtn = document.getElementById('closeGrimoireBtn');
const prevGrimoireBtn = document.getElementById('prevGrimoireBtn');
const nextGrimoireBtn = document.getElementById('nextGrimoireBtn');
const grimoirePageInput = document.getElementById('grimoirePageInput');
const grimoireTitleInput = document.getElementById('grimoireTitleInput');
const grimoireContentInput = document.getElementById('grimoireContentInput');
const grimoireCharCount = document.getElementById('grimoireCharCount');
const grimoireSaveStatus = document.getElementById('grimoireSaveStatus');
const saveGrimoireBtn = document.getElementById('saveGrimoireBtn');

let currentGrimoirePage = 1;

openGrimoireBtn.addEventListener('click', async () => {
  grimoireModal.classList.remove('hidden');
  await loadGrimoirePage(currentGrimoirePage);
});

closeGrimoireBtn.addEventListener('click', () => grimoireModal.classList.add('hidden'));

grimoireContentInput.addEventListener('input', () => {
  grimoireCharCount.textContent = `${grimoireContentInput.value.length} / 500 caracteres`;
  grimoireSaveStatus.textContent = 'Não salvo';
});

prevGrimoireBtn.addEventListener('click', async () => {
  if (currentGrimoirePage > 1) {
    await loadGrimoirePage(currentGrimoirePage - 1);
  }
});

nextGrimoireBtn.addEventListener('click', async () => {
  if (currentGrimoirePage < 200) {
    await loadGrimoirePage(currentGrimoirePage + 1);
  }
});

grimoirePageInput.addEventListener('change', async () => {
  const p = Math.max(1, Math.min(200, parseInt(grimoirePageInput.value, 10) || 1));
  await loadGrimoirePage(p);
});

async function loadGrimoirePage(pageNum) {
  currentGrimoirePage = pageNum;
  grimoirePageInput.value = pageNum;
  grimoireSaveStatus.textContent = 'Carregando...';

  if (!supabaseClient || !selectedCampaign) {
    const key = `rp_grimoire_${selectedCampaign?.id || 'local'}_${pageNum}`;
    const saved = JSON.parse(localStorage.getItem(key) || '{"title":"","content":""}');
    grimoireTitleInput.value = saved.title || '';
    grimoireContentInput.value = saved.content || '';
    grimoireCharCount.textContent = `${grimoireContentInput.value.length} / 500 caracteres`;
    grimoireSaveStatus.textContent = 'Pronto';
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_grimoire')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .eq('page_number', pageNum)
    .maybeSingle();

  grimoireTitleInput.value = data?.title || '';
  grimoireContentInput.value = data?.content || '';
  grimoireCharCount.textContent = `${grimoireContentInput.value.length} / 500 caracteres`;
  grimoireSaveStatus.textContent = data ? 'Salvo' : 'Página em branco';
}

saveGrimoireBtn.addEventListener('click', async () => {
  if (!selectedCampaign) return;
  const title = grimoireTitleInput.value.trim();
  const content = grimoireContentInput.value.slice(0, 500);
  grimoireSaveStatus.textContent = 'Salvando...';

  if (!supabaseClient) {
    const key = `rp_grimoire_${selectedCampaign.id}_${currentGrimoirePage}`;
    localStorage.setItem(key, JSON.stringify({ title, content }));
    grimoireSaveStatus.textContent = 'Salvo!';
    return;
  }

  const { error } = await supabaseClient.from('campaign_grimoire').upsert(
    [
      {
        campaign_id: selectedCampaign.id,
        page_number: currentGrimoirePage,
        title,
        content,
        updated_at: new Date().toISOString(),
      },
    ],
    { onConflict: 'campaign_id,page_number' }
  );

  grimoireSaveStatus.textContent = error ? `Erro: ${error.message}` : 'Salvo!';
});

async function loadGrimoireHistory() {
  const listEl = document.getElementById('grimoireHistoryList');
  if (!supabaseClient || !selectedCampaign) {
    listEl.innerHTML = `<span class="perch-hint">Salve páginas no Grimório para vê-las aqui.</span>`;
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_grimoire')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('page_number', { ascending: true });

  const pages = (data || []).filter((p) => p.title || p.content);
  if (!pages.length) {
    listEl.innerHTML = `<span class="perch-hint">Nenhuma página escrita no Grimório ainda.</span>`;
    return;
  }

  listEl.innerHTML = pages
    .map(
      (p) => `
      <div class="hub-item-card">
        <div>
          <strong class="hub-item-title">Página ${p.page_number}${p.title ? ` — ${escapeHtml(p.title)}` : ''}</strong>
          <span class="hub-item-meta">${escapeHtml((p.content || '').slice(0, 75))}...</span>
        </div>
        <button type="button" class="pixel-btn btn-gold" onclick="openGrimoireAtPage(${p.page_number})">Abrir</button>
      </div>
    `
    )
    .join('');
}

window.openGrimoireAtPage = async function (pageNum) {
  mesaMenuModal.classList.add('hidden');
  grimoireModal.classList.remove('hidden');
  await loadGrimoirePage(pageNum);
};

// =========================================================
// 21. UTILITÁRIOS & SESSÃO INICIAL
// =========================================================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

(async function initSession() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  if (data?.session?.user) {
    await showProfileHub(data.session.user);
  }
})();