/* =====================================================
   PEMUAT DATA PORTOFOLIO
   1. Ambil data dari Google Sheets (atau file CSV cadangan)
   2. Susun halaman (sidebar, about, resume, project, sertifikat)
   3. Baru setelah itu jalankan script.js (animasi, filter, popup, dll.)
   ===================================================== */
(function () {
  'use strict';

  const CFG = Object.assign(
    { sheetId: '', tabs: {}, localPath: 'assets/data/', timeout: 8000 },
    window.PORTFOLIO_CONFIG || {}
  );

  const CACHE_KEY = 'portfolio-sheet-cache-v1';

  // Nama tab & kolom wajib. Kalau kolom wajib tidak ada, tab dianggap gagal
  // (mencegah Google diam-diam mengirim tab yang salah).
  const TABS = {
    settings:     ['key', 'value'],
    contacts:     ['label', 'value'],
    social:       ['url'],
    cv_files:     ['url'],
    services:     ['title'],
    tools:        ['name', 'image'],
    resume:       ['section', 'title'],
    skills:       ['category'],
    projects:     ['title', 'images'],
    certificates: ['title', 'image']
  };

  /* ---------- CSV ---------- */

  function parseCSV(text) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    const rows = [];
    let row = [], cell = '', quoted = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; }
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ',') {
        row.push(cell); cell = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        rows.push(row); row = [];
      } else {
        cell += ch;
      }
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }

    return rows.filter(r => r.some(c => c.trim() !== ''));
  }

  function toObjects(rows) {
    if (!rows.length) return { headers: [], items: [] };
    const headers = rows[0].map(h => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
    const items = rows.slice(1).map(r => {
      const o = {};
      headers.forEach((h, i) => { if (h) o[h] = (r[i] || '').trim(); });
      return o;
    });
    return { headers, items };
  }

  /* ---------- Pengambilan data ---------- */

  function fetchText(url) {
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), CFG.timeout) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : {})
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  function sheetUrl(tabName) {
    return 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(CFG.sheetId) +
      '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tabName);
  }

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch (e) { return {}; }
  }

  function saveCache(tab, text) {
    try {
      const c = readCache();
      c[tab] = text;
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) { /* penyimpanan penuh / diblokir: abaikan */ }
  }

  // Coba sumber satu per satu: Google Sheets -> cache terakhir -> file CSV lokal
  function loadTab(tab) {
    const attempts = [];
    if (CFG.sheetId) {
      attempts.push({ source: 'google', run: () => fetchText(sheetUrl(CFG.tabs[tab] || tab)) });
      attempts.push({ source: 'cache', run: () => {
        const t = readCache()[tab];
        if (!t) throw new Error('belum ada cache');
        return t;
      } });
    }
    attempts.push({ source: 'local', run: () => fetchText(CFG.localPath + tab + '.csv') });

    const next = (i) => {
      if (i >= attempts.length) return Promise.resolve({ tab, items: [], source: 'kosong' });
      const a = attempts[i];
      return Promise.resolve()
        .then(a.run)
        .then(text => {
          if (/^\s*</.test(text)) throw new Error('bukan CSV (halaman HTML / belum dibagikan)');
          const parsed = toObjects(parseCSV(text));
          const missing = TABS[tab].filter(h => parsed.headers.indexOf(h) < 0);
          if (missing.length) throw new Error('kolom wajib tidak ada: ' + missing.join(', '));
          if (a.source === 'google') saveCache(tab, text);
          return { tab, items: parsed.items, source: a.source };
        })
        .catch(err => {
          console.warn('[Portfolio] Tab "' + tab + '" gagal dari ' + a.source + ': ' + err.message);
          return next(i + 1);
        });
    };
    return next(0);
  }

  function loadAll() {
    return Promise.all(Object.keys(TABS).map(loadTab)).then(results => {
      const data = {};
      const sources = {};
      results.forEach(r => { data[r.tab] = r.items; sources[r.tab] = r.source; });
      console.info('[Portfolio] Sumber data per tab:', sources);
      return { data, sources };
    });
  }

  /* ---------- Pembantu ---------- */

  const $ = (sel) => document.querySelector(sel);

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // Tolak javascript:/data:, rapikan spasi pada path relatif
  const url = (u) => {
    u = String(u || '').trim();
    if (!u || /^(javascript|data|vbscript):/i.test(u)) return '';
    return u.indexOf('%') > -1 ? u : encodeURI(u);
  };

  const icon = (name, fallback) => /^[a-z0-9-]+$/i.test(name || '') ? name : fallback;
  const isYes = (v) => ['yes', 'y', 'ya', 'true', '1'].indexOf(String(v || '').toLowerCase()) > -1;
  const isVisible = (row) => ['no', 'n', 'tidak', 'false', '0', 'hidden', 'sembunyi'].indexOf(String(row.visible || '').toLowerCase()) < 0;
  const list = (v) => String(v || '').split('|').map(s => s.trim()).filter(Boolean);
  const multiline = (v) => esc(v).replace(/\r?\n/g, '<br>');

  function groupBy(rows, key) {
    const order = [], map = {};
    rows.forEach(r => {
      const k = r[key] || '';
      if (!map[k]) { map[k] = []; order.push(k); }
      map[k].push(r);
    });
    return order.map(k => ({ name: k, rows: map[k] }));
  }

  /* ---------- Render ---------- */

  function renderSidebar(set, contacts, social) {
    const name = set.name || '';

    const img = $('#profileAvatar');
    if (img) { if (set.avatar) img.src = url(set.avatar); img.alt = name; }

    const h1 = $('#profileName');
    if (h1) { h1.textContent = name; h1.title = name; }

    // Badge "Open to work" (ada dua versi: di atas foto & di samping jabatan)
    if (!isYes(set.open_to_work)) {
      document.querySelectorAll('.open-badge').forEach(el => el.remove());
    }

    $('#contactsList').innerHTML = contacts.filter(isVisible).map(c => `
          <li class="contact-item" tabindex="0" title="Arahkan kursor atau ketuk untuk menampilkan">
            <div class="icon-box">
              <ion-icon name="${icon(c.icon, 'ellipse-outline')}"></ion-icon>
            </div>
            <div class="contact-info">
              <p class="contact-title">${esc(c.label)}</p>
              <span class="contact-link">${esc(c.value).replace(/@/g, '@<wbr>')}</span>
            </div>
            <ion-icon name="eye-off-outline" class="contact-hint" aria-hidden="true"></ion-icon>
          </li>`).join('');

    $('#socialList').innerHTML = social.filter(isVisible).filter(s => url(s.url)).map(s => `
          <li class="social-item">
            <a href="${esc(url(s.url))}" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}" title="${esc(s.name)}">
              <ion-icon name="${icon(s.icon, 'link-outline')}"></ion-icon>
            </a>
          </li>`).join('');
  }

  function renderAbout(set, cv, services, tools) {
    $('#aboutText').innerHTML = multiline(set.about_text);

    // Download CV
    const files = cv.filter(isVisible).filter(f => url(f.url));
    const dd = $('#cvDropdown');
    if (!files.length) { if (dd) dd.remove(); }
    else {
      $('#cvMenu').innerHTML = files.map(f => `
                <li role="none">
                  <a role="menuitem" href="${esc(url(f.url))}" target="_blank" rel="noopener">
                    <span class="cv-lang">${esc(f.label)}</span>
                    <span class="cv-code">${esc(f.code)}</span>
                  </a>
                </li>`).join('');
    }

    // Tombol portofolio
    const pl = $('#portfolioLink');
    if (!url(set.portfolio_url)) { if (pl) pl.remove(); }
    else {
      pl.href = url(set.portfolio_url);
      $('#portfolioLabel').textContent = set.portfolio_label || 'My Portfolio';
    }

    // What I'm doing
    const sv = services.filter(isVisible);
    if (!sv.length) { $('#serviceSection').remove(); }
    else {
      $('#serviceList').innerHTML = sv.map(s => `
            <li class="service-item">
              <div class="service-icon-box">
                <img src="${esc(url(s.icon))}" alt="${esc(s.title)} icon" width="40">
              </div>
              <div class="service-content-box">
                <h4 class="h4 service-item-title">${esc(s.title)}</h4>
                <p class="service-item-text">${esc(s.description)}</p>
              </div>
            </li>`).join('');
    }

    // Language and tools (marquee)
    const tl = tools.filter(isVisible).filter(t => url(t.image));
    if (!tl.length) { $('#toolsSection').remove(); }
    else {
      $('#toolsTrack').innerHTML = tl.map(t => {
        const tone = String(t.style || '').toLowerCase();
        const cls = tone === 'dark' ? ' is-dark' : (tone === 'mid' ? ' is-mid' : '');
        return `
              <div class="marquee-item${cls}">
                <img src="${esc(url(t.image))}" alt="${esc(t.name)}">
                <span>${esc(t.name)}</span>
              </div>`;
      }).join('');
    }
  }

  function chip(ic, text, nowrap) {
    return `<span class="timeline-chip${nowrap ? ' timeline-chip--nowrap' : ''}"><ion-icon name="${icon(ic, 'ellipse-outline')}" aria-hidden="true"></ion-icon>${esc(text)}</span>`;
  }

  function renderResume(resume, skills) {
    const rows = resume.filter(isVisible).filter(r => r.title);
    $('#resumeTimeline').innerHTML = groupBy(rows, 'section').map(g => `
        <section class="timeline">
          <div class="title-wrapper">
            <div class="icon-box">
              <ion-icon name="${icon(g.rows[0].section_icon, 'time-outline')}"></ion-icon>
            </div>
            <h3 class="h3">${esc(g.name)}</h3>
          </div>

          <ol class="timeline-list">
${g.rows.map(r => {
      const pill = r.pill ? ` <span class="timeline-pill">${esc(r.pill)}</span>` : '';
      const chips = [];
      if (r.date)  chips.push(chip('calendar-outline', r.date, true));
      if (r.place) chips.push(chip(r.place_icon || 'location-outline', r.place, false));
      if (r.badge) chips.push(chip('star-outline', r.badge, true));
      return `            <li class="timeline-item">
              <h4 class="h4 timeline-item-title">${esc(r.title)}${pill}</h4>
${r.role ? `              <p class="timeline-role">${esc(r.role)}</p>\n` : ''}${chips.length ? `              <div class="timeline-meta">\n                ${chips.join('\n                ')}\n              </div>\n` : ''}${r.text ? `              <p class="timeline-text">${esc(r.text)}</p>\n` : ''}            </li>`;
    }).join('\n')}
          </ol>
        </section>`).join('\n');

    const sk = skills.filter(isVisible).filter(r => r.category);
    $('#resumeSkills').innerHTML = groupBy(sk, 'group').map(g => `
        <section class="skill">
          <div class="section-head">
            <div class="icon-box">
              <ion-icon name="${icon(g.rows[0].group_icon, 'construct-outline')}"></ion-icon>
            </div>
            <h3 class="h3 skills-title">${esc(g.name)}</h3>
          </div>
          <ul class="skill-grid">
${g.rows.map(r => {
      const tags = list(r.tags);
      const body = tags.length
        ? `\n              <ul class="skill-tags">${tags.map(t => `\n                <li>${esc(t)}</li>`).join('')}\n              </ul>`
        : (r.description ? `\n              <p class="skill-detail">${esc(r.description)}</p>` : '');
      const level = Math.max(0, Math.min(100, parseInt(r.level, 10)));
      const bar = isNaN(level) ? '' : `
              <div class="skill-level">
                <div class="skill-progress-bg">
                  <div class="skill-progress-fill" style="width: ${level}%;"></div>
                </div>
                <data value="${level}">${level}%</data>
              </div>`;
      return `            <li class="skills-item skill-card">
              <div class="skill-card-head">
                <div class="skill-icon"><ion-icon name="${icon(r.icon, 'ellipse-outline')}" aria-hidden="true"></ion-icon></div>
                <h5 class="h5">${esc(r.category)}</h5>
              </div>${body}${bar}
            </li>`;
    }).join('\n')}
          </ul>
        </section>`).join('\n');
  }

  function renderProjects(projects) {
    const rows = projects.filter(isVisible).filter(p => p.title);

    // Kategori unik (urutan sesuai kemunculan)
    const cats = [];
    rows.forEach(p => {
      const key = (p.category || '').toLowerCase();
      if (key && !cats.some(c => c.key === key)) cats.push({ key, label: p.category, count: 0 });
    });
    rows.forEach(p => {
      const c = cats.filter(c => c.key === (p.category || '').toLowerCase())[0];
      if (c) c.count++;
    });

    // Urutan tombol kategori: ikuti setting "category_order" (mis. Laravel|PHP Native);
    // kategori yang tidak disebut ikut di belakang sesuai urutan kemunculan.
    const order = list(window.PORTFOLIO && window.PORTFOLIO.settings.category_order).map(s => s.toLowerCase());
    cats.sort((a, b) => {
      const ia = order.indexOf(a.key), ib = order.indexOf(b.key);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });

    const all = [{ key: 'all', label: 'All', count: rows.length }].concat(cats);

    $('#filterList').innerHTML = all.map((c, i) => `
            <li class="filter-item">
              <button${i === 0 ? ' class="active"' : ''} data-filter-btn data-filter-value="${esc(c.key)}"><span class="filter-label">${esc(c.label)}</span><span class="filter-count" data-count-for="${esc(c.key)}">${c.count}</span></button>
            </li>`).join('');

    $('#selectList').innerHTML = all.map(c => `
              <li class="select-item">
                <button data-select-item data-filter-value="${esc(c.key)}">${esc(c.label)}</button>
              </li>`).join('');

    // Kalau hanya ada satu kategori, filter tidak perlu ditampilkan
    if (cats.length < 2) {
      $('#filterList').style.display = 'none';
      const box = document.querySelector('.filter-select-box');
      if (box) box.style.display = 'none';
    }

    $('#projectList').innerHTML = rows.map(p => {
      const imgs = list(p.images);
      const key = (p.category || '').toLowerCase();
      const badge = p.badge || p.category || '';
      return `
            <li class="project-item active" data-filter-item data-category="${esc(key)}"
              data-title="${esc(p.title)}"
              data-category-label="${esc(badge)}"
              data-imgs="${esc(imgs.map(url).join('|'))}"
              data-desc="${esc(p.description)}">
              <a>
                <figure class="project-img">
                  <div class="project-item-icon-box">
                    <ion-icon name="eye-outline"></ion-icon>
                  </div>
                  <img src="${esc(url(imgs[0]))}" alt="${esc(p.title)}" loading="lazy">
                </figure>
                <h3 class="project-title">${esc(p.title)}</h3>
                <div class="project-foot">
                  <p class="project-category">${esc(badge)}</p>
                  <span class="project-more">View details <ion-icon name="arrow-forward-outline" aria-hidden="true"></ion-icon></span>
                </div>
              </a>
            </li>`;
    }).join('');
  }

  function renderCertificates(certs) {
    $('#certList').innerHTML = certs.filter(isVisible).filter(c => c.title).map(c => {
      const desc = c.description || ('Certificate issued by ' + c.issuer + (c.year ? ' in ' + c.year : '') + '.');
      return `
            <li class="blog-post-item" data-title="${esc(c.title)}" data-category-label="${esc(c.issuer)}" data-imgs="${esc(url(c.image))}" data-desc="${esc(desc)}">
              <a>
                <figure class="blog-banner-box">
                  <img src="${esc(url(c.image))}" alt="${esc(c.title)}" loading="lazy">
                </figure>
                <div class="blog-content">
                  <div class="blog-meta">
                    <p class="blog-category">${esc(c.issuer)}</p>
                    <span class="dot"></span>
                    <time datetime="${esc(c.year)}">${esc(c.year)}</time>
                  </div>
                  <h3 class="h4 blog-item-title">${esc(c.title)}</h3>
                  <span class="cert-more">View certificate <ion-icon name="expand-outline" aria-hidden="true"></ion-icon></span>
                </div>
              </a>
            </li>`;
    }).join('');
  }

  /* ---------- Jalankan ---------- */

  function startApp() {
    const s = document.createElement('script');
    s.src = './assets/js/script.js';
    document.body.appendChild(s);
  }

  function showFatal(message) {
    console.error('[Portfolio] ' + message);
    const box = document.querySelector('.loader-content');
    if (!box) return;
    const p = document.createElement('p');
    p.className = 'loader-error';
    p.innerHTML = 'Data portofolio gagal dimuat.<br><small>' + esc(message) + '</small>';
    box.appendChild(p);
  }

  function main() {
    loadAll().then(({ data, sources }) => {
      const allEmpty = Object.keys(sources).every(k => sources[k] === 'kosong');
      if (allEmpty) {
        showFatal('Tidak ada sumber data yang bisa dibaca. Jalankan lewat Live Server / hosting (bukan membuka file langsung) dan cek folder assets/data/.');
        return;
      }

      const set = {};
      data.settings.forEach(r => { if (r.key) set[r.key.toLowerCase()] = r.value; });

      window.PORTFOLIO = { settings: set, titles: list(set.titles), sources: sources };

      renderSidebar(set, data.contacts, data.social);
      renderAbout(set, data.cv_files, data.services, data.tools);
      renderResume(data.resume, data.skills);
      renderProjects(data.projects);
      renderCertificates(data.certificates);

      document.documentElement.classList.add('data-ready');
      startApp();
    }).catch(err => showFatal(err && err.message ? err.message : String(err)));
  }

  main();
})();
