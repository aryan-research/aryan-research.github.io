# Aryan, Academic Research Portfolio

Static site with no build step and no dependencies beyond Google Fonts.

```
AryanPROFFESOR.github.io/
├── index.html              page skeleton and section containers
├── src/
│   ├── css/main.css        editorial styling, motion, responsive and print rules
│   ├── js/app.js           renders the data; filters, dialogs, lightbox, BibTeX, CV preview
│   └── data/portfolio.json all content (edit this file only)
├── assets/
│   ├── cv/                 put Aryan_CV.pdf here
│   ├── images/             figures and portrait (PNG/JPG, 1600 px wide or more)
│   └── videos/             optional MP4 clips
├── .nojekyll
└── .gitignore
```

## Editing content

Change `src/data/portfolio.json` only. Keep it valid JSON (`python3 -m json.tool src/data/portfolio.json`).

- `profile.orcid`: paste the URL. The row hides while empty.
- `projects[].githubUrl`, `doi`: empty values hide the buttons.
- `projects[].video`: `{ src, poster, caption }`. Drop the MP4 into `assets/videos/`.
- `publications[].bibtex`: empty hides the Cite block.

## Figures and videos

Missing files show a dashed "FIGURE PENDING" box with the expected path, so the page looks finished before you upload anything. Expected paths are the `src` and `thumbnail` values in the JSON. Each figure is a separate file in `assets/images/`.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

`fetch()` fails when `index.html` is opened from disk, so use a server.

## Deploy

```bash
cd AryanPROFFESOR.github.io
git init -b main && git add . && git commit -m "Portfolio"
gh repo create AryanPROFFESOR/AryanPROFFESOR.github.io --public --source=. --push
```

Then go to **Settings → Pages**, set Source to *Deploy from a branch*, branch `main`, folder `/ (root)`. The site is live at `https://aryanproffesor.github.io/` within a few minutes. Later changes: `git add . && git commit -m "Update" && git push`.
