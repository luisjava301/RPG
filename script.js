// =========================================================
// 0. CONFIGURAÇÃO DO SUPABASE (COLE SUAS 2 CHAVES AQUI)
// =========================================================
const RAW_SUPABASE_URL = 'https://gcfhytakhwwjgquhqtzi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_7SkmcdhYGzYCDEzcpqQL_w_Kh-G5HDn';

const SUPABASE_URL = RAW_SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '');
const MAX_CAMPAIGN_IMAGES = 30;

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
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const target = el.dataset.nav;
    goToLandingSection(target);
  });
});

logoHomeBtn.addEventListener('click', () => goToLandingSection('home'));

function updateNavHighlightOnScroll() {
  if (mainEl.classList.contains('hidden')) return;
  const scrollPos = window.scrollY + 240;
  const sections = ['home', 'sobre', 'contato'];
  let current = 'home';

  for (const id of sections) {
    const sec = document.getElementById(id);
    if (sec && scrollPos >= sec.offsetTop) {
      current = id;
    }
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
const worldCanvas = document.getElementById('worldCanvas');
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
    wCtx.fillStyle = idx % 2 === 0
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
    text: 'Crie seus personagens no seu perfil antes da sessão. Ao entrar na campanha do Mestre, aguarde sua aprovação na guilda e posicione seu herói no mapa em tempo real.',
    art: 'map',
  },
  {
    chapter: 'CAPÍTULO II • PÁGINA 2 DE 3',
    title: 'Mira, Testes de CD e Status',
    text: 'Mire em qualquer token para lançar veneno, fogo ou magias. Se o alvo falhar no teste de resistência contra a CD, o status aparece na tela para toda a mesa com aura pixelada.',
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

const mainHeader = document.getElementById('mainHeader');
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
// 8. PERFIL DO JOGADOR (NOME E FOTO PERMANENTE)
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

saveProfileBtn.addEventListener('click', async () => {
  const newName = profileDisplayNameInput.value.trim() || 'Aventureiro';
  userProfile.display_name = newName;
  renderProfileHeader();

  if (!supabaseClient) {
    localStorage.setItem('rp_profile', JSON.stringify(userProfile));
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
    localStorage.setItem('rp_profile', JSON.stringify(userProfile));
    return;
  }

  await supabaseClient.from('profiles').upsert([
    {
      id: currentUser.id,
      display_name: userProfile.display_name,
      avatar_url: url,
      updated_at: new Date().toISOString(),
    },
  ]);
});

// =========================================================
// 9. PERSONAGENS (CRIAR, EDITAR E APAGAR)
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
            ${ch.avatar_url && !ch.avatar_url.startsWith('blob:') ? `<img src="${escapeHtml(ch.avatar_url)}" alt="${escapeHtml(ch.name)}" />` : escapeHtml(ch.name.slice(0, 2).toUpperCase())}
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
// 10. CAMPANHAS (CRIAR, EDITAR, APAGAR, ENTRAR POR CÓDIGO)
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
// 11. TABULEIRO TÁTICO VTT
// =========================================================
const vttWorkspace = document.getElementById('vttWorkspace');
const vttRoleTag = document.getElementById('vttRoleTag');
const vttCampaignName = document.getElementById('vttCampaignName');
const vttCodeDisplay = document.getElementById('vttCodeDisplay');
const topPlayersStrip = document.getElementById('topPlayersStrip');

const openMesaMenuBtn = document.getElementById('openMesaMenuBtn');
const pendingBadgeDot = document.getElementById('pendingBadgeDot');
const gmDockGroup = document.getElementById('gmDockGroup');
const openGrimoireBtn = document.getElementById('openGrimoireBtn');
const leaveTableBtn = document.getElementById('leaveTableBtn');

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

const targetModeBtn = document.getElementById('targetModeBtn');
const targetModal = document.getElementById('targetModal');
const closeTargetModalBtn = document.getElementById('closeTargetModalBtn');
const targetEffectForm = document.getElementById('targetEffectForm');
const targetTokenNameEl = document.getElementById('targetTokenName');

const saveCheckModal = document.getElementById('saveCheckModal');
const saveCheckTitle = document.getElementById('saveCheckTitle');
const saveCheckDesc = document.getElementById('saveCheckDesc');
const saveModInput = document.getElementById('saveModInput');
const rollSaveBtn = document.getElementById('rollSaveBtn');

const globalAlertBanner = document.getElementById('globalAlertBanner');
const globalAlertTitle = document.getElementById('globalAlertTitle');
const globalAlertSub = document.getElementById('globalAlertSub');
const diceLogList = document.getElementById('diceLogList');
const clearChatBtn = document.getElementById('clearChatBtn');
const tableChatForm = document.getElementById('tableChatForm');
const tableChatInput = document.getElementById('tableChatInput');

let vttTokens = [];
let campaignMembersCache = [];
let campaignAssetsCache = [];
let realtimeChannel = null;
let isTargeting = false;
let targetedToken = null;
let pendingSavePayload = null;
let alertTimeout = null;

leaveTableBtn.addEventListener('click', async () => {
  if (realtimeChannel && supabaseClient) {
    await supabaseClient.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  await showProfileHub(currentUser);
});

vttCodeDisplay.addEventListener('click', () => {
  if (selectedCampaign) copyTextLink(selectedCampaign.invite_code);
});

async function openVttTable(campaign) {
  const isGM = campaign.role === 'gm';

  if (supabaseClient && currentUser && userProfile.avatar_url && !userProfile.avatar_url.startsWith('blob:')) {
    await supabaseClient
      .from('campaign_members')
      .update({ avatar_url: userProfile.avatar_url })
      .eq('campaign_id', campaign.id)
      .eq('user_id', currentUser.id);
  }

  profileHub.classList.add('hidden');
  mainHeader.classList.add('hidden');
  worldCanvas.classList.add('hidden');
  floatingD20.classList.add('hidden');
  vttWorkspace.classList.remove('hidden');

  vttRoleTag.textContent = isGM ? 'MESTRE' : 'JOGADOR';
  vttCampaignName.textContent = campaign.name;
  vttCodeDisplay.textContent = `CÓDIGO: ${campaign.invite_code}`;

  gmMapBox.classList.toggle('hidden', !isGM);
  gmDockGroup.classList.toggle('hidden', !isGM);

  renderQuickSpawnCharacters();
  setBoardMap(campaign.active_map_url || null);

  await Promise.all([
    loadTokensFromDb(),
    loadCampaignMembers(),
    loadCampaignAssets(),
  ]);

  subscribeRealtimeTable(campaign.id);
}

function renderQuickSpawnCharacters() {
  if (!userCharacters.length) {
    quickSpawnCharsList.innerHTML = `<span class="tool-tip">Crie heróis no Perfil para invocá-los em 1 clique.</span>`;
    return;
  }

  quickSpawnCharsList.innerHTML = userCharacters
    .map(
      (ch) => `
      <div class="quick-char-row">
        <span>${escapeHtml(ch.name)}</span>
        <button type="button" class="pixel-btn btn-gold" style="padding: 4px 7px; font-size: 7px;" onclick="spawnPrebuiltChar('${ch.id}')">
          + Mapa
        </button>
      </div>
    `
    )
    .join('');
}

window.spawnPrebuiltChar = async function (charId) {
  const ch = userCharacters.find((c) => c.id === charId);
  if (!ch) return;
  await createTokenOnBoard(ch.name, ch.avatar_url || null);
};

function setBoardMap(url) {
  if (url) {
    vttMapImage.src = url;
    vttMapImage.classList.remove('hidden');
    emptyMapPlaceholder.classList.add('hidden');
  } else {
    vttMapImage.classList.add('hidden');
    emptyMapPlaceholder.classList.remove('hidden');
  }
}

async function uploadGenericFile(file, prefixPath) {
  if (!file) return null;
  if (!supabaseClient) return URL.createObjectURL(file);

  const ext = file.name.split('.').pop() || 'png';
  const filePath = `${prefixPath}/${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;

  const { error } = await supabaseClient.storage
    .from('rpg-assets')
    .upload(filePath, file, { upsert: false });

  if (error) {
    alert(`Erro ao enviar imagem para a nuvem: ${error.message}`);
    return null;
  }

  const { data } = supabaseClient.storage.from('rpg-assets').getPublicUrl(filePath);
  return data.publicUrl;
}

async function uploadCampaignAsset(file, assetType = 'map') {
  if (!file) return null;

  if (campaignAssetsCache.length >= MAX_CAMPAIGN_IMAGES) {
    alert(`Limite de ${MAX_CAMPAIGN_IMAGES} imagens por campanha atingido! Apague alguma imagem no menu Mesa para liberar espaço.`);
    return null;
  }

  if (!supabaseClient) {
    const localUrl = URL.createObjectURL(file);
    campaignAssetsCache.unshift({
      id: crypto.randomUUID(),
      file_name: file.name,
      public_url: localUrl,
      asset_type: assetType,
    });
    updateAssetsQuotaUI();
    return localUrl;
  }

  const ext = file.name.split('.').pop() || 'png';
  const filePath = `${selectedCampaign.id}/${assetType}_${Date.now()}.${ext}`;

  const { error } = await supabaseClient.storage
    .from('rpg-assets')
    .upload(filePath, file, { upsert: false });

  if (error) {
    alert(`Erro ao enviar imagem: ${error.message}`);
    return null;
  }

  const { data } = supabaseClient.storage.from('rpg-assets').getPublicUrl(filePath);
  const publicUrl = data.publicUrl;

  await supabaseClient.from('campaign_assets').insert([
    {
      campaign_id: selectedCampaign.id,
      uploaded_by: currentUser.id,
      asset_type: assetType,
      file_name: file.name,
      file_path: filePath,
      public_url: publicUrl,
    },
  ]);

  await loadCampaignAssets();
  return publicUrl;
}

uploadMapBtn.addEventListener('click', async () => {
  const file = mapFileInput.files[0];
  if (!file) {
    alert('Selecione uma imagem de mapa primeiro.');
    return;
  }
  uploadMapBtn.disabled = true;
  uploadMapBtn.textContent = 'Enviando...';

  const mapUrl = await uploadCampaignAsset(file, 'map');
  if (mapUrl) {
    setBoardMap(mapUrl);
    if (supabaseClient) {
      await supabaseClient
        .from('campaigns')
        .update({ active_map_url: mapUrl })
        .eq('id', selectedCampaign.id);
    }
    appendTableLog('🗺 O Mestre projetou um novo mapa na mesa!');
  }

  uploadMapBtn.disabled = false;
  uploadMapBtn.textContent = 'Projetar Mapa';
  mapFileInput.value = '';
});

addTokenBtn.addEventListener('click', async () => {
  const name = tokenNameInput.value.trim() || selectedCampaign.myCharName || 'Herói';
  const file = tokenFileInput.files[0];
  addTokenBtn.disabled = true;

  const image_url = file ? await uploadCampaignAsset(file, 'token') : null;
  await createTokenOnBoard(name, image_url);

  tokenNameInput.value = '';
  tokenFileInput.value = '';
  addTokenBtn.disabled = false;
});

async function createTokenOnBoard(name, image_url) {
  const newToken = {
    campaign_id: selectedCampaign.id,
    owner_id: currentUser.id,
    name,
    image_url,
    token_type: selectedCampaign.role === 'gm' ? 'npc' : 'player',
    x: 24 + Math.floor(Math.random() * 48),
    y: 24 + Math.floor(Math.random() * 48),
    conditions: [],
  };

  if (!supabaseClient) {
    vttTokens.push({ id: crypto.randomUUID(), ...newToken });
    renderTokens();
    return;
  }

  const { data, error } = await supabaseClient
    .from('campaign_tokens')
    .insert([newToken])
    .select()
    .single();

  if (error) {
    alert(`Erro ao criar token: ${error.message}`);
  } else if (data && !vttTokens.some((t) => t.id === data.id)) {
    vttTokens.push(data);
    renderTokens();
  }
}

async function loadTokensFromDb() {
  if (!supabaseClient) {
    renderTokens();
    return;
  }
  const { data } = await supabaseClient
    .from('campaign_tokens')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('created_at', { ascending: true });

  vttTokens = data || [];
  renderTokens();
}

function renderTokens() {
  const isGM = selectedCampaign?.role === 'gm';
  tokensLayer.innerHTML = '';

  vttTokens.forEach((token) => {
    const el = document.createElement('div');
    el.className = 'map-token';
    if (token.conditions && token.conditions.length > 0) el.classList.add('has-condition');
    el.style.left = `${token.x}%`;
    el.style.top = `${token.y}%`;

    const condHtml = (token.conditions || [])
      .map((c) => `<span class="condition-pill">${escapeHtml(c)}</span>`)
      .join('');

    el.innerHTML = `
      ${isGM ? `<button type="button" class="token-del-btn" title="Remover token">X</button>` : ''}
      <div class="token-avatar">
        ${token.image_url ? `<img src="${escapeHtml(token.image_url)}" alt="${escapeHtml(token.name)}" />` : escapeHtml(token.name.slice(0, 2).toUpperCase())}
      </div>
      <div class="token-nameplate">${escapeHtml(token.name)}</div>
      <div class="token-conditions">${condHtml}</div>
    `;

    if (isGM) {
      el.querySelector('.token-del-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        vttTokens = vttTokens.filter((t) => t.id !== token.id);
        renderTokens();
        if (supabaseClient) {
          await supabaseClient.from('campaign_tokens').delete().eq('id', token.id);
        }
      });
    }

    el.addEventListener('click', (e) => {
      if (!isTargeting) return;
      e.stopPropagation();
      toggleTargetingMode(false);
      targetedToken = token;
      targetTokenNameEl.textContent = token.name;
      targetModal.classList.remove('hidden');
    });

    setupTokenDrag(el, token);
    tokensLayer.appendChild(el);
  });
}

function setupTokenDrag(el, token) {
  let dragging = false;

  el.addEventListener('pointerdown', (e) => {
    if (isTargeting || e.target.classList.contains('token-del-btn')) return;
    dragging = true;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = vttBoard.getBoundingClientRect();
    const pctX = Math.min(97, Math.max(3, ((e.clientX - rect.left) / rect.width) * 100));
    const pctY = Math.min(96, Math.max(4, ((e.clientY - rect.top) / rect.height) * 100));
    token.x = Number(pctX.toFixed(2));
    token.y = Number(pctY.toFixed(2));
    el.style.left = `${token.x}%`;
    el.style.top = `${token.y}%`;
  });

  el.addEventListener('pointerup', async () => {
    if (!dragging) return;
    dragging = false;
    if (supabaseClient) {
      await supabaseClient
        .from('campaign_tokens')
        .update({ x: token.x, y: token.y })
        .eq('id', token.id);
    }
  });
}

// =========================================================
// 12. BARRA DE 10 JOGADORES & MODAL "MESA"
// =========================================================
const mesaMenuModal = document.getElementById('mesaMenuModal');
const closeMesaMenuBtn = document.getElementById('closeMesaMenuBtn');
const inviteLinkText = document.getElementById('inviteLinkText');
const copyInviteLinkBtn = document.getElementById('copyInviteLinkBtn');
const pendingRequestsSection = document.getElementById('pendingRequestsSection');
const pendingPlayersList = document.getElementById('pendingPlayersList');
const approvedPlayersList = document.getElementById('approvedPlayersList');

const galleryCountTab = document.getElementById('galleryCountTab');
const galleryQuotaLabel = document.getElementById('galleryQuotaLabel');
const galleryQuotaFill = document.getElementById('galleryQuotaFill');
const galleryLockWarning = document.getElementById('galleryLockWarning');
const gmGalleryUploadRow = document.getElementById('gmGalleryUploadRow');
const galleryNewImageInput = document.getElementById('galleryNewImageInput');
const galleryUploadBtn = document.getElementById('galleryUploadBtn');
const campaignGalleryGrid = document.getElementById('campaignGalleryGrid');
const tabGrimoireHistoryBtn = document.getElementById('tabGrimoireHistoryBtn');
const grimoireHistoryList = document.getElementById('grimoireHistoryList');

openMesaMenuBtn.addEventListener('click', async () => {
  const isGM = selectedCampaign?.role === 'gm';
  inviteLinkText.textContent = buildInviteLink(selectedCampaign.invite_code);
  gmGalleryUploadRow.classList.toggle('hidden', !isGM);
  tabGrimoireHistoryBtn.classList.toggle('hidden', !isGM);

  mesaMenuModal.classList.remove('hidden');
  await loadCampaignMembers();
  await loadCampaignAssets();
  if (isGM) await loadGrimoireHistory();
});

closeMesaMenuBtn.addEventListener('click', () => mesaMenuModal.classList.add('hidden'));
copyInviteLinkBtn.addEventListener('click', () => copyTextLink(selectedCampaign.invite_code));

document.querySelectorAll('[data-mesatab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mesatab]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const tab = btn.dataset.mesatab;
    document.getElementById('mesaTabPlayers').classList.toggle('hidden', tab !== 'players');
    document.getElementById('mesaTabGallery').classList.toggle('hidden', tab !== 'gallery');
    document.getElementById('mesaTabGrimoireHistory').classList.toggle('hidden', tab !== 'grimoireHistory');
  });
});

async function loadCampaignMembers() {
  if (!supabaseClient) {
    campaignMembersCache = [
      {
        id: 'local-gm',
        role: 'gm',
        status: 'approved',
        character_name: userProfile.display_name,
        avatar_url: userProfile.avatar_url,
      },
    ];
    renderTopPlayersAndRoster();
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_members')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('joined_at', { ascending: true });

  campaignMembersCache = data || [];
  renderTopPlayersAndRoster();
}

function renderTopPlayersAndRoster() {
  const approved = campaignMembersCache.filter((m) => (m.status || 'approved') === 'approved').slice(0, 10);
  const pending = campaignMembersCache.filter((m) => m.status === 'pending');
  const isGM = selectedCampaign?.role === 'gm';

  if (isGM && pending.length > 0) {
    pendingBadgeDot.textContent = pending.length;
    pendingBadgeDot.classList.remove('hidden');
  } else {
    pendingBadgeDot.classList.add('hidden');
  }

  topPlayersStrip.innerHTML = approved
    .map((m) => {
      const name = m.character_name || 'Aventureiro';
      const gmTag = m.role === 'gm' ? '👑 ' : '';
      return `
        <div class="player-chip-slot ${m.role === 'gm' ? 'is-gm' : ''}" title="${escapeHtml(name)}">
          <div class="player-chip-avatar">
            ${m.avatar_url && !m.avatar_url.startsWith('blob:') ? `<img src="${escapeHtml(m.avatar_url)}" alt="${escapeHtml(name)}" />` : escapeHtml(name.slice(0, 2).toUpperCase())}
          </div>
          <span class="player-chip-name">${gmTag}${escapeHtml(name)}</span>
        </div>
      `;
    })
    .join('');

  if (isGM && pending.length > 0) {
    pendingRequestsSection.classList.remove('hidden');
    pendingPlayersList.innerHTML = pending
      .map(
        (m) => `
        <div class="hub-item-card" style="border-color: var(--gold);">
          <div class="hub-item-info">
            <div class="hub-thumb">
              ${m.avatar_url && !m.avatar_url.startsWith('blob:') ? `<img src="${escapeHtml(m.avatar_url)}" />` : escapeHtml((m.character_name || 'AV').slice(0, 2).toUpperCase())}
            </div>
            <div>
              <strong class="hub-item-title">${escapeHtml(m.character_name || 'Aventureiro')}</strong>
              <span class="hub-item-meta">Solicitou entrada na campanha</span>
            </div>
          </div>
          <div class="hub-item-actions">
            <button type="button" class="pixel-btn btn-gold" onclick="respondJoinRequest('${m.id}', 'approved')">✔ Autorizar</button>
            <button type="button" class="pixel-btn btn-crimson" onclick="respondJoinRequest('${m.id}', 'rejected')">✖</button>
          </div>
        </div>
      `
      )
      .join('');
  } else {
    pendingRequestsSection.classList.add('hidden');
  }

  approvedPlayersList.innerHTML = approved
    .map(
      (m) => `
      <div class="hub-item-card">
        <div class="hub-item-info">
          <div class="hub-thumb">
            ${m.avatar_url && !m.avatar_url.startsWith('blob:') ? `<img src="${escapeHtml(m.avatar_url)}" />` : escapeHtml((m.character_name || 'AV').slice(0, 2).toUpperCase())}
          </div>
          <div>
            <strong class="hub-item-title">${escapeHtml(m.character_name || 'Aventureiro')}</strong>
            <span class="hub-item-meta">${m.role === 'gm' ? 'Mestre da Campanha' : 'Jogador Autorizado'}</span>
          </div>
        </div>
        ${
          isGM && m.role !== 'gm'
            ? `<button type="button" class="pixel-btn btn-ghost" onclick="respondJoinRequest('${m.id}', 'rejected')">Remover</button>`
            : ''
        }
      </div>
    `
    )
    .join('');
}

window.respondJoinRequest = async function (memberId, newStatus) {
  if (!supabaseClient) return;
  if (newStatus === 'rejected') {
    await supabaseClient.from('campaign_members').delete().eq('id', memberId);
  } else {
    await supabaseClient.from('campaign_members').update({ status: 'approved' }).eq('id', memberId);
  }
  await loadCampaignMembers();
};

async function loadCampaignAssets() {
  if (!supabaseClient) {
    updateAssetsQuotaUI();
    return;
  }

  const { data } = await supabaseClient
    .from('campaign_assets')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('created_at', { ascending: false });

  campaignAssetsCache = data || [];
  updateAssetsQuotaUI();
}

function updateAssetsQuotaUI() {
  const count = campaignAssetsCache.length;
  const pct = Math.min(100, Math.round((count / MAX_CAMPAIGN_IMAGES) * 100));
  const locked = count >= MAX_CAMPAIGN_IMAGES;
  const isGM = selectedCampaign?.role === 'gm';

  assetQuotaMini.textContent = `${count}/${MAX_CAMPAIGN_IMAGES} imgs`;
  galleryCountTab.textContent = count;
  galleryQuotaLabel.textContent = `${count} / ${MAX_CAMPAIGN_IMAGES} imagens`;
  galleryQuotaFill.style.width = `${pct}%`;

  galleryLockWarning.classList.toggle('hidden', !locked);
  uploadMapBtn.disabled = locked;
  galleryUploadBtn.disabled = locked;

  if (!campaignAssetsCache.length) {
    campaignGalleryGrid.innerHTML = `<span class="perch-hint">Nenhuma imagem enviada nesta campanha ainda.</span>`;
    return;
  }

  campaignGalleryGrid.innerHTML = campaignAssetsCache
    .map(
      (asset) => `
      <div class="gallery-card">
        <img src="${escapeHtml(asset.public_url)}" alt="${escapeHtml(asset.file_name || 'Imagem')}" />
        <small style="font-size: 14px; color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          ${escapeHtml(asset.file_name || 'Arquivo')}
        </small>
        ${
          isGM
            ? `<div class="gallery-card-actions">
                <button type="button" class="pixel-btn btn-gold" onclick="applyGalleryMap('${escapeHtml(asset.public_url)}')">Usar Mapa</button>
                <button type="button" class="pixel-btn btn-crimson" onclick="deleteCampaignAsset('${asset.id}', '${escapeHtml(asset.file_path || '')}')">Apagar</button>
              </div>`
            : ''
        }
      </div>
    `
    )
    .join('');
}

galleryUploadBtn.addEventListener('click', async () => {
  const file = galleryNewImageInput.files[0];
  if (!file) {
    alert('Selecione uma imagem primeiro.');
    return;
  }
  galleryUploadBtn.disabled = true;
  await uploadCampaignAsset(file, 'map');
  galleryNewImageInput.value = '';
});

window.applyGalleryMap = async function (url) {
  setBoardMap(url);
  if (supabaseClient) {
    await supabaseClient.from('campaigns').update({ active_map_url: url }).eq('id', selectedCampaign.id);
  }
  appendTableLog('🗺 O Mestre ativou um mapa da galeria!');
  mesaMenuModal.classList.add('hidden');
};

window.deleteCampaignAsset = async function (assetId, filePath) {
  if (!confirm('Apagar esta imagem da campanha? Isso libera espaço no limite de 30 imagens.')) return;

  if (!supabaseClient) {
    campaignAssetsCache = campaignAssetsCache.filter((a) => a.id !== assetId);
    updateAssetsQuotaUI();
    return;
  }

  if (filePath) {
    await supabaseClient.storage.from('rpg-assets').remove([filePath]);
  }
  await supabaseClient.from('campaign_assets').delete().eq('id', assetId);
  await loadCampaignAssets();
};

async function loadGrimoireHistory() {
  if (!supabaseClient) {
    grimoireHistoryList.innerHTML = `<span class="perch-hint">Conecte o Supabase para listar o histórico na nuvem.</span>`;
    return;
  }

  const { data } = await supabaseClient
    .from('grimoire_pages')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .order('page_number', { ascending: true });

  const pages = (data || []).filter((p) => (p.title && p.title.trim()) || (p.content && p.content.trim()));

  if (!pages.length) {
    grimoireHistoryList.innerHTML = `<span class="perch-hint">Nenhuma página salva no Grimório desta campanha ainda.</span>`;
    return;
  }

  grimoireHistoryList.innerHTML = pages
    .map(
      (p) => `
      <div class="hub-item-card">
        <div>
          <strong class="hub-item-title">PÁGINA ${p.page_number} — ${escapeHtml(p.title || 'Sem título')}</strong>
          <span class="hub-item-meta">${escapeHtml((p.content || '').slice(0, 75))}...</span>
        </div>
        <button type="button" class="pixel-btn btn-gold" onclick="jumpToGrimoirePage(${p.page_number})">Abrir</button>
      </div>
    `
    )
    .join('');
}

window.jumpToGrimoirePage = async function (pageNum) {
  mesaMenuModal.classList.add('hidden');
  currentGrimoirePage = pageNum;
  grimoireModal.classList.remove('hidden');
  await loadGrimoirePage(pageNum);
};

// =========================================================
// 13. MIRA DE EFEITO + TESTE DE CD + CHAT COM LIMPAR
// =========================================================
function toggleTargetingMode(forceState) {
  isTargeting = typeof forceState === 'boolean' ? forceState : !isTargeting;
  targetModeBtn.classList.toggle('target-active', isTargeting);
  vttBoard.classList.toggle('targeting-cursor', isTargeting);
}

targetModeBtn.addEventListener('click', () => toggleTargetingMode());
closeTargetModalBtn.addEventListener('click', () => targetModal.classList.add('hidden'));

targetEffectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!targetedToken) return;

  const condition = document.getElementById('effectTypeSelect').value;
  const attribute = document.getElementById('saveAttrSelect').value;
  const dc = Number(document.getElementById('effectDcInput').value) || 13;

  const payload = {
    token_id: targetedToken.id,
    token_name: targetedToken.name,
    owner_id: targetedToken.owner_id,
    condition,
    attribute,
    dc,
  };

  targetModal.classList.add('hidden');
  await broadcastTableEvent('target_save', payload);
});

async function broadcastTableEvent(event_type, payload) {
  if (!supabaseClient) {
    handleIncomingTableEvent({ event_type, payload });
    return;
  }
  await supabaseClient.from('table_events').insert([
    { campaign_id: selectedCampaign.id, event_type, payload },
  ]);
}

function handleIncomingTableEvent(ev) {
  const { event_type, payload } = ev;

  if (event_type === 'dice_roll') {
    appendTableLog(`🎲 <strong>${escapeHtml(payload.roller)}</strong> rolou d${payload.sides}: <strong>${escapeHtml(String(payload.total))}</strong>`);
  }

  if (event_type === 'chat_msg') {
    appendTableLog(`💬 <strong>${escapeHtml(payload.sender)}:</strong> ${escapeHtml(payload.text)}`);
  }

  if (event_type === 'target_save') {
    appendTableLog(
      `🎯 Alvo <strong>${escapeHtml(payload.token_name)}</strong> testa <strong>${escapeHtml(payload.attribute)} (CD ${payload.dc})</strong> contra <strong>${escapeHtml(payload.condition)}</strong>!`
    );

    const isMyToken = payload.owner_id === currentUser.id;
    const isGM = selectedCampaign?.role === 'gm';

    if (isMyToken || isGM) {
      pendingSavePayload = payload;
      saveCheckTitle.textContent = `RESISTÊNCIA: ${payload.token_name.toUpperCase()}`;
      saveCheckDesc.innerHTML = `Efeito: <strong>${escapeHtml(payload.condition)}</strong> • Teste de <strong>${escapeHtml(payload.attribute)}</strong> contra <strong>CD ${payload.dc}</strong>.`;
      saveCheckModal.classList.remove('hidden');
    }
  }

  if (event_type === 'status_applied') {
    const bannerText = `${payload.token_name.toUpperCase()} — ${payload.condition.toUpperCase()}!`;
    showGlobalConditionAlert(bannerText, `Rolou ${payload.total} contra CD ${payload.dc}`);
    appendTableLog(`☠ <strong>${escapeHtml(bannerText)}</strong> (${payload.total} vs CD ${payload.dc})`, true);
  }
}

rollSaveBtn.addEventListener('click', async () => {
  if (!pendingSavePayload) return;
  const mod = Number(saveModInput.value) || 0;
  const d20 = Math.floor(Math.random() * 20) + 1;
  const total = d20 + mod;
  const passed = total >= pendingSavePayload.dc;

  saveCheckModal.classList.add('hidden');

  if (passed) {
    await broadcastTableEvent('dice_roll', {
      roller: `${pendingSavePayload.token_name} (PASSOU vs CD ${pendingSavePayload.dc})`,
      sides: 20,
      total: `${d20}${mod >= 0 ? '+' + mod : mod} = ${total}`,
    });
  } else {
    const target = vttTokens.find((t) => t.id === pendingSavePayload.token_id);
    const updatedConditions = Array.from(
      new Set([...(target?.conditions || []), pendingSavePayload.condition])
    );

    if (target) {
      target.conditions = updatedConditions;
      renderTokens();
    }

    if (supabaseClient && target) {
      await supabaseClient
        .from('campaign_tokens')
        .update({ conditions: updatedConditions })
        .eq('id', target.id);
    }

    await broadcastTableEvent('status_applied', {
      token_name: pendingSavePayload.token_name,
      condition: pendingSavePayload.condition,
      total,
      dc: pendingSavePayload.dc,
    });
  }

  pendingSavePayload = null;
});

function showGlobalConditionAlert(title, sub) {
  globalAlertTitle.textContent = title;
  globalAlertSub.textContent = sub;
  globalAlertBanner.classList.remove('hidden');

  clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    globalAlertBanner.classList.add('hidden');
  }, 6000);
}

document.querySelectorAll('.die-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const sides = Number(btn.dataset.die);
    const total = Math.floor(Math.random() * sides) + 1;
    const roller = selectedCampaign?.myCharName || userProfile.display_name || 'Aventureiro';
    await broadcastTableEvent('dice_roll', { roller, sides, total });
  });
});

tableChatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = tableChatInput.value.trim();
  if (!text) return;
  tableChatInput.value = '';
  const sender = selectedCampaign?.myCharName || userProfile.display_name || 'Aventureiro';
  await broadcastTableEvent('chat_msg', { sender, text });
});

clearChatBtn.addEventListener('click', () => {
  const wantsToClear = confirm('Deseja apagar as mensagens deste chat da sua tela?');
  if (wantsToClear) {
    diceLogList.innerHTML = `<div class="log-entry">Chat limpo pelo jogador.</div>`;
  }
});

function appendTableLog(html, isStatus = false) {
  const div = document.createElement('div');
  div.className = `log-entry ${isStatus ? 'status-log' : ''}`;
  div.innerHTML = html;
  diceLogList.prepend(div);
}

// =========================================================
// 14. REALTIME SUPABASE
// =========================================================
function subscribeRealtimeTable(campaignId) {
  if (!supabaseClient) return;

  realtimeChannel = supabaseClient
    .channel(`table_${campaignId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'campaigns', filter: `id=eq.${campaignId}` },
      (payload) => {
        if (payload.new?.active_map_url !== undefined) {
          setBoardMap(payload.new.active_map_url);
        }
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_tokens', filter: `campaign_id=eq.${campaignId}` },
      (payload) => {
        if (payload.eventType === 'INSERT') {
          if (!vttTokens.some((t) => t.id === payload.new.id)) vttTokens.push(payload.new);
        } else if (payload.eventType === 'UPDATE') {
          const idx = vttTokens.findIndex((t) => t.id === payload.new.id);
          if (idx !== -1) vttTokens[idx] = payload.new;
        } else if (payload.eventType === 'DELETE') {
          vttTokens = vttTokens.filter((t) => t.id !== payload.old.id);
        }
        renderTokens();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_members', filter: `campaign_id=eq.${campaignId}` },
      () => loadCampaignMembers()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'campaign_assets', filter: `campaign_id=eq.${campaignId}` },
      () => loadCampaignAssets()
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'table_events', filter: `campaign_id=eq.${campaignId}` },
      (payload) => handleIncomingTableEvent(payload.new)
    )
    .subscribe();
}

// =========================================================
// 15. GRIMÓRIO DO MESTRE (200 PÁGINAS x 500 CARACTERES)
// =========================================================
const grimoireModal = document.getElementById('grimoireModal');
const closeGrimoireBtn = document.getElementById('closeGrimoireBtn');
const grimoirePageInput = document.getElementById('grimoirePageInput');
const prevGrimoireBtn = document.getElementById('prevGrimoireBtn');
const nextGrimoireBtn = document.getElementById('nextGrimoireBtn');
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
    currentGrimoirePage--;
    await loadGrimoirePage(currentGrimoirePage);
  }
});

