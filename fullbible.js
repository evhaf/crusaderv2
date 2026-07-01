const CONTENT = document.getElementById('bible-content');
const TOC = document.getElementById('toc');
const VERSION_SELECT_FULL = document.getElementById('version-select-full');

let BIBLE = {};
let currentVersion = 'KJV';

function getQuery(){
  const q = new URLSearchParams(location.search);
  return {
    version: q.get('version') || currentVersion,
    book: q.get('book') || null,
    chapter: q.get('chapter') || null,
    verse: q.get('verse') || null
  };
}

async function loadBible(){
  try{
    const res = await fetch('full_bible.json');
    BIBLE = await res.json();
    const versions = Object.keys(BIBLE);
    VERSION_SELECT_FULL.innerHTML = versions.map(v=>`<option value="${v}">${v}</option>`).join('');
    const q = getQuery();
    currentVersion = q.version in BIBLE ? q.version : versions[0];
    VERSION_SELECT_FULL.value = currentVersion;
    VERSION_SELECT_FULL.addEventListener('change', ()=>{
      currentVersion = VERSION_SELECT_FULL.value;
      renderBible();
    });
    renderBible();
  }catch(e){
    CONTENT.innerHTML = '<div class="empty">Could not load full Bible.</div>';
    console.error(e);
  }
}

function renderBible(){
  const data = BIBLE[currentVersion] || {};
  TOC.innerHTML = '';
  CONTENT.innerHTML = '';
  // build basic TOC (books available)
  const books = Object.keys(data);
  books.forEach(b=>{
    const a = document.createElement('a');
    a.href = `#${encodeAnchor(b)}`;
    a.textContent = b;
    a.style.marginRight = '8px';
    TOC.appendChild(a);
  });

  books.forEach(book=>{
    const bookEl = document.createElement('section');
    const h = document.createElement('h2');
    h.id = encodeAnchor(book);
    h.textContent = book;
    bookEl.appendChild(h);

    const chapters = Object.keys(data[book]).sort((a,b)=>Number(a)-Number(b));
    chapters.forEach(ch=>{
      const chEl = document.createElement('div');
      const chTitle = document.createElement('h3');
      chTitle.textContent = `Chapter ${ch}`;
      chEl.appendChild(chTitle);
      const verses = Object.keys(data[book][ch]).sort((a,b)=>Number(a)-Number(b));
      verses.forEach(v=>{
        const p = document.createElement('p');
        p.id = `${encodeAnchor(book)}-${ch}-${v}`;
        p.className = 'anchor-target';
        p.innerHTML = `<strong>${ch}:${v}</strong> ${data[book][ch][v]}`;
        chEl.appendChild(p);
      });
      bookEl.appendChild(chEl);
    });

    CONTENT.appendChild(bookEl);
  });

  // if query requests a location, jump to it
  const q = getQuery();
  if(q.book){
    const targetId = `${encodeAnchor(q.book)}-${q.chapter || ''}-${q.verse || ''}`.replace(/-$/,'');
    const el = document.getElementById(targetId);
    if(el){
      el.scrollIntoView({behavior:'smooth', block:'center'});
      el.style.background = 'rgba(255,255,255,0.03)';
    } else {
      // if book anchor exists, scroll to book
      const bookAnchor = document.getElementById(encodeAnchor(q.book));
      if(bookAnchor) bookAnchor.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }
}

function encodeAnchor(s){
  return s.replace(/\s+/g,'_').replace(/[^\w\-]/g,'');
}

loadBible();
