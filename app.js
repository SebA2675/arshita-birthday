const DISCORD_ID = '797052378419167232';
let currentUsername = 'sebastin.xl';

/* ==================== TOAST & COPY ==================== */
const toastEl = document.getElementById('toast');
const toastMsgEl = document.getElementById('toast-msg');
let toastTimer = null;

function showToast(msg) {
  toastMsgEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function copyDiscord() {
  navigator.clipboard?.writeText(currentUsername)
    .then(() => showToast(`Copied @${currentUsername}`))
    .catch(() => showToast(`Discord: @${currentUsername}`));
}

document.getElementById('copy-discord-sb').addEventListener('click', copyDiscord);
document.getElementById('copy-discord-main').addEventListener('click', copyDiscord);

/* ==================== IST CLOCK ==================== */
function updateISTClock() {
  const el = document.getElementById('ist-clock');
  if (!el) return;
  try {
    const time = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());
    el.textContent = `${time} IST (India)`;
  } catch {
    el.textContent = 'IST (India, UTC+5:30)';
  }
}
updateISTClock();
setInterval(updateISTClock, 30000);

/* ==================== LANYARD DISCORD SYNC ==================== */
async function syncDiscordProfile() {
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success || !json.data) return;

    const { discord_user: user, discord_status: status, activities } = json.data;
    currentUsername = user.username || currentUsername;
    const displayName = user.global_name || user.display_name || user.username || 'SebÆ';

    if (user.avatar) {
      const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
      const avatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=512`;
      document.getElementById('sb-avatar').src = avatarUrl;
      document.getElementById('dc-avatar').src = avatarUrl;
    }

    const decoAsset = user.avatar_decoration_data?.asset;
    const sbDeco = document.getElementById('sb-deco');
    const dcDeco = document.getElementById('dc-deco');
    if (decoAsset) {
      const decoUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${decoAsset}.png?size=512`;
      sbDeco.src = decoUrl;
      dcDeco.src = decoUrl;
      sbDeco.style.display = 'block';
      dcDeco.style.display = 'block';
    } else {
      sbDeco.style.display = 'none';
      dcDeco.style.display = 'none';
    }

    document.getElementById('sb-display-name').textContent = displayName;
    document.getElementById('dc-display-name').textContent = displayName;
    document.getElementById('sb-username').textContent = `@${currentUsername}`;
    document.getElementById('dc-username').textContent = `@${currentUsername}`;
    document.getElementById('copy-discord-main').textContent = `Copy @${currentUsername}`;

    if (user.primary_guild?.tag) {
      document.getElementById('dc-guild-text').textContent = user.primary_guild.tag;
      if (user.primary_guild.badge && user.primary_guild.identity_guild_id) {
        document.getElementById('dc-guild-badge').src =
          `https://cdn.discordapp.com/clan-badges/${user.primary_guild.identity_guild_id}/${user.primary_guild.badge}.png?size=64`;
      }
    }

    const valid = ['online', 'idle', 'dnd', 'offline'].includes(status) ? status : 'online';
    ['sb-status-dot', 'dc-status-dot'].forEach((id) => {
      const dot = document.getElementById(id);
      dot.classList.remove('status-online', 'status-idle', 'status-dnd', 'status-offline');
      dot.classList.add(`status-${valid}`);
    });

    const customAct = activities?.find((a) => a.type === 4);
    if (customAct?.state) {
      document.getElementById('dc-custom-status').textContent = customAct.state;
    }
  } catch (err) {
    console.warn('Lanyard sync skipped:', err);
  }
}
syncDiscordProfile();
setInterval(syncDiscordProfile, 30000);

/* ==================== SIDEBAR & VIEW SWITCHER ==================== */
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');

sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('expanded'));
mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('mobile-open'));

document.querySelectorAll('.nav-dropdown-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const menu = document.getElementById(trigger.getAttribute('data-dropdown'));
    if (!sidebar.classList.contains('expanded')) sidebar.classList.add('expanded');
    trigger.classList.toggle('open');
    menu.classList.toggle('open');
  });
});

function switchView(viewName) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
  });
  sidebar.classList.remove('mobile-open');
}

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
});
document.querySelectorAll('[data-view-jump]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.getAttribute('data-view-jump')));
});

/* ==================== VIDEO 1 CHARACTER PARTICLE PORTRAIT ==================== */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: -9999, y: -9999 };
let characterActive = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (characterActive) spawnCharacterParticles();
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

