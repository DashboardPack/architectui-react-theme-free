# Starting a new project from this template

ArchitectUI ships with 70 demo pages so you can see every component in context. When you start a real project, you want the shell — header, sidebar, footer, theme system, persistence, error boundary, CI — without the demos.

This guide explains exactly what to keep, what to delete, and the edits you need to make afterwards.

## TL;DR

```bash
cp src/DemoPages/Main/index.jsx src/App.jsx   # the shell; fix its import paths afterwards
rm -rf src/DemoPages
# Then: edit src/index.jsx, src/Layout/AppMain/index.jsx, src/Layout/AppNav/NavItems.jsx
# and src/Layout/AppHeader/Components/UserBox.jsx.
```

Everything else is framework and is safe to keep.

## What each top-level folder does

| Folder               | Keep? | Purpose                                                             |
| -------------------- | ----- | ------------------------------------------------------------------- |
| `src/Layout/`        | ✅    | App shell (header, sidebar, footer, theme panel). **Keep.**         |
| `src/reducers/`      | ✅    | Redux `ThemeOptions` slice.                                         |
| `src/config/`        | ✅    | Store setup + localStorage persistence helper.                      |
| `src/hooks/`         | ✅    | `useDarkModeSync`, `useInView`, any project hooks.                  |
| `src/components/`    | ✅    | Shared components (`ErrorBoundary`, `Loader`, `CircleProgress`).    |
| `src/utils/`         | ✅    | `TransitionWrapper`, `TabsWrapper`, `LoadingOverlay`.               |
| `src/assets/`        | ✅    | SCSS entry, themes, icon fonts, images.                             |
| `src/index.jsx`      | ✅    | App entry — mounts `<ErrorBoundary>`, `<Provider>`, `<HashRouter>`. |
| `src/DemoPages/`     | ❌    | Every demo page and the route map that wires them. **Delete.**      |
| `public/fonts/`      | ✅    | Linearicons font files referenced from SCSS.                        |
| `public/favicon.ico` | ✅    | Replace with your own favicon.                                      |

## After `rm -rf src/DemoPages/`

Two files import from the folder you just deleted, and two more hold demo content. Go through them in this order:

### 1. `src/Layout/AppMain/index.jsx` — swap the route list

`AppMain` currently imports `demoRoutes` from `src/DemoPages/routes.jsx`. Replace it with your own routes:

```jsx
import { Fragment, Suspense, lazy } from 'react';
import { createPortal } from 'react-dom';
import { Routes, Route, Navigate } from 'react-router';
import { ToastContainer } from 'react-toastify';
import SuspenseFallback from './SuspenseFallback';

const Dashboard = lazy(() => import('../../pages/Dashboard'));
const Settings = lazy(() => import('../../pages/Settings'));

const lazyRoute = (Component) => (
  <Suspense fallback={<SuspenseFallback />}>
    <Component />
  </Suspense>
);

const AppMain = () => (
  <Fragment>
    <Routes>
      <Route path="/dashboard" element={lazyRoute(Dashboard)} />
      <Route path="/settings" element={lazyRoute(Settings)} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    {/* In <body>, so that notifications lie above the fixed header */}
    {createPortal(<ToastContainer />, document.body)}
  </Fragment>
);

export default AppMain;
```

### 2. `src/Layout/AppNav/NavItems.jsx` — swap the sidebar menu

The sidebar entries are defined here as plain arrays, one for each heading in `VerticalNavWrapper.jsx` next to it. Replace the demo entries with your own; the comment at the top of the file lists the fields. To rename or drop a heading, edit `VerticalNavWrapper.jsx`.

### 3. `src/Layout/AppHeader/Components/UserBox.jsx` — edit the user-box dropdown

The avatar, name and menu entries in the user dropdown are demo content written straight into this file. Replace them with your signed-in user and your own links.

### 4. `src/index.jsx` — mount your own shell

`src/index.jsx` imports `Main` from `src/DemoPages/Main`, which puts the header, sidebar, content area and footer together. Copy `src/DemoPages/Main/index.jsx` to `src/App.jsx` before you delete the demos (its imports then start with `./` instead of `../../`), and change **both** places in `src/index.jsx` that name the old file:

