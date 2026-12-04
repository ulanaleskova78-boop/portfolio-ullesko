/* =========================================================
   САЙТ УЧЕБНОЙ ГРУППЫ 1Р2
   Данные, поиск, календарь ДР, тема, PWA, копирование контактов
   ========================================================= */
(function () {
  'use strict';

  var DATA_KEY = 'group_1r2_data_v1';
  var THEME_KEY = 'group_1r2_theme';
  var VIEW_KEY = 'group_1r2_view';
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var MONTHS_NOM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

  var $ = function (selector, context) { return (context || document).querySelector(selector); };
  var $$ = function (selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); };
  var root = document.body ? (document.body.getAttribute('data-root') || '') : '';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function normalize(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }

  function pad2(value) {
    return (value < 10 ? '0' : '') + value;
  }

  function plural(number, one, few, many) {
    var n = Math.abs(number) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  function formatPhone(raw) {
    var digits = String(raw == null ? '' : raw).replace(/\D/g, '');
    if (digits.length === 11) {
      return '+7 ' + digits.slice(1, 4) + ' ' + digits.slice(4, 7) + '-' + digits.slice(7, 9) + '-' + digits.slice(9, 11);
    }
    return String(raw == null ? '' : raw);
  }

  function parseBirth(value) {
    var match = String(value == null ? '' : value).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) return null;
    return { day: +match[1], month: +match[2], year: +match[3] };
  }

  function formatBirth(value) {
    var parts = parseBirth(value);
    if (!parts) return 'не указана';
    return parts.day + ' ' + MONTHS[parts.month - 1] + ' ' + parts.year;
  }

  function birthdayInfo(value, now) {
    var parts = parseBirth(value);
    if (!parts) return null;

    var current = now || new Date();
    var todayUTC = Date.UTC(current.getFullYear(), current.getMonth(), current.getDate());
    var nextYear = current.getFullYear();
    var nextUTC = Date.UTC(nextYear, parts.month - 1, parts.day);

    if (nextUTC < todayUTC) {
      nextYear += 1;
      nextUTC = Date.UTC(nextYear, parts.month - 1, parts.day);
    }

    var days = Math.round((nextUTC - todayUTC) / 86400000);
    return {
      day: parts.day,
      month: parts.month,
      year: parts.year,
      days: days,
      age: nextYear - parts.year,
      isToday: days === 0,
      dateLabel: parts.day + ' ' + MONTHS[parts.month - 1],
      shortMonth: MONTHS_SHORT[parts.month - 1],
      yearLabel: nextYear
    };
  }

  function getInitials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    return String(parts[0] || '?').charAt(0).toUpperCase();
  }

  function getVkUrl(vk) {
    var value = String(vk || '').trim().replace(/^@/, '');
    if (!value) return '';
    var match = value.match(/^id_?(\d+)$/);
    if (match) return 'https://vk.com/id' + match[1];
    return 'https://vk.com/' + value;
  }

  function getTgUrl(tg) {
    var value = String(tg || '').trim().replace(/^@/, '');
    return value ? 'https://t.me/' + value : '';
  }

  function getEmailUrl(email) {
    var value = String(email || '').trim();
    if (!value) return '';
    var domain = (value.split('@')[1] || '').toLowerCase();
    var encoded = encodeURIComponent(value);

    if (domain === 'gmail.com') return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encoded;
    if (/^(mail\.ru|bk\.ru|inbox\.ru|list\.ru)$/.test(domain)) return 'https://e.mail.ru/compose/?to=' + encoded;
    if (/^(yandex\.ru|ya\.ru)$/.test(domain)) return 'https://mail.yandex.ru/compose?to=' + encoded;
    if (domain === 'icloud.com') return 'https://www.icloud.com/mail/';
    return 'mailto:' + value;
  }

  function getData() {
    try {
      var raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        var stored = JSON.parse(raw);
        if (stored && Array.isArray(stored.students)) return stored;
      }
    } catch (error) { /* localStorage может быть недоступен */ }

    if (window.GROUP_DATA && Array.isArray(window.GROUP_DATA.students)) {
      return clone(window.GROUP_DATA);
    }

    return {
      meta: { group: '1Р2', years: '2026-2030', lead: '', footerNote: '', legacyMax: 25 },
      students: [],
      activeOrder: [],
      roles: [],
      chats: [],
      teacher: {}
    };
  }

  var data = getData();
  var meta = data.meta || {};

  function roleMeta(roleName) {
    var roles = Array.isArray(data.roles) ? data.roles : [];
    for (var i = 0; i < roles.length; i++) {
      if (roles[i].name === roleName) return roles[i];
    }
    if (!roleName) return null;
    var words = String(roleName).replace(/[^А-Яа-яЁёA-Za-z\s-]/g, '').split(/\s+/).filter(Boolean);
    return {
      name: roleName,
      short: (words[0] || '?').charAt(0).toUpperCase() + ((words[1] || '').charAt(0) || '').toUpperCase(),
      description: 'Роль в активе группы.'
    };
  }

  function studentUrl(student) {
    var legacyMax = Number(meta.legacyMax) || 25;
    if (student.id <= legacyMax) return root + 'students/' + pad2(student.id) + '.html';
    return root + 'student.html?id=' + student.id;
  }

  function iconPath(name) {
    return root + 'assets/icons/' + name;
  }

  var COPY_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V6a2 2 0 0 1 2-2h9"></path></svg>';
  var CHECK_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="m5 13 4 4L19 7"></path></svg>';

  function copyButton(value, label, toast) {
    var safeValue = escapeHtml(value);
    var safeLabel = escapeHtml(label);
    return '<button class="contact__copy" type="button" data-copy="' + safeValue + '" data-copy-label="' + safeLabel + '" data-copy-toast="' + escapeHtml(toast || label + ' скопирован') + '" aria-label="Скопировать: ' + safeLabel + '" title="Скопировать">' + COPY_ICON + '</button>';
  }

  function contactLinkRow(options) {
    var icon = '<span class="contact__icon"><img src="' + iconPath(options.icon) + '" alt="" width="34" height="34" /></span>';
    return '' +
      '<div class="contact">' +
        icon +
        '<a class="contact__link" href="' + escapeHtml(options.href) + '"' + (options.target === false ? '' : ' target="_blank" rel="noopener"') + '>' +
          '<span class="contact__label">' + escapeHtml(options.label) + '</span>' +
          '<span class="contact__value">' + escapeHtml(options.display) + '</span>' +
        '</a>' +
        copyButton(options.copyValue, options.copyLabel, options.copyToast) +
      '</div>';
  }

  function contactDisabledRow(icon, label) {
    return '<div class="contact contact--disabled">' +
      '<span class="contact__icon"><img src="' + iconPath(icon) + '" alt="" width="34" height="34" /></span>' +
      '<span class="contact__text"><span class="contact__label">' + escapeHtml(label) + '</span><span class="contact__value">не указано</span></span>' +
      '<span class="contact__action">—</span>' +
    '</div>';
  }

  /* =======================================================
     РЕНДЕР ГЛАВНОЙ
     ======================================================= */

  function renderMeta() {
    var group = meta.group || '1Р2';
    var years = meta.years || '';

    $$('.brand__mark, .hero__title, .site-footer__brand').forEach(function (el) {
      el.textContent = group;
    });

    var eyebrow = $('.hero .eyebrow');
    if (eyebrow) eyebrow.textContent = 'Учебная группа · ' + years;

    var lead = $('.hero__lead');
    if (lead && meta.lead) lead.textContent = meta.lead;

    var yearsEl = $('.site-footer__years');
    if (yearsEl) yearsEl.innerHTML = escapeHtml(years) + ' <span>· годы обучения</span>';

    var note = $('.site-footer__note');
    if (note && meta.footerNote) note.textContent = meta.footerNote;

    if (!document.body.classList.contains('person-page')) {
      document.title = group + ' — учебная группа | ' + years;
    }
  }

  function renderStats() {
    var students = Array.isArray(data.students) ? data.students : [];
    var chats = Array.isArray(data.chats) ? data.chats : [];
    var active = getActiveStudents().length;

    var statStudents = $('#statStudents');
    var statActive = $('#statActive');
    var statChats = $('#statChats');
    var studentCount = $('#studentCount');

    if (statStudents) statStudents.textContent = students.length;
    if (statActive) statActive.textContent = active;
    if (statChats) statChats.textContent = chats.length;
    if (studentCount) studentCount.textContent = students.length;
  }

  function getActiveStudents() {
    var students = Array.isArray(data.students) ? data.students : [];
    var order = Array.isArray(data.activeOrder) ? data.activeOrder : [];
    var result = [];
    var used = {};

    order.forEach(function (id) {
      var student = null;
      for (var i = 0; i < students.length; i++) {
        if (students[i].id === id) { student = students[i]; break; }
      }
      if (student && student.role && !used[student.id]) {
        used[student.id] = true;
        result.push(student);
      }
    });

    students.forEach(function (student) {
      if (student.role && !used[student.id]) {
        used[student.id] = true;
        result.push(student);
      }
    });

    return result;
  }

  function renderActive() {
    var grid = $('#activeGrid');
    if (!grid) return;

    grid.innerHTML = getActiveStudents().map(function (student) {
      return '<a class="active-card" href="' + escapeHtml(studentUrl(student)) + '" data-role="' + escapeHtml(student.role) + '">' +
        '<span class="active-card__avatar" aria-hidden="true">' + escapeHtml(getInitials(student.name)) + '</span>' +
        '<span class="active-card__role">' + escapeHtml(student.role) + '</span>' +
        '<span class="active-card__name">' + escapeHtml(student.name) + '</span>' +
        '<span class="active-card__arrow" aria-hidden="true">→</span>' +
      '</a>';
    }).join('');
  }

  function renderRoles() {
    var grid = $('#roleGrid');
    if (!grid) return;

    var students = Array.isArray(data.students) ? data.students : [];
    var roles = Array.isArray(data.roles) ? data.roles : [];
    var known = {};
    var cards = [];

    roles.forEach(function (role) {
      var members = students.filter(function (student) { return student.role === role.name; });
      if (!members.length) return;
      known[role.name] = true;
      cards.push(roleCardHtml(role, members));
    });

    students.forEach(function (student) {
      if (!student.role || known[student.role]) return;
      var members = students.filter(function (item) { return item.role === student.role; });
      known[student.role] = true;
      cards.push(roleCardHtml(roleMeta(student.role), members));
    });

    grid.innerHTML = cards.join('');
  }

  function roleCardHtml(role, members) {
    var people = members.map(function (student) {
      return '<span class="role-card__person">' + escapeHtml(student.name) + '</span>';
    }).join('');

    return '<button class="role-card" type="button" data-role-filter="' + escapeHtml(role.name) + '">' +
      '<span class="role-card__top">' +
        '<span class="role-card__short" aria-hidden="true">' + escapeHtml(role.short || '') + '</span>' +
        '<span class="role-card__count">' + members.length + ' чел.</span>' +
      '</span>' +
      '<span class="role-card__name">' + escapeHtml(role.name) + '</span>' +
      '<span class="role-card__desc">' + escapeHtml(role.description || '') + '</span>' +
      '<span class="role-card__people">' + people + '</span>' +
      '<span class="role-card__cta">Показать в списке <span aria-hidden="true">→</span></span>' +
    '</button>';
  }

  function renderChats() {
    var grid = $('#chatGrid');
    if (!grid) return;

    var chats = Array.isArray(data.chats) ? data.chats : [];
    grid.innerHTML = chats.map(function (chat) {
      return '<a class="chat-link" href="' + escapeHtml(chat.url) + '" target="_blank" rel="noopener" data-chat="' + escapeHtml(chat.name) + '">' +
        '<img class="chat-link__icon" src="' + iconPath('vk.png') + '" alt="" width="24" height="24" />' +
        '<span class="chat-link__name">' + escapeHtml(chat.name) + '</span>' +
        '<span class="chat-link__arrow" aria-hidden="true">↗</span>' +
      '</a>';
    }).join('');
  }

  function renderTeacher() {
    var container = $('#teacherCard');
    if (!container) return;

    var teacher = data.teacher || {};
    if (!teacher.name) {
      container.innerHTML = '';
      return;
    }

    var phone = formatPhone(teacher.phoneRaw || teacher.phone || '');
    var vk = String(teacher.vk || '').replace(/^@/, '');
    var vkIsPersonal = /^id_?\d+$/.test(vk);
    var vkDisplay = vk ? (vkIsPersonal ? 'личная страница' : '@' + vk) : '';
    var rows = '';

    if (phone) {
      rows += '<button class="contact contact--copy" type="button" data-copy="' + escapeHtml(phone) + '" data-copy-label="Телефон" data-copy-toast="Телефон скопирован" aria-label="Скопировать номер ' + escapeHtml(phone) + '">' +
        '<span class="contact__icon contact__icon--phone"><img src="' + iconPath('phone.png') + '" alt="" width="34" height="34" /></span>' +
        '<span class="contact__text"><span class="contact__label">Телефон</span><span class="contact__value">' + escapeHtml(phone) + '</span></span>' +
        '<span class="contact__action">копировать</span>' +
      '</button>';
    }

    if (vk) {
      rows += contactLinkRow({
        icon: 'vk.png',
        label: 'ВКонтакте',
        display: vkDisplay,
        href: getVkUrl(vk),
        copyValue: vkIsPersonal ? getVkUrl(vk) : vkDisplay,
        copyLabel: vkIsPersonal ? 'Ссылка ВКонтакте' : 'Ник ВКонтакте',
        copyToast: vkIsPersonal ? 'Ссылка на страницу ВКонтакте скопирована' : 'Ник ВКонтакте скопирован'
      });
    }

    if (teacher.email) {
      rows += contactLinkRow({
        icon: 'mail.png',
        label: 'Почта',
        display: teacher.email,
        href: getEmailUrl(teacher.email),
        copyValue: teacher.email,
        copyLabel: 'Почта',
        copyToast: 'Почта скопирована'
      });
    }

    container.innerHTML = '<div class="teacher-card">' +
      '<div class="teacher-card__avatar" aria-hidden="true">' + escapeHtml(getInitials(teacher.name)) + '</div>' +
      '<div class="teacher-card__body">' +
        '<span class="teacher-card__role">Классный руководитель</span>' +
        '<h3 class="teacher-card__name">' + escapeHtml(teacher.name) + '</h3>' +
        '<div class="contact-list">' + rows + '</div>' +
        '<p class="contact-hint">Нажмите на телефон или иконку справа — контакт скопируется.</p>' +
      '</div>' +
    '</div>';
  }

  function renderStudents() {
    var grid = $('#studentGrid');
    if (!grid) return;

    var students = Array.isArray(data.students) ? data.students : [];
    grid.innerHTML = students.map(function (student) {
      var isActive = Boolean(student.role);
      var search = normalize([
        student.name,
        student.role,
        student.email,
        student.vk,
        student.tg
      ].join(' '));

      return '<a class="student-card' + (isActive ? ' student-card--active' : '') + '" href="' + escapeHtml(studentUrl(student)) + '" data-id="' + escapeHtml(student.id) + '" data-name="' + escapeHtml(student.name) + '" data-role="' + escapeHtml(student.role || '') + '" data-active="' + (isActive ? 'true' : 'false') + '" data-search="' + escapeHtml(search) + '">' +
        '<span class="student-card__top">' +
          '<span class="student-card__num">' + pad2(Number(student.id) || 0) + '</span>' +
          '<span class="student-card__arrow" aria-hidden="true">→</span>' +
        '</span>' +
        '<span class="student-card__name">' + escapeHtml(student.name) + '</span>' +
        (isActive
          ? '<span class="student-card__role"><span class="role-badge">' + escapeHtml(student.role) + '</span></span>'
          : '<span class="student-card__role" aria-hidden="true"></span>') +
      '</a>';
    }).join('');
  }

  function renderBirthdays() {
    var list = $('#birthdayList');
    var period = $('#birthdayPeriod');
    if (!list) return;

    var now = new Date();
    var todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    // Остаток текущего месяца + весь следующий месяц.
    var windowEnd = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    var windowEndUTC = Date.UTC(windowEnd.getFullYear(), windowEnd.getMonth(), windowEnd.getDate());
    var windowDays = Math.round((windowEndUTC - todayUTC) / 86400000);
    var periodLabel = MONTHS_NOM[now.getMonth()] + ' и ' + MONTHS_NOM[(now.getMonth() + 1) % 12];

    var students = Array.isArray(data.students) ? data.students : [];
    var items = [];

    students.forEach(function (student) {
      var info = birthdayInfo(student.birth);
      if (info && info.days <= windowDays) items.push({ student: student, info: info });
    });

    items.sort(function (a, b) {
      return a.info.days - b.info.days || a.student.name.localeCompare(b.student.name, 'ru');
    });

    if (period) {
      period.textContent = 'Показаны дни рождения на ' + periodLabel + '.';
    }

    if (!items.length) {
      list.innerHTML = '<p class="bday-empty">В ближайшие два месяца дней рождения нет.</p>';
      return;
    }

    list.innerHTML = items.map(function (item) {
      var student = item.student;
      var info = item.info;
      var badge = info.isToday ? '<span class="bday-card__badge">сегодня</span>' : (info.days <= 7 ? '<span class="bday-card__badge">скоро</span>' : '');
      var when = info.isToday
        ? 'Сегодня! Исполняется ' + info.age + ' ' + plural(info.age, 'год', 'года', 'лет')
        : 'через ' + info.days + ' ' + plural(info.days, 'день', 'дня', 'дней') + ' · исполнится ' + info.age;

      return '<article class="bday-card' + (info.isToday ? ' bday-card--today' : '') + '">' +
        '<span class="bday-card__date"><b>' + info.day + '</b><span>' + info.shortMonth + '</span></span>' +
        '<div class="bday-card__body">' +
          '<a class="bday-card__name" href="' + escapeHtml(studentUrl(student)) + '">' + escapeHtml(student.name) + '</a>' +
          '<span class="bday-card__meta">' + escapeHtml(when) + '</span>' +
        '</div>' +
        badge +
      '</article>';
    }).join('');
  }

  function renderTodayBanner() {
    var banner = $('#birthdayBanner');
    if (!banner) return;

    var students = Array.isArray(data.students) ? data.students : [];
    var today = students.filter(function (student) {
      var info = birthdayInfo(student.birth);
      return info && info.isToday;
    });

    if (!today.length) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }

    banner.hidden = false;
    banner.innerHTML = '<span class="birthday-banner__icon" aria-hidden="true">🎂</span>' +
      '<p>Сегодня день рождения у ' + today.map(function (student) {
        return '<a href="' + escapeHtml(studentUrl(student)) + '">' + escapeHtml(student.name) + '</a>';
      }).join(', ') + '. Не забудьте поздравить!</p>';
  }

  /* =======================================================
     ПОИСК И ФИЛЬТРЫ
     ======================================================= */

  var state = {
    query: '',
    filter: 'all',
    role: ''
  };

  function setActiveChip(filter) {
    $$('#filterChips .chip').forEach(function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-filter') === filter);
    });
  }

  function setRoleChip(role) {
    var chips = $('#filterChips');
    if (!chips) return;
    var existing = $('#roleChip');
    if (existing) existing.parentNode.removeChild(existing);
    if (!role) return;

    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip is-active';
    chip.id = 'roleChip';
    chip.setAttribute('data-filter', 'role-clear');
    chip.innerHTML = 'Роль: ' + escapeHtml(role) + ' <span>×</span>';
    chips.appendChild(chip);
  }

  function applyFilters() {
    var cards = $$('#studentGrid .student-card');
    var visible = 0;
    var query = normalize(state.query);

    cards.forEach(function (card) {
      var search = card.getAttribute('data-search') || '';
      var role = card.getAttribute('data-role') || '';
      var roleNormal = normalize(role);
      var isActive = card.getAttribute('data-active') === 'true';
      var matches = !query || search.indexOf(query) !== -1;

      if (matches && state.filter === 'active') matches = isActive;
      else if (matches && state.filter === 'culture') matches = roleNormal.indexOf('культорг') !== -1;
      else if (matches && state.filter === 'responsible') matches = roleNormal.indexOf('ответственн') === 0;
      else if (matches && state.filter === 'none') matches = !role;

      if (matches && state.role) matches = role === state.role;

      card.classList.toggle('is-hidden', !matches);
      if (matches) visible += 1;
    });

    var status = $('#listStatus');
    if (status) {
      status.innerHTML = 'Показано <strong>' + visible + '</strong> из ' + cards.length;
    }

    var noResults = $('#noResults');
    if (noResults) noResults.hidden = visible !== 0;
  }

  function resetFilters() {
    state.query = '';
    state.filter = 'all';
    state.role = '';

    var input = $('#studentSearch');
    if (input) input.value = '';
    var clear = $('#searchClear');
    if (clear) clear.hidden = true;

    setActiveChip('all');
    setRoleChip('');
    applyFilters();
  }

  function applyRoleFilter(role) {
    state.role = role;
    state.filter = 'all';
    state.query = '';

    var input = $('#studentSearch');
    if (input) input.value = '';
    var clear = $('#searchClear');
    if (clear) clear.hidden = true;

    setActiveChip('');
    setRoleChip(role);
    applyFilters();

    var list = $('#list');
    if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function initFilters() {
    var input = $('#studentSearch');
    var clear = $('#searchClear');
    var chips = $('#filterChips');
    var reset = $('#resetFilters');

    if (input) {
      input.addEventListener('input', function () {
        state.query = input.value;
        if (clear) clear.hidden = !input.value;
        applyFilters();
      });
    }

    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        clear.hidden = true;
        state.query = '';
        applyFilters();
        input.focus();
      });
    }

    if (chips) {
      chips.addEventListener('click', function (event) {
        var chip = event.target.closest('.chip');
        if (!chip) return;

        if (chip.getAttribute('data-filter') === 'role-clear') {
          state.role = '';
          setRoleChip('');
          setActiveChip('all');
          state.filter = 'all';
          applyFilters();
          return;
        }

        state.filter = chip.getAttribute('data-filter') || 'all';
        state.role = '';
        setRoleChip('');
        setActiveChip(state.filter);
        applyFilters();
      });
    }

    if (reset) reset.addEventListener('click', resetFilters);

    document.addEventListener('click', function (event) {
      var roleCard = event.target.closest('[data-role-filter]');
      if (!roleCard) return;
      applyRoleFilter(roleCard.getAttribute('data-role-filter'));
    });

    document.addEventListener('keydown', function (event) {
      var tag = (event.target && event.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable;
      if (event.key === '/' && !typing) {
        event.preventDefault();
        if (input) input.focus();
      }
      if (event.key === 'Escape' && input && document.activeElement === input && input.value) {
        resetFilters();
      }
    });
  }

  /* =======================================================
     КОПИРОВАНИЕ
     ======================================================= */

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.left = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);

      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }

      document.body.removeChild(area);
      if (copied) resolve();
      else reject(new Error('copy failed'));
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function initCopy() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-copy]');
      if (!button) return;

      event.preventDefault();
      event.stopPropagation();

      var text = button.getAttribute('data-copy') || '';
      if (!text) return;

      var label = button.getAttribute('data-copy-label') || 'Контакт';
      var toastMessage = button.getAttribute('data-copy-toast') || (label + ' скопирован');
      var contact = button.closest('.contact');
      var action = button.querySelector('.contact__action');
      var oldAction = action ? action.textContent : '';
      var oldButtonHtml = button.classList.contains('contact__copy') ? button.innerHTML : '';

      copyText(text).then(function () {
        if (contact) contact.classList.add('is-copied');
        button.classList.add('is-copied');
        if (action) action.textContent = 'скопировано';
        if (oldButtonHtml) button.innerHTML = CHECK_ICON;
        showToast(toastMessage + ': ' + text);

        window.setTimeout(function () {
          if (contact) contact.classList.remove('is-copied');
          button.classList.remove('is-copied');
          if (action) action.textContent = oldAction;
          if (oldButtonHtml) button.innerHTML = oldButtonHtml;
        }, 1700);
      }).catch(function () {
        showToast('Не удалось скопировать. ' + label + ': ' + text);
      });
    });
  }

  /* =======================================================
     УВЕДОМЛЕНИЕ
     ======================================================= */

  var toast = $('#toast');
  var toastTimer = 0;

  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  /* =======================================================
     ТЕМА, МЕНЮ, НАВЕРХ, PWA
     ======================================================= */

  function initTheme() {
    var toggle = $('#themeToggle');
    var metaTheme = $('#metaTheme');
    var current = document.documentElement.getAttribute('data-theme') || 'light';

    function apply(theme, persist) {
      document.documentElement.setAttribute('data-theme', theme);
      if (persist) {
        try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* ignore */ }
      }
      if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0b1716' : '#f4fafa');
      if (toggle) {
        toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        toggle.setAttribute('title', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
      }
    }

    apply(current, false);

    if (toggle) {
      toggle.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next, true);
        showToast(next === 'dark' ? 'Включена тёмная тема' : 'Включена светлая тема');
      });
    }
  }

  function initMenu() {
    var toggle = $('#menuToggle');
    var nav = $('#siteNav');
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
    }

    toggle.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) close();
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      close();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') close();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1050) close();
    });
  }

  function initHeaderShadow() {
    var header = $('.site-header');
    if (!header) return;

    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initToTop() {
    var button = $('#toTop');
    if (!button) return;

    function update() {
      button.classList.toggle('is-visible', window.scrollY > 620);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();

    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initReveal() {
    if (new URLSearchParams(window.location.search).get('shot') === '1') return;

    var elements = $$('.section-head, .role-block__head');
    elements.forEach(function (el) { el.classList.add('reveal'); });

    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    elements.forEach(function (el) { observer.observe(el); });
  }

  function initPwa() {
    var installBtn = $('#installBtn');
    var footerInstall = $('#footerInstall');
    var deferredPrompt = null;
    var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    var screenshotMode = new URLSearchParams(window.location.search).get('shot') === '1';

    if (screenshotMode) {
      if (installBtn) installBtn.hidden = true;
      if (footerInstall) footerInstall.hidden = true;
      return;
    }

    function showInstallButton() {
      if (installBtn && !standalone) installBtn.hidden = false;
    }

    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredPrompt = event;
      showInstallButton();
    });

    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      if (installBtn) installBtn.hidden = true;
      showToast('Приложение установлено — ищите иконку 1Р2 на экране телефона');
    });

    function promptInstall() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            showToast('Устанавливаем приложение…');
          }
          deferredPrompt = null;
          if (installBtn) installBtn.hidden = true;
        }).catch(function () { /* ignore */ });
        return;
      }

      if (isIOS) {
        showToast('В Safari нажмите «Поделиться» → «На экран „Домой“»');
      } else if (standalone) {
        showToast('Сайт уже открыт как приложение');
      } else {
        showToast('В меню браузера выберите «Установить приложение» или «Добавить на главный экран»');
      }
    }

    if (installBtn) installBtn.addEventListener('click', promptInstall);
    if (footerInstall) footerInstall.addEventListener('click', promptInstall);

    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register(root + 'sw.js').catch(function () { /* офлайн-режим не критичен */ });
    }
  }

  /* =======================================================
     ЛИЧНАЯ СТРАНИЦА
     ======================================================= */

  function renderPerson() {
    var container = $('#personRoot');
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var id = Number(document.body.getAttribute('data-student-id') || params.get('id'));
    var students = Array.isArray(data.students) ? data.students : [];
    var student = null;

    for (var i = 0; i < students.length; i++) {
      if (Number(students[i].id) === id) { student = students[i]; break; }
    }

    if (!student) {
      container.innerHTML = '<article class="person-card">' +
        '<h1 class="person-card__name">Студент не найден</h1>' +
        '<p class="person-birth">Возможно, ссылка устарела или студент был удалён из списка.</p>' +
        '<div class="person-card__divider" aria-hidden="true"></div>' +
        '<a class="btn-text" href="' + root + 'index.html#list">← Вернуться к списку группы</a>' +
      '</article>';
      return;
    }

    var group = meta.group || '1Р2';
    document.title = student.name + ' — ' + group;
    var description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', 'Личная страница студента группы ' + group + ': ' + student.name + ', дата рождения и контакты.');

    var info = birthdayInfo(student.birth);
    var role = roleMeta(student.role);
    var birthText = formatBirth(student.birth);
    var birthExtra = '';
    if (info) {
      birthExtra = info.isToday
        ? '<span class="person-birth__countdown">сегодня 🎂</span>'
        : '<span class="person-birth__countdown">через ' + info.days + ' ' + plural(info.days, 'день', 'дня', 'дней') + '</span>';
    }

    var rows = '';

    var phone = formatPhone(student.phoneRaw || student.phone || '');
    if (phone) {
      rows += '<button class="contact contact--copy" type="button" data-copy="' + escapeHtml(phone) + '" data-copy-label="Телефон" data-copy-toast="Телефон скопирован" aria-label="Скопировать номер ' + escapeHtml(phone) + '">' +
        '<span class="contact__icon contact__icon--phone"><img src="' + iconPath('phone.png') + '" alt="" width="34" height="34" /></span>' +
        '<span class="contact__text"><span class="contact__label">Телефон</span><span class="contact__value">' + escapeHtml(phone) + '</span></span>' +
        '<span class="contact__action">копировать</span>' +
      '</button>';
    } else {
      rows += contactDisabledRow('phone.png', 'Телефон');
    }

    if (student.email) {
      rows += contactLinkRow({
        icon: 'mail.png',
        label: 'Почта',
        display: student.email,
        href: getEmailUrl(student.email),
        copyValue: student.email,
        copyLabel: 'Почта',
        copyToast: 'Почта скопирована'
      });
    } else {
      rows += contactDisabledRow('mail.png', 'Почта');
    }

    if (student.vk) {
      var vk = String(student.vk).replace(/^@/, '');
      var vkIsPersonal = /^id_?\d+$/.test(vk);
      var vkDisplay = vkIsPersonal ? 'личная страница' : '@' + vk;
      rows += contactLinkRow({
        icon: 'vk.png',
        label: 'ВКонтакте',
        display: vkDisplay,
        href: getVkUrl(vk),
        copyValue: vkIsPersonal ? getVkUrl(vk) : vkDisplay,
        copyLabel: vkIsPersonal ? 'Ссылка ВКонтакте' : 'Ник ВКонтакте',
        copyToast: vkIsPersonal ? 'Ссылка на страницу ВКонтакте скопирована' : 'Ник ВКонтакте скопирован'
      });
    } else {
      rows += contactDisabledRow('vk.png', 'ВКонтакте');
    }

    if (student.tg) {
      var tg = String(student.tg).replace(/^@/, '');
      rows += contactLinkRow({
        icon: 'telegram.png',
        label: 'Telegram',
        display: '@' + tg,
        href: getTgUrl(tg),
        copyValue: '@' + tg,
        copyLabel: 'Telegram',
        copyToast: 'Ник в Telegram скопирован'
      });
    } else {
      rows += contactDisabledRow('telegram.png', 'Telegram');
    }

    container.innerHTML = '<article class="person-card">' +
      '<div class="person-card__head">' +
        '<h1 class="person-card__name">' + escapeHtml(student.name) + '</h1>' +
        (role ? '<span class="person-card__role">' + escapeHtml(role.name) + '</span>' : '') +
      '</div>' +
      (role ? '<p class="person-role-desc"><strong>' + escapeHtml(role.name) + ':</strong> ' + escapeHtml(role.description || '') + '</p>' : '') +
      '<p class="person-birth" style="margin-top:16px">' +
        '<span class="person-birth__label">Дата рождения:</span>' +
        '<span class="person-birth__date">' + escapeHtml(birthText) + '</span>' +
        birthExtra +
        '<img class="person-birth__icon" src="' + iconPath('cake.png') + '" alt="" width="26" height="26" />' +
      '</p>' +
      '<div class="person-card__divider" aria-hidden="true"></div>' +
      '<h2 class="person-card__subtitle">Как со мной связаться</h2>' +
      '<div class="contact-list contact-list--person">' + rows + '</div>' +
      '<p class="contact-hint">Нажмите на телефон или иконку справа — контакт скопируется автоматически.</p>' +
    '</article>';
  }

  /* =======================================================
     КОМПЬЮТЕРНАЯ / МОБИЛЬНАЯ ВЕРСИЯ
     ======================================================= */

  var viewPreview = { mode: null, lastFocus: null };

  function insideFrame() {
    try { return window.self !== window.top; } catch (error) { return true; }
  }

  function naturalView() {
    return window.innerWidth > 860 ? 'desktop' : 'mobile';
  }

  function initViewToggle() {
    var trigger = $('#viewToggle');
    var footerTrigger = $('#footerView');

    if (insideFrame()) {
      if (trigger) trigger.hidden = true;
      if (footerTrigger) footerTrigger.hidden = true;
      return;
    }

    var overlay = document.createElement('div');
    overlay.className = 'device-view';
    overlay.id = 'deviceView';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Просмотр версии сайта');
    overlay.innerHTML =
      '<div class="device-view__bar">' +
        '<div class="device-view__meta">' +
          '<span class="device-view__dot" aria-hidden="true"></span>' +
          '<span class="device-view__label" id="deviceViewLabel">Мобильная версия</span>' +
          '<span class="device-view__size" id="deviceViewSize">390 px</span>' +
        '</div>' +
        '<div class="device-view__actions">' +
          '<button class="device-view__btn" id="deviceViewSwitch" type="button">Компьютерная версия</button>' +
          '<button class="device-view__btn device-view__btn--ghost" id="deviceViewOpen" type="button">Открыть в новой вкладке</button>' +
          '<button class="device-view__close" id="deviceViewClose" type="button" aria-label="Закрыть просмотр">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="device-view__stage" id="deviceViewStage">' +
        '<div class="device-view__canvas-wrap" id="deviceViewWrap">' +
          '<div class="device-view__canvas" id="deviceViewCanvas">' +
            '<div class="device-view__shot">' +
              '<iframe class="device-view__frame" id="deviceViewFrame" title="Версия сайта"></iframe>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    var frame = $('#deviceViewFrame', overlay);
    var stage = $('#deviceViewStage', overlay);
    var wrap = $('#deviceViewWrap', overlay);
    var canvas = $('#deviceViewCanvas', overlay);
    var label = $('#deviceViewLabel', overlay);
    var size = $('#deviceViewSize', overlay);
    var switchBtn = $('#deviceViewSwitch', overlay);
    var closeBtn = $('#deviceViewClose', overlay);

    function setBackgroundInert(on) {
      ['header.site-header', 'main', 'footer.site-footer'].forEach(function (selector) {
        var element = $(selector);
        if (!element) return;
        if (on) element.setAttribute('inert', '');
        else element.removeAttribute('inert');
      });
    }

    function layout() {
      if (!stage || !wrap || !canvas || overlay.hidden) return;
      var mode = viewPreview.mode;
      var availableW = Math.max(200, stage.clientWidth - 28);
      var availableH = Math.max(220, stage.clientHeight - 28);
      var width;
      var height;
      var scale;

      if (mode === 'desktop') {
        width = 1280;
        height = 900;
        scale = Math.min(1, availableW / width, availableH / height);
      } else {
        width = 408;
        height = Math.max(460, Math.min(860, availableH));
        scale = Math.min(1, availableW / width);
      }

      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      canvas.style.transform = 'scale(' + scale + ')';
      wrap.style.width = (width * scale) + 'px';
      wrap.style.height = (height * scale) + 'px';
      if (size) size.textContent = mode === 'desktop' ? '1280 px' : '390 px';
    }

    function openPreview(mode) {
      viewPreview.mode = mode;
      viewPreview.lastFocus = document.activeElement;
      overlay.hidden = false;
      overlay.classList.toggle('is-desktop', mode === 'desktop');
      document.documentElement.classList.add('view-locked');
      setBackgroundInert(true);

      if (label) label.textContent = mode === 'desktop' ? 'Компьютерная версия' : 'Мобильная версия';
      if (switchBtn) switchBtn.textContent = mode === 'desktop' ? 'Мобильная версия' : 'Компьютерная версия';

      frame.src = window.location.href;
      layout();
      try { sessionStorage.setItem(VIEW_KEY, mode); } catch (error) { /* ignore */ }

      window.setTimeout(function () {
        if (closeBtn) closeBtn.focus();
      }, 40);
    }

    function closePreview() {
      overlay.hidden = true;
      overlay.classList.remove('is-desktop');
      document.documentElement.classList.remove('view-locked');
      setBackgroundInert(false);
      viewPreview.mode = null;
      frame.src = 'about:blank';
      try { sessionStorage.removeItem(VIEW_KEY); } catch (error) { /* ignore */ }
      if (viewPreview.lastFocus && typeof viewPreview.lastFocus.focus === 'function') {
        viewPreview.lastFocus.focus();
      }
    }

    function syncLabels() {
      var opposite = naturalView() === 'desktop' ? 'mobile' : 'desktop';
      var text = opposite === 'desktop' ? 'Компьютерная версия' : 'Мобильная версия';
      var aria = opposite === 'desktop' ? 'Открыть компьютерную версию сайта' : 'Открыть мобильную версию сайта';
      if (trigger) {
        trigger.setAttribute('aria-label', aria);
        trigger.setAttribute('title', text + ' сайта');
      }
      if (footerTrigger) footerTrigger.textContent = text;
    }

    function togglePreview() {
      openPreview(naturalView() === 'desktop' ? 'mobile' : 'desktop');
    }

    if (trigger) trigger.addEventListener('click', togglePreview);
    if (footerTrigger) footerTrigger.addEventListener('click', togglePreview);
    if (switchBtn) switchBtn.addEventListener('click', closePreview);
    if (closeBtn) closeBtn.addEventListener('click', closePreview);

    var openNewBtn = $('#deviceViewOpen', overlay);
    if (openNewBtn) {
      openNewBtn.addEventListener('click', function () {
        var href = window.location.href;
        try {
          if (frame.contentWindow) href = frame.contentWindow.location.href;
        } catch (error) { /* ignore */ }
        window.open(href, '_blank', 'noopener');
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !overlay.hidden) closePreview();
    });

    window.addEventListener('resize', function () {
      syncLabels();
      if (overlay.hidden) return;
      if (viewPreview.mode === naturalView()) closePreview();
      else layout();
    });

    syncLabels();

    var saved = null;
    try { saved = sessionStorage.getItem(VIEW_KEY); } catch (error) { /* ignore */ }
    if (saved) {
      if (saved === naturalView()) {
        try { sessionStorage.removeItem(VIEW_KEY); } catch (error) { /* ignore */ }
      } else {
        openPreview(saved);
      }
    }
  }

  /* =======================================================
     ЗАПУСК
     ======================================================= */

  renderMeta();
  renderStats();
  renderTodayBanner();
  renderActive();
  renderRoles();
  renderBirthdays();
  renderChats();
  renderTeacher();
  renderStudents();
  renderPerson();

  initFilters();
  initCopy();
  initTheme();
  initViewToggle();
  initMenu();
  initHeaderShadow();
  initToTop();
  initReveal();
  initPwa();
  applyFilters();
})();
