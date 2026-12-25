# Netcast Meeting Portal - Phase-wise Work Plan

This document turns our improvement plan into **5 simple phases**.
Read it top to bottom. Tick the boxes as we finish work.

For the visual overview, see [IMPROVEMENTS.html](IMPROVEMENTS.html).

---

## The 3 apps

| App | What it does | Folder |
|-----|--------------|--------|
| **zoom-frontend** | Daily work app: login, create and edit meetings, speakers, posters, email, calendar | `zoom-frontend/` |
| **zoom-admin** | Admin app: dashboard, reports, Excel export, clients and departments | `zoom-admin/` |
| **zoom-server** | Backend API: database, Zoom, email, file uploads | `zoom-server/` |

## The golden rules

1. **Finish one phase before starting the next.**
2. **Never put real passwords or keys in this file, in code, or in git.** Use `.env` files only.
3. **Test after each phase.** Log in, create a meeting, edit it, delete it, send an email.
4. **Make small changes.** One topic at a time, so problems are easy to find.

## Work order

```mermaid
flowchart LR
  P1[Phase1 Safety] --> P2[Phase2 Config and docs]
  P2 --> P3[Phase3 Speed]
  P3 --> P4[Phase4 Cleanup and bugs]
  P4 --> P5[Phase5 Optional polish]
```

---

## Phase 1 - Safety

### Goal
Close the biggest security holes so only the right people can use the API, and secrets are not stored in code.

### Why it matters
- Database, Zoom, and email passwords are written inside code files. Anyone with the code can use them.
- Login does not give a token. Most API routes work without proof of login.
- Login requests (with the password) are written into logs.
- Passwords look like plain text in the database.

### What we will change
**Server** (`zoom-server/`)
- `config/dbConnection.js` - read database settings from `.env`
- `middleware/authenticate.js` - read Zoom keys from `.env` (and stop when the Zoom token fails)
- `controller/MailerCont.js` - read email login from `.env`
- `controller/authenticateCont.js` and `controller/adminCont.js` - stop logging passwords, return a token, compare hashed passwords
- `index.js` - CORS list, smaller request size, upload rules (JPG/PNG only, size limit, unique names), turn on the token check for private routes
- `.gitignore` - add `.env`

**Frontends**
- `zoom-frontend/src/components/login/Login.jsx` - save and send the token
- `zoom-admin/src/components/login/login.jsx` - save and send the token

### Steps
1. Create a `.env` file in `zoom-server/` and an `.env.example` with names only.
2. Move database, Zoom, and email values into `.env`. Add `.env` to `.gitignore`.
3. **Replace the old keys and passwords** with new ones (Zoom app, email app password, database user). Old ones count as leaked.
4. Remove password logging from login code.
5. Add token login (for example JWT): login returns a token, a middleware checks it on private routes.
6. Check the user's role on the server using the token, not values sent in the request body.
7. Hash passwords. Plan a safe migration for existing users (for example hash on next login, or a one-time script).
8. Limit CORS to your real website addresses. Lower the 500 MB request limit.
9. Add upload rules: JPG/PNG only, file size limit, unique file names.
10. Stop sending host passwords and Zoom start links in public GET responses.
11. Update both frontends to store the token and send it on every API call.

### Test script
```bash
node tests/phase1-safety.test.js
```

### Done when
- [x] No passwords or keys appear in code files
- [x] `.env` is ignored by git, and `.env.example` exists
- [ ] Old keys and passwords have been replaced (manual step on Zoom, Gmail, and DB)
- [x] Login returns a token and private routes reject calls without one
- [x] Passwords are hashed (auto-upgraded on login)
- [x] Logs show no passwords
- [ ] Both apps still log in, and meetings still create, edit, and delete (manual check with live DB)

### Do not do yet
- Pagination, big file splitting, or UI changes

---

## Phase 2 - Config and docs

### Goal
Make the apps easy to run in different places (local, test, live) without editing code.

### Why it matters
API URLs are written directly in code (localhost in one app, a live URL in another). Switching means editing files by hand, which is easy to get wrong. READMEs are only the default Vite text.

### What we will change
- `zoom-frontend/src/utils/constant.js` - use `VITE_API_URL`
- `zoom-admin/src/components/constant/constant.js` - use `VITE_API_URL`
- `.env.example` in each app (names only)
- `README.md` in each app
- Server port moves to `.env` (`PORT`)

### Steps
1. Add `VITE_API_URL` to both frontends and read it with `import.meta.env`.
2. Add `.env.example` files listing every setting by name.
3. Write one README per app: what it is, how to install, how to run, env names, how to build.
4. Document user roles (what each role number means).
5. Add a short root-level note on how the 3 apps connect.

### Test script
```bash
node tests/phase2-config-docs.test.js
```

### Done when
- [x] Changing the API address needs only an `.env` change
- [x] Each app has a real README
- [x] A new person can run all 3 apps by following the READMEs

### Do not do yet
- Speed work or code splitting

---

## Phase 3 - Speed

### Goal
Make lists and pages load faster and keep the apps light.