```jsx
import Main from './App';

// further down
import.meta.hot.accept('./App', (newModule) => {
```

If the second one still says `./DemoPages/Main`, the build works but the dev server shows an error.

## Things to verify after trimming

```bash
npm run lint       # 0 errors expected
npm run build      # should finish in ~3–4 s
npm test -- --run  # green, apart from the tests of the demo named below
```

These tests describe the demo and will fail once `DemoPages/` is gone:

- `tests/demo.test.jsx` tests single demo pages (the phone masks). Delete it.
- `tests/navigation.test.jsx` compares the menu, the README and the demo routes. Delete it, or point it at your own routes.
- `tests/source.test.js` looks for the demo sections in the check of the chart libraries. Remove that `describe` block, or the line that counts the sections.
- `e2e/routes.spec.js` (`npm run test:e2e`) opens 24 demo routes. Put your own pages in the `routes` array at the top of the file and delete everything after the loop that opens them.

## Where `src/Layout/*` still knows about demos

The layout shell is almost entirely framework, but a few places still hold demo content for decoration:

- **`src/Layout/AppMain/PageTitle.jsx`** and siblings — these are the dashboard page headers with icon / subheading. The breadcrumb text is hard-coded per page type. They're generic enough to keep; change the text to match your app.
- **`src/Layout/AppHeader/Components/UserBox.jsx`** — ships with a demo avatar, name and menu. See item 3 above.
- **`src/Layout/AppFooter/Components/`** — two ready-made pieces, `FooterDots` and `FooterMegaMenu`, with demo messages, a timeline and links. The footer does not use them; import them in `src/Layout/AppFooter/index.jsx` if you want them, or delete the folder.

Nothing in `src/Layout/` imports from `src/DemoPages/` except `AppMain/index.jsx`, so you can grep your codebase with `grep -r DemoPages src/` after the trim to confirm everything is gone.

## Keeping the theme features

The four reliability features added in v4.3.0 / v4.4.0 survive the trim automatically — they're all in `src/components/`, `src/config/`, or `src/hooks/`:

- **ErrorBoundary** wraps your app via `src/index.jsx`.
- **Theme persistence** (localStorage) runs from `src/config/configureStore.jsx`.
- **Dark mode sync** runs from `src/DemoPages/Main/index.jsx`, so it comes along when you copy that file to `src/App.jsx`.
- **Bootstrap 5.3 `data-bs-theme` toggle UI** is in `src/Layout/ThemeOptions/index.jsx`. If you don't want the configurator panel in production, render `<ThemeOptions />` conditionally (`{import.meta.env.DEV && <ThemeOptions />}`).

## Suggested structure after the trim

```
src/
├── Layout/                    # unchanged
├── components/                # unchanged
├── config/                    # unchanged
├── hooks/                     # unchanged
├── reducers/                  # add your app slices here
├── pages/                     # your app's actual pages
│   ├── Dashboard.jsx
│   ├── Settings.jsx
│   └── ...
├── App.jsx                    # replaces DemoPages/Main/index.jsx
├── index.jsx                  # imports ./App instead of ./DemoPages/Main
└── assets/                    # unchanged (drop themes you won't use)
```

## Minimum starter checklist

- [ ] Copy `src/DemoPages/Main/index.jsx` to `src/App.jsx`, change the import **and** the `import.meta.hot.accept()` line in `src/index.jsx`
- [ ] `rm -rf src/DemoPages`
- [ ] Replace `src/Layout/AppMain/index.jsx` routes with your own
- [ ] Replace `src/Layout/AppNav/NavItems.jsx` menu with your own
- [ ] Replace the demo content in `src/Layout/AppHeader/Components/UserBox.jsx`
- [ ] Delete `tests/demo.test.jsx` and `tests/navigation.test.jsx`, trim `tests/source.test.js` and `e2e/routes.spec.js`
- [ ] `npm run lint && npm run build` pass, and `npm start` opens without an error
- [ ] Swap `public/favicon.ico` and `index.html` `<title>` / `<meta description>` for your brand

You're done. The template's reliability floor (CI, ErrorBoundary, persistence, dark mode, accessibility basics) carries over unchanged.
