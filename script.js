// 2027 countdown — January 1, 2027 at midnight in the visitor's local timezone.
const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
const byId = id => document.getElementById(id);
function tick() {
  const diff = target - Date.now();
  if (diff <= 0) {
    byId('timer').innerHTML = '<div class="timer-unit" style="min-width:260px"><strong>2027 ✦</strong><span>THE CELEBRATION IS HERE</span></div>';
    return;
  }
  byId('days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
  byId('hours').textContent = String(Math.floor(diff % 86400000 / 3600000)).padStart(2, '0');
  byId('minutes').textContent = String(Math.floor(diff % 3600000 / 60000)).padStart(2, '0');
  byId('seconds').textContent = String(Math.floor(diff % 60000 / 1000)).padStart(2, '0');
}
tick(); setInterval(tick, 1000);

// Canvas fireworks: launch on a timer and when the celebration button is clicked.
const canvas = byId('fx'), ctx = canvas.getContext('2d');
let w = 0, h = 0, particles = [];
const palette = ['#f5d58d', '#fff0c2', '#c69b5b', '#f4a982', '#d5c1ff', '#ffffff'];
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = innerWidth; h = innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();
function explode(x = w * (.15 + Math.random() * .7), y = h * (.12 + Math.random() * .48)) {
  const color = palette[Math.floor(Math.random() * palette.length)];
  const total = 85 + Math.floor(Math.random() * 55);
  for (let i = 0; i < total; i++) {
    const a = Math.PI * 2 * i / total, speed = 1 + Math.random() * 4.2;
    particles.push({x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 1, fade: .006 + Math.random() * .012, color, size: .7 + Math.random() * 1.8});
  }
}
function frame() {
  ctx.clearRect(0, 0, w, h);
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vx *= .991; p.vy = p.vy * .991 + .018; p.life -= p.fade;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.shadowBlur = 10; ctx.shadowColor = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0; requestAnimationFrame(frame);
}
frame();
setInterval(() => { if (Math.random() > .25) explode(); }, 1250);

function grandCelebration() {
  for (let i = 0; i < 13; i++) setTimeout(() => explode(), i * 130);
  // Brief visual flash, with no forced audio.
  document.body.classList.remove('celebrating');
  void document.body.offsetWidth;
  document.body.classList.add('celebrating');
}
byId('launch').addEventListener('click', grandCelebration);

const overlay = byId('wish-overlay');
function showWish(name) {
  byId('popup-title').textContent = name ? `A golden year, ${name}.` : 'May your year be golden.';
  byId('popup-message').textContent = name
    ? `${name}, may 2027 bring you courage for new adventures, peace in your heart, and countless reasons to smile. Your next chapter starts now.`
    : 'May 2027 bring you courage for new adventures, peace in your heart, and countless reasons to smile.';
  overlay.classList.add('show'); overlay.setAttribute('aria-hidden', 'false');
}
function closeWish() { overlay.classList.remove('show'); overlay.setAttribute('aria-hidden', 'true'); }
byId('wish-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = byId('guest-name').value.trim();
  if (!name) { byId('guest-name').focus(); byId('personal-result').textContent = 'Please enter a name first.'; return; }
  byId('personal-result').textContent = `A little magic is on its way, ${name} ✦`;
  showWish(name);
});
byId('popup-close').addEventListener('click', closeWish);
byId('popup-celebrate').addEventListener('click', () => { closeWish(); grandCelebration(); });
overlay.addEventListener('click', event => { if (event.target === overlay) closeWish(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeWish(); });


// Theme switcher: gold, purple and blue.
document.querySelectorAll('.theme-dot').forEach(button => {
  button.addEventListener('click', () => {
    document.body.dataset.theme = button.dataset.theme;
    document.querySelectorAll('.theme-dot').forEach(dot => dot.classList.toggle('active', dot === button));
  });
});

// Surprise wish generator.
const surpriseWishes = [
  "May your courage be louder than your doubts, and your dreams bigger than your fears.",
  "May you find joy in little things and magic in unexpected places.",
  "May 2027 open doors you never knew existed.",
  "May your days be full of purpose, your nights full of peace, and your heart full of hope.",
  "Here's to bold choices, kind people, and stories worth remembering."
];
byId('surprise-wish').addEventListener('click', () => {
  const wish = surpriseWishes[Math.floor(Math.random() * surpriseWishes.length)];
  byId('popup-title').textContent = 'A surprise wish for you.';
  byId('popup-message').textContent = wish;
  byId('copy-wish').dataset.wish = wish;
  overlay.classList.add('show'); overlay.setAttribute('aria-hidden', 'false');
});

// Copy/share current greeting.
byId('copy-wish').addEventListener('click', async () => {
  const text = `${byId('popup-title').textContent}\n${byId('popup-message').textContent}\nHappy New Year 2027!`;
  const button = byId('copy-wish');
  try {
    if (navigator.share) {
      await navigator.share({title: 'Happy New Year 2027', text});
      button.textContent = 'SHARED ✓';
    } else {
      await navigator.clipboard.writeText(text);
      button.textContent = 'COPIED ✓';
    }
  } catch (error) {
    // Sharing can be cancelled by the visitor; keep the dialog open.
  }
});

// Optional synthesized ambient chime loop. Browsers require a user gesture first.
let musicContext = null, musicOscillators = [], musicActive = false, musicLoop = null;
function chime() {
  if (!musicActive) return;
  musicContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const now = musicContext.currentTime;
  [523.25, 659.25, 783.99, 659.25].forEach((hz, i) => {
    const osc = musicContext.createOscillator(), gain = musicContext.createGain();
    osc.type = 'sine'; osc.frequency.value = hz;
    gain.gain.setValueAtTime(.0001, now + i * .22);
    gain.gain.exponentialRampToValueAtTime(.025, now + i * .22 + .04);
    gain.gain.exponentialRampToValueAtTime(.0001, now + i * .22 + .55);
    osc.connect(gain); gain.connect(musicContext.destination);
    osc.start(now + i * .22); osc.stop(now + i * .22 + .58);
  });
}
byId('music-toggle').addEventListener('click', async () => {
  musicActive = !musicActive;
  byId('music-toggle').querySelector('span').textContent = musicActive ? 'Music: On' : 'Music: Off';
  if (musicActive) {
    musicContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (musicContext.state === 'suspended') await musicContext.resume();
    chime(); musicLoop = setInterval(chime, 2600);
  } else {
    clearInterval(musicLoop);
  }
});

// Memory wall: visitors can add and remove notes during this browser session.
byId('memory-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = byId('memory-input'), value = input.value.trim();
  if (!value) { input.focus(); return; }
  const card = document.createElement('article');
  card.className = 'memory-note';
  const star = document.createElement('span'); star.textContent = '✦';
  const paragraph = document.createElement('p'); paragraph.textContent = value;
  const small = document.createElement('small'); small.textContent = 'A MOMENT TO REMEMBER';
  const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Remove memory');
  remove.addEventListener('click', () => card.remove());
  card.append(remove, star, paragraph, small);
  byId('memory-wall').prepend(card);
  input.value = '';
});

