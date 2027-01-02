'use strict';



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {

  testimonialsItem[i].addEventListener("click", function () {

    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
    modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;

    testimonialsModalFunc();

  });

}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = (this.dataset.filterValue || this.innerText).toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

  // Carousel HP: mulai lagi dari kartu pertama
  document.querySelectorAll(".project-list").forEach(function (l) { l.scrollLeft = 0; });
  if (typeof refreshCarousels === "function") requestAnimationFrame(refreshCarousels);

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    // nilai filter dari data-filter-value (innerText ikut berisi angka jumlah)
    let selectedValue = (this.dataset.filterValue || this.innerText).toLowerCase();
    const labelEl = this.querySelector(".filter-label");
    selectValue.innerText = labelEl ? labelEl.textContent : this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}



// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {

    // check form validation
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }

  });
}



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
navigationLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    // nama halaman diambil dari data-target (bukan dari isi HTML tombol)
    const target = this.dataset.target || this.textContent.trim().toLowerCase();

    pages.forEach(function (page) {
      page.classList.toggle("active", page.dataset.page === target);
    });

    navigationLinks.forEach(function (l) {
      const isActive = l === link;
      l.classList.toggle("active", isActive);
      if (isActive) l.setAttribute("aria-current", "page");
      else l.removeAttribute("aria-current");
    });

    window.scrollTo(0, 0);
    if (typeof refreshCarousels === "function") requestAnimationFrame(refreshCarousels);
  });
});

const modal      = document.getElementById('projectModal');
const closeBtn   = document.getElementById('closeModal');
const slideshow  = document.getElementById('modalSlideshow');
const dotsWrap   = document.getElementById('slideDots');
const prevBtn    = document.getElementById('slidePrev');
const nextBtn    = document.getElementById('slideNext');

let currentSlide = 0;
let slides = [];
let autoPlay;