function initStars(count = 240) {
  particles = [];
  for (let i = 0; i < count; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    particles.push({
      x, y, tx: x, ty: y,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.4 + 0.4,
      alpha: Math.random() * 0.55 + 0.15,
      isChar: false
    });
  }
}

function generateCharacterTargets() {
  // Draws a sharp stylized suited/hooded character silhouette & rim-light portrait offscreen
  const w = 220;
  const h = 240;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const o = off.getContext('2d');

  o.clearRect(0, 0, w, h);

  // Shoulders & Suit/Jacket
  const suitGrad = o.createLinearGradient(0, 120, 0, h);
  suitGrad.addColorStop(0, '#94a3b8');
  suitGrad.addColorStop(0.5, '#334155');
  suitGrad.addColorStop(1, '#0f172a');
  o.fillStyle = suitGrad;
  o.beginPath();
  o.moveTo(22, h);
  o.quadraticCurveTo(32, 152, 74, 140);
  o.lineTo(146, 140);
  o.quadraticCurveTo(188, 152, 198, h);
  o.closePath();
  o.fill();

  // Crisp White Shirt V-Neck & Tie/Collar
  o.fillStyle = '#f8fafc';
  o.beginPath();
  o.moveTo(86, 140);
  o.lineTo(110, 206);
  o.lineTo(134, 140);
  o.closePath();
  o.fill();

  // Suit Lapels (bright rim edge)
  o.strokeStyle = '#e2e8f0';
  o.lineWidth = 3;
  o.beginPath();
  o.moveTo(76, 142);
  o.lineTo(106, 204);
  o.moveTo(144, 142);
  o.lineTo(114, 204);
  o.stroke();

  // Neck
  o.fillStyle = '#cbd5e1';
  o.fillRect(96, 114, 28, 34);

  // Face / Jawline (lit from top-front like studio portrait)
  const faceGrad = o.createRadialGradient(110, 80, 6, 110, 88, 46);
  faceGrad.addColorStop(0, '#ffffff');
  faceGrad.addColorStop(0.55, '#cbd5e1');
  faceGrad.addColorStop(1, '#334155');
  o.fillStyle = faceGrad;
  o.beginPath();
  o.moveTo(82, 68);
  o.quadraticCurveTo(80, 108, 110, 124);
  o.quadraticCurveTo(140, 108, 138, 68);
  o.quadraticCurveTo(138, 38, 110, 38);
  o.quadraticCurveTo(82, 38, 82, 68);
  o.closePath();
  o.fill();

  // Stylized Anime/Tech Hair Silhouette
  const hairGrad = o.createLinearGradient(75, 22, 145, 95);
  hairGrad.addColorStop(0, '#f8fafc');
  hairGrad.addColorStop(0.45, '#64748b');
  hairGrad.addColorStop(1, '#1e293b');
  o.fillStyle = hairGrad;
  o.beginPath();
  o.moveTo(74, 78);
  o.quadraticCurveTo(70, 34, 110, 24);
  o.quadraticCurveTo(150, 34, 146, 78);
  o.lineTo(140, 64);
  o.lineTo(128, 76);
  o.lineTo(118, 58);
  o.lineTo(104, 78);
  o.lineTo(94, 60);
  o.lineTo(80, 74);
  o.closePath();
  o.fill();

  // Glowing Visor / Eyes highlight
  o.fillStyle = '#ffffff';
  o.fillRect(93, 79, 10, 3.5);
  o.fillRect(117, 79, 10, 3.5);

  const data = o.getImageData(0, 0, w, h).data;
  const targets = [];
  const scale = Math.min(canvas.width, canvas.height) * 0.00285;
  const offsetX = canvas.width / 2 - (w * scale) / 2 + (window.innerWidth > 680 ? 30 : 0);
  const offsetY = canvas.height * 0.44 - (h * scale) / 2;

  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const idx = (y * w + x) * 4;
      const a = data[idx + 3];
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      // Probability-based stipple density for authentic halftone look
      if (a > 80 && Math.random() < (lum / 255) * 0.92 + 0.12) {
        targets.push({
          x: offsetX + x * scale,
          y: offsetY + y * scale,
          alpha: Math.min(0.95, (lum / 255) * 0.85 + 0.15)
        });
      }
    }
  }
  return targets;
}

function spawnCharacterParticles() {
  const targets = generateCharacterTargets();
  const stars = particles.filter((p) => !p.isChar).slice(0, 220);
  const charPts = targets.map((t) => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * canvas.width * 0.9,
    y: canvas.height / 2 + (Math.random() - 0.5) * canvas.height * 0.9,
    tx: t.x,
    ty: t.y,
    vx: 0,
    vy: 0,
    size: Math.random() * 1.15 + 0.65,
    alpha: t.alpha,
    isChar: true
  }));
  particles = [...stars, ...charPts];
}

function renderParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    if (p.isChar) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 85 && dist > 0) {
        const f = (85 - dist) / 85;
        p.vx += (dx / dist) * f * 2.4;
        p.vy += (dy / dist) * f * 2.4;
      }
      p.vx += (p.tx - p.x) * 0.075;
      p.vy += (p.ty - p.y) * 0.075;
      p.vx *= 0.82;
      p.vy *= 0.82;
      p.x += p.vx;
      p.y += p.vy;
    } else {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
    }
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(renderParticles);
}

resizeCanvas();
initStars();
renderParticles();

/* ==================== GSAP 3D INTRO TIMELINE (Video 1 Match) ==================== */
const introDot = document.getElementById('intro-dot');
const introWord = document.getElementById('intro-word');
const introSub = document.getElementById('intro-sub');
const scrollCue = document.getElementById('scroll-cue');
const topBar = document.getElementById('top-bar');

function splitChars(text) {
  introWord.innerHTML = '';
  return [...text].map((ch) => {
    const s = document.createElement('span');
    s.className = 'intro-char';
    s.textContent = ch === ' ' ? '\u00A0' : ch;
    introWord.appendChild(s);
    return s;
  });
}

let introTl = null;

function playIntro() {
  if (introTl) introTl.kill();
  characterActive = false;
  initStars();

  gsap.set(introDot, { scale: 1, opacity: 1, display: 'block' });
  gsap.set(introSub, { opacity: 0, y: 10 });
  gsap.set(scrollCue, { opacity: 0 });
  topBar.classList.remove('visible');
  introWord.innerHTML = '';

  const tl = gsap.timeline();
  introTl = tl;

  // 1. Dot pulse & burst
  tl.to(introDot, { scale: 1.35, duration: 0.35, ease: 'power2.inOut' })
    .to(introDot, { scale: 0, opacity: 0, duration: 0.25, ease: 'back.in(2)' })
    .set(introDot, { display: 'none' });

  // 2. 3D Tumbled Letters -> SEBASTIAN
  tl.call(() => {
    const chars = splitChars('SEBASTIAN');
    gsap.fromTo(
      chars,
      {
        opacity: 0,
        z: -320,
        scale: 0.35,
        rotationX: () => gsap.utils.random(-140, 140),
        rotationY: () => gsap.utils.random(-140, 140),
        rotationZ: () => gsap.utils.random(-90, 90),
        x: () => gsap.utils.random(-120, 120),
        y: () => gsap.utils.random(-90, 90)
      },
      {
        opacity: 1,
        z: 0,
        scale: 1,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        x: 0,
        y: 0,
        duration: 0.72,
        stagger: 0.04,
        ease: 'expo.out'
      }
    );
  });

  // 3. Morph SEBASTIAN -> PORTFOLIO
  tl.to({}, { duration: 1.35 })
    .call(() => {
      const old = introWord.querySelectorAll('.intro-char');
      gsap.to(old, {
        opacity: 0,
        scale: 1.15,
        rotationX: -75,
        y: -20,
        duration: 0.28,
        stagger: 0.02,
        ease: 'power2.in',
        onComplete: () => {
          const chars = splitChars('PORTFOLIO');
          gsap.fromTo(
            chars,
            { opacity: 0, scale: 0.85, rotationX: 70, y: 24 },
            { opacity: 1, scale: 1, rotationX: 0, y: 0, duration: 0.55, stagger: 0.035, ease: 'expo.out' }
          );
          characterActive = true;
          spawnCharacterParticles();
        }
      });
    });

  // 4. Reveal subtitle, top bar & scroll cue
  tl.to({}, { duration: 0.75 })
    .to(introSub, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
    .call(() => topBar.classList.add('visible'))
    .to(scrollCue, { opacity: 1, duration: 0.6 }, '-=0.3');
}

window.addEventListener('DOMContentLoaded', playIntro);

document.getElementById('replay-intro-btn').addEventListener('click', () => {
  switchView('home');
  document.getElementById('home-scroll').scrollTo({ top: 0, behavior: 'smooth' });
  playIntro();
});

/* ==================== REALISTIC CANVAS FLUID WATER FILL ==================== */
const homeScroll = document.getElementById('home-scroll');
const waterCanvas = document.getElementById('water-canvas');
const wCtx = waterCanvas.getContext('2d');
const stageAbout = document.getElementById('stage-about');
const stageIntro = document.getElementById('stage-intro');

let targetScroll = 0;
let smoothScroll = 0;
let lastScroll = 0;
let sloshVelocity = 0;
let waveTime = 0;

const bubbles = Array.from({ length: 34 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 2.5 + 0.8,
  speed: Math.random() * 0.002 + 0.0008,
  alpha: Math.random() * 0.35 + 0.1
}));