// Live world clock using the selected city's timezone.
function updateWorldClock() {
  const zone = byId('city-select').value;
  const now = new Date();
  byId('world-time').textContent = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(now);
  byId('world-date').textContent = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(now);
}
byId('city-select').addEventListener('change', updateWorldClock);
updateWorldClock(); setInterval(updateWorldClock, 1000);


// Personal greeting card studio.
const templates = {
  warm: "Wishing you a year filled with love, laughter, good health and beautiful moments. May every day bring a new reason to smile.",
  success: "May this year open new doors, reward your hard work and bring you closer to every dream. Keep believing in yourself!",
  fun: "New year, new adventures, more laughter and unforgettable memories! Let's make 2027 our happiest chapter yet!",
  short: "Wishing you peace, joy and endless possibilities. May your 2027 shine bright!"
};
let uploadedPhotoUrl = null;
function getCardMessage() {
  const custom = byId('custom-message').value.trim();
  return custom || templates[byId('wish-template').value];
}
function updateCardPreview() {
  const recipient = byId('recipient-name').value.trim();
  const sender = byId('sender-name').value.trim();
  const relation = byId('relationship').value;
  byId('preview-greeting').textContent = `Happy New Year, ${recipient || relation}!`;
  byId('preview-message').textContent = getCardMessage();
  byId('preview-from').textContent = sender ? `WITH LOVE · ${sender.toUpperCase()}` : 'WITH LOVE · FROM ME';
}
['sender-name', 'recipient-name', 'relationship', 'wish-template', 'custom-message'].forEach(id => {
  byId(id).addEventListener('input', updateCardPreview);
  byId(id).addEventListener('change', updateCardPreview);
});
byId('photo-upload').addEventListener('change', event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    alert('Please choose a JPG, PNG or WEBP image.');
    event.target.value = '';
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    alert('Please choose an image smaller than 8 MB.');
    event.target.value = '';
    return;
  }
  if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
  uploadedPhotoUrl = URL.createObjectURL(file);
  byId('card-photo').src = uploadedPhotoUrl;
  byId('card-photo').hidden = false;
  byId('photo-placeholder').hidden = true;
});
byId('wish-template').addEventListener('change', () => {
  // A selected template updates the text unless the visitor has written a custom message.
  if (!byId('custom-message').value.trim()) updateCardPreview();
});
byId('random-message').addEventListener('click', () => {
  const choices = Object.keys(templates);
  const current = byId('wish-template').value;
  const next = choices.filter(key => key !== current)[Math.floor(Math.random() * (choices.length - 1))];
  byId('wish-template').value = next;
  byId('custom-message').value = '';
  updateCardPreview();
});