function buildSlides(imgs) {
  // Hapus slide lama (kecuali tombol & dots)
  slideshow.querySelectorAll('.slide').forEach(s => s.remove());
  dotsWrap.innerHTML = '';
  slides = [];
  currentSlide = 0;

  imgs.forEach((src, i) => {
    // Slide
    const slide = document.createElement('div');
    slide.className = 'slide' + (i === 0 ? ' active' : '');
    slide.innerHTML = `<img src="${src}" alt="slide ${i+1}" loading="lazy">`;
    slideshow.insertBefore(slide, prevBtn);
    slides.push(slide);

    // Dot
    const dot = document.createElement('button');
    dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  // Bentuk kotak gambar mengikuti gambar pertama, supaya tidak ada bagian yang terpotong
  slideshow.style.removeProperty('aspect-ratio');
  if (imgs[0]) {
    const probe = new Image();
    probe.onload = function () {
      if (!probe.naturalWidth || !probe.naturalHeight) return;
      const ratio = Math.min(2.4, Math.max(1.2, probe.naturalWidth / probe.naturalHeight));
      slideshow.style.aspectRatio = ratio.toFixed(3);
    };
    probe.src = imgs[0];
  }

  // Sembunyikan tombol kalau cuma 1 foto
  const single = imgs.length <= 1;
  prevBtn.style.display = single ? 'none' : 'flex';
  nextBtn.style.display = single ? 'none' : 'flex';
  dotsWrap.style.display = single ? 'none' : 'flex';
}

function goTo(n) {
  slides[currentSlide].classList.remove('active');
  dotsWrap.children[currentSlide].classList.remove('active');
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dotsWrap.children[currentSlide].classList.add('active');
}

prevBtn.addEventListener('click', () => { clearInterval(autoPlay); goTo(currentSlide - 1); });
nextBtn.addEventListener('click', () => { clearInterval(autoPlay); goTo(currentSlide + 1); });

// Buka modal
let lastFocus = null;

// Kartu project DAN sertifikat membuka popup yang sama
document.querySelectorAll('.project-item, .blog-post-item').forEach(item => {
  item.addEventListener('click', function () {
    const imgs = (this.dataset.imgs || this.dataset.img || '').split('|').map(s => s.trim()).filter(Boolean);
    buildSlides(imgs);

    // Sertifikat ditampilkan utuh (contain), project dipotong rapi (cover)
    modal.classList.toggle('is-cert', this.classList.contains('blog-post-item'));
    lastFocus = document.activeElement;

    document.getElementById('modalTitle').textContent    = this.dataset.title || '';
    document.getElementById('modalCategory').textContent = this.dataset.categoryLabel || '';
    document.getElementById('modalDesc').textContent     = this.dataset.desc || '';

    modal.classList.add('active');

    // Auto-play slideshow tiap 3 detik
    clearInterval(autoPlay);
    if (imgs.length > 1) {
      autoPlay = setInterval(() => goTo(currentSlide + 1), 3000);
    }
  });
});

// Tutup modal
function closeModal() {
  modal.classList.remove('active');
  clearInterval(autoPlay);
  if (lastFocus && lastFocus.focus) lastFocus.focus(); // fokus kembali ke kartu yang dibuka
}

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

document.addEventListener('mousemove', (e) => {
  document.body.style.setProperty('--mouse-x', e.clientX + 'px');
  document.body.style.setProperty('--mouse-y', e.clientY + 'px');
});


  const loaderWrapper = document.getElementById('loaderWrapper');
  const loaderBar     = document.getElementById('loaderBar');
  const loaderPercent = document.getElementById('loaderPercent');

  let progress = 0;

  // Sembunyikan loader + hentikan animasi particles-nya (hemat CPU/baterai)
  function hideLoader() {
    if (loaderWrapper.classList.contains('hidden')) return;
    loaderWrapper.classList.add('hidden');
    document.body.style.overflow = 'auto';
    document.dispatchEvent(new Event('loader:done'));

    setTimeout(() => {
      const list = window.pJSDom;
      if (Array.isArray(list)) {
        list.forEach(p => p.pJS.fn.vendors.destroypJS());
      }
      window.pJSDom = []; // destroypJS mengosongkan variabel ini; reset supaya particlesJS bisa dipakai lagi
      loaderWrapper.remove();
      initMainParticles(); // jaring garis yang sama pindah ke latar halaman utama
    }, 700); // tunggu fade-out selesai
  }

  const interval = setInterval(() => {
    // Progress naik lebih cepat di awal, melambat di akhir
    if (progress < 70) {
      progress += Math.random() * 8;
    } else if (progress < 90) {
      progress += Math.random() * 3;
    } else if (progress < 99) {
      progress += Math.random() * 1;
    }

    if (progress > 100) progress = 100;

    loaderBar.style.width       = progress + '%';
    loaderPercent.textContent   = Math.floor(progress) + '%';

    // Selesai loading
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(hideLoader, 500);
    }
  }, 60);

  // Sembunyikan scroll saat loading
  document.body.style.overflow = 'hidden';

  // Fallback: paksa hilang setelah 5 detik
  setTimeout(hideLoader, 5000);

  // ── TYPING EFFECT ──
// Judul yang diketik diambil dari spreadsheet (tab "settings", baris "titles", dipisah tanda |).
// Daftar di bawah hanya cadangan kalau data belum termuat.
const typingTexts = (window.PORTFOLIO && window.PORTFOLIO.titles && window.PORTFOLIO.titles.length)
  ? window.PORTFOLIO.titles
  : ["Fullstack Developer"];

let textIndex   = 0;
let charIndex   = 0;
let isDeleting  = false;
const typingEl  = document.getElementById('typingText');
const typeSpeed = 100;   // kecepatan ketik (ms)
const deleteSpeed = 50;  // kecepatan hapus (ms)
const pauseTime = 1800;  // jeda sebelum hapus (ms)

function typeEffect() {
  if (!typingEl) return;

  const currentText = typingTexts[textIndex];

  if (!isDeleting) {
    // Sedang mengetik
    typingEl.textContent = currentText.substring(0, charIndex + 1);
    charIndex++;

    if (charIndex === currentText.length) {
      // Selesai ketik → jeda lalu mulai hapus
      isDeleting = true;
      setTimeout(typeEffect, pauseTime);
      return;
    }
  } else {
    // Sedang menghapus
    typingEl.textContent = currentText.substring(0, charIndex - 1);
    charIndex--;

    if (charIndex === 0) {
      // Selesai hapus → pindah ke teks berikutnya
      isDeleting = false;
      textIndex  = (textIndex + 1) % typingTexts.length;
    }
  }

  setTimeout(typeEffect, isDeleting ? deleteSpeed : typeSpeed);
}

// Mulai setelah loading screen selesai
setTimeout(typeEffect, 1500);

// Particles khusus loading screen
if (typeof particlesJS !== 'undefined') particlesJS('loader-particles', {
  particles: {
    number: { value: window.innerWidth < 600 ? 35 : 80, density: { enable: true, value_area: 800 } },
    color: { value: '#f5c518' },
    shape: { type: 'circle' },
    opacity: {
      value: 0.4,
      random: true,
      anim: { enable: true, speed: 1, opacity_min: 0.1 }
    },
    size: {
      value: 2,
      random: true
    },
    line_linked: {
      enable: true,
      distance: 120,
      color: '#f5c518',
      opacity: 0.2,
      width: 1
    },
    move: {
      enable: true,
      speed: 1.2,
      direction: 'none',
      random: true,
      out_mode: 'out'
    }
  },
  interactivity: {
    detect_on: 'canvas',
    events: {
      onhover: { enable: false },
      onclick: { enable: false }
    }
  },
  retina_detect: true
});

// ── MARQUEE DUPLIKASI ──
const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) {
  marqueeTrack.innerHTML += marqueeTrack.innerHTML;
}


