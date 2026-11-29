const LANGUAGES = {
  C: { color: '#7b72c9', icon: 'C' },
  HTML: { color: '#e88757', icon: '</>' },
  Python: { color: '#5998c8', icon: 'Py' },
  Java: { color: '#dc7777', icon: 'Jv' }
};

const $ = (selector) => document.querySelector(selector);
const noteGrid = $('#noteGrid');
const dialog = $('#noteDialog');
let activeLanguage = 'all';
let activeView = 'all';

let notes = JSON.parse(localStorage.getItem('codenotes') || 'null');
if (!notes) {
  notes = [
    { id: crypto.randomUUID(), title: 'Variables in C', language: 'C', category: 'Basics', content: 'Variables must be declared with a data type before use. Initialization sets an initial value.', code: 'int age = 25;\nfloat score = 98.5f;\nchar grade = \'A\';', favorite: true, created: Date.now() - 86400000, updated: Date.now() - 3600000 },
    { id: crypto.randomUUID(), title: 'Semantic HTML', language: 'HTML', category: 'Structure', content: 'Use semantic elements to describe the purpose of content for accessibility and search engines.', code: '<main>\n  <article>\n    <h1>Title</h1>\n  </article>\n</main>', favorite: false, created: Date.now() - 172800000, updated: Date.now() - 7200000 },
    { id: crypto.randomUUID(), title: 'List Comprehension', language: 'Python', category: 'Collections', content: 'A concise way to create a new list by applying an expression to each item in an iterable.', code: 'numbers = [1, 2, 3, 4]\nsquares = [n * n for n in numbers]\nprint(squares)', favorite: true, created: Date.now() - 259200000, updated: Date.now() - 10800000 },
    { id: crypto.randomUUID(), title: 'Classes and Objects', language: 'Java', category: 'OOP', content: 'A class is a blueprint for objects. Objects are instances that hold fields and can call methods.', code: 'class Student {\n  String name;\n  void study() { }\n}', favorite: false, created: Date.now() - 345600000, updated: Date.now() - 86400000 },
    { id: crypto.randomUUID(), title: 'Pointers and Memory', language: 'C', category: 'Memory', content: 'A pointer stores the memory address of a variable. Use dereferencing (*) to access the value.', code: 'int value = 10;\nint *ptr = &value;\nprintf("%d", *ptr);', favorite: false, created: Date.now() - 432000000, updated: Date.now() - 172800000 },
    { id: crypto.randomUUID(), title: 'Python Dictionaries', language: 'Python', category: 'Collections', content: 'Dictionaries store key-value pairs and provide fast lookup by key.', code: 'student = {"name": "Alex", "age": 20}\nprint(student["name"])', favorite: false, created: Date.now() - 518400000, updated: Date.now() - 259200000 }
  ];
  save();
}

function save() { localStorage.setItem('codenotes', JSON.stringify(notes)); }
function escapeHtml(value = '') { const div = document.createElement('div'); div.textContent = value; return div.innerHTML; }
function relativeTime(timestamp) {
  const hours = Math.floor((Date.now() - timestamp) / 3600000);
  if (hours < 1) return 'Just now'; if (hours < 24) return `${hours}h ago`; const days = Math.floor(hours / 24); return `${days}d ago`;
}

function renderLanguages() {
  const list = $('#languageList');
  list.innerHTML = Object.entries(LANGUAGES).map(([name, config]) => {
    const count = notes.filter(n => n.language === name).length;
    return `<button class="language-item ${activeLanguage === name ? 'active' : ''}" data-language="${name}"><span class="language-dot" style="background:${config.color}"></span>${name}<span class="language-count">${count}</span></button>`;
  }).join('');
}

function getVisibleNotes() {
  const query = $('#searchInput').value.trim().toLowerCase();
  let result = [...notes];
  if (activeView === 'favorites') result = result.filter(n => n.favorite);
  if (activeView === 'recent') result = result.sort((a,b) => b.updated - a.updated).slice(0, 20);
  if (activeLanguage !== 'all') result = result.filter(n => n.language === activeLanguage);
  if (query) result = result.filter(n => [n.title,n.language,n.category,n.content,n.code].join(' ').toLowerCase().includes(query));
  const sort = $('#sortSelect').value;
  if (sort === 'title') result.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === 'created') result.sort((a,b) => b.created - a.created);
  if (sort === 'updated') result.sort((a,b) => b.updated - a.updated);
  return result;
}

