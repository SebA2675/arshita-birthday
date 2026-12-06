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

function spawnCharacterParticles() {
  const img = new Image();
  img.onload = () => {
    const off = document.createElement('canvas');
    const sampleW = 260;
    const sampleH = Math.round((img.height / img.width) * sampleW);
    off.width = sampleW;
    off.height = sampleH;
    const o = off.getContext('2d');
    o.drawImage(img, 0, 0, sampleW, sampleH);
    const data = o.getImageData(0, 0, sampleW, sampleH).data;

    const targets = [];
    const drawH = Math.min(canvas.height * 1.14, canvas.width * 0.96);
    const drawW = drawH * (img.width / img.height);
    const offsetX = canvas.width / 2 - drawW / 2 + (window.innerWidth > 680 ? 24 : 0);
    const offsetY = canvas.height * 0.49 - drawH / 2;

    for (let y = 0; y < sampleH; y += 2) {
      for (let x = 0; x < sampleW; x += 2) {
        const idx = (y * sampleW + x) * 4;
        const a = data[idx + 3];
        if (a < 35) continue;

        // Boost contrast slightly so golden mane & amber eyes pop on black
        const r = Math.min(255, Math.round(data[idx] * 1.12));
        const g = Math.min(255, Math.round(data[idx + 1] * 1.06));
        const b = Math.min(255, Math.round(data[idx + 2] * 0.96));
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        const alphaFactor = a / 255;
        if (Math.random() < alphaFactor * (0.45 + (lum / 255) * 0.55)) {
          targets.push({
            x: offsetX + (x / sampleW) * drawW,
            y: offsetY + (y / sampleH) * drawH,
            color: `rgb(${r}, ${g}, ${b})`,
            alpha: Math.min(0.95, alphaFactor * (0.35 + (lum / 255) * 0.65))
          });
        }
      }
    }

    const stars = particles.filter((p) => !p.isChar).slice(0, 220);
    const charPts = targets.map((t) => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * canvas.width * 0.95,
      y: canvas.height / 2 + (Math.random() - 0.5) * canvas.height * 0.95,
      tx: t.x,
      ty: t.y,
      vx: 0,
      vy: 0,
      size: Math.random() * 1.45 + 0.9,
      color: t.color,
      alpha: t.alpha,
      isChar: true
    }));
    particles = [...stars, ...charPts];
  };
  img.src = 'lion.png';
}

function renderParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    if (p.isChar) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 90 && dist > 0) {
        const f = (90 - dist) / 90;
        p.vx += (dx / dist) * f * 2.5;
        p.vy += (dy / dist) * f * 2.5;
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
    ctx.fillStyle = p.color || '#e5e7eb';
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(renderParticles);
}

resizeCanvas();
initStars();
renderParticles();

