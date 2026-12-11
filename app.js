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

document.getElementById('copy-discord-sb')?.addEventListener('click', copyDiscord);
document.getElementById('copy-discord-main')?.addEventListener('click', copyDiscord);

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
    document.getElementById('dc-username').textContent = currentUsername;
    const copyMainBtn = document.getElementById('copy-discord-main');
    if (copyMainBtn) copyMainBtn.textContent = `Copy @${currentUsername}`;

    if (user.display_name_styles?.colors?.length >= 2) {
      const [c1, c2] = user.display_name_styles.colors.map((n) => `#${n.toString(16).padStart(6, '0')}`);
      const dcNameEl = document.getElementById('dc-display-name');
      dcNameEl.style.background = `linear-gradient(90deg, ${c1}, ${c2})`;
      dcNameEl.style.webkitBackgroundClip = 'text';
      dcNameEl.style.backgroundClip = 'text';
      dcNameEl.style.color = 'transparent';
    }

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
      if (!dot) return;
      dot.classList.remove('status-online', 'status-idle', 'status-dnd', 'status-offline');
      dot.classList.add(`status-${valid}`);
    });

    // Custom Status Thought Bubble (Emoji + Text)
    const customAct = activities?.find((a) => a.type === 4);
    const thoughtEl = document.getElementById('dc-thought');
    const thoughtEmoji = document.getElementById('dc-thought-emoji');
    const thoughtText = document.getElementById('dc-thought-text');
    if (thoughtEl && customAct && (customAct.emoji || customAct.state)) {
      thoughtEl.style.display = 'inline-flex';
      if (customAct.emoji?.id) {
        const ext = customAct.emoji.animated ? 'gif' : 'png';
        thoughtEmoji.src = `https://cdn.discordapp.com/emojis/${customAct.emoji.id}.${ext}?size=64`;
        thoughtEmoji.style.display = 'block';
      } else {
        thoughtEmoji.style.display = 'none';
      }
      thoughtText.textContent = customAct.state || '';
    } else if (thoughtEl) {
      thoughtEl.style.display = 'none';
    }
  } catch (err) {
    console.warn('Lanyard sync skipped:', err);
  }
}
syncDiscordProfile();
setInterval(syncDiscordProfile, 30000);

/* ==================== FULL DISCORD PROFILE (Banner, Bio, Badges, Pronouns) ==================== */
function getSnowflakeDate(idStr) {
  try {
    const ms = Number((BigInt(idStr) >> 22n) + 1420070400000n);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ms));
  } catch {
    return 'Jan 8, 2021';
  }
}