// ── STATS: angka dihitung otomatis dari isi halaman + animasi hitung naik ──
(function initStats() {
  const stats = document.querySelector('.stats');
  if (!stats) return;

  const totals = {
    projects:     document.querySelectorAll('.project-item').length,
    technologies: new Set([...document.querySelectorAll('.marquee-item img')].map(img => img.alt)).size,
    certificates: document.querySelectorAll('.certificate .blog-post-item').length,
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const numbers = stats.querySelectorAll('[data-stat]');

  // Pakai angka asli dari halaman (kalau 0, biarkan angka bawaan di HTML)
  numbers.forEach(el => {
    const total = totals[el.dataset.stat];
    if (total) el.value = total;
  });

  const countUp = (el) => {
    const end = Number(el.value) || 0;
    if (reduceMotion || end === 0) { el.textContent = end; return; }

    const duration = 900;
    const start = performance.now();
    el.textContent = 0;

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); // ease-out
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries, obs) => {
    if (entries.some(e => e.isIntersecting)) {
      numbers.forEach(countUp);
      obs.disconnect(); // cukup sekali
    }
  }, { threshold: 0.4 });

  // Mulai mengamati setelah loading screen selesai, supaya animasinya terlihat
  const loader = document.getElementById('loaderWrapper');
  if (loader && !loader.classList.contains('hidden')) {
    document.addEventListener('loader:done', () => observer.observe(stats), { once: true });
  } else {
    observer.observe(stats);
  }
})();


// ── DROPDOWN DOWNLOAD CV (pilih bahasa) ──
(function initCvDropdown() {
  const dropdown = document.querySelector('[data-cv-dropdown]');
  if (!dropdown) return;

  const toggle = dropdown.querySelector('[data-cv-toggle]');

  const setOpen = (open) => {
    dropdown.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!dropdown.classList.contains('open'));
  });

  // Klik di luar dropdown -> tutup
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) setOpen(false);
  });

  // Pilih bahasa -> menu tertutup (file terbuka di tab baru)
  dropdown.querySelectorAll('.cv-menu a').forEach(a => {
    a.addEventListener('click', () => setOpen(false));
  });

  // Escape -> tutup, fokus kembali ke tombol
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dropdown.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Pindah halaman (About -> Resume dst) -> tutup
  document.querySelectorAll('[data-nav-link]').forEach(btn => {
    btn.addEventListener('click', () => setOpen(false));
  });
})();


// ── RESUME: bar skill terisi saat terlihat di layar ──
(function initSkillBars() {
  const items = document.querySelectorAll('.skills-item');
  if (!items.length) return;

  // Tanpa IntersectionObserver: langsung tampilkan penuh
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js'); // CSS animasi hanya aktif kalau JS jalan

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  items.forEach((el, i) => {
    el.style.setProperty('--d', (i % 6) * 70 + 'ms'); // muncul bergantian
    observer.observe(el);
  });
})();


