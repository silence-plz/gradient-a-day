const list = document.querySelector('#unread-list');
const count = document.querySelector('#unread-count');

function paperUrlKey(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let path = url.pathname.replace(/\/$/, '');
    if (host === 'arxiv.org') path = path.replace(/^\/(abs|pdf)\//, '/').replace(/\.pdf$/, '');
    return `${host}${path}`.toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

function parsePaper(markdown, file) {
  const match = markdown.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (!match) throw new Error(`Missing front matter in ${file}`);
  const field = name => match[1].match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim() || '';
  return {
    file,
    title: field('short_title') || field('title'),
    url: field('url'),
    body: markdown.slice(match[0].length)
  };
}

function linkedPapers(paper) {
  const found = [];
  let section = '';
  for (const line of paper.body.split('\n')) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      section = heading[1].trim();
      continue;
    }
    if (!/^(Next papers to explore|Later advances)$/i.test(section) || !/^\s*-\s+/.test(line)) continue;
    const topic = line.match(/\*\*([^*]+)\*\*/)?.[1] || section;
    for (const link of line.matchAll(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
      found.push({ title: link[1], url: link[2], topic, source: paper.title, sourceFile: paper.file });
    }
  }
  return found;
}

function render(items) {
  count.textContent = `${items.length} paper${items.length === 1 ? '' : 's'}`;
  list.replaceChildren();
  if (!items.length) {
    const row = document.createElement('tr');
    row.innerHTML = '<td colspan="2" class="empty-filter-cell"><strong>No papers in the reading queue yet.</strong><br>Add links under “Next papers to explore” or “Later advances”.</td>';
    list.append(row);
    return;
  }

  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.source)) groups.set(item.source, []);
    groups.get(item.source).push(item);
  }

  for (const [source, sourceItems] of groups) {
    const row = document.createElement('tr');
    const sourceCell = document.createElement('td');
    sourceCell.className = 'unread-source-cell';
    const sourceLink = document.createElement('a');
    sourceLink.href = `../?paper=${encodeURIComponent(sourceItems[0].sourceFile)}`;
    sourceLink.className = 'unread-source-link';
    sourceLink.textContent = source;
    sourceLink.title = `Open ${source}`;
    sourceCell.append(sourceLink);

    const queueCell = document.createElement('td');
    queueCell.className = 'unread-queue-cell';
    sourceItems.forEach((item, index) => {
      const entry = document.createElement('div');
      entry.className = 'unread-queue-entry';
      const paperLink = document.createElement('a');
      paperLink.className = 'unread-title';
      paperLink.href = item.url;
      paperLink.target = '_blank';
      paperLink.rel = 'noreferrer';
      paperLink.textContent = item.title;
      const reason = item.topic.replace(/[?:]+$/, '').trim();
      entry.append(paperLink, document.createTextNode(` — ${reason}`));
      queueCell.append(entry);
    });
    row.append(sourceCell, queueCell);
    list.append(row);
  }
}

async function loadUnread() {
  try {
    const papersUrl = new URL('../papers/', window.location.href);
    const response = await fetch(new URL('index.json', papersUrl), { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load paper index');
    const manifest = await response.json();
    const papers = await Promise.all(manifest.files.map(async file => {
      const noteResponse = await fetch(new URL(file, papersUrl), { cache: 'no-store' });
      if (!noteResponse.ok) throw new Error(`Could not load ${file}`);
      return parsePaper(await noteResponse.text(), file);
    }));

    const readUrls = new Set(papers.map(paper => paperUrlKey(paper.url)));
    const unread = new Map();
    for (const paper of papers) {
      for (const link of linkedPapers(paper)) {
        const key = paperUrlKey(link.url);
        if (!readUrls.has(key) && !unread.has(key)) unread.set(key, link);
      }
    }
    render([...unread.values()]);
  } catch (error) {
    count.textContent = 'Unavailable';
    list.textContent = 'Could not load the paper notes.';
    console.error(error);
  }
}

document.getElementById('edition-date').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
loadUnread();