function formatDiscordBio(raw) {
  if (!raw) return '';
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  // Run URL replacement FIRST before inserting <img> tags for custom Discord emojis!
  return escaped
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/&lt;(a?):([a-zA-Z0-9_]+):(\d+)&gt;/g, (_, anim, name, id) => {
      const ext = anim ? 'gif' : 'png';
      return `<img class="dc-emoji" src="https://cdn.discordapp.com/emojis/${id}.${ext}?size=48" alt="${name}" />`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

async function syncFullDiscordProfile() {
  const memberEl = document.getElementById('dc-member-since');
  if (memberEl) memberEl.textContent = getSnowflakeDate(DISCORD_ID);

  try {
    const res = await fetch(`https://dcdn.dstn.to/profile/${DISCORD_ID}`);
    if (!res.ok) return;
    const data = await res.json();
    const user = data.user || {};
    const profile = data.user_profile || {};

    // Live Banner (supports animated GIF or PNG)
    const bannerEl = document.getElementById('dc-banner');
    if (bannerEl && user.banner) {
      const ext = user.banner.startsWith('a_') ? 'gif' : 'png';
      bannerEl.style.backgroundImage = `url("https://cdn.discordapp.com/banners/${DISCORD_ID}/${user.banner}.${ext}?size=600")`;
    }

    // Nitro Profile Theme Colors
    const cardEl = document.getElementById('dc-card');
    if (cardEl && Array.isArray(profile.theme_colors) && profile.theme_colors.length === 2) {
      const [c1, c2] = profile.theme_colors.map((n) => `#${n.toString(16).padStart(6, '0')}`);
      cardEl.style.background = `linear-gradient(180deg, ${c1}ee 0%, ${c2}33 100%), rgba(9, 15, 28, 0.94)`;
      cardEl.style.borderColor = `${c2}66`;
    }

    // Pronouns + separator
    const pronounsEl = document.getElementById('dc-pronouns');
    const sepEl = document.getElementById('dc-pronouns-sep');
    if (pronounsEl) {
      pronounsEl.textContent = profile.pronouns || '';
      if (sepEl) sepEl.style.display = profile.pronouns ? 'inline' : 'none';
    }

    // Live Bio with custom Discord emojis & links
    const bioEl = document.getElementById('dc-bio-box');
    const rawBio = profile.bio || user.bio || '';
    if (bioEl) {
      if (rawBio) {
        bioEl.innerHTML = formatDiscordBio(rawBio);
        bioEl.style.display = 'block';
      } else {
        bioEl.style.display = 'none';
      }
    }

    // Live Badges
    const badgesEl = document.getElementById('dc-badges');
    if (badgesEl && Array.isArray(data.badges)) {
      badgesEl.innerHTML = data.badges.map((b) => `
        <span class="dc-badge" data-tip="${b.description || b.id}">
          <img src="https://cdn.discordapp.com/badge-icons/${b.icon}.png" alt="${b.id}" />
        </span>
      `).join('');
      badgesEl.style.display = data.badges.length ? 'flex' : 'none';
    }
  } catch (err) {
    console.warn('Full Discord profile sync skipped:', err);
  }
}
syncFullDiscordProfile();

/* ==================== SIDEBAR & VIEW SWITCHER ==================== */
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const discordModal = document.getElementById('discord-modal');
const sidebarProfile = document.getElementById('sidebar-profile');
const dcModalClose = document.getElementById('dc-modal-close');
const dcMoreBtn = document.getElementById('dc-more-btn');
const dcMoreMenu = document.getElementById('dc-more-menu');
const dcGotoContact = document.getElementById('dc-goto-contact');

function openDiscordModal() {
  discordModal?.classList.add('open');
}
function closeDiscordModal() {
  discordModal?.classList.remove('open');
  dcMoreMenu?.classList.remove('open');
}

sidebarProfile?.addEventListener('click', openDiscordModal);
sidebarProfile?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDiscordModal(); }
});
dcModalClose?.addEventListener('click', closeDiscordModal);
discordModal?.addEventListener('click', (e) => {
  if (e.target === discordModal) closeDiscordModal();
});
dcMoreBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  dcMoreMenu?.classList.toggle('open');
});
dcGotoContact?.addEventListener('click', () => {
  closeDiscordModal();
  switchView('contact');
});
window.addEventListener('click', (e) => {
  if (dcMoreMenu && !e.target.closest('.dc-more-wrap')) {
    dcMoreMenu.classList.remove('open');
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDiscordModal();
});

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
    const offsetY = canvas.height * 0.41 - drawH / 2;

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
            r, g, b,
            color: `rgb(${r}, ${g}, ${b})`,
            darkColor: `rgb(${Math.round(r * 0.26)}, ${Math.round(g * 0.2)}, ${Math.round(b * 0.15)})`,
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
      darkColor: t.darkColor,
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
    const isCream = document.body.classList.contains('home-cream');
    ctx.globalAlpha = isCream && p.isChar ? Math.min(1, p.alpha * 1.25) : p.alpha;
    ctx.fillStyle = p.isChar
      ? (isCream ? p.darkColor : p.color)
      : (isCream ? '#475569' : '#e5e7eb');
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(renderParticles);
}

resizeCanvas();
initStars();
renderParticles();

