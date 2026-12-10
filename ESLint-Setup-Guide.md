# ESLint Setup Guide: Catch Missing `await` in Playwright Tests

Project: `practice-playwright-POM-framework`

---

## 1. Why we need this

Every Playwright action (`page.goto`, `locator.click`, `page.fill`, `expect(...)`) returns a **Promise**. If you forget `await`, the test does not wait for the action. The test ends early and fails with confusing errors such as:

```
Error: page.waitForTimeout: Test ended.
```

Wrong (no `await`):

```ts
test('Local application test', async ({ page }) => {
  page.goto('file:///C:/LocalWebApp/playwright-practice-app/index.html'); // not awaited
  page.locator('#navLogin').click();                                      // not awaited
  page.waitForTimeout(4000);                                              // not awaited
});
```

Correct:

```ts
test('Local application test', async ({ page }) => {
  await page.goto('file:///C:/LocalWebApp/playwright-practice-app/index.html');
  await page.locator('#navLogin').click();
  await expect(page).toHaveURL(/login\.html/);
});
```

### Why `tsconfig.json` with `"strict": true` does not catch it

| Tool | What it checks | Catches missing `await`? |
|---|---|---|
| `tsconfig.json` (`strict: true`) | Type-checking settings | No. A missing `await` is valid TypeScript |
| `npx tsc --noEmit` | Type errors (wrong types, null, missing parameters) | No |
| `npx playwright test` | Runs tests. It strips types and does **not** type-check | No |
| `npx eslint .` | Code-quality rules, using type info from `tsconfig.json` | **Yes** |

---

## 2. Packages and their purpose

| Package | Purpose |
|---|---|
| `typescript@~6.0.0` | TypeScript compiler. Pinned to **6.0** because typescript-eslint does not support TypeScript 7 yet |
| `eslint` | The linter that checks code against rules |
| `@eslint/js` | ESLint's recommended JavaScript rules |
| `typescript-eslint` | Lets ESLint read TypeScript and provides type-aware rules such as `no-floating-promises` |
| `eslint-plugin-playwright` | Playwright-specific rules, including `missing-playwright-await` |

### Rules we turned on

| Rule | What it catches |
|---|---|
| `@typescript-eslint/no-floating-promises` | Any promise that is not awaited (also covers page-object methods) |
| `@typescript-eslint/await-thenable` | `await` used on something that is not a promise |
| `playwright/missing-playwright-await` | Playwright calls and `expect(...)` without `await` (auto-fixable) |

---

## 3. Installation (one-time setup)

Run every command in the VS Code terminal, inside the project folder:

```powershell
cd C:\practice-playwright-POM-framework
```

### Step 1: Remove other linters (only if you tried them before)

```powershell
npm uninstall oxlint oxlint-tsgolint
```

Delete `.oxlintrc.json` if it exists.

### Step 2: Install TypeScript 6.0

```powershell
npm install -D typescript@~6.0.0
```

`~6.0.0` means "any 6.0.x version" (6.0.1, 6.0.2 ...), but not 6.1 or 7.

### Step 3: Install ESLint and plugins

```powershell
npm install -D eslint @eslint/js typescript-eslint eslint-plugin-playwright
```

`-D` saves them as **devDependencies** (tools used during development, not by the app itself).

### Step 4: Verify the installation

```powershell
npm ls typescript eslint @eslint/js typescript-eslint eslint-plugin-playwright
```

Expected: `typescript@6.0.x`, and a version number for every package (no `(empty)` and no `ERR`).

---

## 4. Configuration files

### 4.1 `eslint.config.mjs` (project root, next to `package.json`)

```js
// eslint.config.mjs
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default defineConfig(
  // folders ESLint should skip
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/'] },

  // recommended rule sets
  js.configs.recommended,
  tseslint.configs.recommended,

  // type-aware rules for all TypeScript files (tests, pages, utils)
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,                 // use tsconfig.json for type information
        tsconfigRootDir: import.meta.dirname, // project root folder
      },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error', // missing await
      '@typescript-eslint/await-thenable': 'error',       // await on a non-promise
    },
  },

  // Playwright rules for test files only
  {
    files: ['tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
  },
);
```

Notes:
- The file name must be exactly `eslint.config.mjs`. Since ESLint 9, the old `.eslintrc` files are not read.
- `import.meta.dirname` needs Node.js 20.11 or newer (`node -v`). On older Node, replace it with `process.cwd()`.

