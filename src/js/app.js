/* Aryan portfolio: renders src/data/portfolio.json. No dependencies. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ext = { target: "_blank", rel: "noopener noreferrer" };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Builds elements safely: text is always set via textContent. */
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...kids.flat().filter((k) => k != null && k !== false)
    .map((k) => (k instanceof Node ? k : document.createTextNode(String(k)))));
  return node;
}

const ln = (href, text, cls = null) =>
  el("a", { href, class: cls, text, ...(/^https?:/.test(href) ? ext : {}) });

const missing = (src) =>
  el("div", { class: "missing" }, el("span", { class: "tag", text: "FIGURE PENDING" }), el("code", { text: src }));

/* Figure with graceful fallback when the file is not yet uploaded. */
function media(src, alt, caption = null, open = null) {
  const frame = el("div", {
    class: open ? "frame zoom" : "frame",
    tabindex: open ? 0 : null,
    role: open ? "button" : null,
    "aria-label": open ? `Open figure: ${alt}` : null,
  });
  const img = el("img", { src, alt, loading: "lazy", decoding: "async" });
  img.onerror = () => frame.replaceChildren(missing(src));
  frame.append(img);
  if (open) {
    frame.onclick = open;
    frame.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    };
  }
  return el("figure", { class: "fig" }, frame, caption ? el("figcaption", { text: caption }) : null);
}

