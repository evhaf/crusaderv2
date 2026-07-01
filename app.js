const FEED = document.getElementById('feed');
const TEMPLATE = document.getElementById('post-template');
const VERSION_SELECT = document.getElementById('version-select');
const THEME_TOGGLE = document.getElementById('theme-toggle');

let VERSIONS = {};
let BIBLE = {};
let currentVersion = 'KJV';
let currentTheme = localStorage.getItem('biblegram-theme') || 'dark';

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.dataset.tab;
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    // Show selected tab
    document.getElementById(`tab-${tabName}`).classList.add('active');
    btn.classList.add('active');
    if (tabName === 'fullbible') {
      renderBibleSidebar();
    }
    // Close dropdown
    const navbar = document.getElementById('navbar-menu');
    if (navbar) navbar.classList.remove('show');
  });
});

const MENU_TOGGLE = document.querySelector('.menu-toggle');
const NAVBAR_MENU = document.getElementById('navbar-menu');
if (MENU_TOGGLE && NAVBAR_MENU) {
  MENU_TOGGLE.addEventListener('click', (e) => {
    e.stopPropagation();
    NAVBAR_MENU.classList.toggle('show');
  });
  // Close menu if clicking outside
  document.addEventListener('click', (e) => {
    if (!MENU_TOGGLE.contains(e.target) && !NAVBAR_MENU.contains(e.target)) {
      NAVBAR_MENU.classList.remove('show');
    }
  });
}

function applyTheme(theme) {
  currentTheme = theme;
  if (theme === 'light') {
    document.body.classList.add('light-mode');
    if (THEME_TOGGLE) THEME_TOGGLE.textContent = '☀️';
  } else {
    document.body.classList.remove('light-mode');
    if (THEME_TOGGLE) THEME_TOGGLE.textContent = '☾';
  }
  localStorage.setItem('biblegram-theme', theme);
}

if (THEME_TOGGLE) {
  THEME_TOGGLE.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });
}

applyTheme(currentTheme);

async function loadVerses(){
  try{
    const res = await fetch('verses.json');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    VERSIONS = data;
    // populate selector
    if(VERSION_SELECT){
      const keys = Object.keys(VERSIONS);
      VERSION_SELECT.innerHTML = keys.map(k=>`<option value="${k}">${k}</option>`).join('');
      VERSION_SELECT.value = currentVersion in VERSIONS ? currentVersion : keys[0];
      VERSION_SELECT.addEventListener('change', e=>{
        currentVersion = e.target.value;
        render(getRandomFeed(VERSIONS[currentVersion] || []));
      });
    }
    render(getRandomFeed(VERSIONS[currentVersion] || []));
  }catch(e){
    FEED.innerHTML = '<div class="empty">Could not load verses. Check console.</div>';
    console.error('Error loading verses:', e);
  }
}

function render(list){
  FEED.innerHTML = '';
  if(!list || !list.length){
    FEED.innerHTML = '<div class="empty">No verses available for this version.</div>';
    return;
  }
  list.forEach(v=>{
    const el = TEMPLATE.content.cloneNode(true);
    el.querySelector('.book-name').textContent = v.book;
    el.querySelector('.reference').textContent = v.chapter && v.verse ? `${v.chapter}:${v.verse}` : v.reference || '';
    el.querySelector('.verse').textContent = v.text;
    // make post clickable to open full Bible at that location
    const article = el.querySelector('.post');
    if(article){
      article.style.cursor = 'pointer';
      article.addEventListener('click', ()=>{
        // Switch to Full Bible tab and navigate to book
        document.querySelector('[data-tab="fullbible"]').click();
        setTimeout(() => {
          navigateToBook(v.book, v.chapter, v.verse);
        }, 100);
      });
    }
    FEED.appendChild(el);
  });
}

function getRandomFeed(verses){
  if(!verses || !verses.length) return [];
  return verses.sort(() => Math.random() - 0.5);
}

// keyboard navigation: j/k
document.addEventListener('keydown', e=>{
  if(document.activeElement && ['input','textarea','select'].includes(document.activeElement.tagName.toLowerCase())) return;
  const posts = Array.from(document.querySelectorAll('.post'));
  if(!posts.length) return;
  const top = window.scrollY + 10;
  let idx = posts.findIndex(p=>p.offsetTop >= top);
  if(idx === -1) idx = 0;
  if(e.key === 'j'){
    const next = Math.min(posts.length-1, idx+1);
    window.scrollTo({top: posts[next].offsetTop - 10, behavior:'smooth'});
  }else if(e.key === 'k'){
    const prev = Math.max(0, idx-1);
    window.scrollTo({top: posts[prev].offsetTop - 10, behavior:'smooth'});
  }
});

// Full Bible functionality
async function loadFullBible(){
  try{
    const res = await fetch('full_bible.json');
    BIBLE = await res.json();
    renderBibleSidebar();
  }catch(e){
    console.error('Could not load full Bible:', e);
  }
}

function renderBibleSidebar(){
  const bibleData = BIBLE[currentVersion] || {};
  const booksList = document.getElementById('books-list');
  booksList.innerHTML = '';
  Object.keys(bibleData).forEach(book => {
    const bookBtn = document.createElement('button');
    bookBtn.className = 'book-btn';
    bookBtn.textContent = book;
    bookBtn.addEventListener('click', () => {
      document.querySelectorAll('.book-btn').forEach(b => b.classList.remove('active'));
      bookBtn.classList.add('active');
      renderChapters(book);
      document.getElementById('verses-panel').scrollIntoView({ behavior: 'smooth' });
    });
    booksList.appendChild(bookBtn);
  });
}

function renderChapters(book){
  const bibleData = BIBLE[currentVersion] || {};
  const chaptersPanel = document.getElementById('chapters-panel');
  chaptersPanel.innerHTML = `<div class="panel-title">${book}</div>`;
  const chapters = Object.keys(bibleData[book] || {}).sort((a,b) => Number(a) - Number(b));
  chapters.forEach(ch => {
    const chBtn = document.createElement('button');
    chBtn.className = 'chapter-btn';
    chBtn.textContent = `Ch. ${ch}`;
    chBtn.addEventListener('click', () => {
      document.querySelectorAll('.chapter-btn').forEach(b => b.classList.remove('active'));
      chBtn.classList.add('active');
      renderVerses(book, ch);
    });
    chaptersPanel.appendChild(chBtn);
  });
}

function renderVerses(book, chapter){
  const bibleData = BIBLE[currentVersion] || {};
  const versesPanel = document.getElementById('verses-panel');
  versesPanel.innerHTML = `<div class="panel-title">${book} ${chapter}</div>`;
  const verses = Object.keys(bibleData[book]?.[chapter] || {}).sort((a,b) => Number(a) - Number(b));
  verses.forEach(v => {
    const p = document.createElement('p');
    p.className = 'verse-item';
    p.innerHTML = `<strong>${v}:</strong> ${bibleData[book][chapter][v]}`;
    versesPanel.appendChild(p);
  });
}

function navigateToBook(book, chapter, verse){
  renderBibleSidebar();
  if(book && chapter){
    renderChapters(book);
    renderVerses(book, chapter);
  }
}

loadVerses();
loadFullBible();