/* ==================== GSAP DOT + I-BASE -> SEBASTIAN -> PORTFOLIO ==================== */
const introRig = document.getElementById('intro-rig');
const introDot = document.getElementById('intro-dot');
const introStick = document.getElementById('intro-stick');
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

  gsap.set(introRig, { display: 'flex', opacity: 1, scale: 1, x: 0, y: 0 });
  gsap.set(introDot, { y: -240, x: 0, scale: 1, opacity: 0 });
  gsap.set(introStick, { y: -260, x: 0, rotation: 0, opacity: 0 });
  gsap.set('.intro-center', { y: 0 });
  gsap.set(introWord, { opacity: 1, scale: 1, letterSpacing: '-0.03em', filter: 'blur(0px)' });
  gsap.set(introSub, { opacity: 0, y: 10 });
  gsap.set(scrollCue, { opacity: 0 });
  topBar.classList.remove('visible');
  introWord.innerHTML = '';

  const tl = gsap.timeline();
  introTl = tl;

  // 1. Dot drops and bounces
  tl.to(introDot, { y: 0, opacity: 1, duration: 0.55, ease: 'bounce.out' })

  // 2. Base of "i" drops onto it cleanly
    .to(introStick, { y: 0, opacity: 1, duration: 0.45, ease: 'bounce.out' }, '-=0.1')

  // 3. That "i" stays and glides into the "I" of SEBASTIAN as the other letters fan out around it
    .call(() => {
      const chars = splitChars('SEBASTIAN');
      const iChar = chars[6]; // S-E-B-A-S-T-[I]-A-N
      const rigRect = introRig.getBoundingClientRect();
      const iRect = iChar.getBoundingClientRect();
      const dx = (iRect.left + iRect.width / 2) - (rigRect.left + rigRect.width / 2);
      const dy = (iRect.top + iRect.height / 2) - (rigRect.top + rigRect.height / 2);

      // Hide all chars initially
      gsap.set(chars, { opacity: 0 });
      chars.forEach((c, idx) => {
        if (idx !== 6) {
          const offset = idx < 6 ? -36 : 36;
          gsap.set(c, { x: offset, scale: 0.85, filter: 'blur(6px)' });
        }
      });

      // Slide the "i" rig directly into the "I" slot of SEBASTIAN
      gsap.to(introRig, {
        x: dx,
        y: dy,
        scale: iRect.height / 110,
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(iChar, { opacity: 1 });
          gsap.to(introRig, { opacity: 0, duration: 0.15, onComplete: () => gsap.set(introRig, { display: 'none' }) });
        }
      });

      // Fan out the rest of SEBASTIAN around the "i"
      chars.forEach((c, idx) => {
        if (idx !== 6) {
          gsap.to(c, {
            opacity: 1,
            x: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.55,
            delay: 0.2 + Math.abs(idx - 6) * 0.04,
            ease: 'expo.out'
          });
        }
      });
    }, null, '+=0.15')
    .to({}, { duration: 1.0 })

  // 4. Converts to PORTFOLIO + Big Lion behind it
    .to(introWord, {
      opacity: 0,
      scale: 0.94,
      filter: 'blur(10px)',
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        const chars = splitChars('PORTFOLIO');
        gsap.set(introWord, { opacity: 1, scale: 1, filter: 'blur(0px)' });
        gsap.fromTo(
          chars,
          { opacity: 0, scale: 1.1, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, stagger: 0.024, ease: 'expo.out' }
        );
        characterActive = true;
        spawnCharacterParticles();
      }
    })

  // 5. Reveal subtitle, top bar & scroll cue
    .to({}, { duration: 0.45 })
    .to(introSub, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' })
    .call(() => topBar.classList.add('visible'))
    .to(scrollCue, { opacity: 1, duration: 0.5 }, '-=0.25');
}

window.addEventListener('DOMContentLoaded', playIntro);

document.getElementById('replay-intro-btn')?.addEventListener('click', () => {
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

const topJumpBtn = document.getElementById('top-jump-btn');
const topJumpLabel = document.getElementById('top-jump-label');
const lampBtn = document.getElementById('lamp-btn');
const aboutColorPop = document.getElementById('about-color-pop');
const customColorInput = document.getElementById('about-custom-color');
let isAboutColorLight = false;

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

  const lampWrap = document.getElementById('lamp-wrap');
  if (smoothScroll > 0.55) {
    if (!stageAbout.classList.contains('visible')) {
      stageAbout.classList.add('visible');
      animateStatCounters();
    }
    lampWrap?.classList.add('visible');
    if (topJumpBtn && !topJumpBtn.classList.contains('up')) {
      topJumpBtn.classList.add('up');
      if (topJumpLabel) topJumpLabel.textContent = 'Home';
    }
    if (isAboutColorLight) document.body.classList.add('about-light');
  } else {
    stageAbout.classList.remove('visible');
    lampWrap?.classList.remove('visible');
    document.body.classList.remove('about-light');
    aboutColorPop?.classList.remove('open');
    if (topJumpBtn && topJumpBtn.classList.contains('up')) {
      topJumpBtn.classList.remove('up');
      if (topJumpLabel) topJumpLabel.textContent = 'About Me';
    }
  }

  requestAnimationFrame(renderWater);
}
renderWater();

function animateStatCounters() {
  document.querySelectorAll('.stat-num').forEach((el) => {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };
    gsap.killTweensOf(obj);
    gsap.to(obj, {
      val: target,
      duration: 1.4,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = obj.val.toFixed(decimals) + suffix;
      }
    });
  });
}

document.getElementById('top-jump-btn')?.addEventListener('click', () => {
  switchView('home');
  const isAtAbout = document.getElementById('top-jump-btn')?.classList.contains('up');
  homeScroll.scrollTo({
    top: isAtAbout ? 0 : homeScroll.scrollHeight - homeScroll.clientHeight,
    behavior: 'smooth'
  });
});

document.getElementById('about-open-discord')?.addEventListener('click', openDiscordModal);

