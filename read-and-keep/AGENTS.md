# Read & Keep

Read & Keep is the paper index at `/read-and-keep/`. It is a static HTML/CSS/JavaScript page backed by Markdown notes in `papers/`. The index keeps three columns: Paper (including the date added), Category, and Key takeaway. Clicking a title opens that paper's longer note. `/read-and-keep/unread/` is the Reading queue: it lists linked papers that do not yet have their own index entry.

## Adding a paper

1. Create the next zero-padded file in `papers/` (for example, `02-paper-slug.md` after `01-clip.md`).
2. Add its filename to `papers/index.json`.
3. Use this format:

```md
---
index: 02
date: YYYY-MM-DD
category: Multimodal representation
title: Full paper title
short_title: Optional short name for the index table
authors: First Author et al.
year: YYYY
url: https://arxiv.org/abs/...
keywords:
- Distinct method, dataset, or acronym for search.
takeaways:
- A short personal takeaway for the index table.
---

## Key ideas & findings

### Method

- The main technical idea in one short point.
- Essential training numbers or architecture details.

### Results

- A finding or limitation worth revisiting.

## Next papers to explore

- **Question raised here?** [Later paper](https://example.org/paper) — its brief answer.

## Later advances

- **Open limitation:** [Follow-up paper](https://example.org/follow-up) — its brief advance.
```

The body supports any number of `##` sections and `###` subsections. Use paragraphs, `-` bullets, `**bold**`, and `[label](https://...)` links. Sections such as “Next papers to explore” and “Later advances” are optional; include them when useful. Start the body with a `##` heading.

Use `short_title` when the index should show a familiar name such as CLIP; the detail view retains the full `title`.

## Writing rules

- Use the canonical paper title, author list, publication year, and paper URL. Verify uncertain metadata against the paper page.
- `date` is the date the note was added to Read & Keep. Use the current date for a new paper.
- `takeaways` records what the user personally learned or found useful. Keep it to one or two compact bullets for the index table.
- Write every point as a crisp reference note, usually one sentence. Keep only numbers, mechanisms, findings, and caveats the user may want to recall. Avoid long summaries and repeated explanations.
- Put the paper's method, data, architecture, experiments, findings, and limitations in the body only when useful. Give each topic the sections it needs; avoid empty template sections.
- Keep “Key ideas & findings” for the paper itself. Use “Next papers to explore” for questions and their linked answers; use “Later advances” for subsequent improvements or remaining limitations.
- Link follow-up papers and later advances to the actual papers, and explain their relationship to the current paper. Do not invent connections or claims.
- Put unread recommendations as Markdown links in bullets under `## Next papers to explore` or `## Later advances`. The unread page collects those links automatically. When a linked paper gets its own note, use the same paper URL so it drops from the unread page. Do not add unread recommendations to `papers/index.json` until they have a full note.
- Check claims and numerical details against primary papers when possible. If the user's recollection conflicts with a paper, use the verified fact and briefly note the correction.
- Add distinctive `keywords` for search, including terms missing from the title.
- Use `**bold**` sparingly. Wrap equations in `\\( ... \\)` for inline math or `\\[ ... \\]` for display math.

Use ==double equals== around a few short defining phrases in each paper's takeaways and Key ideas & findings. These render as subtle highlights in the index and detail dialog. Avoid highlighting whole sentences or every bullet.

## Site behavior

- `papers/index.json` lists every Markdown file loaded by `app.js`; every listed file must exist.
- `app.js` parses front matter for index metadata, sorts by descending `index`, and renders the Markdown body as sections in the detail dialog.
- `unread/app.js` scans recommendation links in every indexed note, deduplicates them by URL, and excludes URLs already in the index. Update its section matching if the recommendation headings change.
- Search matches title, category, authors, and keywords. Keep the toolbar compact.
- Keep the current visual language and three-column index when changing the detail view.

## Validation

From the repository root, run `node --check read-and-keep/app.js` and `git diff --check`. Verify that `papers/index.json` is valid JSON and lists only existing papers. For a local preview, run `python3 -m http.server 8000` and open `http://localhost:8000/read-and-keep/`.
