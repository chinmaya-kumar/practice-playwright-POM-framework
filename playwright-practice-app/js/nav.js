/*
 * Shared top navigation bar for every page of the app.
 * Shows the logged-in user and a Logout button.
 * Needs user-store.js to be loaded first.
 */
(function () {
  const pages = [
    { id: 'navHome', href: 'index.html', text: 'Home' },
    { id: 'navPractice', href: 'practice.html', text: 'UI Practice' },
    { id: 'navUsers', href: 'users.html', text: 'User Management' },
    { id: 'navLogin', href: 'login.html', text: 'Login' }
  ];
  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  const style = document.createElement('style');
  style.textContent = `
    .app-nav { display:flex; align-items:center; gap:4px; background:#1b2733; padding:0 20px; font-family:Segoe UI, Arial, sans-serif; font-size:14px; position:sticky; top:0; z-index:90; }
    .app-nav .brand { color:#fff; font-weight:bold; margin-right:18px; padding:11px 0; text-decoration:none; }
    .app-nav .nav-link { color:#c9d6e3; text-decoration:none; padding:11px 12px; border-bottom:3px solid transparent; }
    .app-nav .nav-link:hover { color:#fff; }
    .app-nav .nav-link.active { color:#fff; border-bottom-color:#58a6ff; }
    .app-nav .nav-spacer { flex:1; }
    .app-nav .nav-user { color:#c9d6e3; margin-right:8px; }
    .app-nav .nav-user strong { color:#fff; }
    .app-nav .nav-logout { background:#d73a49; color:#fff; border:none; border-radius:4px; padding:5px 12px; cursor:pointer; font-size:13px; }
    .storage-warning { background:#fff8c5; color:#4d2d00; border-bottom:1px solid #d4a72c; padding:8px 20px; font:13px Segoe UI, Arial, sans-serif; }
  `;
  document.head.appendChild(style);

  const nav = document.createElement('nav');
  nav.className = 'app-nav';
  nav.id = 'appNav';
  nav.innerHTML =
    `<a href="index.html" class="brand" id="navBrand">PW Practice App</a>` +
    pages.map(p => `<a href="${p.href}" id="${p.id}" class="nav-link${p.href === current ? ' active' : ''}">${p.text}</a>`).join('') +
    `<span class="nav-spacer"></span><span id="navUserArea"></span>`;
  document.body.prepend(nav);

  if (window.UserStore && !UserStore.storageAvailable) {
    const warn = document.createElement('div');
    warn.className = 'storage-warning';
    warn.id = 'storageWarning';
    warn.textContent = 'This browser blocks storage for local files, so changes are lost when the page reloads. Use Chrome or Edge, or run the pages from a local web server.';
    nav.after(warn);
  }

  function renderUser() {
    const area = document.getElementById('navUserArea');
    const user = window.UserStore && UserStore.currentUser();
    if (user) {
      area.innerHTML = `<span class="nav-user" id="navUserInfo">Logged in as <strong id="navUserName"></strong> (<span id="navUserRole"></span>)</span><button type="button" class="nav-logout" id="btnLogout">Logout</button>`;
      document.getElementById('navUserName').textContent = user.fullName;
      document.getElementById('navUserRole').textContent = user.role;
      document.getElementById('btnLogout').onclick = () => {
        UserStore.logout();
        location.href = 'login.html?loggedOut=1';
      };
    } else {
      area.innerHTML = `<span class="nav-user" id="navUserInfo">Not logged in</span>`;
    }
  }
  renderUser();
  window.addEventListener('storage', renderUser);
  window.refreshNav = renderUser;
})();
