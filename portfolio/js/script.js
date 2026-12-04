/* =========================================================
   ПОРТФОЛИО УЛЬЯНЫ ЛЕШКОВОЙ — анимации и галерея работ
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const KEY_WORKS = 'portfolio_works_v1';

  /* ---------- хранилище (localStorage с защитой от переполнения) ---------- */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
  };

  function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  /* ---------- тост ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2800);
  };

  /* ---------- живые иконки: клик — пружинный отскок ---------- */
  const ICON_SELECTOR = '.ability__icon, .contact-card__icon, .drop__icon, .work__icon, .stat b';

  document.addEventListener('click', (e) => {
    const icon = e.target.closest(ICON_SELECTOR);
    if (!icon) return;
    icon.classList.remove('icon-pop');
    void icon.offsetWidth; // перезапуск анимации
    icon.classList.add('icon-pop');
  });
  // убираем класс по окончании анимации, чтобы её можно было запустить снова
  document.addEventListener('animationend', (e) => {
    if (e.animationName === 'iconPop') e.target.classList.remove('icon-pop');
  }, true);

  /* =======================================================
     ШАПКА, БУРГЕР
     ======================================================= */
  const header = $('#header');
  const burger = $('#burger');
  const nav = $('#nav');

  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    nav.classList.toggle('is-open');
  });
  $$('.nav__link').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
  }));

  /* =======================================================
     ПАРАЛЛАКС ФОНА ОТ МЫШИ
     ======================================================= */
  const floatLayer = $('#floaties');
  const blobLayer = $('.blobs');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (floatLayer && finePointer && !calmMotion) {
    let targetX = 0, targetY = 0, curX = 0, curY = 0, frame = null;

    const follow = () => {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      floatLayer.style.transform = `translate3d(${(curX * 46).toFixed(2)}px, ${(curY * 46).toFixed(2)}px, 0)`;
      if (blobLayer) blobLayer.style.transform = `translate3d(${(curX * -24).toFixed(2)}px, ${(curY * -24).toFixed(2)}px, 0)`;
      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        frame = requestAnimationFrame(follow);
      } else {
        frame = null;
      }
    };

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = e.clientY / window.innerHeight - 0.5;
      if (!frame) frame = requestAnimationFrame(follow);
    }, { passive: true });
  }

  /* =======================================================
     ПОЯВЛЕНИЕ БЛОКОВ ПРИ СКРОЛЛЕ + СЧЁТЧИКИ
     (проверка по геометрии — работает всегда)
     ======================================================= */
  const revealEls = $$('.reveal');
  const countEls = $$('[data-count]');
  const counted = new Set();

  const animateCount = (el) => {
    cancelAnimationFrame(el._raf);
    clearTimeout(el._timer);
    const from = parseInt(el.textContent, 10) || 0;
    const dur = 900;
    const start = performance.now();
    const step = (now) => {
      const target = +el.dataset.count || 0; // может измениться во время анимации
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
    // страховка: если кадры не отрисовываются (фоновая вкладка) — поставим итог
    el._timer = setTimeout(() => { el.textContent = +el.dataset.count || 0; }, dur + 250);
  };

  function checkVisibility() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    let pending = false;

    revealEls.forEach(el => {
      if (el.classList.contains('is-in')) return;
      // верх блока выше линии сгиба — значит, он уже показан (или был пройден)
      if (el.getBoundingClientRect().top < vh - 50) el.classList.add('is-in');
      else pending = true;
    });

    countEls.forEach(el => {
      if (counted.has(el)) return;
      if (el.getBoundingClientRect().top < vh * 0.92) {
        counted.add(el);
        animateCount(el);
      } else pending = true;
    });

    if (!pending && safetyTimer) { clearInterval(safetyTimer); safetyTimer = null; }
  }

  let ticking = false;
  let safetyTimer = null;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    // без requestAnimationFrame — чтобы работало даже на фоновой вкладке
    setTimeout(() => { checkVisibility(); ticking = false; }, 60);
  };
  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize);
  window.addEventListener('load', checkVisibility);
  document.addEventListener('visibilitychange', checkVisibility);
  // подстраховка: если события скролла не приходят (фоновая вкладка) — проверяем по таймеру
  safetyTimer = setInterval(checkVisibility, 800);
  checkVisibility();

  /* =======================================================
     РАБОТЫ
     ======================================================= */
  const grid = $('#worksGrid');
  const emptyEl = $('#worksEmpty');
  const modal = $('#uploadModal');
  const fileInput = $('#workFile');
  const preview = $('#workPreview');
  const dropZone = $('#dropZone');
  const uploadStatus = $('#uploadStatus');

  /* ---------- проекты, встроенные в сайт (их нельзя удалить) ---------- */
  const BUILTIN_WORKS = [
    {
      id: 'group-1r2',
      title: 'Сайт учебной группы 1Р2',
      desc: 'Актив и навигатор по ролям, календарь дней рождения, 12 чатов ВКонтакте, поиск по группе, тёмная тема, админ-панель, PWA и переключение компьютерной и мобильной версии. Чистый HTML, CSS и JS.',
      image: 'assets/previews/1r2.jpg',
      href: 'projects/1r2/index.html',
      badge: 'учебный проект',
      builtin: true
    }
  ];

  let customWorks = store.get(KEY_WORKS, []);
  let pendingImage = null;

  const allWorks = () => [...BUILTIN_WORKS, ...customWorks];

  function renderWorks() {
    const list = allWorks();

    grid.innerHTML = list.map((w, i) => {
      const mediaInner = w.image
        ? `<img src="${w.image}" alt="${escapeHtml(w.title)}" loading="lazy" />`
        : `<div style="height:100%;display:grid;place-items:center;font-size:2.4rem;background:linear-gradient(140deg,var(--sage),var(--mist))"><span class="work__icon">🎨</span></div>`;
      const media = w.href
        ? `<a class="work__media-link" href="${escapeHtml(w.href)}" target="_blank" rel="noopener" aria-label="Открыть проект: ${escapeHtml(w.title)}">${mediaInner}</a>`
        : mediaInner;

      return `
      <article class="work" data-id="${w.id}" style="animation-delay:${i * 70}ms">
        <div class="work__media">
          ${media}
          ${w.badge ? `<span class="work__badge">${escapeHtml(w.badge)}</span>` : ''}
          ${w.builtin ? '' : `<button class="work__del" data-del="${w.id}" title="Удалить проект">✕</button>`}
        </div>
        <div class="work__body">
          <h3 class="work__title">${escapeHtml(w.title)}</h3>
          <p class="work__desc">${escapeHtml(w.desc || 'Без описания')}</p>
          ${w.href ? `<a class="work__open" href="${escapeHtml(w.href)}" target="_blank" rel="noopener">Открыть проект <span aria-hidden="true">↗</span></a>` : ''}
        </div>
      </article>`;
    }).join('');

    emptyEl.classList.toggle('is-visible', list.length === 0);
    const stat = $('#statWorks');
    if (stat) {
      stat.dataset.count = list.length;
      if (counted.has(stat)) animateCount(stat); // уже видели — пересчитываем с анимацией
      else stat.textContent = list.length;
    }
  }

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const id = btn.dataset.del;
    if (!confirm('Удалить этот проект?')) return;
    customWorks = customWorks.filter(w => w.id !== id);
    store.set(KEY_WORKS, customWorks);
    renderWorks();
    toast('Проект удалён');
  });

  /* ---------- модалка ---------- */
  const resetUploadForm = () => {
    $('#workTitle').value = '';
    $('#workDesc').value = '';
    fileInput.value = '';
    preview.hidden = true;
    preview.removeAttribute('src');
    pendingImage = null;
    uploadStatus.textContent = '';
    uploadStatus.classList.remove('is-error');
  };

  const openModal = () => {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#workTitle').focus(), 320);
  };
  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    resetUploadForm();
  };

  $$('[data-open-upload]').forEach(b => b.addEventListener('click', openModal));
  $('#modalClose').addEventListener('click', closeModal);
  $('#cancelWork').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });

  /* ---------- выбор изображения ---------- */
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('is-drag'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-drag'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('is-drag');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      uploadStatus.textContent = 'Нужен файл-изображение.';
      uploadStatus.classList.add('is-error');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      uploadStatus.textContent = 'Картинка больше 4 МБ — лучше сожми её.';
      uploadStatus.classList.add('is-error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      pendingImage = reader.result;
      preview.src = pendingImage;
      preview.hidden = false;
      uploadStatus.classList.remove('is-error');
      uploadStatus.textContent = 'Изображение готово ✅';
    };
    reader.readAsDataURL(file);
  }

  /* ---------- сохранение проекта ---------- */
  $('#saveWork').addEventListener('click', () => {
    const title = $('#workTitle').value.trim();
    const desc = $('#workDesc').value.trim();

    if (!title) {
      uploadStatus.textContent = 'Дай проекту название 🙂';
      uploadStatus.classList.add('is-error');
      $('#workTitle').focus();
      return;
    }

    const work = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      title, desc,
      image: pendingImage || null,
      date: new Date().toISOString()
    };

    const next = [work, ...customWorks];
    if (!store.set(KEY_WORKS, next)) {
      uploadStatus.textContent = 'Не хватило места в хранилище браузера — попробуй картинку поменьше.';
      uploadStatus.classList.add('is-error');
      return;
    }

    customWorks = next;
    renderWorks();
    closeModal();
    toast('Проект добавлен 🎉');
    document.getElementById('works').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* =======================================================
     ИНИЦИАЛИЗАЦИЯ
     ======================================================= */
  $('#year').textContent = new Date().getFullYear();
  renderWorks();
})();
