const DISCORD_ID = '797052378419167232';
let currentUsername = 'sebastin.xl';
let currentAvatarUrl = `https://cdn.discordapp.com/avatars/${DISCORD_ID}/d99429e1df87ac33638e25c9a164ed30.png?size=512`;

/* ==================== TOAST ==================== */
const toastEl = document.getElementById('toast');
const toastMsgEl = document.getElementById('toast-msg');
let toastTimer = null;

function showToast(msg) {
  toastMsgEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function copyDiscord() {
  navigator.clipboard?.writeText(currentUsername).then(() => {
    showToast(`Copied @${currentUsername}`);
  }).catch(() => {
    showToast(`Discord: @${currentUsername}`);
  });
}

document.getElementById('copy-discord-sb').addEventListener('click', copyDiscord);
document.getElementById('copy-discord-main').addEventListener('click', copyDiscord);

/* ==================== IST LIVE CLOCK ==================== */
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
    el.textContent = `${time} IST (UTC+5:30)`;
  } catch {
    el.textContent = 'IST (India, UTC+5:30)';
  }
}
updateISTClock();
setInterval(updateISTClock, 30000);

/* ==================== LANYARD DISCORD LIVE SYNC ==================== */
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
      currentAvatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=512`;
      document.getElementById('sb-avatar').src = currentAvatarUrl;
      document.getElementById('dc-avatar').src = currentAvatarUrl;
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

    // Status Dots & Labels
    const statusMap = {
      online: 'Online',
      idle: 'Idle',
      dnd: 'Do Not Disturb',
      offline: 'Offline'
    };
    const st = statusMap[status] ? status : 'online';
    ['sb-status-dot', 'dc-status-dot'].forEach((id) => {
      const dot = document.getElementById(id);
      dot.classList.remove('status-online', 'status-idle', 'status-dnd', 'status-offline');
      dot.classList.add(`status-${st}`);
    });
    const topDot = document.getElementById('top-status-dot');
    topDot.className = `status-dot-inline ${st}`;
    document.getElementById('top-status-text').textContent = statusMap[st];

    // Custom Status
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

sidebarToggle.addEventListener('click', () => {
  sidebar.classList.toggle('expanded');
});

mobileMenuBtn.addEventListener('click', () => {
  sidebar.classList.toggle('mobile-open');
});

// Dropdown Accordions
document.querySelectorAll('.nav-dropdown-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const targetId = trigger.getAttribute('data-dropdown');
    const menu = document.getElementById(targetId);
    if (!sidebar.classList.contains('expanded')) {
      sidebar.classList.add('expanded');
    }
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
  btn.addEventListener('click', () => {
    switchView(btn.getAttribute('data-view'));
  });
});

document.querySelectorAll('[data-view-jump]').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchView(btn.getAttribute('data-view-jump'));
  });
});

/* ==================== VIDEO 1 INTRO + PARTICLE PORTRAIT ==================== */
const introDot = document.getElementById('intro-dot');
const introWord = document.getElementById('intro-word');
const introSub = document.getElementById('intro-sub');
const scrollCue = document.getElementById('scroll-cue');

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: -9999, y: -9999 };
let portraitActive = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (portraitActive) buildPortraitParticles();
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function initStarfield(count = 160) {
  particles = [];
  for (let i = 0; i < count; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    particles.push({
      x,
      y,
      tx: x,
      ty: y,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: Math.random() * 1.8 + 0.6,
      alpha: Math.random() * 0.55 + 0.15,
      color: '#cbd5e1',
      isPortrait: false
    });
  }
}

function buildFallbackPortraitTargets() {
  // Clean geometric Discord-inspired crest if CORS blocks image pixel sampling
  const cx = canvas.width / 2;
  const cy = canvas.height * 0.44;
  const radius = Math.min(canvas.width, canvas.height) * 0.22;
  const targets = [];
  for (let a = 0; a < Math.PI * 2; a += 0.06) {
    for (let r = radius * 0.35; r <= radius; r += 12) {
      if (Math.random() > 0.42) {
        targets.push({
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r,
          color: r > radius * 0.8 ? '#5865f2' : '#e2e8f0'
        });
      }
    }
  }
  return targets;
}

function assignPortraitTargets(targets) {
  const maxPortrait = Math.min(targets.length, 950);
  // Keep ~120 ambient stars + portrait particles
  const ambient = particles.slice(0, 120).map((p) => ({ ...p, isPortrait: false }));
  const step = Math.max(1, Math.floor(targets.length / maxPortrait));
  const portraitPts = [];

  for (let i = 0; i < targets.length; i += step) {
    const t = targets[i];
    portraitPts.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      tx: t.x,
      ty: t.y,
      vx: 0,
      vy: 0,
      size: Math.random() * 1.7 + 1.1,
      alpha: Math.random() * 0.5 + 0.45,
      color: t.color,
      isPortrait: true
    });
  }
  particles = [...ambient, ...portraitPts];
}

function buildPortraitParticles() {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const off = document.createElement('canvas');
      const size = 96;
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, size, size);
      const data = octx.getImageData(0, 0, size, size).data;

      const targets = [];
      const drawSize = Math.min(canvas.width, canvas.height) * 0.48;
      const startX = canvas.width / 2 - drawSize / 2;
      const startY = canvas.height * 0.44 - drawSize / 2;

      for (let y = 0; y < size; y += 2) {
        for (let x = 0; x < size; x += 2) {
          const idx = (y * size + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          // Circular mask + brightness threshold for halftone portrait look
          const dx = x - size / 2;
          const dy = y - size / 2;
          if (a > 120 && lum > 38 && dx * dx + dy * dy <= (size / 2) ** 2) {
            targets.push({
              x: startX + (x / size) * drawSize,
              y: startY + (y / size) * drawSize,
              color: `rgba(${Math.min(255, r + 40)}, ${Math.min(255, g + 45)}, ${Math.min(255, b + 65)}, 0.9)`
            });
          }
        }
      }
      if (targets.length > 80) {
        assignPortraitTargets(targets);
      } else {
        assignPortraitTargets(buildFallbackPortraitTargets());
      }
    } catch {
      assignPortraitTargets(buildFallbackPortraitTargets());
    }
  };
  img.onerror = () => assignPortraitTargets(buildFallbackPortraitTargets());
  img.src = currentAvatarUrl;
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const p of particles) {
    if (p.isPortrait) {
      // Ease toward target pixel + mouse repulsion
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 95 && dist > 0) {
        const force = (95 - dist) / 95;
        p.vx += (dx / dist) * force * 2.2;
        p.vy += (dy / dist) * force * 2.2;
      }
      p.vx += (p.tx - p.x) * 0.065;
      p.vy += (p.ty - p.y) * 0.065;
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
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateParticles);
}

initStarfield();
animateParticles();

function renderWord(text) {
  introWord.innerHTML = '';
  return [...text].map((ch) => {
    const span = document.createElement('span');
    span.className = 'intro-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    introWord.appendChild(span);
    return span;
  });
}

let introTimers = [];
function clearIntroTimers() {
  introTimers.forEach(clearTimeout);
  introTimers = [];
}

function playIntroSequence() {
  clearIntroTimers();
  portraitActive = false;
  initStarfield();

  introDot.style.display = 'block';
  introDot.classList.remove('pop');
  introWord.innerHTML = '';
  introSub.classList.remove('visible');
  scrollCue.classList.remove('visible');

  // 1. Dot pops
  introTimers.push(setTimeout(() => {
    introDot.classList.add('pop');
  }, 450));

  // 2. SEBASTIAN 3D letter reveal
  introTimers.push(setTimeout(() => {
    introDot.style.display = 'none';
    const chars = renderWord('SEBASTIAN');
    chars.forEach((c, i) => {
      introTimers.push(setTimeout(() => c.classList.add('in'), i * 55));
    });
  }, 750));

  // 3. Morph out SEBASTIAN -> PORTFOLIO
  introTimers.push(setTimeout(() => {
    const oldChars = introWord.querySelectorAll('.intro-char');
    oldChars.forEach((c, i) => {
      introTimers.push(setTimeout(() => c.classList.add('out'), i * 35));
    });
  }, 2150));

  introTimers.push(setTimeout(() => {
    const chars = renderWord('PORTFOLIO');
    chars.forEach((c, i) => {
      introTimers.push(setTimeout(() => c.classList.add('in'), i * 45));
    });
    portraitActive = true;
    buildPortraitParticles();
  }, 2550));

  // 4. Reveal role subtitle & scroll cue
  introTimers.push(setTimeout(() => {
    introSub.classList.add('visible');
    scrollCue.classList.add('visible');
  }, 3200));
}

playIntroSequence();

document.getElementById('replay-intro-btn').addEventListener('click', () => {
  switchView('home');
  document.getElementById('home-scroll').scrollTo({ top: 0, behavior: 'smooth' });
  playIntroSequence();
});

/* ==================== WATER-FILL SCROLL TRANSITION ==================== */
const homeScroll = document.getElementById('home-scroll');
const waterOverlay = document.getElementById('water-overlay');
const stageAbout = document.getElementById('stage-about');
const stageIntro = document.getElementById('stage-intro');

function updateWaterScroll() {
  const maxScroll = homeScroll.scrollHeight - homeScroll.clientHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, homeScroll.scrollTop / maxScroll)) : 0;

  // Water rises from 105% down to -12%
  const translateY = 105 - progress * 117;
  waterOverlay.style.transform = `translateY(${translateY}%)`;

  // Fade intro slightly as water rises
  stageIntro.style.opacity = String(Math.max(0, 1 - progress * 1.45));

  // Reveal Stage 2 (About Me) once water fills ~58% of screen
  if (progress > 0.56) {
    stageAbout.classList.add('visible');
  } else {
    stageAbout.classList.remove('visible');
  }
}

homeScroll.addEventListener('scroll', () => {
  requestAnimationFrame(updateWaterScroll);
});

document.querySelector('[data-jump="about"]').addEventListener('click', () => {
  switchView('home');
  homeScroll.scrollTo({
    top: homeScroll.scrollHeight - homeScroll.clientHeight,
    behavior: 'smooth'
  });
});
