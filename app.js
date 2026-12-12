const samples = [
  { id: 'drive', song: 'Night Drive', artist: 'Illustrative memory', type: 'place', x: 23, y: 31, color: 'blue', note: 'The city thins out after midnight. Streetlights pass like a slow metronome, and for once there is nowhere else to be.', era: 'A PLACE' },
  { id: 'kitchen', song: 'Sunday Static', artist: 'Illustrative memory', type: 'people', x: 43, y: 50, color: 'coral', note: 'A radio in the next room. Someone humming without knowing the words. The memory is mostly warmth and ordinary noise.', era: 'PEOPLE' },
  { id: 'train', song: 'Platform 4', artist: 'Illustrative memory', type: 'change', x: 68, y: 25, color: 'gold', note: 'The first trip alone. Nervousness felt a lot like excitement, and the two were hard to separate until later.', era: 'A THRESHOLD' },
  { id: 'rain', song: 'Rain on the Awning', artist: 'Illustrative memory', type: 'ordinary', x: 79, y: 57, color: 'green', note: 'Waiting for the rain to stop after a long day. Nothing important happened. That might be why this one stayed.', era: 'SMALL HOURS' },
  { id: 'voicemail', song: 'The Old Voicemail', artist: 'Illustrative memory', type: 'people', x: 54, y: 77, color: 'blue', note: 'A familiar voice preserved in a recording. The sound is still there; the moment around it has changed.', era: 'PEOPLE' },
  { id: 'morning', song: 'First Light', artist: 'Illustrative memory', type: 'change', x: 29, y: 69, color: 'coral', note: 'The morning after a difficult decision. The song did not make the choice, but it marks when the next part began.', era: 'A THRESHOLD' }
];
const links = [['drive','kitchen'],['kitchen','rain'],['train','morning'],['morning','voicemail'],['voicemail','kitchen'],['drive','train']];
let memories = samples.map(item => ({...item, sample:true}));
let filter = 'all';
let selected = null;
const nodeHost = document.querySelector('#nodes');
const map = document.querySelector('#map');
const detail = document.querySelector('#detail');
const svg = document.querySelector('#connections');
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function render() {
  nodeHost.innerHTML = '';
  const shown = memories.filter(item => filter === 'all' || item.type === filter);
  for (const item of memories) {
    const button = document.createElement('button');
    button.className = `node color-${item.color}${shown.includes(item) ? '' : ' hidden'}${selected === item.id ? ' selected' : ''}`;
    button.hidden = !shown.includes(item);
    button.style.left = `${item.x}%`;
    button.style.top = `${item.y}%`;
    button.dataset.id = item.id;
    button.setAttribute('aria-label', `${item.song}, ${item.era.toLowerCase()} memory`);
    button.setAttribute('aria-pressed', String(selected === item.id));
    button.innerHTML = `<span class="node-dot"></span><span class="node-name">${esc(item.song)}</span><small>${esc(item.era)}</small>`;
    button.addEventListener('click', () => showDetail(item.id));
    nodeHost.append(button);
  }
  drawLinks();
  const addedCount = memories.filter(item => !item.sample).length;
  document.querySelector('#note-count').textContent = `${addedCount} added · ${memories.length - addedCount} sample notes`;
  document.querySelector('[data-filter="all"] span').textContent = String(memories.length).padStart(2, '0');
  document.querySelector('#clear-notes').hidden = addedCount === 0;
  if (selected && !memories.some(item => item.id === selected)) selected = null;
}

function showIntro() {
  selected = null;
  detail.innerHTML = '<p class="eyebrow">A note from the map</p><p class="detail-prompt">Select one of the notes<br>to see what it holds.</p><div class="detail-rule"></div><p class="detail-foot">The sample notes are fictional. They can suggest a moment; they cannot explain the person who imagined it.</p>';
}

function drawLinks() {
  const bounds = map.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
  svg.innerHTML = '';
  const activeIds = new Set(memories.filter(item => filter === 'all' || item.type === filter).map(item => item.id));
  const allLinks = [...links];
  for (let i=0; i<memories.length; i++) for (let j=i+1; j<memories.length; j++) {
    if (!memories[i].sample && !memories[j].sample && memories[i].type === memories[j].type) allLinks.push([memories[i].id, memories[j].id]);
  }
  for (const [from,to] of allLinks) {
    const a = memories.find(item => item.id === from), b = memories.find(item => item.id === to);
    if (!a || !b || !activeIds.has(from) || !activeIds.has(to)) continue;
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1', `${a.x * bounds.width / 100}`); line.setAttribute('y1', `${a.y * bounds.height / 100}`);
    line.setAttribute('x2', `${b.x * bounds.width / 100}`); line.setAttribute('y2', `${b.y * bounds.height / 100}`);
    svg.append(line);
  }
}

function showDetail(id) {
  selected = id;
  const item = memories.find(memory => memory.id === id);
  if (!item) return;
  render();
  detail.innerHTML = `<p class="eyebrow">${item.sample ? 'An illustrative note' : 'Your note · this tab only'}</p><h3 class="detail-title">${esc(item.song)}</h3><p class="detail-artist">${esc(item.artist)}</p><p class="detail-body">${esc(item.note || 'A song, held next to a moment. The rest can stay yours.')}</p><span class="detail-tag">${esc(item.era)}</span><p class="detail-foot">${item.sample ? 'This example is fictional. What would this sound bring back for you?' : 'This note exists only while this tab stays open.'}</p>`;
}

document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(other => { const active = other === button; other.classList.toggle('active', active); other.setAttribute('aria-pressed', String(active)); });
  if (selected && !memories.some(item => item.id === selected && (filter === 'all' || item.type === filter))) showIntro();
  render();
}));

document.querySelector('#memory-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const song = form.song.value.trim();
  if (!song) return;
  const color = form.color.value, type = form.theme.value;
  const sameType = memories.filter(item => item.type === type);
  const angle = (memories.length * 2.399) % (Math.PI * 2);
  const x = Math.max(15, Math.min(84, 50 + Math.cos(angle) * (18 + sameType.length * 5)));
  const y = Math.max(19, Math.min(79, 48 + Math.sin(angle) * (18 + sameType.length * 5)));
  const item = {id:`mine-${Date.now()}`,song,artist:'A memory you chose to add',type,x,y,color,note:form.moment.value.trim(),era:type.toUpperCase(),sample:false};
  memories.push(item);
  filter = 'all';
  document.querySelectorAll('.filter').forEach(button => { const active = button.dataset.filter === 'all'; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
  render(); showDetail(item.id); form.reset();
  document.querySelector('#form-status').textContent = 'Added to the map. It stays in this tab until you leave or refresh.';
  document.querySelector('#map-title').scrollIntoView({behavior:'smooth',block:'center'});
});

document.querySelector('#clear-notes').addEventListener('click', () => {
  memories = memories.filter(item => item.sample);
  filter = 'all';
  document.querySelectorAll('.filter').forEach(button => { const active = button.dataset.filter === 'all'; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  render();
  showIntro();
  document.querySelector('#form-status').textContent = 'Your notes were cleared from this tab.';
});

window.addEventListener('resize', drawLinks);
render();
