# Playwright Practice App

A small web application for practising Playwright UI automation. It is plain HTML, CSS and JavaScript, so there is **no server, no Node.js and nothing to install**. Extract the zip and open `index.html` in Chrome or Edge.

User records (create, update, delete, login) are saved in the browser's **localStorage**.

---

## 1. Folder structure

```
playwright-practice-app/
├── index.html            Home page: links to every page + user statistics
├── practice.html         All UI controls (17 sections)
├── users.html            User Management: list, add, edit, delete, import, export
├── login.html            Login page (redirects to Home after login)
├── newtab.html           Page opened in a new tab / popup from practice.html
├── js/
│   ├── default-users.js  The 7 default users
│   ├── user-store.js     Saves and reads users in localStorage (shared by all pages)
│   └── nav.js            Top navigation bar, logged-in user, Logout
├── sample-data/
│   ├── users-import-sample.json    Valid file for "Import JSON" (4 users)
│   └── users-import-invalid.json   Invalid file, to test import errors
└── README.md
```

Keep all files and folders together. The pages load the `js/` files by relative path.

---

## 2. How to open

- **Manually:** double-click `index.html`, or open `file:///C:/path/to/playwright-practice-app/index.html` in Chrome or Edge.
- **In Playwright:** use the `file://` URL (see section 7).

> Use **Chromium (Chrome / Edge)**. All pages opened from the same folder share the same localStorage there. Firefox may treat each local file separately or block storage. If storage is blocked, a yellow warning bar appears at the top, and changes are lost when you reload.

---

## 3. Pages

| Page | What you can practise |
|---|---|
| **index.html** (Home) | Navigation, cards, links, stats that change after CRUD actions, welcome banner after login |
| **practice.html** | All UI controls (see section 4) and a registration form that creates a real user |
| **users.html** | Web table CRUD: search, filter, sort, add/edit modal with validation, delete confirmation modal, toast messages, download (export), upload (import), native confirm dialog (reset) |
| **login.html** | Login form, error messages, "Show password", "Remember me", loading state, redirect to Home |
| **newtab.html** | New tab / popup handling. It also has a small login form that shows a result without redirecting |

All pages share a top navigation bar showing **"Logged in as ... (role)"** and a **Logout** button.

---

## 4. UI controls on practice.html

| # | Section | Highlights |
|---|---|---|
| 1 | Text Boxes | text, email, password, number, textarea, readonly, disabled, pre-filled |
| 2 | Auto Search | custom suggestions (300 ms delay, keyboard support), datalist |
| 3 | Dropdown / Combo | `<select>`, optgroup with disabled option, custom div dropdown, editable combo |
| 4 | List Box / Pick List | multi-select list, dual list with Add / Add All / Remove / Remove All |
| 5 | Checkbox / Radio | pre-checked, disabled, Select All, radio groups, toggle switch |
| 6 | Buttons / Links | click, double click, right click, disabled → enable, counter, new tab link, broken link |
| 7 | Date Controls | date, min/max date, time, datetime-local, custom calendar picker |
| 8 | Web Table | sort, search, pagination, row checkboxes, Edit (prompt) / Delete (confirm), static table |
| 9 | Frames | iframe with a form, nested iframe |
| 10 | Tabs / New Window | in-page tabs, `target=_blank`, `window.open` tab, popup, 2 tabs at once |
| 11 | Alerts | alert, confirm, prompt, alert after 3 sec, HTML modal |
| 12 | Hover | two-level menu, tooltip, mouse enter/leave box |
| 13 | Drag and Drop | drag to a drop zone, reorder a list |
| 14 | File Upload | single, multiple, images only, hidden input with custom button |
| 15 | Delayed Elements | appears after 5 sec, enabled after 3 sec, text change, spinner, removed, visible, progress bar |
| 16 | Shadow DOM | login component (admin / admin123), nested shadow roots |
| 17 | Registration Form | validation, then creates a user (role Tester) that can log in |

Every element has an `id` and a `class`.

---

## 5. Default users

| ID | Username | Password | Full Name | Role | Status | Country |
|---|---|---|---|---|---|---|
| 1 | admin | admin123 | Admin User | Admin | Active | India |
| 2 | amit.qa | Test@1234 | Amit Sharma | Tester | Active | India |
| 3 | priya.dev | Dev@12345 | Priya Nair | Developer | Active | India |
| 4 | john.view | View@1234 | John Smith | Viewer | **Inactive** (login refused) | USA |
| 5 | sara.qa | Sara@1234 | Sara Khan | Tester | Active | UK |
| 6 | rahul.dev | Rahul@123 | Rahul Verma | Developer | Active | Canada |
| 7 | lisa.view | Lisa@1234 | Lisa Brown | Viewer | Active | Australia |

To change the defaults, edit `js/default-users.js`, then press **Reset Data** on `users.html`.

### Validation rules