/* ==================== GSAP MECHANICAL DOT + WRENCH + PORTFOLIO -> SEBASTIAN ==================== */
const introRig = document.getElementById('intro-rig');
const introDot = document.getElementById('intro-dot');
const introStick = document.getElementById('intro-stick');
const introWrench = document.getElementById('intro-wrench');
const introSpark = document.getElementById('intro-spark');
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

  gsap.set(introRig, { display: 'flex', opacity: 1, scale: 1 });
  gsap.set(introDot, { y: -280, x: 0, scale: 0.7, opacity: 0 });
  gsap.set(introStick, { y: -300, x: 18, rotation: 34, opacity: 0 });
  gsap.set(introWrench, { x: 110, y: -25, rotation: 35, opacity: 0, scale: 0.9 });
  gsap.set(introSpark, { scale: 0.3, opacity: 0 });
  gsap.set(introSub, { opacity: 0, y: 10 });
  gsap.set(scrollCue, { opacity: 0 });
  topBar.classList.remove('visible');
  introWord.innerHTML = '';

  const tl = gsap.timeline();
  introTl = tl;

  // 1. Glowing dot drops and bounces in center
  tl.to(introDot, { y: 18, opacity: 1, scale: 1, duration: 0.65, ease: 'bounce.out' })

  // 2. Stick (i base) drops wrongly onto the dot at a crooked angle
    .to(introStick, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.in' }, '-=0.05')
    .to(introStick, { rotation: 28, x: 14, duration: 0.25, ease: 'elastic.out(1, 0.5)' })
    .to(introDot, { x: -16, y: 24, duration: 0.2, ease: 'power2.out' }, '<')

  // 3. Wrench appears, rolls the dot & ratchets the crooked stick into a straight "i"
    .to(introWrench, { x: -4, y: 4, rotation: 10, opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(1.6)' }, '+=0.15')
    .to(introWrench, { rotation: -38, duration: 0.22, ease: 'power2.inOut' })
    .to(introDot, { x: -6, y: 8, rotation: -120, duration: 0.22, ease: 'power2.inOut' }, '<')
    .to(introStick, { rotation: 10, x: 5, duration: 0.22, ease: 'power2.inOut' }, '<')
    .to(introWrench, { rotation: 12, duration: 0.16, ease: 'power1.inOut' })
    .to(introWrench, { rotation: -26, duration: 0.22, ease: 'power2.out' })
    .to(introDot, { x: 0, y: 0, rotation: -360, duration: 0.22, ease: 'back.out(2)' }, '<')
    .to(introStick, { rotation: 0, x: 0, duration: 0.22, ease: 'back.out(2)' }, '<')

  // Spark flash when locked straight!
    .to(introSpark, { opacity: 1, scale: 1.8, duration: 0.25, ease: 'power2.out' })
    .to(introSpark, { opacity: 0, scale: 2.4, duration: 0.22 }, '-=0.08')
    .to(introWrench, { x: 110, y: -40, opacity: 0, rotation: 45, duration: 0.28, ease: 'power2.in' }, '-=0.25')

  // 4. Fixed "i" bursts into PORTFOLIO + Big Lion particles
    .to(introRig, { scale: 1.5, opacity: 0, duration: 0.28, ease: 'power2.in' })
    .set(introRig, { display: 'none' })
    .call(() => {
      const chars = splitChars('PORTFOLIO');
      gsap.fromTo(
        chars,
        {
          opacity: 0,
          z: -320,
          scale: 0.35,
          rotationX: () => gsap.utils.random(-130, 130),
          rotationY: () => gsap.utils.random(-130, 130),
          y: () => gsap.utils.random(-60, 60)
        },
        {
          opacity: 1,
          z: 0,
          scale: 1,
          rotationX: 0,
          rotationY: 0,
          y: 0,
          duration: 0.72,
          stagger: 0.04,
          ease: 'expo.out'
        }
      );
      characterActive = true;
      spawnCharacterParticles();
    })

  // 5. PORTFOLIO converts into SEBASTIAN
    .to({}, { duration: 1.45 })
    .call(() => {
      const old = introWord.querySelectorAll('.intro-char');
      gsap.to(old, {
        opacity: 0,
        scale: 1.12,
        rotationX: -75,
        y: -22,
        duration: 0.28,
        stagger: 0.02,
        ease: 'power2.in',
        onComplete: () => {
          const chars = splitChars('SEBASTIAN');
          gsap.fromTo(
            chars,
            { opacity: 0, scale: 0.85, rotationX: 70, y: 24 },
            { opacity: 1, scale: 1, rotationX: 0, y: 0, duration: 0.58, stagger: 0.035, ease: 'expo.out' }
          );
        }
      });
    })

  // 6. Reveal subtitle, top bar & scroll cue
    .to({}, { duration: 0.75 })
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

  if (smoothScroll > 0.002) {
    // Water level rises from bottom (h + 40) to above top (-60)
    const baseY = (h + 40) - smoothScroll * (h + 110);
    const amp = (13 + Math.min(24, Math.abs(sloshVelocity))) * (1 - Math.max(0, (smoothScroll - 0.88) / 0.12));

    // 1. Translucent back wave crest (shows intro subtly through the upper crest)
    wCtx.beginPath();
    wCtx.moveTo(0, h);
    for (let x = 0; x <= w; x += 14) {
      const by = baseY - 12 +
        Math.sin(x * 0.0052 - waveTime * 1.05) * (amp * 0.85) +
        Math.cos(x * 0.011 + waveTime * 0.65) * (amp * 0.45);
      wCtx.lineTo(x, by);
    }
    wCtx.lineTo(w, h);
    wCtx.closePath();
    wCtx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    wCtx.fill();

    // 2. Compute exact front wave points for BOTH Canvas meniscus & stageAbout clip-path
    const steps = 40;
    const surfacePts = [];
    const polyPts = [];

    for (let i = 0; i <= steps; i++) {
      const pctX = (i / steps) * 100;
      const px = (i / steps) * w;
      const py = baseY +
        Math.sin(px * 0.0065 + waveTime * 1.35) * amp +
        Math.sin(px * 0.014 - waveTime * 0.9) * (amp * 0.42) +
        Math.cos(px * 0.003 + waveTime * 0.5) * (amp * 0.3);
      surfacePts.push([px, py]);
      const pctY = Math.max(0, Math.min(100, (py / h) * 100));
      polyPts.push(`${pctX.toFixed(2)}% ${pctY.toFixed(2)}%`);
    }

    // Clip About Me to exact liquid wave shape so it emerges gradually inside the water
    stageAbout.style.clipPath = `polygon(${polyPts.join(', ')}, 100% 100%, 0% 100%)`;

    // 3. Diagonal volumetric light rays inside the liquid (clipped to front wave)
    wCtx.save();
    wCtx.beginPath();
    wCtx.moveTo(0, h);
    surfacePts.forEach(([x, y]) => wCtx.lineTo(x, y));
    wCtx.lineTo(w, h);
    wCtx.closePath();
    wCtx.clip();

    const rayGrad = wCtx.createLinearGradient(w * 0.15, Math.max(0, baseY), w * 0.85, h);
    rayGrad.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
    rayGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.04)');
    rayGrad.addColorStop(1, 'rgba(3, 14, 28, 0.0)');
    wCtx.fillStyle = rayGrad;
    wCtx.fillRect(0, Math.max(0, baseY), w, h - Math.max(0, baseY));

    // Subtle light shafts
    for (let r = 0; r < 3; r++) {
      const sx = w * (0.22 + r * 0.28) + Math.sin(waveTime * 0.4 + r) * 35;
      const shaft = wCtx.createLinearGradient(sx, Math.max(0, baseY), sx + 140, h);
      shaft.addColorStop(0, 'rgba(186, 230, 253, 0.11)');
      shaft.addColorStop(1, 'rgba(186, 230, 253, 0)');
      wCtx.fillStyle = shaft;
      wCtx.beginPath();
      wCtx.moveTo(sx - 35, Math.max(0, baseY - 20));
      wCtx.lineTo(sx + 45, Math.max(0, baseY - 20));
      wCtx.lineTo(sx + 210, h);
      wCtx.lineTo(sx + 60, h);
      wCtx.closePath();
      wCtx.fill();
    }

    // Floating micro-bubbles inside the liquid
    for (const b of bubbles) {
      b.y -= b.speed;
      if (b.y < 0) { b.y = 1; b.x = Math.random(); }
      const bx = b.x * w;
      const by = baseY + 30 + b.y * (h - baseY);
      if (by > baseY + 10 && by < h) {
        wCtx.beginPath();
        wCtx.arc(bx, by, b.r, 0, Math.PI * 2);
        wCtx.fillStyle = `rgba(224, 242, 254, ${b.alpha * Math.min(1, smoothScroll * 1.4)})`;
        wCtx.fill();
      }
    }
    wCtx.restore();

    // 4. Crisp specular meniscus highlight along the wave crest
    if (baseY > -20 && baseY < h + 20) {
      wCtx.beginPath();
      surfacePts.forEach(([x, y], idx) => (idx === 0 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y)));
      wCtx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      wCtx.lineWidth = 2.4;
      wCtx.stroke();
    }
  } else {
    stageAbout.style.clipPath = 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)';
  }

  stageIntro.style.opacity = '1';
  // Once scrolled to the top (About Me settled), fade out the hazy water overlay so the page is crystal clear
  const hazeOpacity = smoothScroll > 0.72 ? Math.max(0, 1 - (smoothScroll - 0.72) / 0.25) : 1;
  waterCanvas.style.opacity = String(hazeOpacity);

  if (smoothScroll > 0.55) {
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