// ── PROJECT & CERTIFICATE: jumlah di tombol filter + akses keyboard ──
(function initCards() {
  // Jumlah project per kategori dihitung otomatis dari data
  const items = [...document.querySelectorAll('[data-filter-item]')];
  document.querySelectorAll('.filter-count').forEach(el => {
    const v = el.dataset.countFor;
    el.textContent = v === 'all' ? items.length : items.filter(i => i.dataset.category === v).length;
  });

  // Kartu bisa dibuka dengan keyboard (Tab lalu Enter / Spasi)
  document.querySelectorAll('.project-item > a, .blog-post-item > a').forEach(a => {
    a.setAttribute('role', 'button');
    a.tabIndex = 0;
    a.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.click(); }
    });
  });
})();


// ── LATAR HALAMAN UTAMA: jaring garis kuning seperti di loading screen ──
function initMainParticles() {
  const host = document.getElementById('particles-js');
  if (!host || typeof particlesJS === 'undefined') return;

  // Hormati pengaturan "reduce motion": cukup pola titik statis
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const touch = window.matchMedia('(hover: none)').matches;

  particlesJS('particles-js', {
    particles: {
      number: { value: window.innerWidth < 600 ? 28 : 70, density: { enable: true, value_area: 900 } },
      color: { value: '#f5c518' },
      shape: { type: 'circle' },
      opacity: { value: 0.35, random: true, anim: { enable: true, speed: 0.8, opacity_min: 0.1 } },
      size: { value: 2, random: true },
      line_linked: { enable: true, distance: 140, color: '#f5c518', opacity: 0.18, width: 1 },
      move: { enable: true, speed: 0.9, direction: 'none', random: true, out_mode: 'out' }
    },
    interactivity: {
      // 'window' + pointer-events:none di CSS: garis ikut kursor tanpa menghalangi klik
      detect_on: 'window',
      events: { onhover: { enable: !touch, mode: 'grab' }, onclick: { enable: false }, resize: true },
      modes: { grab: { distance: 150, line_linked: { opacity: 0.45 } } }
    },
    retina_detect: true
  });

  host.classList.add('is-ready'); // fade-in halus
}


// ── HP: Project & Certificate bisa digeser ke samping (carousel) ──
function refreshCarousels() {
  document.querySelectorAll('.project-list, .blog-posts-list').forEach(function (l) {
    if (l._carouselUpdate) l._carouselUpdate();
  });
}

(function initCarousels() {
  document.querySelectorAll('.project-list, .blog-posts-list').forEach(function (list) {
    const meta = document.createElement('div');
    meta.className = 'carousel-meta';
    meta.setAttribute('aria-hidden', 'true');
    meta.innerHTML = '<span class="carousel-count"></span><span class="carousel-bar"><span class="carousel-bar-fill"></span></span>';
    list.insertAdjacentElement('afterend', meta);

    const count = meta.querySelector('.carousel-count');
    const fill = meta.querySelector('.carousel-bar-fill');
    let ticking = false;

    function update() {
      ticking = false;

      // Kartu yang sedang tampil (project yang terfilter tidak dihitung)
      const cards = Array.from(list.children).filter(function (el) {
        return !el.classList.contains('project-item') || el.classList.contains('active');
      });
      if (!cards.length) { count.textContent = ''; fill.style.width = '0'; return; }

      // Kartu yang paling dekat dengan tepi kiri = kartu "saat ini"
      const left = list.getBoundingClientRect().left;
      let index = 0, best = Infinity;
      cards.forEach(function (el, i) {
        const d = Math.abs(el.getBoundingClientRect().left - left);
        if (d < best) { best = d; index = i; }
      });
      count.textContent = (index + 1) + ' / ' + cards.length;

      const total = list.scrollWidth || 1;
      fill.style.width = Math.min(100, ((list.scrollLeft + list.clientWidth) / total) * 100) + '%';
    }

    list._carouselUpdate = update;
    list.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();


// ── SIDEBAR: kontak diblur, ketuk / Enter untuk menampilkan (hover diurus CSS) ──
(function initContactReveal() {
  document.querySelectorAll('.contact-item').forEach(function (item) {
    let timer;

    item.addEventListener('click', function () {
      const show = !item.classList.contains('is-revealed');
      item.classList.toggle('is-revealed', show);
      clearTimeout(timer);
      // Otomatis diblur lagi setelah 8 detik
      if (show) timer = setTimeout(function () { item.classList.remove('is-revealed'); }, 8000);
    });

    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); }
    });
  });
})();