| Field | Rule | Error message |
|---|---|---|
| Username | 3-20 characters: letters, numbers, `.` `_`; unique | Username must be 3-20 characters... / Username already exists |
| Full Name | at least 3 characters | Full name must be at least 3 characters |
| Email | valid format; unique | Enter a valid email / Email already exists |
| Mobile | 10 digits starting with 6-9 | Enter a valid 10 digit mobile number |
| Country | India, USA, UK, Australia, Canada | Please select a country |
| Role | Admin, Tester, Developer, Viewer | |
| Status | Active, Inactive | |
| Password | at least 8 characters (blank on edit keeps the old one) | Password must be at least 8 characters |

Other rules:
- The **admin** user cannot be deleted. Its Delete button is disabled.
- Inactive users get "Your account is inactive. Contact admin." at login.
- Deleting the logged-in user, importing, or resetting logs you out.

---

## 6. Where the data lives

- Users are stored in the browser's localStorage under the key `pwPractice.users`. The logged-in user is under `pwPractice.currentUser`.
- Data stays after you close the browser, but only in **that browser and profile**. Clearing browsing data removes it, and the 7 defaults load again on the next visit.
- **Export JSON** downloads every user, passwords included, so the file can be imported again. **Export CSV** downloads a file you can open in Excel (no passwords).
- **Import JSON** replaces all users. It accepts an array of users or `{ "users": [ ... ] }`. If any row is invalid, nothing is imported and the errors are shown.
- **Reset Data** restores the 7 default users.
- If `users.html` is open in two tabs, a change in one tab updates the other automatically.

---

## 7. Using it with Playwright

### Important: every test starts with fresh storage

Playwright gives each test a new browser context with empty localStorage. Each test therefore starts with the 7 default users, which keeps tests independent and repeatable. A user created in one test **will not exist** in the next test. Do the whole flow (create → login → verify) inside one test, or seed the data with `addInitScript` (see below).

### playwright.config.ts

```ts
import { defineConfig, devices } from '@playwright/test';
import path from 'path';

// change this to the folder where you extracted the zip
const APP_DIR = path.resolve(__dirname, '../playwright-practice-app');

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'file://' + APP_DIR.replace(/\\/g, '/') + '/',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

> `page.goto('users.html')` works with a `file://` baseURL that ends in `/`. If it gives you trouble, build the full URL instead: `` page.goto(`file://${APP_DIR}/users.html`) ``.

### Example tests

```ts
import { test, expect } from '@playwright/test';

test('login with admin and land on Home', async ({ page }) => {
  await page.goto('login.html');
  await page.fill('#loginUsername', 'admin');
  await page.fill('#loginPassword', 'admin123');
  await page.click('#btnLogin');
  await expect(page.locator('#loginSuccess')).toBeVisible();
  await page.waitForURL('**/index.html');
  await expect(page.locator('#navUserName')).toHaveText('Admin User');
});

test('inactive user cannot log in', async ({ page }) => {
  await page.goto('login.html');
  await page.fill('#loginUsername', 'john.view');
  await page.fill('#loginPassword', 'View@1234');
  await page.click('#btnLogin');
  await expect(page.locator('#loginError')).toHaveText('Your account is inactive. Contact admin.');
});

test('add, edit and delete a user', async ({ page }) => {
  await page.goto('users.html');
  await expect(page.locator('#userCount')).toHaveText('7');

  // add
  await page.click('#btnAddUser');
  await page.fill('#userUsername', 'ravi.k');
  await page.fill('#userFullName', 'Ravi Kumar');
  await page.fill('#userEmail', 'ravi@test.com');
  await page.fill('#userMobile', '9876500000');
  await page.selectOption('#userCountry', 'India');
  await page.selectOption('#userRole', 'Developer');
  await page.fill('#userPassword', 'Ravi@1234');
  await page.click('#btnSaveUser');
  await expect(page.locator('#toast')).toHaveText('User created: ravi.k');

  // edit (find the row by text)
  const row = page.locator('.user-row', { hasText: 'ravi.k' });
  await row.locator('.edit-user-btn').click();
  await page.fill('#userFullName', 'Ravi Kumar Updated');
  await page.check('#statusInactive');
  await page.click('#btnSaveUser');
  await expect(row.locator('.col-status')).toHaveText('Inactive');

  // delete
  await row.locator('.delete-user-btn').click();
  await page.click('#btnConfirmDelete');
  await expect(page.locator('#userCount')).toHaveText('7');
});

test('register on practice page, then log in', async ({ page }) => {
  await page.goto('practice.html');
  await page.fill('#regName', 'Meena Iyer');
  await page.fill('#regUsername', 'meena.i');
  await page.fill('#regEmail', 'meena@test.com');
  await page.fill('#regMobile', '9876501234');
  await page.fill('#regPassword', 'Meena@123');
  await page.fill('#regConfirm', 'Meena@123');
  await page.selectOption('#regCountry', 'India');
  await page.check('#regTerms');
  await page.click('#btnRegister');
  await expect(page.locator('#registerSuccess')).toContainText('meena.i');

  await page.click('#navLogin');
  await page.fill('#loginUsername', 'meena.i');
  await page.fill('#loginPassword', 'Meena@123');
  await page.press('#loginPassword', 'Enter');
  await page.waitForURL('**/index.html');
  await expect(page.locator('#statTotal')).toHaveText('8');
});

test('export and import users', async ({ page }) => {
  await page.goto('users.html');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#btnExportJson'),
  ]);
  expect(download.suggestedFilename()).toBe('users.json');

  await page.setInputFiles('#fileImportJson', 'path/to/playwright-practice-app/sample-data/users-import-sample.json');
  await expect(page.locator('#toast')).toContainText('Imported 4 users');
});

test('new tab from practice page', async ({ page, context }) => {
  await page.goto('practice.html');
  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    page.click('#lnkNewTab'),
  ]);
  await newTab.waitForLoadState();
  await expect(newTab.locator('#newTabTitle')).toHaveText('Welcome to the New Tab Page');
});
```