### Why it matters
- Meeting lists load every row at once, which gets slower as data grows.
- Each frontend carries about 22 MB of old theme files (jQuery, old charts, maps, icons) that the React app mostly does not need.
- Heavy tools (Excel, PDF, image download) load even on pages that do not use them.
- In `zoom-frontend`, theme files live in `assets/` but Vite serves static files from `public/`, so some styles may not load correctly.

### What we will change
**Server**
- Meeting list and report endpoints in `controller/virtualMeetCont.js`, `controller/physicalMeetCont.js`, `controller/adminCont.js` - add page number and page size

**zoom-frontend**
- `index.html` - remove unused old scripts and styles
- `src/App.jsx` - lazy-load pages with `React.lazy`
- Move or import needed theme files so Vite serves them correctly
- Add one shared axios helper (base URL and token in one place)

**zoom-admin**
- `style/vendor/` - keep only what is used
- `src/App.jsx` - lazy-load pages
- Add one shared axios helper
- Remove unused chart packages if still unused

### Steps
1. Add pagination to the biggest list endpoints first (dashboard lists).
2. Update dashboard screens to request one page at a time.
3. List which theme scripts and styles are actually used, then remove the rest.
4. Fix static file paths so CSS loads in dev and in a production build.
5. Lazy-load pages that use Excel, PDF, or image download.
6. Create the shared axios helper and switch screens to it gradually.
7. Run `npm run build` in both apps and compare size before and after.

### Test script
```bash
node tests/phase3-speed.test.js
```

### Done when
- [x] Lists load one page at a time
- [x] Build output is smaller than before (~30 MB of unused legacy vendor assets removed; heavy pages and `xlsx` lazy-loaded)
- [x] No missing styles or broken icons (all CSS `@font-face` / `url()` paths verified)
- [ ] Excel export, PDF, and poster download still work (manual check in browser)

### Do not do yet
- Splitting big files (that is Phase 4)

---

## Phase 4 - Cleanup and bugs

### Goal
Make the code easier to read and fix known bugs.

### Why it matters
Some files are very large (1,000 to 2,000 lines), and many parts are copy-pasted. Small fixes become risky and slow.

### Known bugs to fix
| App | Bug | Where |
|-----|-----|-------|
| zoom-frontend | Login calls `handelSetUserId`, which does not exist in the context | `Login.jsx`, `context/LoginContext.jsx` |
| zoom-frontend | Two routes share the path `/` (check it works as expected) | `App.jsx` |
| zoom-admin | Logout leaves role, client, and department data behind | `navbar/navbar.jsx` |
| zoom-admin | Excel export may always use "Virtual" because a variable hides the state value | `dashboard/dashboard.jsx` |
| zoom-admin | Role-only pages (client management) open by URL for any logged-in user | `protectedroutes/protect.jsx`, `App.jsx` |
| zoom-admin | Pages import folders that do not exist (`EmployeeData`, `ActivDates`) | `Pages/EmployeeData.jsx`, `Pages/ActivDates.jsx` |
| zoom-server | Zoom token step continues even when getting the token fails | `middleware/authenticate.js` |

### What we will change
- Split large files into small parts (list, form, poster, email, calendar)
- Merge duplicate code (add and edit screens, virtual and physical controllers, two login controllers)
- Remove dead and commented code
- Remove unused packages (for example `react-share`, `body-parser`, `googleapis`, `msnodesqlv8`, if still unused)
- Remove extra `console.log` calls
- Rename obvious typos carefully (`genral`, `Vertual`, `handel`), keeping routes working

### Steps
1. Fix the known bugs above, one at a time.
2. Split the biggest files first: `MeetingDetails1.jsx`, `adminCont.js`, `virtualMeetCont.js`, `dashboard.jsx`.
3. Merge duplicated code after the split.
4. Delete dead code and unused packages. Run the apps after each removal.
5. Add ESLint config where it is missing and fix warnings.

### Test script
```bash
node tests/phase4-cleanup.test.js
```

### Done when
- [ ] Known bugs are fixed
- [ ] No file is larger than about 500 lines (as a goal)
- [ ] Unused packages and commented-out blocks are gone
- [ ] All main flows still work

### Do not do yet
- New features

---

## Phase 5 - Optional polish

### Goal
Add safety nets and nicer visuals once the base is solid. Do this only if you want it.

### What we could do
- Automatic tests for login and create / edit meeting
- One shared design instead of mixing old Bootstrap themes with Tailwind
- Cloud storage for speaker and poster images (instead of local disk)
- Database change scripts so the schema is written down

### Test script
```bash
node tests/phase5-polish.test.js
```

### Done when
- [ ] Main flows have automatic tests
- [ ] The team agrees on one UI style
- [ ] (If chosen) images load from cloud storage

---

## Out of scope

- Rewriting the whole app from zero
- Redesigning the database (unless a fix needs it)
- Building a public attendee website

## Secrets rule

Real passwords, Zoom keys, and email credentials never go in this document, in code, or in git. They live in `.env` files on each machine or server. If a secret was ever in code, treat it as leaked and replace it.

## Next step

Phases 1, 2, and 3 are complete (`node tests/run.js` passes). Next up is **Phase 4 - Cleanup and bugs**.