// Render the greeting card into a downloadable PNG, including the selected photo.
function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}
async function makeGreetingPng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 1500;
  const c = canvas.getContext('2d');
  const gradient = c.createRadialGradient(600, 200, 20, 600, 500, 1100);
  gradient.addColorStop(0, '#76532b'); gradient.addColorStop(.4, '#251a1b'); gradient.addColorStop(1, '#0d0b10');
  c.fillStyle = gradient; c.fillRect(0, 0, 1200, 1500);
  c.strokeStyle = '#d8b878'; c.lineWidth = 3; c.strokeRect(35, 35, 1130, 1430);
  c.strokeStyle = '#8d6c3e'; c.lineWidth = 1; c.strokeRect(55, 55, 1090, 1390);
  c.textAlign = 'center';
  const photo = byId('card-photo');
  if (!photo.hidden && photo.complete && photo.naturalWidth) {
    c.save(); c.beginPath(); c.arc(600, 280, 135, 0, Math.PI * 2); c.clip();
    const scale = Math.max(270 / photo.naturalWidth, 270 / photo.naturalHeight);
    const sw = 270 / scale, sh = 270 / scale;
    c.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2, sw, sh, 465, 145, 270, 270);
    c.restore();
    c.strokeStyle = '#d8b878'; c.lineWidth = 8; c.beginPath(); c.arc(600, 280, 139, 0, Math.PI * 2); c.stroke();
  } else {
    c.fillStyle = '#d8b878'; c.font = '70px Georgia'; c.fillText('✦', 600, 290);
  }
  c.fillStyle = '#dfc58f'; c.font = '24px Arial'; c.letterSpacing = '8px'; c.fillText('A NEW CHAPTER BEGINS', 600, 500);
  const gold = c.createLinearGradient(0, 520, 0, 850); gold.addColorStop(0, '#fff0c5'); gold.addColorStop(.55, '#c99c54'); gold.addColorStop(1, '#f1d9a3');
  c.fillStyle = gold; c.font = 'bold 250px Arial'; c.fillText('2027', 600, 760);
  const recipient = byId('recipient-name').value.trim() || byId('relationship').value;
  c.fillStyle = '#fff0d0'; c.font = '64px Georgia'; c.fillText(`Happy New Year, ${recipient}!`, 600, 900);
  c.fillStyle = '#d8c8aa'; c.font = '38px Georgia';
  const message = getCardMessage();
  const words = message.split(/\s+/); let lines = [], line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (c.measureText(test).width > 900 && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 4).forEach((text, i) => c.fillText(text, 600, 1010 + i * 58));
  const sender = byId('sender-name').value.trim();
  c.fillStyle = '#d4b778'; c.font = '24px Arial';
  c.fillText(sender ? `WITH LOVE · ${sender.toUpperCase()}` : 'WITH LOVE · FROM ME', 600, 1325);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}
byId('download-card').addEventListener('click', async () => {
  const blob = await makeGreetingPng();
  if (!blob) { alert('Could not create the image. Please try another photo.'); return; }
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = 'my-happy-new-year-2027-greeting.png';
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
});
byId('share-card').addEventListener('click', async () => {
  const blob = await makeGreetingPng();
  if (!blob) return;
  const file = new File([blob], 'happy-new-year-2027.png', {type: 'image/png'});
  try {
    if (navigator.canShare && navigator.canShare({files: [file]})) {
      await navigator.share({title: 'Happy New Year 2027', text: 'A New Year wish for you!', files: [file]});
    } else {
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = 'happy-new-year-2027.png'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      alert('Your greeting image was downloaded. You can now attach it in WhatsApp or Messenger.');
    }
  } catch (error) {
    // The visitor may cancel the native share sheet.
  }
});
updateCardPreview();