function resizeWater() {
  waterCanvas.width = window.innerWidth;
  waterCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeWater);
resizeWater();

homeScroll.addEventListener('scroll', () => {
  const max = homeScroll.scrollHeight - homeScroll.clientHeight;
  targetScroll = max > 0 ? Math.min(1, Math.max(0, homeScroll.scrollTop / max)) : 0;
});

function renderWater() {
  const w = waterCanvas.width;
  const h = waterCanvas.height;

  smoothScroll += (targetScroll - smoothScroll) * 0.085;
  const delta = smoothScroll - lastScroll;
  lastScroll = smoothScroll;
  sloshVelocity = sloshVelocity * 0.9 + delta * 180;
  waveTime += 0.032;

  wCtx.clearRect(0, 0, w, h);

  if (smoothScroll > 0.004) {
    // Water base level rises from bottom (h + 60) up to top (-60)
    const baseY = (h + 60) - smoothScroll * (h + 130);
    const amp = (14 + Math.min(26, Math.abs(sloshVelocity))) * (1 - Math.max(0, (smoothScroll - 0.85) / 0.15));

    // Back translucent wave layer
    wCtx.beginPath();
    wCtx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const y = baseY - 12 +
        Math.sin(x * 0.0055 - waveTime * 1.1) * (amp * 0.75) +
        Math.cos(x * 0.011 + waveTime * 0.7) * (amp * 0.45);
      wCtx.lineTo(x, y);
    }
    wCtx.lineTo(w, h);
    wCtx.closePath();
    wCtx.fillStyle = 'rgba(14, 116, 144, 0.35)';
    wCtx.fill();

    // Main deep fluid body with depth gradient
    wCtx.beginPath();
    wCtx.moveTo(0, h);
    const surfacePts = [];
    for (let x = 0; x <= w; x += 10) {
      const y = baseY +
        Math.sin(x * 0.0065 + waveTime * 1.35) * amp +
        Math.sin(x * 0.014 - waveTime * 0.9) * (amp * 0.42) +
        Math.cos(x * 0.003 + waveTime * 0.5) * (amp * 0.35);
      surfacePts.push([x, y]);
      wCtx.lineTo(x, y);
    }
    wCtx.lineTo(w, h);
    wCtx.closePath();

    const waterGrad = wCtx.createLinearGradient(0, Math.max(0, baseY - 30), 0, h);
    waterGrad.addColorStop(0, 'rgba(12, 74, 110, 0.92)');
    waterGrad.addColorStop(0.22, 'rgba(7, 29, 58, 0.97)');
    waterGrad.addColorStop(1, 'rgba(3, 10, 22, 0.99)');
    wCtx.fillStyle = waterGrad;
    wCtx.fill();

    // Glowing water surface meniscus highlight
    if (baseY > -20 && baseY < h + 20) {
      wCtx.beginPath();
      surfacePts.forEach(([x, y], idx) => (idx === 0 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y)));
      wCtx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
      wCtx.lineWidth = 2.2;
      wCtx.stroke();
    }

    // Subtle rising underwater bubbles
    for (const b of bubbles) {
      b.y -= b.speed;
      if (b.y < 0) { b.y = 1; b.x = Math.random(); }
      const bx = b.x * w;
      const by = baseY + 40 + b.y * (h - baseY);
      if (by > baseY + 18 && by < h) {
        wCtx.beginPath();
        wCtx.arc(bx, by, b.r, 0, Math.PI * 2);
        wCtx.fillStyle = `rgba(186, 230, 253, ${b.alpha * smoothScroll})`;
        wCtx.fill();
      }
    }
  }

  stageIntro.style.opacity = String(Math.max(0, 1 - smoothScroll * 1.45));
  if (smoothScroll > 0.62) {
    stageAbout.classList.add('visible');
  } else {
    stageAbout.classList.remove('visible');
  }

  requestAnimationFrame(renderWater);
}
renderWater();

document.querySelector('[data-jump="about"]').addEventListener('click', () => {
  switchView('home');
  homeScroll.scrollTo({
    top: homeScroll.scrollHeight - homeScroll.clientHeight,
    behavior: 'smooth'
  });
});