/* ==================== HANGING LAMP & THEME CONTROLS ==================== */

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shadeHex(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r * factor), clamp(g * factor), clamp(b * factor)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function applyAboutTheme(hex, originEvent) {
  const updateDOM = () => {
    const { r, g, b } = hexToRgb(hex);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    isAboutColorLight = lum > 0.62;

    stageAbout.style.setProperty('--about-top', hex);
    stageAbout.style.setProperty('--about-mid', shadeHex(hex, isAboutColorLight ? 0.94 : 0.68));
    stageAbout.style.setProperty('--about-bot', shadeHex(hex, isAboutColorLight ? 0.86 : 0.42));

    if (stageAbout.classList.contains('visible')) {
      document.body.classList.toggle('about-light', isAboutColorLight);
    }
    if (customColorInput) customColorInput.value = hex;

    document.querySelectorAll('.cp-swatch').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color?.toLowerCase() === hex.toLowerCase());
    });
  };

  const inkCircle = document.getElementById('ink-mask-circle');
  if (document.startViewTransition && originEvent && inkCircle) {
    const rect = lampBtn?.getBoundingClientRect();
    const cx = rect ? (rect.left + rect.width / 2) / window.innerWidth : 0.92;
    const cy = rect ? (rect.top + rect.height / 2) / window.innerHeight : 0.06;
    inkCircle.setAttribute('cx', cx.toFixed(3));
    inkCircle.setAttribute('cy', cy.toFixed(3));
    inkCircle.setAttribute('r', '0');

    const transition = document.startViewTransition(updateDOM);
    transition.ready.then(() => {
      gsap.to(inkCircle, {
        attr: { r: 1.85 },
        duration: 1.55,
        ease: 'power2.inOut'
      });
    });
  } else {
    updateDOM();
  }
}

lampBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  gsap.fromTo(lampBtn, { y: 11 }, { y: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' });
  if (stageAbout.classList.contains('visible')) {
    aboutColorPop?.classList.toggle('open');
  }
});

document.querySelectorAll('.cp-swatch').forEach((sw) => {
  sw.addEventListener('click', (e) => {
    e.stopPropagation();
    if (sw.dataset.color) applyAboutTheme(sw.dataset.color, e);
  });
});

customColorInput?.addEventListener('input', (e) => {
  applyAboutTheme(e.target.value);
});

window.addEventListener('click', (e) => {
  if (aboutColorPop && !e.target.closest('#lamp-wrap')) {
    aboutColorPop.classList.remove('open');
  }
});
const gridCanvas = document.getElementById('about-grid-canvas');
if (gridCanvas) {
  const gCtx = gridCanvas.getContext('2d');
  let gridDots = [];
  const spacing = 34;
  const repelRadius = 115;

  function buildDotGrid() {
    gridCanvas.width = window.innerWidth;
    gridCanvas.height = window.innerHeight;
    gridDots = [];
    for (let y = spacing / 2; y < gridCanvas.height; y += spacing) {
      for (let x = spacing / 2; x < gridCanvas.width; x += spacing) {
        gridDots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
      }
    }
  }
  window.addEventListener('resize', buildDotGrid);
  buildDotGrid();

  function renderDotGrid() {
    gCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);

    for (const d of gridDots) {
      const dx = d.x - mouse.x;
      const dy = d.y - mouse.y;
      const dist = Math.hypot(dx, dy);

      // Push dots aside cleanly to give the mouse space
      if (dist < repelRadius && dist > 0.1) {
        const push = ((repelRadius - dist) / repelRadius) * 4.2;
        d.vx += (dx / dist) * push;
        d.vy += (dy / dist) * push;
      }

      // Spring back to original grid spot
      d.vx += (d.ox - d.x) * 0.085;
      d.vy += (d.oy - d.y) * 0.085;
      d.vx *= 0.8;
      d.vy *= 0.8;
      d.x += d.vx;
      d.y += d.vy;

      const disp = Math.hypot(d.x - d.ox, d.y - d.oy);
      const alpha = Math.min(0.75, 0.18 + disp * 0.015);
      gCtx.fillStyle = disp > 4 ? `rgba(56, 189, 248, ${alpha})` : `rgba(148, 163, 184, ${alpha})`;
      gCtx.beginPath();
      gCtx.arc(d.x, d.y, disp > 6 ? 1.9 : 1.35, 0, Math.PI * 2);
      gCtx.fill();
    }

    requestAnimationFrame(renderDotGrid);
  }
  renderDotGrid();
}