function videoBlock(v) {
  const vid = el("video", { src: v.src, poster: v.poster, controls: true, preload: "metadata", playsinline: true, class: "video" });
  vid.onerror = () => vid.replaceWith(missing(v.src));
  return el("figure", { class: "fig" }, vid, el("figcaption", { text: v.caption }));
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = el("textarea", { readonly: true, text });
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ---------- Motion ---------- */
function setupReveal() {
  const items = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach((i) => i.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("in");
      io.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  items.forEach((i, n) => {
    i.style.transitionDelay = `${(n % 4) * 80}ms`;
    io.observe(i);
  });
}

function setupChrome() {
  const bar = $(".progress");
  const onScroll = () => {
    const d = document.documentElement;
    const max = Math.max(1, d.scrollHeight - d.clientHeight);
    bar.style.transform = `scaleX(${d.scrollTop / max})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = $$(".nav-links a");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle("active", a.hash === `#${e.target.id}`));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => io.observe(s));
}

/* ---------- Profile, news, experience, skills ---------- */
function renderProfile(p) {
  document.title = `${p.name}, Academic Research Portfolio`;
  $("#name").textContent = p.name;
  $("#degree").textContent = p.degree;
  $("#status").textContent = p.status;
  $("#bio").textContent = p.bio;
  $("#portrait").replaceChildren(media(p.portrait, `Portrait of ${p.name}`));

  const row = (k, v, href) => el("li", {}, el("span", { class: "k", text: k }), href ? ln(href, v) : el("span", { text: v }));
  $("#meta").replaceChildren(
    row("Institution", p.institution),
    row("Location", p.location),
    row("Email", p.email, `mailto:${p.email}`),
    row("GitHub", "AryanPROFFESOR", p.github),
    p.linkedin ? row("LinkedIn", "Profile", p.linkedin) : null,
    p.orcid ? row("ORCID", p.orcid, p.orcid) : null,
  );
  $("#hero-actions").replaceChildren(
    el("a", { href: p.cv, download: "", class: "btn btn-solid", text: "Download CV (PDF)" }),
    ln(`mailto:${p.email}`, "Email", "btn btn-ghost"),
    ln(p.github, "GitHub ↗", "btn btn-ghost"),
  );
  $("#cv-download").href = p.cv;
  $("#footer-updated").textContent = p.updated;
  $("#footer-links").replaceChildren(
    ln(`mailto:${p.email}`, p.email), " · ", ln(p.github, "GitHub"),
    p.linkedin ? " · " : null, p.linkedin ? ln(p.linkedin, "LinkedIn") : null,
  );
}

function renderNews(items) {
  $("#news-list").replaceChildren(...items.map((n) =>
    el("li", { class: "reveal" }, el("span", { class: "mono", text: n.date }), el("span", { text: n.text }))));
}

function renderExperience(items) {
  $("#experience-list").replaceChildren(...items.map((x) =>
    el("article", { class: "exp reveal" },
      el("div", { class: "exp-meta" },
        el("p", { class: "mono", text: x.dates }),
        el("p", { class: "mono muted", text: x.location }),
        el("span", { class: "chip", text: x.tag })),
      el("div", {},
        el("h3", { text: `${x.role}, ${x.org}` }),
        el("p", { class: "muted", text: x.supervisor }),
        el("ul", {}, x.bullets.map((b) => el("li", { text: b })))))));
}

function renderSkills(groups) {
  $("#skills-grid").replaceChildren(...groups.map((g) =>
    el("div", { class: "skill reveal" },
      el("h3", { text: g.title }),
      el("ul", {}, g.items.map((i) => el("li", { text: i }))))));
}

/* ---------- Projects ---------- */
function renderProjects(list) {
  const cats = ["All", ...new Set(list.map((p) => p.category))];
  const grid = $("#project-grid");
  const count = $("#project-count");

  const draw = (filter) => {
    $$("#filters .filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === filter)));
    const shown = list.filter((p) => filter === "All" || p.category === filter);
    grid.replaceChildren(...shown.map(projectCard));
    count.textContent = `${shown.length} of ${list.length} shown`;
  };

  $("#filters").replaceChildren(...cats.map((c) =>
    el("button", { type: "button", class: "filter", "data-f": c, "aria-pressed": "false", onclick: () => draw(c), text: c })));
  draw("All");
}

function projectCard(p, i) {
  return el("article", { class: "card", style: `animation-delay:${Math.min(i, 6) * 60}ms` },
    media(p.thumbnail, p.title, null, () => openProject(p)),
    el("div", { class: "meta-row" },
      el("span", { class: "mono", text: p.category.toUpperCase() }),
      el("span", { class: "mono muted", text: p.year })),
    el("h3", { text: p.title }),
    el("p", { class: "muted", text: p.shortSummary }),
    el("ul", { class: "tags" }, p.tools.slice(0, 4).map((t) => el("li", { text: t }))),
    el("div", { class: "card-actions" },
      el("button", { class: "btn btn-solid", type: "button", onclick: () => openProject(p), text: "Inspect →" }),
      p.githubUrl ? ln(p.githubUrl, "GitHub ↗", "btn btn-ghost") : null));
}

function openProject(p) {
  const gallery = p.gallery ?? [];
  const stage = el("div", { class: "stage" });
  const thumbs = el("div", { class: "thumbs" });

  const show = (i) => {
    const f = gallery[i];
    stage.replaceChildren(media(f.src, f.caption, f.caption, () => openLightbox(f.src, f.caption)));
    [...thumbs.children].forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  };
  gallery.forEach((_, i) => thumbs.append(
    el("button", { type: "button", class: "thumb", "aria-label": `Show figure ${i + 1}`, text: `Fig. ${i + 1}`, onclick: () => show(i) })));

  $("#project-body").replaceChildren(
    el("p", { class: "eyebrow", text: `${p.category} · ${p.year}` }),
    el("h2", { id: "project-title", text: p.title }),
    el("p", { class: "lede", text: p.shortSummary }),
    el("ul", { class: "tags" }, p.tools.map((t) => el("li", { text: t }))),
    el("div", { class: "btn-row" },
      p.githubUrl ? ln(p.githubUrl, "Repository ↗", "btn btn-ghost") : null,
      p.doi ? ln(p.doi, "DOI ↗", "btn btn-ghost") : null),
    p.video ? videoBlock(p.video) : null,
    gallery.length ? el("div", {}, stage, thumbs) : null,
    el("section", { class: "block" }, el("h3", { text: "Motivation" }), el("p", { text: p.motivation })),
    el("section", { class: "block" }, el("h3", { text: "Architecture & methodology" }), el("p", { text: p.methodology })),
    el("section", { class: "block" }, el("h3", { text: "Validation & outcome" }), el("p", { text: p.outcome })),
  );
  if (gallery.length) show(0);
  $("#project-dialog").showModal();
}

function openLightbox(src, cap) {
  const img = $("#lightbox-img");
  img.src = src;
  img.alt = cap;
  $("#lightbox-cap").textContent = cap;
  $("#lightbox").showModal();
}

/* ---------- Publications ---------- */
const authorList = (names) => names.flatMap((n, i) => [i ? ", " : "", n === "Aryan" ? el("strong", { text: n }) : n]);

function pubCard(p) {
  const copy = el("button", {
    class: "btn btn-ghost", type: "button", text: "Copy BibTeX",
    onclick: async (e) => {
      const b = e.currentTarget;
      const ok = await copyText(p.bibtex);
      b.textContent = ok ? "Copied ✓" : "Copy failed";
      setTimeout(() => { b.textContent = "Copy BibTeX"; }, 1600);
    },
  });
  return el("article", { class: "pub reveal" },
    el("div", {}, media(p.thumbnail, p.title)),
    el("div", {},
      el("span", { class: "badge", text: p.type }),
      el("h3", {}, p.doi ? ln(p.doi, p.title) : p.title),
      el("p", {}, authorList(p.authors)),
      el("p", { class: "venue" }, el("em", { text: p.venue }), `, ${p.date}`),
      el("p", { text: p.takeaway }),
      el("details", {}, el("summary", { text: "Abstract" }), el("p", { class: "muted", text: p.abstract })),
      p.bibtex ? el("details", {}, el("summary", { text: "Cite / BibTeX" }), el("pre", { text: p.bibtex }), copy) : null,
      el("div", { class: "pub-actions" },
        p.doi ? ln(p.doi, "DOI ↗") : null,
        p.code ? ln(p.code, "Code ↗") : null)));
}

/* ---------- CV ---------- */
function setupCv(src) {
  const toggle = $("#cv-toggle");
  const panel = $("#cv-preview");
  toggle.onclick = () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide preview" : "Preview CV inline";
    if (open && !panel.firstChild) {
      panel.append(el("iframe", { src, title: "Curriculum vitae (PDF)", loading: "lazy" }));
    }
  };
}

/* ---------- Dialogs ---------- */
function wireDialogs() {
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    $$("[data-close]", d).forEach((b) => { b.onclick = () => d.close(); });
  });
  $("#lightbox-img").onerror = (e) => {
    $("#lightbox-cap").textContent = `Figure not found: ${e.target.getAttribute("src")}`;
  };
}

/* ---------- Boot ---------- */
async function boot() {
  wireDialogs();
  try {
    const res = await fetch("src/data/portfolio.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();

    renderProfile(d.profile);
    renderNews(d.news);
    renderExperience(d.experience);
    renderProjects(d.projects);
    $("#pub-list").replaceChildren(...d.publications.map(pubCard));
    renderSkills(d.skills);
    setupCv(d.profile.cv);
    setupReveal();
    setupChrome();
  } catch (err) {
    console.error(err);
    const box = $("#load-error");
    box.textContent = `Could not load portfolio.json (${err.message}). Serve the folder over HTTP, e.g. "python3 -m http.server 8000".`;
    box.hidden = false;
  }
}

boot();