### 4.2 `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "types": ["node"],
    "ignoreDeprecations": "6.0"
  },
  "include": ["**/*.ts"]
}
```

`"ignoreDeprecations": "6.0"` stops TypeScript 6 from complaining about older settings, such as the default module resolution used with `"module": "commonjs"`.

### 4.3 `package.json` scripts (optional, for shorter commands)

```json
"scripts": {
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "typecheck": "tsc --noEmit"
}
```

---

## 5. Daily commands

| Command | Purpose |
|---|---|
| `npx eslint .` | Check the whole project |
| `npx eslint tests` | Check only the `tests` folder |
| `npx eslint pages` | Check only the page objects |
| `npx eslint tests/test02LocalApplication.spec.ts` | Check one file |
| `npx eslint . --fix` | Auto-fix what can be fixed (adds missing `await` on Playwright calls) |
| `npx tsc --noEmit` | Check TypeScript type errors (does not catch missing `await`) |
| `npm run lint` / `npm run lint:fix` / `npm run typecheck` | Same as above, using the `package.json` scripts |

Recommended before running tests:

```powershell
npx tsc --noEmit; npx eslint .
npx playwright test
```

### Reading the output

```
C:\practice-playwright-POM-framework\tests\test02LocalApplication.spec.ts
  8:5  error  Promises must be awaited, end with a call to .catch, ...  @typescript-eslint/no-floating-promises
  8:5  error  Unexpected use of 'locator.click' without 'await'          playwright/missing-playwright-await

✖ 2 problems (2 errors, 0 warnings)
```

- `8:5`: line 8, column 5
- `error`: the severity
- The message, then the rule name at the end
- **No output** means no problems found

---

## 6. Check that the setup works

1. Open `tests/test02LocalApplication.spec.ts`.
2. Remove `await` from one line, for example `page.locator('#navLogin').click();`.
3. Run `npx eslint tests/test02LocalApplication.spec.ts`.
4. You should see the `no-floating-promises` and `missing-playwright-await` errors on that line.
5. Put the `await` back and run the command again. There should be no output.

---

## 7. See errors while typing (VS Code)

1. Open Extensions (`Ctrl+Shift+X`).
2. Install **ESLint** by Microsoft (ID: `dbaeumer.vscode-eslint`).
3. Reload VS Code (`Ctrl+Shift+P` → **Developer: Reload Window**).

Missing `await`s now show a red underline, and they are listed in the **Problems** tab.

---

## 8. Troubleshooting (errors we hit during setup)

| Error | Cause | Fix |
|---|---|---|
| `ESLint couldn't find an eslint.config.* file` | No config file in the project root | Create `eslint.config.mjs` next to `package.json` (section 4.1) |
| `Cannot find package '@eslint/js' imported from ...eslint.config.mjs` | Packages not installed in the project | Run Step 3, then verify with Step 4 |
| `npm error ERESOLVE unable to resolve dependency tree` ... `peer typescript@">=4.8.4 <6.1.0" from typescript-eslint` | Project uses TypeScript 7, which typescript-eslint does not support yet | Install TypeScript 6.0 (Step 2), then Step 3 again. **Do not** use `--force` or `--legacy-peer-deps`: ESLint crashes at run time |
| `Error: page.waitForTimeout: Test ended.` (when running tests) | Missing `await` in the test | Add `await` to every Playwright call. Run `npx eslint . --fix` |
| TypeScript 6 deprecation error from `npx tsc --noEmit` | Old setting in `tsconfig.json` | Add `"ignoreDeprecations": "6.0"` in `compilerOptions` |
| `import.meta.dirname` is undefined | Node.js older than 20.11 | Update Node.js, or use `process.cwd()` |
| VS Code shows no red underline | Extension missing or not reloaded | Install the ESLint extension and reload the window (section 7) |

---

## 9. Moving back to TypeScript 7 later

When typescript-eslint adds TypeScript 7 support (check its release notes on typescript-eslint.io), upgrade with:

```powershell
npm install -D typescript@latest typescript-eslint@latest
```

Then remove `"ignoreDeprecations": "6.0"` from `tsconfig.json`, run `npx tsc --noEmit`, and update any settings TypeScript 7 reports as removed.

---

## 10. Good habits for Playwright tests

- Put `await` before every `page.*`, `locator.*` action and `expect(...)` assertion.
- Creating a locator does **not** need `await` (`const btn = page.locator('#btnLogin');`), but its actions do (`await btn.click();`).
- Prefer `await expect(...)` checks over `page.waitForTimeout(...)`, because Playwright waits automatically.
- In page objects, make action methods `async` and `await` the Playwright calls inside them. Also `await` those methods in your tests.
- Run `npx eslint .` before committing code.
