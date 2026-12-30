const rows = document.querySelector('#paper-rows');
const paperCount = document.querySelector('#paper-count');
const dialog = document.querySelector('#paper-dialog');
const closeButton = document.querySelector('#close-dialog');
const dialogKicker = document.querySelector('#dialog-kicker');
const dialogTitle = document.querySelector('#dialog-title');
const dialogLink = document.querySelector('#dialog-link');
const dialogSections = document.querySelector('#dialog-sections');
const searchInput = document.querySelector('#paper-search');
const filterStatus = document.querySelector('#filter-status');
const paperById = new Map();
let allPapers = [];

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[character]));
}

function formatPaperDate(value = '') {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

function parseFrontMatter(markdown) {
  const match = markdown.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (!match) return { meta: {}, body: markdown };

  const meta = {};
  let activeList = null;
  match[1].split('\n').forEach(line => {
    const listItem = line.match(/^(\s*)-\s+(.+)$/);
    if (listItem && activeList) {
      const [, , value] = listItem;
      const items = meta[activeList];
      items.push(value.trim());
      return;
    }

    const field = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!field) return;
    const [, key, rawValue] = field;
    if (key === 'takeaways' || key === 'keywords') {
      meta[key] = [];
      activeList = key;
    } else {
      meta[key] = rawValue.trim().replace(/^['"]|['"]$/g, '');
      activeList = null;
    }
  });
  return { meta, body: markdown.slice(match[0].length).trim() };
}

function formatInline(value = '') {
  return escapeHtml(value)
    .replace(/!\[([^\]]*)\]\((assets\/[a-zA-Z0-9/_-]+\.(?:png|jpg|jpeg|webp|svg))\)/g, '<img class="paper-diagram" src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1 ↗</a>')
    .replace(/==([^=\n]+)==/g, '<mark class="idea-highlight">$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function listMarkup(items = []) {
  return `<ul>${items.map(item => `<li>${formatInline(item)}</li>`).join('')}</ul>`;
}

function renderPaperBody(markdown = '') {
  const lines = markdown.split('\n');
  let html = '';
  let listOpen = false;
  let sectionOpen = false;
  let subsectionOpen = false;
  let paragraph = [];

  const closeParagraph = () => {
    if (paragraph.length) html += `<p>${formatInline(paragraph.join(' '))}</p>`;
    paragraph = [];
  };
  const closeList = () => {
    if (listOpen) html += '</ul>';
    listOpen = false;
  };
  const closeSubsection = () => {
    closeParagraph();
    closeList();
    if (subsectionOpen) html += '</div>';
    subsectionOpen = false;
  };
  const closeSection = () => {
    closeSubsection();
    if (sectionOpen) html += '</section>';
    sectionOpen = false;
  };

  for (const line of lines) {
    const section = line.match(/^##\s+(.+)$/);
    const subsection = line.match(/^###\s+(.+)$/);
    const bullet = line.match(/^\s*-\s+(.+)$/);
    if (section) {
      closeSection();
      html += `<section class="dialog-paper-section"><h3>${escapeHtml(section[1])}</h3>`;
      sectionOpen = true;
    } else if (subsection) {
      if (!sectionOpen) {
        html += '<section class="dialog-paper-section">';
        sectionOpen = true;
      }
      closeSubsection();
      html += `<div class="dialog-paper-subsection"><h4>${escapeHtml(subsection[1])}</h4>`;
      subsectionOpen = true;
    } else if (bullet) {
      closeParagraph();
      if (!listOpen) html += '<ul>';
      listOpen = true;
      html += `<li>${formatInline(bullet[1])}</li>`;
    } else if (!line.trim()) {
      closeParagraph();
      closeList();
    } else {
      closeList();
      paragraph.push(line.trim());
    }
  }
  closeSection();
  return html;
}

function renderMath(element) {
  if (typeof window.renderMathInElement !== 'function') return;
  window.renderMathInElement(element, {
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    throwOnError: false
  });
}

function renderRows(papers) {
  paperById.clear();
  rows.innerHTML = papers.length ? papers.map(paper => `<tr>
    <td>
      <div class="paper-heading">
        <span class="row-number">${escapeHtml(paper.index)}</span>
        <button class="paper-title" type="button" data-paper-id="${escapeHtml(paper.id)}">${escapeHtml(paper.short_title || paper.title)}</button>
      </div>
      <div class="paper-meta-row">
        <a class="paper-link" href="${escapeHtml(paper.url)}" target="_blank" rel="noreferrer">Open actual paper ↗</a>
        <span class="paper-meta">${escapeHtml(paper.authors)} · ${escapeHtml(paper.year)}</span>
        <time class="paper-date" datetime="${escapeHtml(paper.date)}">Added ${escapeHtml(formatPaperDate(paper.date))}</time>
      </div>
    </td>
    <td class="category-cell"><span class="category-label">${escapeHtml(paper.category)}</span></td>
    <td class="takeaways">${listMarkup(paper.takeaways)}</td>
  </tr>`).join('') : allPapers.length
    ? '<tr><td colspan="3" class="empty-filter-cell"><strong>No papers match this search.</strong><br>Try a different title or clear the search.</td></tr>'
    : '<tr><td colspan="3" class="empty-filter-cell"><strong>No papers yet.</strong><br>New paper notes will appear here.</td></tr>';
  papers.forEach(paper => paperById.set(paper.id, paper));
  const total = allPapers.length;
  paperCount.textContent = papers.length === total
    ? `${total} paper${total === 1 ? '' : 's'}`
    : `${papers.length} of ${total} papers`;
  filterStatus.textContent = `${papers.length} matching paper${papers.length === 1 ? '' : 's'}`;
}

function applyFilters() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const filtered = allPapers.filter(paper => {
    return !query || searchableText(paper).includes(query);
  });
  renderRows(filtered);
}

function clearFilters() {
  searchInput.value = '';
  renderRows(allPapers);
  searchInput.focus();
}

function searchableText(paper) {
  return [paper.title, paper.short_title, paper.category, paper.authors, ...(paper.keywords || [])]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase();
}

async function loadPapers() {
  if (window.location.protocol === 'file:') {
    paperCount.textContent = 'Local server needed';
    rows.innerHTML = '<tr><td colspan="3" class="loading-cell"><strong>Open this page through a local server.</strong><br>From the project folder, run <code>python3 -m http.server 8000</code>, then visit <code>http://localhost:8000/read-and-keep/</code>.</td></tr>';
    return;
  }

  try {
    const pageUrl = new URL(window.location.href);
    if (pageUrl.pathname.endsWith('/index.html')) {
      pageUrl.pathname = pageUrl.pathname.slice(0, -'index.html'.length);
    } else if (!pageUrl.pathname.endsWith('/')) {
      pageUrl.pathname += '/';
    }
    const papersUrl = new URL('papers/', pageUrl);
    const manifestResponse = await fetch(new URL('index.json', papersUrl), { cache: 'no-store' });
    if (!manifestResponse.ok) throw new Error('Could not load paper index');
    const manifest = await manifestResponse.json();
    allPapers = await Promise.all(manifest.files.map(async file => {
      const response = await fetch(new URL(file, papersUrl), { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load ${file}`);
      const parsed = parseFrontMatter(await response.text());
      return { ...parsed.meta, body: parsed.body, id: file };
    }));
    allPapers.sort((a, b) => Number(b.index) - Number(a.index));
    renderRows(allPapers);
    const requestedPaper = new URLSearchParams(window.location.search).get('paper');
    if (requestedPaper) openPaper(requestedPaper);
  } catch (error) {
    paperCount.textContent = 'Paper index unavailable';
    rows.innerHTML = '<tr><td colspan="3" class="loading-cell"><strong>Could not load the Markdown paper files.</strong><br>Check that the local server is running and that the URL is <code>/read-and-keep/</code>.</td></tr>';
    console.error(error);
  }
}

function openPaper(id) {
  const paper = paperById.get(id);
  if (!paper) return;
  dialogKicker.innerHTML = `<span class="dialog-meta-item dialog-meta-index">${escapeHtml(paper.index)}</span><span class="dialog-meta-item">${escapeHtml(paper.category)}</span><span class="dialog-meta-item">Added ${escapeHtml(formatPaperDate(paper.date))}</span><span class="dialog-meta-authors">${escapeHtml(paper.authors)} · ${escapeHtml(paper.year)}</span>`;
  dialogTitle.textContent = paper.title;
  dialogLink.href = paper.url;
  dialogSections.innerHTML = renderPaperBody(paper.body);
  renderMath(dialogSections);
  dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add('is-open'));
}

function closePaper() {
  if (!dialog.open) return;
  dialog.classList.remove('is-open');
  window.setTimeout(() => dialog.close(), 220);
}

rows.addEventListener('click', event => {
  const button = event.target.closest('[data-paper-id]');
  if (button) openPaper(button.dataset.paperId);
});
searchInput.addEventListener('input', applyFilters);
document.addEventListener('keydown', event => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target.isContentEditable;
  if (event.key === '/' && !isTyping && !dialog.open) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === 'Escape' && !dialog.open && searchInput.value) clearFilters();
});
closeButton.addEventListener('click', closePaper);
dialog.addEventListener('cancel', event => { event.preventDefault(); closePaper(); });
dialog.addEventListener('click', event => { if (event.target === dialog) closePaper(); });
dialog.addEventListener('close', () => dialog.classList.remove('is-open'));

document.getElementById('edition-date').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
loadPapers();