### Keep a logged-in state or custom data across tests

Playwright's `storageState` does **not** save localStorage for `file://` pages (tested: the saved state is empty). Use one of these instead:

**a) A login helper, called at the start of each test**

```ts
// helpers.ts
import { Page } from '@playwright/test';
export async function loginAs(page: Page, username = 'admin', password = 'admin123') {
  await page.goto('login.html');
  await page.fill('#loginUsername', username);
  await page.fill('#loginPassword', password);
  await page.click('#btnLogin');
  await page.waitForURL('**/index.html');
}
```

**b) Seed data before the page loads with `addInitScript`** (tested, works with `file://`)

```ts
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // your own users (replaces the 7 defaults for this test)
    if (!localStorage.getItem('pwPractice.users')) {
      localStorage.setItem('pwPractice.users', JSON.stringify([
        { id: 1, username: 'admin', fullName: 'Admin User', email: 'admin@practice.com', mobile: '9876543210',
          country: 'India', role: 'Admin', status: 'Active', password: 'admin123', createdOn: '', updatedOn: '' },
      ]));
    }
    // start already logged in
    localStorage.setItem('pwPractice.currentUser', JSON.stringify(
      { id: 1, username: 'admin', fullName: 'Admin User', role: 'Admin', status: 'Active' }));
  });
});
```

> The `if` check matters: init scripts run on **every** page load, so without it your test data would be overwritten each time you navigate.

### Useful locators

| Page | Locator | Element |
|---|---|---|
| all | `#navHome`, `#navPractice`, `#navUsers`, `#navLogin` | top navigation links |
| all | `#navUserName`, `#navUserRole`, `#btnLogout` | logged-in user, logout |
| index | `#statTotal`, `#statActive`, `#statInactive`, `#statAdmins` | user counts |
| login | `#loginUsername`, `#loginPassword`, `#btnLogin` | login form |
| login | `#loginError`, `#loginSuccess`, `#loginSpinner`, `#logoutMessage` | messages |
| login | `#chkShowPassword`, `#chkRememberMe` | checkboxes |
| users | `#txtUserSearch`, `#ddlRoleFilter`, `#ddlStatusFilter`, `#btnClearFilters` | search and filters |
| users | `#userCount`, `#userTotal`, `#userTableBody tr`, `#noRecords` | table |
| users | `#userRow{id}`, `.col-username`, `.col-status`, ... | row and cells |
| users | `#btnEditUser{id}`, `#btnDeleteUser{id}`, `.edit-user-btn`, `.delete-user-btn` | row actions |
| users | `#userUsername` ... `#userPassword`, `#statusActive`, `#statusInactive` | add/edit form |
| users | `#err_username`, `#err_email`, ... | field errors |
| users | `#btnSaveUser`, `#btnCancelUser`, `#btnConfirmDelete`, `#btnCancelDelete` | modal buttons |
| users | `#toast` | success / error message |
| users | `#btnExportJson`, `#btnExportCsv`, `#fileImportJson`, `#btnResetData` | export, import, reset |
| practice | `#regName`, `#regUsername`, ..., `#btnRegister`, `#registerSuccess`, `#registerFail` | registration |

### Practice ideas

1. Data-driven login test using all 7 default users (expect failure for john.view).
2. Negative tests for every validation message on the Add User form.
3. Verify sorting: click a column header and check the cells are in order.
4. Search and filter combinations, then check the "Showing X of Y" count.
5. Export JSON, read the downloaded file in the test, and compare it with the table.
6. Import the invalid sample file and check the error toast.
7. Reset Data: handle the native confirm dialog with `page.once('dialog', d => d.accept())`.
8. Page Object Model: create classes for LoginPage, UsersPage and PracticePage.
9. Open `users.html` in two pages of the same context, change data in one, and check that the other updates.

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| Yellow "storage blocked" bar | Use Chrome or Edge, or serve the folder with any static web server |
| My created users are gone in the next test | Expected. Each Playwright test starts with fresh storage (section 7) |
| I want the default data back | Press **Reset Data** on users.html, or clear site data in the browser |
| Pages lose their styling or navigation | Make sure the `js/` folder is next to the HTML files |
| `missing-page.html` does not open | That link is deliberately broken (practise checking for broken links) |
