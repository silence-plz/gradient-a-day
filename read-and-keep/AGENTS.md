# Read & Keep

Read & Keep is the paper index at `/read-and-keep/`. It is a static HTML/CSS/JavaScript page backed by Markdown notes in `papers/`. The index keeps four columns: Paper, Date, Category, and Key takeaway. Clicking a title opens that paper's longer note.

## Adding a paper

1. Create the next zero-padded file in `papers/`. After the reset, start with `01-paper-slug.md`.
2. Add its filename to `papers/index.json`.
3. Use this format:

```md
---
index: 01
date: 2026-12-23
category: Multimodal representation
title: Full paper title
short_title: Optional short name for the index table
authors: First Author et al.
year: 2026
url: https://arxiv.org/abs/...
keywords:
- Distinct method, dataset, or acronym for search.
takeaways:
- A short personal takeaway for the index table.
---

## Key ideas & findings

### Method

- The main technical idea.
- The training setup, data, or architecture.

### Results

- The important finding and its limits.

## Next papers to explore

- [Paper title](https://example.org/paper) — why it is worth reading next.

## Later advances

- [Follow-up paper](https://example.org/follow-up) — how it extends this work.
```

The body supports any number of `##` sections and `###` subsections. Use paragraphs, `-` bullets, `**bold**`, and `[label](https://...)` links. Sections such as “Next papers to explore” and “Later advances” are optional; include them when useful. Start the body with a `##` heading.

Use `short_title` when the index should show a familiar name such as CLIP; the detail view retains the full `title`.

## Writing rules

- Use the canonical paper title, author list, publication year, and paper URL. Verify uncertain metadata against the paper page.
- `date` is the date the note was added to Read & Keep. Use the current date for a new paper.
- `takeaways` records what the user personally learned or found useful. Keep it to one or two compact bullets for the index table.
- Put the paper's method, data, architecture, experiments, findings, and limitations in the body. Give each topic the sections it needs; avoid empty template sections.
- Link follow-up papers and later advances to the actual papers, and explain their relationship to the current paper. Do not invent connections or claims.
- Add distinctive `keywords` for search, including terms missing from the title.
- Use `**bold**` sparingly. Wrap equations in `\\( ... \\)` for inline math or `\\[ ... \\]` for display math.

## Site behavior

- `papers/index.json` lists every Markdown file loaded by `app.js`; every listed file must exist.
- `app.js` parses front matter for index metadata, sorts by descending `index`, and renders the Markdown body as sections in the detail dialog.
- Search matches title, category, authors, and keywords. Keep the toolbar compact.
- Keep the current visual language and table columns when changing the detail view.

## Validation

From the repository root, run `node --check read-and-keep/app.js` and `git diff --check`. Verify that `papers/index.json` is valid JSON and lists only existing papers. For a local preview, run `python3 -m http.server 8000` and open `http://localhost:8000/read-and-keep/`.
