'use strict';
const byId = id => document.getElementById(id);
const labels = [...document.querySelectorAll('[data-en]')];
for (const label of labels) label.dataset.fr = label.textContent;
const selector = byId('language');
let language = 'fr';
try { language = localStorage.getItem('lycee-omar-language') || 'fr'; } catch {}
function translate(value) {
  language = ['en', 'ar'].includes(value) ? value : 'fr';
  selector.value = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  for (const label of labels) label.textContent = label.dataset[language];
}
translate(language);
selector.addEventListener('change', () => {
  translate(selector.value);
  try { localStorage.setItem('lycee-omar-language', language); } catch {}
});
const pins = [...document.querySelectorAll('[data-pin]')];
const notes = [...document.querySelectorAll('[data-note]')];
for (const pin of pins) {
  pin.addEventListener('click', () => {
    for (const other of pins) other.setAttribute('aria-pressed', String(pin === other));
    for (const note of notes) note.hidden = note.dataset.note !== pin.dataset.pin;
  });
}
const projection = byId('projection');
const frames = [...document.querySelectorAll('[data-frame]')];
let slide = 0;
function showSlide(index) {
  slide = (index + frames.length) % frames.length;
  frames.forEach((frame, n) => { frame.hidden = n !== slide; });
  byId('proj-title').textContent = (slide + 1) + ' / ' + frames.length;
}
function openSlide(index) {
  showSlide(index);
  projection.showModal();
}
byId('show-slides').onclick = () => openSlide(0);
for (const plate of document.querySelectorAll('[data-slide]')) {
  plate.onclick = () => openSlide(Number(plate.dataset.slide));
}
byId('previous').onclick = () => showSlide(slide - 1);
byId('next').onclick = () => showSlide(slide + 1);
projection.onkeydown = event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(slide + 1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(slide - 1); }
};
const find = selector => document.querySelector(selector);
const dialog = find('#postcard');
const canvas = find('canvas');
const ctx = canvas.getContext('2d');
const view = find('#view');
const signature = find('#signature');
const save = find('#save-card');
let currentImage;
let revision = 0;
let downloadUrl;
function updateDownload() {
  const version = ++revision;
  save.removeAttribute('href');
  canvas.toBlob(blob => {
    if (!blob || version !== revision) return;
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = URL.createObjectURL(blob);
    save.href = downloadUrl;
  }, 'image/png');
}
function draw() {
  if (!currentImage) return;
  ctx.fillStyle = '#faf4e5';
  ctx.fillRect(0, 0, 1200, 800);
  const scale = Math.max(1140 / currentImage.width, 490 / currentImage.height);
  const w = 1140 / scale, h = 490 / scale;
  ctx.drawImage(currentImage, (currentImage.width-w)/2, (currentImage.height-h)/2, w, h, 30, 30, 1140, 490);
  ctx.fillStyle = '#173d35';
  ctx.font = '22px sans-serif';
  ctx.fillText('OUJDA   /   MAROC                                         1915', 42, 570);
  ctx.font = 'italic 61px Georgia';
  ctx.fillText('Lycée Omar Ibn Abdellaziz', 40, 658, 1110);
  ctx.font = '30px Georgia';
  ctx.fillText(signature.value.trim(), 44, 724, 1100);
  ctx.font = '18px sans-serif';
  ctx.fillText('Photo © Moonik · Wikimedia Commons · CC BY-SA 3.0 · recadrage / crop', 44, 773);
  updateDownload();
}
function loadView() {
  const chosen = view.value;
  const picture = new Image();
  currentImage = null;
  revision++;
  save.removeAttribute('href');
  find('#card-status').textContent = '';
  picture.onload = () => {
    if (view.value !== chosen) return;
    currentImage = picture;
    draw();
  };
  picture.onerror = () => {
    if (view.value === chosen) find('#card-status').textContent = {fr: 'Photo indisponible. Choisissez une autre vue.', ar: 'الصورة غير متوفرة. اختر صورة أخرى.', en: 'Photo unavailable. Choose another view.'}[language];
  };
  picture.src = chosen;
}
find('#open-card').onclick = () => { dialog.showModal(); loadView(); };
view.onchange = loadView;
signature.oninput = draw;
