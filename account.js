const PATHS_ROOT = document.getElementById('paths');

async function loadPaths(){
  try{
    const res = await fetch('study_paths.json');
    const data = await res.json();
    renderPaths(data);
  }catch(e){
    PATHS_ROOT.innerHTML = '<div class="empty">Could not load study paths.</div>';
    console.error(e);
  }
}

function renderPaths(list){
  PATHS_ROOT.innerHTML = '';
  if(!list || !list.length){
    PATHS_ROOT.innerHTML = '<div class="empty">No study paths available.</div>';
    return;
  }
  list.forEach(p=>{
    const el = document.createElement('div');
    el.className = 'post';
    el.innerHTML = `
      <div class="post-header">
        <div class="avatar"></div>
        <div class="meta">
          <div class="book-name">${p.title}</div>
          <div class="reference">${p.description}</div>
        </div>
      </div>
      <div style="padding-top:12px">
        <a class="action-btn" href="#" onclick="alert('Open study path: ${p.id}')">Open Path</a>
      </div>
    `;
    PATHS_ROOT.appendChild(el);
  });
}

loadPaths();
