/*
 * UserStore - keeps user records in the browser's localStorage.
 * Shared by index.html, practice.html, users.html, login.html and newtab.html.
 * No server or install needed.
 *
 * Every function returns plain objects. Create/update return
 *   { ok: true, user }  or  { ok: false, error, errors: { field: message } }
 */
(function () {
  const USERS_KEY = 'pwPractice.users';
  const SESSION_KEY = 'pwPractice.currentUser';
  const REMEMBER_KEY = 'pwPractice.rememberedUsername';

  const ROLES = ['Admin', 'Tester', 'Developer', 'Viewer'];
  const STATUSES = ['Active', 'Inactive'];
  const COUNTRIES = ['India', 'USA', 'UK', 'Australia', 'Canada'];

  // Some browsers block localStorage for local files. Fall back to memory so pages still work.
  let storageAvailable = true;
  const memory = {};
  try { localStorage.setItem('pwPractice.test', '1'); localStorage.removeItem('pwPractice.test'); }
  catch (e) { storageAvailable = false; }
  const store = {
    get: k => (storageAvailable ? localStorage.getItem(k) : (k in memory ? memory[k] : null)),
    set: (k, v) => (storageAvailable ? localStorage.setItem(k, v) : (memory[k] = v)),
    remove: k => (storageAvailable ? localStorage.removeItem(k) : delete memory[k])
  };

  const now = () => {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const withoutPassword = ({ password, ...rest }) => rest;

  function defaultUsers() {
    const t = now();
    return clone(window.DEFAULT_USERS || []).map(u => ({ ...u, createdOn: t, updatedOn: t }));
  }

  function load() {
    const raw = store.get(USERS_KEY);
    if (raw) {
      try { const users = JSON.parse(raw); if (Array.isArray(users)) return users; } catch (e) { /* fall through */ }
    }
    const users = defaultUsers();
    save(users);
    return users;
  }
  function save(users) { store.set(USERS_KEY, JSON.stringify(users)); }

  function validate(data, users, editingId, passwordRequired) {
    const s = v => (v === undefined || v === null ? '' : String(v).trim());
    const u = {
      username: s(data.username), fullName: s(data.fullName), email: s(data.email),
      mobile: s(data.mobile), country: s(data.country), role: s(data.role) || 'Tester',
      status: s(data.status) || 'Active', password: s(data.password)
    };
    const errors = {};
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(u.username)) errors.username = 'Username must be 3-20 characters (letters, numbers, . and _ only)';
    if (u.fullName.length < 3) errors.fullName = 'Full name must be at least 3 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email)) errors.email = 'Enter a valid email';
    if (!/^[6-9]\d{9}$/.test(u.mobile)) errors.mobile = 'Enter a valid 10 digit mobile number';
    if (!COUNTRIES.includes(u.country)) errors.country = 'Please select a country';
    if (!ROLES.includes(u.role)) errors.role = 'Role must be one of: ' + ROLES.join(', ');
    if (!STATUSES.includes(u.status)) errors.status = 'Status must be Active or Inactive';
    if ((passwordRequired || u.password) && u.password.length < 8) errors.password = 'Password must be at least 8 characters';
    const others = users.filter(x => x.id !== editingId);
    if (!errors.username && others.some(x => x.username.toLowerCase() === u.username.toLowerCase())) errors.username = 'Username already exists';
    if (!errors.email && others.some(x => x.email.toLowerCase() === u.email.toLowerCase())) errors.email = 'Email already exists';
    return { u, errors, valid: Object.keys(errors).length === 0 };
  }

  const nextId = users => users.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;

  const UserStore = {
    ROLES, STATUSES, COUNTRIES,
    storageAvailable,

    /** All users (without passwords). */
    list() { return load().map(withoutPassword); },

    /** One user by id (without password), or null. */
    get(id) { const u = load().find(x => x.id === Number(id)); return u ? withoutPassword(u) : null; },

    create(data) {
      const users = load();
      const { u, errors, valid } = validate(data, users, undefined, true);
      if (!valid) return { ok: false, error: 'Validation failed', errors };
      const user = { id: nextId(users), ...u, createdOn: now(), updatedOn: now() };
      users.push(user);
      save(users);
      return { ok: true, message: 'User created', user: withoutPassword(user) };
    },

    /** Update a user. A blank password keeps the current one. */
    update(id, data) {
      const users = load();
      const idx = users.findIndex(x => x.id === Number(id));
      if (idx === -1) return { ok: false, error: `User ${id} not found` };
      const { u, errors, valid } = validate({ ...users[idx], ...data, password: data.password || '' }, users, users[idx].id, false);
      if (!valid) return { ok: false, error: 'Validation failed', errors };
      users[idx] = { ...users[idx], ...u, password: u.password || users[idx].password, updatedOn: now() };
      save(users);
      return { ok: true, message: 'User updated', user: withoutPassword(users[idx]) };
    },

    remove(id) {
      const users = load();
      const user = users.find(x => x.id === Number(id));
      if (!user) return { ok: false, error: `User ${id} not found` };
      if (user.username.toLowerCase() === 'admin') return { ok: false, error: 'The admin user cannot be deleted' };
      save(users.filter(x => x !== user));
      const current = UserStore.currentUser();
      if (current && current.id === user.id) UserStore.logout();
      return { ok: true, message: 'User deleted', user: withoutPassword(user) };
    },

    login(username, password) {
      const name = String(username || '').trim().toLowerCase();
      const user = load().find(x => x.username.toLowerCase() === name);
      if (!user || user.password !== String(password || '')) return { ok: false, error: 'Invalid username or password' };
      if (user.status !== 'Active') return { ok: false, error: 'Your account is inactive. Contact admin.' };
      store.set(SESSION_KEY, JSON.stringify(withoutPassword(user)));
      return { ok: true, message: 'Login successful', user: withoutPassword(user) };
    },
    logout() { store.remove(SESSION_KEY); },
    currentUser() { try { return JSON.parse(store.get(SESSION_KEY)); } catch (e) { return null; } },

    rememberUsername(name) { name ? store.set(REMEMBER_KEY, name) : store.remove(REMEMBER_KEY); },
    rememberedUsername() { return store.get(REMEMBER_KEY) || ''; },

    /** Put the default users back. */
    reset() { const users = defaultUsers(); save(users); UserStore.logout(); return users.length; },

    /** Full data (passwords included) as JSON text, so it can be imported again. */
    exportJson() { return JSON.stringify(load(), null, 2); },

    exportCsv() {
      const cols = ['id', 'username', 'fullName', 'email', 'mobile', 'country', 'role', 'status', 'createdOn', 'updatedOn'];
      const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [cols.map(q).join(','), ...load().map(u => cols.map(c => q(u[c])).join(','))].join('\r\n');
    },

    /**
     * Replace all users with the ones in a JSON file.
     * Accepts an array of users, or { "users": [ ... ] }.
     */
    importJson(text) {
      let data;
      try { data = JSON.parse(text); } catch (e) { return { ok: false, error: 'File is not valid JSON' }; }
      const list = Array.isArray(data) ? data : data && Array.isArray(data.users) ? data.users : null;
      if (!list) return { ok: false, error: 'JSON must be an array of users, or { "users": [...] }' };
      if (!list.length) return { ok: false, error: 'The file has no users' };
      const result = [], problems = [];
      list.forEach((raw, i) => {
        const { u, errors, valid } = validate(raw || {}, result, undefined, true);
        if (!valid) { problems.push(`Row ${i + 1}: ${Object.values(errors).join('; ')}`); return; }
        const id = Number(raw.id) && !result.some(x => x.id === Number(raw.id)) ? Number(raw.id) : 0;
        result.push({ id, ...u, createdOn: raw.createdOn || now(), updatedOn: raw.updatedOn || now() });
      });
      if (problems.length) return { ok: false, error: 'Import cancelled. Fix these rows:\n' + problems.slice(0, 10).join('\n') };
      let max = result.reduce((m, x) => Math.max(m, x.id), 0);
      result.forEach(x => { if (!x.id) x.id = ++max; });
      save(result);
      UserStore.logout();
      return { ok: true, count: result.length };
    },

    /** Call fn whenever another tab changes the users. */
    onChange(fn) { window.addEventListener('storage', e => { if (e.key === USERS_KEY || e.key === SESSION_KEY) fn(); }); }
  };

  load(); // load defaults on first visit
  window.UserStore = UserStore;
})();
