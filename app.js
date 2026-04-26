const currentTimeEl = document.getElementById('currentTime');
const alarmInput = document.getElementById('alarmInput');
const setBtn = document.getElementById('setBtn');
const cancelBtn = document.getElementById('cancelBtn');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const alarmRinging = document.getElementById('alarmRinging');
const dismissBtn = document.getElementById('dismissBtn');

let alarmTime = null;
let audioCtx = null;
let beepInterval = null;
let alarmFired = false;

function getAudioContext() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playBeep() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.4);
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateClock() {
  const now = new Date();
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  currentTimeEl.textContent = `${h}:${m}:${s}`;

  if (alarmTime && !alarmFired) {
    const current = `${h}:${m}`;
    if (current === alarmTime && now.getSeconds() === 0) {
      triggerAlarm();
    }
  }
}

function triggerAlarm() {
  alarmFired = true;
  alarmRinging.classList.remove('hidden');
  beepInterval = setInterval(playBeep, 800);
}

function setAlarm() {
  const val = alarmInput.value;
  if (!val) return;
  alarmTime = val;
  alarmFired = false;
  setBtn.disabled = true;
  cancelBtn.disabled = false;
  alarmInput.disabled = true;
  statusDot.classList.add('active');
  statusText.textContent = `Alarm set for ${val}`;
}

function cancelAlarm() {
  alarmTime = null;
  alarmFired = false;
  setBtn.disabled = false;
  cancelBtn.disabled = true;
  alarmInput.disabled = false;
  statusDot.classList.remove('active');
  statusText.textContent = 'No alarm set';
  dismissAlarm();
}

function dismissAlarm() {
  alarmRinging.classList.add('hidden');
  if (beepInterval) {
    clearInterval(beepInterval);
    beepInterval = null;
  }
}

setBtn.addEventListener('click', setAlarm);
cancelBtn.addEventListener('click', cancelAlarm);
dismissBtn.addEventListener('click', () => {
  dismissAlarm();
  cancelAlarm();
});

setInterval(updateClock, 1000);
updateClock();