/* ==================== VIEW 2: SERVER DESIGN (CLICKABLE CHANNELS + CURSOR POPUP) ==================== */
const SERVER_CATEGORIES = [
  {
    id: 'gate',
    accent: '#22d3ee',
    title: 'GATE & IMPORTANT',
    channels: [
      { type: 'hash', name: '[✅] verification', badge: 'Onboarding', desc: 'Bot-gated captcha & anti-raid verification gate before members unlock the server.' },
      { type: 'hash', name: '[📩] invites', badge: 'Tracking', desc: 'Logs invite links and referral milestones for community growth events.' },
      { type: 'hash', name: '[🔗] game-links', badge: 'Read-Only', desc: 'Verified official game links, group URLs, and store redirects.' },
      { type: 'rules', name: '[📝] rules', badge: 'Read-Only', desc: 'Clear server guidelines, TOS compliance, and moderation strike policy.' },
      { type: 'announce', name: '[📢] announcement', badge: 'Broadcast', desc: 'Major updates, game releases, and server-wide notices.' },
      { type: 'announce', name: '[📣] sub-announcement', badge: 'Updates', desc: 'Minor patch notes, sneak peeks, and event reminders.' },
      { type: 'hash', name: '[📝] server-faq', badge: 'Read-Only', desc: 'Answers to common server, role, and perk questions.' },
      { type: 'forum', name: '[🎮] game-faq', badge: 'Forum', desc: 'Structured Q&A threads for game mechanics and beginner guides.' },
      { type: 'lock', name: '[💬] faq-chat', badge: 'Locked / Helper', desc: 'Quick helper-assisted channel for questions not covered in FAQ.' }
    ]
  },
  {
    id: 'community',
    accent: '#5865f2',
    title: 'GENERAL & INTL',
    channels: [
      { type: 'lock', name: '[💬] general-chat', badge: 'Main Hub', desc: 'Primary English community hangout with AutoMod & slowmode controls.' },
      { type: 'lock', name: '[💎] booster-chat', badge: 'Booster Only', desc: 'Exclusive lounge and perks channel for Server Boosters.' },
      { type: 'lock', name: '[🖼️] media', badge: 'Media Only', desc: 'Clips, screenshots, and fan art with embed/file-type permissions.' },
      { type: 'lock', name: '[🤖] bot-commands', badge: 'Bot Only', desc: 'Dedicated channel for level checks, economy, and utility commands.' },
      { type: 'lock', name: '[🌍] international-chat', badge: 'Global', desc: 'Multi-language chat hub for global community members.' },
      { type: 'lock', name: '[💬] portuguese-chat', badge: 'PT Region', desc: 'Dedicated Portuguese-speaking community space.' },
      { type: 'lock', name: '[💬] spanish-chat', badge: 'ES Region', desc: 'Dedicated Spanish-speaking community space.' },
      { type: 'lock', name: '[💬] french-chat', badge: 'FR Region', desc: 'Dedicated French-speaking community space.' }
    ]
  },
  {
    id: 'help',
    accent: '#f59e0b',
    title: 'HELP DESK',
    channels: [
      { type: 'hash', name: '[🎫] support', badge: 'Ticket Panel', desc: 'Interactive ticket launcher routing issues to the right staff department.' },
      { type: 'hash', name: '[⭐] starboard', badge: 'Automated', desc: 'Highlights top-reacted community messages automatically.' },
      { type: 'hash', name: '[💡] suggestions', badge: 'Voting', desc: 'Auto-threaded community feedback with upvote/downvote tracking.' },
      { type: 'hash', name: '[⚔️] grind-farm', badge: 'LFG / Co-op', desc: 'Squad finder and co-op farming coordination channel.' },
      { type: 'forum', name: '[🐛] bug-reports', badge: 'Forum', desc: 'Structured bug report tags (Open, Investigating, Fixed) for devs.' },
      { type: 'hash', name: '[❓] questions', badge: 'Support', desc: 'Peer-to-peer and helper Q&A before opening a private ticket.' },
      { type: 'hash', name: '[❓] pt-questions', badge: 'PT Support', desc: 'Portuguese help channel staffed by bilingual moderators.' }
    ]
  },
  {
    id: 'staff',
    accent: '#c084fc',
    title: 'TEAM & STAFF',
    channels: [
      { type: 'lock', name: '[📣] staff-news', badge: 'Staff Only', desc: 'Internal policy updates, promotions, and shift announcements.' },
      { type: 'lock', name: '[📜] staff-rules', badge: 'Staff Only', desc: 'Code of conduct, confidentiality, and moderation standards.' },
      { type: 'lock', name: '[📝] staff-guide', badge: 'Training', desc: 'Step-by-step handbook for ticket handling and escalations.' },
      { type: 'lock', name: '[🔍] staff-team', badge: 'Roster', desc: 'Live staff hierarchy, department leads, and timezone coverage.' },
      { type: 'lock', name: '[📅] staff-loa', badge: 'Leave Log', desc: 'Automated leave-of-absence requests and coverage tracking.' },
      { type: 'lock', name: '[🚨] exploit-reports', badge: 'High Priority', desc: 'Urgent exploit/security reports escalated straight to Senior Staff & Devs.' },
      { type: 'lock', name: '[💬] superior-chat', badge: 'Sr. Staff', desc: 'Private coordination room for Managers, Admins, and Leads.' },
      { type: 'lock', name: '[🔍] appeals', badge: 'Ban Appeals', desc: 'Structured review channel for ban and mute appeal verdicts.' },
      { type: 'voice', name: '[🔊] English Staff VC', badge: 'Voice • Locked', desc: 'Private voice room for staff meetings, interviews, and briefings.' }
    ]
  }
];