nextGrimoireBtn.addEventListener('click', async () => {
  if (currentGrimoirePage < 200) {
    currentGrimoirePage++;
    await loadGrimoirePage(currentGrimoirePage);
  }
});

grimoirePageInput.addEventListener('change', async () => {
  const num = Math.min(200, Math.max(1, Number(grimoirePageInput.value) || 1));
  currentGrimoirePage = num;
  await loadGrimoirePage(num);
});

async function loadGrimoirePage(pageNum) {
  grimoirePageInput.value = pageNum;
  grimoireSaveStatus.textContent = 'Carregando...';

  if (!supabaseClient) {
    const key = `grim_${selectedCampaign.id}_${pageNum}`;
    const saved = JSON.parse(localStorage.getItem(key) || '{"title":"","content":""}');
    grimoireTitleInput.value = saved.title;
    grimoireContentInput.value = saved.content;
    grimoireCharCount.textContent = `${saved.content.length} / 500 caracteres`;
    grimoireSaveStatus.textContent = 'Salvo localmente';
    return;
  }

  const { data } = await supabaseClient
    .from('grimoire_pages')
    .select('*')
    .eq('campaign_id', selectedCampaign.id)
    .eq('page_number', pageNum)
    .maybeSingle();

  grimoireTitleInput.value = data?.title || '';
  grimoireContentInput.value = data?.content || '';
  grimoireCharCount.textContent = `${grimoireContentInput.value.length} / 500 caracteres`;
  grimoireSaveStatus.textContent = data ? 'Sincronizado' : 'Página em branco';
}

saveGrimoireBtn.addEventListener('click', async () => {
  const title = grimoireTitleInput.value.trim();
  const content = grimoireContentInput.value.slice(0, 500);
  grimoireSaveStatus.textContent = 'Salvando...';

  if (!supabaseClient) {
    const key = `grim_${selectedCampaign.id}_${currentGrimoirePage}`;
    localStorage.setItem(key, JSON.stringify({ title, content }));
    grimoireSaveStatus.textContent = 'Salvo!';
    return;
  }

  const { error } = await supabaseClient.from('grimoire_pages').upsert(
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

  grimoireSaveStatus.textContent = error ? `Erro: ${error.message}` : 'Salvo na nuvem!';
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Restaura sessão ativa ao recarregar a página
if (supabaseClient) {
  supabaseClient.auth.getSession().then(({ data }) => {
    if (data?.session?.user) {
      showProfileHub(data.session.user);
    }
  });
}