/* =========================================================
   АДМИН-ПАНЕЛЬ 1Р2
   Редактирование данных группы с сохранением в localStorage
   и публикацией data/group-data.js
   ========================================================= */
(function () {
  'use strict';

  var DATA_KEY = 'group_1r2_data_v1';
  var PIN_KEY = 'group_1r2_pin';
  var AUTH_KEY = 'group_1r2_auth';
  var THEME_KEY = 'group_1r2_theme';
  var DEFAULT_PIN = '1r2';

  var $ = function (selector, context) { return (context || document).querySelector(selector); };
  var $$ = function (selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }
  function normalize(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }
  function pad2(value) { return (value < 10 ? '0' : '') + value; }
  function formatPhone(raw) {
    var digits = String(raw == null ? '' : raw).replace(/\D/g, '');
    if (digits.length === 11) {
      return '+7 ' + digits.slice(1, 4) + ' ' + digits.slice(4, 7) + '-' + digits.slice(7, 9) + '-' + digits.slice(9, 11);
    }
    return String(raw == null ? '' : raw);
  }
  function getInitials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    return String(parts[0] || '?').charAt(0).toUpperCase();
  }
  function normalizeData(input) {
    var source = input && typeof input === 'object' ? input : {};
    var base = window.GROUP_DATA && typeof window.GROUP_DATA === 'object' ? window.GROUP_DATA : {};
    var result = {
      meta: source.meta || base.meta || { group: '1Р2', years: '2026-2030', lead: '', footerNote: '', legacyMax: 25 },
      students: Array.isArray(source.students) ? source.students : [],
      activeOrder: Array.isArray(source.activeOrder) ? source.activeOrder.slice() : [],
      roles: Array.isArray(source.roles) ? source.roles : (Array.isArray(base.roles) ? clone(base.roles) : []),
      chats: Array.isArray(source.chats) ? source.chats : [],
      teacher: source.teacher || base.teacher || { name: '', phoneRaw: '', vk: '', email: '' }
    };

    result.meta.legacyMax = Number(result.meta.legacyMax) || 25;
    result.students = result.students.map(function (student, index) {
      return {
        id: Number(student.id) || index + 1,
        name: String(student.name || '').trim(),
        birth: String(student.birth || ''),
        phoneRaw: String(student.phoneRaw || ''),
        phone: formatPhone(student.phoneRaw || student.phone || ''),
        email: String(student.email || ''),
        vk: String(student.vk || ''),
        tg: String(student.tg || ''),
        role: String(student.role || ''),
        active: Boolean(student.role)
      };
    });

    result.roles = result.roles.map(function (role) {
      return {
        name: String(role.name || 'Роль'),
        short: String(role.short || getInitials(role.name || 'Р')).slice(0, 3).toUpperCase(),
        description: String(role.description || '')
      };
    });

    result.chats = result.chats.map(function (chat) {
      return { name: String(chat.name || ''), url: String(chat.url || '') };
    });

    result.teacher = {
      name: String(result.teacher.name || ''),
      phoneRaw: String(result.teacher.phoneRaw || ''),
      phone: formatPhone(result.teacher.phoneRaw || result.teacher.phone || ''),
      vk: String(result.teacher.vk || ''),
      email: String(result.teacher.email || '')
    };

    return result;
  }

  function loadData() {
    try {
      var raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students)) return normalizeData(parsed);
      }
    } catch (error) { /* ignore */ }

    return normalizeData(window.GROUP_DATA || {});
  }

  var data = loadData();
  var state = { tab: 'students', studentQuery: '' };
  var toast = $('#toast');
  var toastTimer = 0;
  var statusTimer = 0;

  /* ---------- служебные ---------- */

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
  }

  function showStatus(message, type) {
    var box = $('#adminStatus');
    if (!box) return;
    box.textContent = message;
    box.className = 'admin-status is-visible' + (type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : '');
    clearTimeout(statusTimer);
    if (type === 'success') {
      statusTimer = setTimeout(function () {
        box.classList.remove('is-visible');
      }, 4200);
    }
  }

  function syncActive() {
    var activeIds = data.students.filter(function (student) { return String(student.role || '').trim(); }).map(function (student) { return student.id; });
    var order = (Array.isArray(data.activeOrder) ? data.activeOrder : []).filter(function (id) { return activeIds.indexOf(id) !== -1; });
    activeIds.forEach(function (id) {
      if (order.indexOf(id) === -1) order.push(id);
    });
    data.activeOrder = order;
  }

  function syncRoleNames() {
    data.roles.forEach(function (role) {
      if (!role._originalName) role._originalName = role.name;
      if (role._originalName !== role.name) {
        data.students.forEach(function (student) {
          if (student.role === role._originalName) student.role = role.name;
        });
        role._originalName = role.name;
      }
    });
  }

  function syncPhones() {
    data.students.forEach(function (student) { student.phone = formatPhone(student.phoneRaw); });
    data.teacher.phone = formatPhone(data.teacher.phoneRaw);
  }

  function saveLocal(silent) {
    syncRoleNames();
    syncPhones();
    syncActive();
    data.meta.updated = new Date().toISOString().slice(0, 10);

    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
      if (!silent) showToast('Сохранено в этом браузере');
      return true;
    } catch (error) {
      showStatus('Не удалось сохранить: в браузере закончилось место.', 'error');
      return false;
    }
  }

  function exportObject() {
    syncRoleNames();
    syncPhones();
    syncActive();
    return {
      meta: data.meta,
      students: data.students.map(function (student) {
        return {
          id: student.id,
          name: student.name,
          birth: student.birth,
          phoneRaw: student.phoneRaw,
          phone: formatPhone(student.phoneRaw),
          email: student.email,
          vk: student.vk,
          tg: student.tg,
          role: student.role,
          active: Boolean(student.role)
        };
      }),
      activeOrder: data.activeOrder,
      roles: data.roles.map(function (role) {
        return { name: role.name, short: role.short, description: role.description };
      }),
      chats: data.chats.map(function (chat) { return { name: chat.name, url: chat.url }; }),
      teacher: {
        name: data.teacher.name,
        phoneRaw: data.teacher.phoneRaw,
        phone: formatPhone(data.teacher.phoneRaw),
        vk: data.teacher.vk,
        email: data.teacher.email
      }
    };
  }

  function exportContent() {
    return '/* Автоматически созданный файл. Правьте данные через admin.html или build.ps1. */\n' +
      'window.GROUP_DATA = ' + JSON.stringify(exportObject(), null, 2) + ';\n';
  }

  function downloadBlob(content, filename, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  async function publishData() {
    saveLocal(true);
    var content = exportContent();

    if (window.showSaveFilePicker) {
      try {
        var handle = await window.showSaveFilePicker({
          suggestedName: 'group-data.js',
          types: [{ description: 'JavaScript с данными', accept: { 'text/javascript': ['.js'] } }]
        });
        var writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        showStatus('Файл group-data.js сохранён. Замените им файл в папке data.', 'success');
        showToast('group-data.js готов к публикации');
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        /* если файловый API недоступен — скачиваем */
      }
    }

    downloadBlob(content, 'group-data.js', 'text/javascript;charset=utf-8');
    showStatus('Файл group-data.js скачан. Замените им файл в папке data.', 'success');
    showToast('Файл скачан');
  }

  async function importData(file) {
    try {
      var text = await file.text();
      var jsonText = text.trim()
        .replace(/^[\s\S]*?window\.GROUP_DATA\s*=\s*/, '')
        .replace(/;\s*$/, '');
      var parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.students)) throw new Error('bad data');
      data = normalizeData(parsed);
      saveLocal(true);
      renderAll();
      showStatus('Данные импортированы и сохранены в этом браузере.', 'success');
      showToast('Импорт завершён');
    } catch (error) {
      showStatus('Не получилось прочитать файл. Нужен group-data.js или JSON с массивом студентов.', 'error');
    }
  }

  /* ---------- студенты ---------- */

  function ensureRolesDatalist() {
    var list = $('#rolesDatalist');
    if (!list) {
      list = document.createElement('datalist');
      list.id = 'rolesDatalist';
      document.body.appendChild(list);
    }
    list.innerHTML = data.roles.map(function (role) {
      return '<option value="' + escapeHtml(role.name) + '"></option>';
    }).join('');
  }

  function renderStudents() {
    var container = $('#adminStudents');
    if (!container) return;

    ensureRolesDatalist();
    syncActive();

    var query = normalize(state.studentQuery);
    var visible = data.students.filter(function (student) {
      return !query || normalize(student.name + ' ' + student.role).indexOf(query) !== -1;
    });

    container.innerHTML = visible.map(function (student) {
      var active = String(student.role || '').trim();
      return '<article class="admin-student' + (active ? ' admin-student--active' : '') + '" data-id="' + student.id + '">' +
        '<div class="admin-student__head">' +
          '<span class="admin-student__num">#' + pad2(student.id) + '</span>' +
          '<div class="admin-student__title">' +
            '<input class="admin-input admin-input--name" data-field="name" value="' + escapeHtml(student.name) + '" aria-label="ФИО студента" />' +
            '<span class="admin-student__id">id ' + student.id + (active ? ' · в активе' : '') + '</span>' +
          '</div>' +
          '<button class="admin-icon-btn" type="button" data-action="delete" title="Удалить студента" aria-label="Удалить студента">✕</button>' +
        '</div>' +
        '<div class="admin-grid admin-grid--3">' +
          '<label class="admin-field"><span>Роль</span><input type="text" data-field="role" list="rolesDatalist" value="' + escapeHtml(student.role) + '" placeholder="Без роли" /></label>' +
          '<label class="admin-field"><span>Дата рождения</span><input type="text" data-field="birth" value="' + escapeHtml(student.birth) + '" placeholder="ДД.ММ.ГГГГ" /></label>' +
          '<label class="admin-field"><span>Телефон</span><input type="text" data-field="phoneRaw" value="' + escapeHtml(student.phoneRaw) + '" inputmode="tel" placeholder="7987…" /></label>' +
          '<label class="admin-field"><span>Почта</span><input type="email" data-field="email" value="' + escapeHtml(student.email) + '" /></label>' +
          '<label class="admin-field"><span>ВКонтакте</span><input type="text" data-field="vk" value="' + escapeHtml(student.vk) + '" placeholder="ник или id…" /></label>' +
          '<label class="admin-field"><span>Telegram</span><input type="text" data-field="tg" value="' + escapeHtml(student.tg) + '" placeholder="ник без @" /></label>' +
        '</div>' +
      '</article>';
    }).join('');

    var count = $('#adminStudentCount');
    if (count) count.textContent = query ? visible.length + ' из ' + data.students.length : String(data.students.length);

    if (!visible.length) {
      container.innerHTML = '<p class="admin-empty">Никого не найдено.</p>';
    }
  }

  function addStudent() {
    var maxId = data.students.reduce(function (max, student) { return Math.max(max, Number(student.id) || 0); }, 0);
    var student = {
      id: maxId + 1,
      name: 'Новый студент',
      birth: '',
      phoneRaw: '',
      phone: '',
      email: '',
      vk: '',
      tg: '',
      role: '',
      active: false
    };
    data.students.push(student);
    syncActive();
    renderStudents();
    renderActiveOrder();
    showToast('Студент добавлен — заполните данные');
    var card = $('.admin-student[data-id="' + student.id + '"]');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var input = $('[data-field="name"]', card);
      if (input) { input.focus(); input.select(); }
    }
  }

  function deleteStudent(id) {
    var student = data.students.filter(function (item) { return item.id === id; })[0];
    if (!student) return;
    if (!window.confirm('Удалить студента «' + student.name + '» из группы?')) return;
    data.students = data.students.filter(function (item) { return item.id !== id; });
    syncActive();
    renderStudents();
    renderActiveOrder();
    showToast('Студент удалён');
  }

  function initStudentsEvents() {
    var container = $('#adminStudents');
    if (!container) return;

    container.addEventListener('input', function (event) {
      var input = event.target.closest('[data-field]');
      if (!input) return;
      var card = input.closest('.admin-student');
      if (!card) return;
      var id = Number(card.getAttribute('data-id'));
      var student = data.students.filter(function (item) { return item.id === id; })[0];
      if (!student) return;

      var field = input.getAttribute('data-field');
      student[field] = input.value;

      if (field === 'phoneRaw') student.phone = formatPhone(input.value);
      if (field === 'role') {
        student.active = Boolean(input.value.trim());
        syncActive();
        card.classList.toggle('admin-student--active', Boolean(input.value.trim()));
        renderActiveOrder();
      }
    });

    container.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action="delete"]');
      if (!button) return;
      var card = button.closest('.admin-student');
      if (card) deleteStudent(Number(card.getAttribute('data-id')));
    });

    var search = $('#adminStudentSearch');
    if (search) {
      search.addEventListener('input', function () {
        state.studentQuery = search.value;
        renderStudents();
      });
    }

    var add = $('#addStudent');
    if (add) add.addEventListener('click', addStudent);
  }

  /* ---------- роли ---------- */

  function renderRoles() {
    var container = $('#adminRoles');
    if (!container) return;

    container.innerHTML = data.roles.map(function (role, index) {
      var count = data.students.filter(function (student) { return student.role === role.name; }).length;
      return '<article class="admin-role" data-index="' + index + '">' +
        '<div class="admin-role__head">' +
          '<span class="admin-role__short" aria-hidden="true">' + escapeHtml(role.short || '') + '</span>' +
          '<strong class="admin-role__title">' + escapeHtml(role.name) + '</strong>' +
          '<span class="admin-badge">' + count + ' чел.</span>' +
          '<button class="admin-icon-btn" type="button" data-role-action="delete" title="Удалить роль" aria-label="Удалить роль">✕</button>' +
        '</div>' +
        '<div class="admin-grid admin-grid--2">' +
          '<label class="admin-field"><span>Название роли</span><input type="text" data-role-field="name" value="' + escapeHtml(role.name) + '" /></label>' +
          '<label class="admin-field"><span>Сокращение (2–3 буквы)</span><input type="text" data-role-field="short" value="' + escapeHtml(role.short) + '" maxlength="3" /></label>' +
        '</div>' +
        '<label class="admin-field"><span>Описание для «Кто есть кто»</span><textarea data-role-field="description" rows="2">' + escapeHtml(role.description) + '</textarea></label>' +
      '</article>';
    }).join('');

    if (!data.roles.length) container.innerHTML = '<p class="admin-empty">Ролей пока нет.</p>';
  }

  function renderActiveOrder() {
    var container = $('#adminActiveOrder');
    if (!container) return;

    syncActive();

    if (!data.activeOrder.length) {
      container.innerHTML = '<p class="admin-empty">В активе пока никого нет. Укажите роль студенту.</p>';
      return;
    }

    container.innerHTML = data.activeOrder.map(function (id, index) {
      var student = data.students.filter(function (item) { return item.id === id; })[0];
      if (!student) return '';
      return '<div class="admin-order__row" data-id="' + id + '">' +
        '<span class="admin-order__num">' + (index + 1) + '</span>' +
        '<span class="admin-order__avatar">' + escapeHtml(getInitials(student.name)) + '</span>' +
        '<span class="admin-order__name">' + escapeHtml(student.name) + '</span>' +
        '<span class="admin-order__role">' + escapeHtml(student.role) + '</span>' +
        '<span class="admin-order__actions">' +
          '<button class="admin-icon-btn" type="button" data-order="up" title="Выше" aria-label="Выше">↑</button>' +
          '<button class="admin-icon-btn" type="button" data-order="down" title="Ниже" aria-label="Ниже">↓</button>' +
        '</span>' +
      '</div>';
    }).join('');
  }

  function addRole() {
    data.roles.push({ name: 'Новая роль', short: 'НР', description: 'Коротко опишите, за что отвечает роль.' });
    renderRoles();
    ensureRolesDatalist();
    var cards = $$('.admin-role');
    var last = cards[cards.length - 1];
    if (last) {
      last.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var input = $('[data-role-field="name"]', last);
      if (input) { input.focus(); input.select(); }
    }
  }

  function deleteRole(index) {
    var role = data.roles[index];
    if (!role) return;
    if (!window.confirm('Удалить роль «' + role.name + '»? У студентов она очистится.')) return;
    data.students.forEach(function (student) {
      if (student.role === role.name) student.role = '';
    });
    data.roles.splice(index, 1);
    syncActive();
    renderRoles();
    renderStudents();
    renderActiveOrder();
    ensureRolesDatalist();
    showToast('Роль удалена');
  }

  function initRolesEvents() {
    var container = $('#adminRoles');
    if (!container) return;

    container.addEventListener('input', function (event) {
      var input = event.target.closest('[data-role-field]');
      if (!input) return;
      var card = input.closest('[data-index]');
      if (!card) return;
      var role = data.roles[Number(card.getAttribute('data-index'))];
      if (!role) return;
      var field = input.getAttribute('data-role-field');
      role[field] = field === 'short' ? input.value.toUpperCase() : input.value;
      if (field === 'name') {
        var title = $('.admin-role__title', card);
        if (title) title.textContent = input.value;
      }
      if (field === 'short') {
        var short = $('.admin-role__short', card);
        if (short) short.textContent = input.value.toUpperCase();
      }
    });

    container.addEventListener('click', function (event) {
      var button = event.target.closest('[data-role-action="delete"]');
      if (!button) return;
      var card = button.closest('[data-index]');
      if (card) deleteRole(Number(card.getAttribute('data-index')));
    });

    var add = $('#addRole');
    if (add) add.addEventListener('click', addRole);
  }

  function initOrderEvents() {
    var container = $('#adminActiveOrder');
    if (!container) return;

    container.addEventListener('click', function (event) {
      var button = event.target.closest('[data-order]');
      if (!button) return;
      var row = button.closest('[data-id]');
      if (!row) return;
      var id = Number(row.getAttribute('data-id'));
      var index = data.activeOrder.indexOf(id);
      if (index === -1) return;

      if (button.getAttribute('data-order') === 'up' && index > 0) {
        data.activeOrder.splice(index, 1);
        data.activeOrder.splice(index - 1, 0, id);
      } else if (button.getAttribute('data-order') === 'down' && index < data.activeOrder.length - 1) {
        data.activeOrder.splice(index, 1);
        data.activeOrder.splice(index + 1, 0, id);
      }

      renderActiveOrder();
    });
  }

  /* ---------- чаты ---------- */

  function renderChats() {
    var container = $('#adminChats');
    if (!container) return;

    container.innerHTML = data.chats.map(function (chat, index) {
      return '<article class="admin-chat" data-index="' + index + '">' +
        '<span class="admin-chat__num">' + (index + 1) + '</span>' +
        '<label class="admin-field"><span>Название</span><input type="text" data-chat-field="name" value="' + escapeHtml(chat.name) + '" /></label>' +
        '<label class="admin-field admin-field--wide"><span>Ссылка</span><input type="url" data-chat-field="url" value="' + escapeHtml(chat.url) + '" placeholder="https://…" /></label>' +
        '<span class="admin-chat__actions">' +
          '<button class="admin-icon-btn" type="button" data-chat-action="up" title="Выше" aria-label="Выше">↑</button>' +
          '<button class="admin-icon-btn" type="button" data-chat-action="down" title="Ниже" aria-label="Ниже">↓</button>' +
          '<button class="admin-icon-btn" type="button" data-chat-action="delete" title="Удалить" aria-label="Удалить">✕</button>' +
        '</span>' +
      '</article>';
    }).join('');

    if (!data.chats.length) container.innerHTML = '<p class="admin-empty">Чатов пока нет.</p>';
  }

  function initChatsEvents() {
    var container = $('#adminChats');
    if (!container) return;

    container.addEventListener('input', function (event) {
      var input = event.target.closest('[data-chat-field]');
      if (!input) return;
      var card = input.closest('[data-index]');
      if (!card) return;
      var chat = data.chats[Number(card.getAttribute('data-index'))];
      if (!chat) return;
      chat[input.getAttribute('data-chat-field')] = input.value;
    });

    container.addEventListener('click', function (event) {
      var button = event.target.closest('[data-chat-action]');
      if (!button) return;
      var card = button.closest('[data-index]');
      if (!card) return;
      var index = Number(card.getAttribute('data-index'));
      var action = button.getAttribute('data-chat-action');

      if (action === 'delete') {
        if (!window.confirm('Удалить чат «' + (data.chats[index] ? data.chats[index].name : '') + '»?')) return;
        data.chats.splice(index, 1);
        renderChats();
        showToast('Чат удалён');
        return;
      }

      if (action === 'up' && index > 0) {
        var up = data.chats.splice(index, 1)[0];
        data.chats.splice(index - 1, 0, up);
        renderChats();
      }
      if (action === 'down' && index < data.chats.length - 1) {
        var down = data.chats.splice(index, 1)[0];
        data.chats.splice(index + 1, 0, down);
        renderChats();
      }
    });

    var add = $('#addChat');
    if (add) {
      add.addEventListener('click', function () {
        data.chats.push({ name: 'Новый чат', url: '' });
        renderChats();
        var cards = $$('.admin-chat');
        var last = cards[cards.length - 1];
        if (last) {
          last.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var input = $('[data-chat-field="name"]', last);
          if (input) { input.focus(); input.select(); }
        }
      });
    }
  }

  /* ---------- учитель и настройки ---------- */

  function renderTeacher() {
    var teacher = data.teacher || {};
    var fields = { name: teacher.name, phoneRaw: teacher.phoneRaw, vk: teacher.vk, email: teacher.email };
    Object.keys(fields).forEach(function (key) {
      var input = $('[data-teacher="' + key + '"]');
      if (input) input.value = fields[key] || '';
    });
  }

  function renderSettings() {
    var meta = data.meta || {};
    var fields = { group: meta.group, years: meta.years, lead: meta.lead, footerNote: meta.footerNote };
    Object.keys(fields).forEach(function (key) {
      var input = $('[data-meta="' + key + '"]');
      if (input) input.value = fields[key] || '';
    });
  }

  function initTeacherEvents() {
    $$('[data-teacher]').forEach(function (input) {
      input.addEventListener('input', function () {
        data.teacher[input.getAttribute('data-teacher')] = input.value;
        if (input.getAttribute('data-teacher') === 'phoneRaw') data.teacher.phone = formatPhone(input.value);
      });
    });

    var save = $('#saveTeacher');
    if (save) {
      save.addEventListener('click', function () {
        saveLocal(true);
        showStatus('Контакты учителя сохранены.', 'success');
      });
    }
  }

  function initSettingsEvents() {
    $$('[data-meta]').forEach(function (input) {
      input.addEventListener('input', function () {
        data.meta[input.getAttribute('data-meta')] = input.value;
      });
    });

    var save = $('#saveSettings');
    if (save) {
      save.addEventListener('click', function () {
        saveLocal(true);
        showStatus('Настройки сохранены.', 'success');
      });
    }

    var pin = $('#pinChange');
    var savePin = $('#savePin');
    if (savePin) {
      savePin.addEventListener('click', function () {
        var value = pin ? pin.value.trim() : '';
        if (value.length < 2) {
          showStatus('PIN должен быть не короче 2 символов.', 'error');
          return;
        }
        try { localStorage.setItem(PIN_KEY, value); } catch (error) { /* ignore */ }
        if (pin) pin.value = '';
        showStatus('PIN изменён. Запомните его — восстановить нельзя.', 'success');
        showToast('PIN изменён');
      });
    }

    var reset = $('#resetData');
    if (reset) {
      reset.addEventListener('click', function () {
        if (!window.confirm('Сбросить локальные изменения и вернуть данные из group-data.js?')) return;
        try { localStorage.removeItem(DATA_KEY); } catch (error) { /* ignore */ }
        data = normalizeData(window.GROUP_DATA || {});
        state.studentQuery = '';
        var search = $('#adminStudentSearch');
        if (search) search.value = '';
        renderAll();
        showStatus('Локальные изменения сброшены.', 'success');
        showToast('Данные сброшены');
      });
    }

    var importInput = $('#importInput');
    if (importInput) {
      importInput.addEventListener('change', function () {
        if (importInput.files && importInput.files[0]) importData(importInput.files[0]);
        importInput.value = '';
      });
    }

    var exportJson = $('#exportJsonBtn');
    if (exportJson) {
      exportJson.addEventListener('click', function () {
        downloadBlob(JSON.stringify(exportObject(), null, 2), 'group-data.json', 'application/json;charset=utf-8');
        showToast('JSON скачан');
      });
    }

    ['#publishBtn', '#publishBtn2'].forEach(function (selector) {
      var button = $(selector);
      if (button) button.addEventListener('click', publishData);
    });
  }

  /* ---------- вкладки, сохранение, доступ ---------- */

  function initTabs() {
    var tabs = $('#adminTabs');
    if (!tabs) return;

    tabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-tab]');
      if (!tab) return;
      state.tab = tab.getAttribute('data-tab');

      $$('[data-tab]', tabs).forEach(function (item) {
        var active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      $$('[data-panel]').forEach(function (panel) {
        var active = panel.getAttribute('data-panel') === state.tab;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    });
  }

  function initSaveButtons() {
    var save = $('#saveBtn');
    if (save) {
      save.addEventListener('click', function () {
        if (saveLocal(false)) {
          renderStudents();
          renderRoles();
          renderActiveOrder();
          renderChats();
          renderTeacher();
          renderSettings();
          showStatus('Изменения сохранены. Нажмите «Опубликовать», чтобы обновить файл для всех.', 'success');
        }
      });
    }

    var logout = $('#logoutBtn');
    if (logout) {
      logout.addEventListener('click', function () {
        try { sessionStorage.removeItem(AUTH_KEY); } catch (error) { /* ignore */ }
        window.location.reload();
      });
    }
  }

  function getPin() {
    try {
      return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
    } catch (error) {
      return DEFAULT_PIN;
    }
  }

  function showApp() {
    var login = $('#adminLogin');
    var app = $('#adminApp');
    if (login) login.hidden = true;
    if (app) app.hidden = false;
    renderAll();
  }

  function initLogin() {
    var form = $('#loginForm');
    var input = $('#pinInput');

    try {
      if (sessionStorage.getItem(AUTH_KEY) === '1') {
        showApp();
      }
    } catch (error) { /* ignore */ }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var value = input ? input.value.trim() : '';
        if (value === getPin()) {
          try { sessionStorage.setItem(AUTH_KEY, '1'); } catch (error) { /* ignore */ }
          if (input) input.value = '';
          showApp();
          showToast('Добро пожаловать в админ-панель');
        } else {
          showToast('Неверный PIN');
          if (input) {
            input.select();
            input.focus();
          }
        }
      });
    }
  }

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
      }
    }

    apply(current, false);
    if (toggle) {
      toggle.addEventListener('click', function () {
        apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      });
    }
  }

  function renderAll() {
    syncRoleNames();
    syncPhones();
    syncActive();
    renderStudents();
    renderRoles();
    renderActiveOrder();
    renderChats();
    renderTeacher();
    renderSettings();
    ensureRolesDatalist();
  }

  /* ---------- запуск ---------- */

  initTheme();
  initLogin();
  initTabs();
  initSaveButtons();
  initStudentsEvents();
  initRolesEvents();
  initOrderEvents();
  initChatsEvents();
  initTeacherEvents();
  initSettingsEvents();
})();