const CHAN_ICONS = {
  hash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M5.886 21a1 1 0 0 1-.987-1.164L5.864 14H2.5a1 1 0 0 1 0-2h3.698l.667-4H3.5a1 1 0 0 1 0-2h3.698l.816-4.888a1 1 0 1 1 1.972.328L9.225 6h5.973l.816-4.888a1 1 0 1 1 1.972.328L17.225 6H21.5a1 1 0 0 1 0 2h-4.608l-.667 4H20.5a1 1 0 0 1 0 2h-4.608l-.976 5.836a1 1 0 1 1-1.972-.328L13.864 14H7.891l-.976 5.836A1 1 0 0 1 5.886 21Zm2.339-9h5.973l.667-4H8.892l-.667 4Z"/></svg>',
  lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2ZM9 6a3 3 0 1 1 6 0v2H9V6Zm3 11a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5Z"/></svg>',
  announce: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a1 1 0 0 0-1.447-.894L9.764 6H5a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h1.2l1.62 4.32A1 1 0 0 0 8.76 21h2a1 1 0 0 0 .93-1.36L10.3 16h.46l6.79 3.89A1 1 0 0 0 19 19V3Z"/></svg>',
  rules: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-8.29 13.29a1 1 0 0 1-1.42 0l-3-3a1 1 0 1 1 1.42-1.42L10 14.17l6.29-6.3a1 1 0 1 1 1.42 1.42l-7 7Z"/></svg>',
  forum: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h1v3.5a.75.75 0 0 0 1.28.53L11.31 17H19a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3Z"/></svg>',
  voice: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77ZM16.5 12A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02ZM3 9v6h4l5 5V4L7 9H3Z"/></svg>'
};
const CHAN_ACTION_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>';

const sdGrid = document.getElementById('sd-cards-grid');
const sdScroll = document.getElementById('sd-scroll');
const sdStageChannels = document.getElementById('sd-stage-channels');
const chanPopover = document.getElementById('channel-popover');
const cpPopTitle = document.getElementById('cp-pop-title');
const cpPopBadge = document.getElementById('cp-pop-badge');
const cpPopDesc = document.getElementById('cp-pop-desc');
let activeChannelBtn = null;

function closeChannelPopover() {
  chanPopover?.classList.remove('open');
  if (activeChannelBtn) {
    activeChannelBtn.classList.remove('active');
    activeChannelBtn = null;
  }
}