function renderNotes() {
  const visible = getVisibleNotes();
  $('#emptyState').hidden = visible.length !== 0;
  noteGrid.innerHTML = visible.map(note => {
    const config = LANGUAGES[note.language] || { color:'#738096', icon:note.language.slice(0,2) };
    return `<article class="note-card" data-id="${note.id}">
      <div class="card-top"><span class="language-badge"><span class="language-dot" style="background:${config.color}"></span>${escapeHtml(note.language)}</span>
        <div class="card-actions"><button class="favorite ${note.favorite?'active':''}" title="Favorite" data-action="favorite">${note.favorite?'★':'☆'}</button><button title="Edit" data-action="edit">✎</button><button title="Delete" data-action="delete">⌫</button></div>
      </div><h3>${escapeHtml(note.title)}</h3><p>${escapeHtml(note.content)}</p>
      ${note.code ? `<pre class="card-code">${escapeHtml(note.code)}</pre>` : ''}
      <div class="card-meta"><span class="category">${escapeHtml(note.category || 'General')}</span><span>${relativeTime(note.updated)}</span></div>
    </article>`;
  }).join('');
  renderLanguages();
}

function setView(title, eyebrow, view) {
  activeView = view; activeLanguage = 'all';
  $('#pageTitle').textContent = title; $('#eyebrow').textContent = eyebrow;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  renderNotes();
}

function openDialog(note = null) {
  $('#noteForm').reset(); $('#noteId').value = note?.id || '';
  $('#dialogTitle').textContent = note ? 'Edit note' : 'Create a note';
  $('#noteTitle').value = note?.title || '';
  $('#noteLanguage').value = note?.language || (activeLanguage !== 'all' ? activeLanguage : 'C');
  $('#noteCategory').value = note?.category || '';
  $('#noteContent').value = note?.content || '';
  $('#noteCode').value = note?.code || '';
  $('#noteFavorite').checked = note?.favorite || false;
  dialog.showModal(); setTimeout(() => $('#noteTitle').focus(), 50);
}

function closeDialog() { dialog.close(); }
function toast(message) { const el=$('#toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2200); }

Object.keys(LANGUAGES).forEach(name => $('#noteLanguage').insertAdjacentHTML('beforeend', `<option value="${name}">${name}</option>`));

document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => {
  const view = button.dataset.view;
  setView(view === 'all' ? 'All Notes' : view === 'favorites' ? 'Favorites' : 'Recent Notes', 'Library', view);
  $('.sidebar').classList.remove('open');
}));

$('#languageList').addEventListener('click', event => {
  const button = event.target.closest('[data-language]'); if (!button) return;
  activeLanguage = button.dataset.language; activeView = 'all';
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  $('#pageTitle').textContent = activeLanguage; $('#eyebrow').textContent = 'Language';
  renderNotes(); $('.sidebar').classList.remove('open');
});

$('#newNoteButton').addEventListener('click', () => openDialog());
$('#emptyNewButton').addEventListener('click', () => openDialog());
$('#closeDialog').addEventListener('click', closeDialog); $('#cancelDialog').addEventListener('click', closeDialog);
$('#searchInput').addEventListener('input', renderNotes); $('#sortSelect').addEventListener('change', renderNotes);
document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventEvent(); $('#searchInput').focus(); } });

$('#noteForm').addEventListener('submit', event => {
  event.preventDefault();
  const id = $('#noteId').value;
  const existing = notes.find(n => n.id === id);
  const now = Date.now();
  const data = { id: id || crypto.randomUUID(), title:$('#noteTitle').value.trim(), language:$('#noteLanguage').value, category:$('#noteCategory').value.trim(), content:$('#noteContent').value.trim(), code:$('#noteCode').value.trim(), favorite:$('#noteFavorite').checked, created:existing?.created || now, updated:now };
  if (existing) Object.assign(existing, data); else notes.unshift(data);
  save(); closeDialog(); renderNotes(); toast(existing ? 'Note updated' : 'Note created');
});

noteGrid.addEventListener('click', event => {
  const action = event.target.closest('[data-action]'); if (!action) return;
  const card = action.closest('.note-card'); const note = notes.find(n => n.id === card.dataset.id);
  if (action.dataset.action === 'edit') openDialog(note);
  if (action.dataset.action === 'favorite') { note.favorite=!note.favorite; save(); renderNotes(); toast(note.favorite?'Added to favorites':'Removed from favorites'); }
  if (action.dataset.action === 'delete') { if (confirm(`Delete “${note.title}”?`)) { notes=notes.filter(n=>n.id!==note.id); save(); renderNotes(); toast('Note deleted'); } }
});

$('#menuButton').addEventListener('click', () => $('.sidebar').classList.toggle('open'));
$('#addLanguage').addEventListener('click', () => toast('Supported languages: C, HTML, Python, and Java'));
renderNotes();