if (sdGrid) {
  sdGrid.innerHTML = SERVER_CATEGORIES.map((cat) => `
    <div class="dc-cat-card" data-cat-id="${cat.id}" style="--cat-accent:${cat.accent}">
      <div class="dc-cat-head">
        <span class="dc-cat-title"><span class="dc-cat-dot"></span>${cat.title}</span>
        <span class="dc-cat-count">${cat.channels.length} CHANNELS</span>
      </div>
      <div class="dc-chan-list">
        ${cat.channels.map((ch) => `
          <button class="dc-chan-row" type="button" data-name="${ch.name}" data-badge="${ch.badge}" data-desc="${ch.desc}">
            <span class="dc-chan-ico">${CHAN_ICONS[ch.type] || CHAN_ICONS.hash}</span>
            <span class="dc-chan-name">${ch.name}</span>
            <span class="dc-chan-actions">${CHAN_ACTION_SVG}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `).join('');

  sdGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.dc-chan-row');
    if (!btn) return;
    e.stopPropagation();

    if (activeChannelBtn === btn && chanPopover.classList.contains('open')) {
      closeChannelPopover();
      return;
    }

    if (activeChannelBtn) activeChannelBtn.classList.remove('active');
    activeChannelBtn = btn;
    btn.classList.add('active');

    cpPopTitle.textContent = btn.dataset.name;
    cpPopBadge.textContent = btn.dataset.badge;
    cpPopDesc.textContent = btn.dataset.desc;

    const popW = 270;
    const popH = 125;
    const left = Math.min(window.innerWidth - popW - 14, Math.max(14, e.clientX + 14));
    const top = Math.min(window.innerHeight - popH - 14, Math.max(14, e.clientY + 12));
    chanPopover.style.left = `${left}px`;
    chanPopover.style.top = `${top}px`;
    chanPopover.classList.add('open');
  });
}

document.querySelectorAll('.sd-tag').forEach((tag) => {
  tag.addEventListener('click', () => {
    const wasActive = tag.classList.contains('active');
    document.querySelectorAll('.sd-tag').forEach((t) => t.classList.remove('active'));
    const selected = wasActive ? 'all' : tag.dataset.cat;
    if (!wasActive) tag.classList.add('active');

    document.querySelectorAll('.dc-cat-card').forEach((card) => {
      if (selected === 'all') {
        card.classList.remove('dimmed', 'highlighted');
      } else if (card.dataset.catId === selected) {
        card.classList.remove('dimmed');
        card.classList.add('highlighted');
      } else {
        card.classList.add('dimmed');
        card.classList.remove('highlighted');
      }
    });
    closeChannelPopover();
  });
});

window.addEventListener('click', (e) => {
  if (chanPopover?.classList.contains('open') && !e.target.closest('#channel-popover') && !e.target.closest('.dc-chan-row')) {
    closeChannelPopover();
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeChannelPopover();
});


/* ==================== VIEW 3: ROLE DESIGN (SCROLL REVEAL + RANDOM POP + CUSTOM ICONS) ==================== */
const ROLE_GROUPS = [
  {
    title: 'Leadership & Dev',
    accent: '#facc15',
    roles: [
      { name: 'Owner', color: '#facc15', badge: 'Full Control', icon: 'crown', desc: 'Server founder with full administrative, billing, and ownership permissions.' },
      { name: 'Co Owner', color: '#e2e8f0', badge: 'Executive', icon: 'crown', desc: 'Trusted second-in-command overseeing operations, leads, and major decisions.' },
      { name: 'Developer', color: '#ef4444', badge: 'Systems & Bots', icon: 'code', desc: 'Builds custom bots, webhooks, APIs, and manages technical integrations.' },
      { name: 'Contributor', color: '#94a3b8', badge: 'Builder', icon: 'spark', desc: 'Helps ship assets, translations, testing, and community resources.' },
      { name: 'Bots', color: '#64748b', badge: 'Automation', icon: 'bot', desc: 'Isolated bot role with scoped permissions for moderation, tickets, and logging.' }
    ]
  },
  {
    title: 'Staff & Operations',
    accent: '#818cf8',
    roles: [
      { name: 'Director', color: '#818cf8', badge: 'Department Head', icon: 'compass', desc: 'Directs staff departments, policy standards, and cross-team coordination.' },
      { name: 'Community Manager', color: '#5865f2', badge: 'Growth & Events', icon: 'globe', desc: 'Drives member engagement, events, announcements, and community health.' },
      { name: 'Administrator', color: '#c026d3', badge: 'High Staff', icon: 'shield', desc: 'Manages channel locks, staff promotions, escalations, and server security.' },
      { name: 'Senior Moderator', color: '#2563eb', badge: 'Lead Mod', icon: 'award', desc: 'Mentors moderators, handles ban appeals, and resolves complex tickets.' },
      { name: 'Moderator', color: '#0ea5e9', badge: 'Moderation', icon: 'gavel', desc: 'Enforces rules, handles timeouts/warns, and keeps chats safe 24/7.' },
      { name: 'Trial Moderator', color: '#22d3ee', badge: 'Probation', icon: 'eye', desc: 'Newly onboarded moderator learning ticket etiquette and AutoMod workflows.' }
    ]
  },
  {
    title: 'Creators & Community',
    accent: '#f472b6',
    roles: [
      { name: 'Content Creator', color: '#ef4444', badge: 'Partnered', icon: 'video', desc: 'Verified video/stream creators with media perks and feed announcements.' },
      { name: 'Creator Jr', color: '#fb7185', badge: 'Rising Creator', icon: 'mic', desc: 'Up-and-coming community creators featured in showcase channels.' },
      { name: 'Server Booster', color: '#f472b6', badge: 'VIP Perk', icon: 'gem', desc: 'Supports server level with exclusive chat, custom color, and media access.' },
      { name: 'Active Member', color: '#10b981', badge: 'Level Tier', icon: 'star', desc: 'Earned automatically through consistent, positive server activity.' },
      { name: 'Verified', color: '#22c55e', badge: 'Base Access', icon: 'check', desc: 'Granted after passing onboarding gate to unlock public community channels.' }
    ]
  }
];

const ROLE_ICONS = {
  crown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v2H3v-2Zm0-2L1 6l5.5 4.5L12 4l5.5 6.5L23 6l-2 10H3Z"/></svg>',
  code: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  spark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2Z"/></svg>',
  bot: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M11 2h2v3h4a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4V2Zm-2.5 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg>',
  compass: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.9 6.1-2.2 5.6-5.6 2.2 2.2-5.6 5.6-2.2Z"/></svg>',
  globe: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  shield: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5.5v6.2c0 5 3.4 9.5 8 10.8 4.6-1.3 8-5.8 8-10.8V5.5L12 2Z"/></svg>',
  award: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a6 6 0 1 0 6 6 6 6 0 0 0-6-6Zm-3.5 12.2L7 22l5-2.6L17 22l-1.5-7.8a7.9 7.9 0 0 1-7 0Z"/></svg>',
  gavel: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M14 13l-7.5 7.5a2.12 2.12 0 0 1-3-3L11 10"/><path d="m16 16 5-5"/><path d="m8 8 5-5"/><path d="m9 7 8 8"/></svg>',
  eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C6.5 5 2 9.5 1 12c1 2.5 5.5 7 11 7s10-4.5 11-7c-1-2.5-5.5-7-11-7Zm0 11a4 4 0 1 1 4-4 4 4 0 0 1-4 4Z"/></svg>',
  video: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M15 6H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm7 1.5-4 3v3l4 3v-9Z"/></svg>',
  mic: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Zm-6 9a1 1 0 1 0-2 0 8 8 0 0 0 7 7.93V21H8a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-3v-2.07A8 8 0 0 0 20 11a1 1 0 1 0-2 0 6 6 0 0 1-12 0Z"/></svg>',
  gem: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12l4 6-10 12L2 9l4-6Z"/></svg>',
  star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2Z"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>'
};

const rdGrid = document.getElementById('rd-groups-grid');
const rdScroll = document.getElementById('rd-scroll');
const rdHero = document.getElementById('rd-hero');
const rdStage = document.getElementById('rd-stage');
let rdRevealed = false;

if (rdGrid) {
  rdGrid.innerHTML = ROLE_GROUPS.map((grp) => `
    <div class="rd-group-card" style="--grp-accent:${grp.accent}">
      <div class="rd-group-head">
        <span class="rd-group-title">${grp.title}</span>
        <span class="rd-group-count">${grp.roles.length} ROLES</span>
      </div>
      <div class="rd-role-list">
        ${grp.roles.map((r) => `
          <button class="rd-role-row" type="button" style="--role-color:${r.color}" data-name="${r.name}" data-badge="${r.badge}" data-desc="${r.desc}">
            <span class="rd-role-icon">${ROLE_ICONS[r.icon] || ROLE_ICONS.shield}</span>
            <span class="rd-role-name">${r.name}</span>
            <span class="rd-role-dot"></span>
          </button>
        `).join('')}
      </div>
    </div>
  `).join('');

  rdGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.rd-role-row');
    if (!btn) return;
    e.stopPropagation();

    if (activeChannelBtn === btn && chanPopover.classList.contains('open')) {
      closeChannelPopover();
      return;
    }

    if (activeChannelBtn) activeChannelBtn.classList.remove('active');
    activeChannelBtn = btn;
    btn.classList.add('active');

    cpPopTitle.textContent = btn.dataset.name;
    cpPopBadge.textContent = btn.dataset.badge;
    cpPopDesc.textContent = btn.dataset.desc;

    const popW = 270;
    const popH = 125;
    const left = Math.min(window.innerWidth - popW - 14, Math.max(14, e.clientX + 14));
    const top = Math.min(window.innerHeight - popH - 14, Math.max(14, e.clientY + 12));
    chanPopover.style.left = `${left}px`;
    chanPopover.style.top = `${top}px`;
    chanPopover.classList.add('open');
  });
}

sdScroll?.addEventListener('scroll', () => {
  const max = sdScroll.scrollHeight - sdScroll.clientHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, sdScroll.scrollTop / max)) : 0;

  // Stage 1 (Channels) glides upward and disappears as you scroll
  if (sdStageChannels) {
    sdStageChannels.style.transform = `translateY(${-p * 110}px)`;
    sdStageChannels.style.opacity = String(Math.max(0, 1 - p * 2.2));
    sdStageChannels.style.pointerEvents = p > 0.35 ? 'none' : 'auto';
  }

  // Stage 2 (Roles) pops in randomly!
  if (p > 0.35) {
    if (!rdRevealed) {
      rdRevealed = true;
      rdStage?.classList.add('visible');
      closeChannelPopover();
      gsap.fromTo(
        '.rd-role-row',
        { opacity: 0, scale: 0.72, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, stagger: { amount: 0.65, from: 'random' }, ease: 'back.out(1.7)' }
      );
    }
  } else {
    if (rdRevealed) closeChannelPopover();
    rdRevealed = false;
    rdStage?.classList.remove('visible');
  }
});
