# Starting a new project from this template

ArchitectUI ships with ~150 demo pages so you can see every component in context. When you start a real project, you want the shell — header, sidebar, footer, theme system, persistence, error boundary, CI — without the demos.

This guide explains exactly what to keep, what to delete, and the four edits you need to make afterwards.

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
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    <ToastContainer />
  </Fragment>
);

export default AppMain;
```

### 2. `src/Layout/AppNav/NavItems.jsx` — swap the sidebar menu

The sidebar navigation entries are defined here as a plain JS array. Replace the demo entries with your own — the shape is documented in the file header.

### 3. `src/Layout/AppHeader/Components/UserBox.jsx` — edit the user-box dropdown

The avatar, name and menu entries in the user dropdown are demo content written straight into this file. Replace them with your signed-in user and your own links.

### 4. `src/index.jsx` — mount your own shell

`src/index.jsx` imports `Main` from `src/DemoPages/Main`, which puts the header, sidebar, content area and footer together. Copy `src/DemoPages/Main/index.jsx` to `src/App.jsx` before you delete the demos (its imports then start with `./` instead of `../../`), and import that file instead.

## Things to verify after trimming

```bash
npm run lint       # 0 errors expected
npm run build      # should finish in ~3–4 s
npm test -- --run  # unit tests still green (Redux + error boundary + persist layer)
```

The 24-route Playwright smoke test (`npm run test:e2e`) will fail after you delete `DemoPages/` because the routes no longer exist. Either delete `e2e/routes.spec.js` and replace it with tests for your own routes, or update the `routes` array at the top of the file to point at your new paths.

## Where `src/Layout/*` still knows about demos

The layout shell is almost entirely framework, but a few places still hold demo content for decoration:

- **`src/Layout/AppMain/PageTitle.jsx`** and siblings — these are the dashboard page headers with icon / subheading. The breadcrumb text is hard-coded per page type. They're generic enough to keep; change the text to match your app.
- **`src/Layout/AppHeader/Components/UserBox.jsx`** — ships with a demo avatar, name and menu. See item 3 above.
- **`src/Layout/AppFooter/Components/`** — the footer dots and mega menu show demo messages, timeline and links.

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

- [ ] Copy `src/DemoPages/Main/index.jsx` to `src/App.jsx`, import it in `src/index.jsx`
- [ ] `rm -rf src/DemoPages`
- [ ] Replace `src/Layout/AppMain/index.jsx` routes with your own
- [ ] Replace `src/Layout/AppNav/NavItems.jsx` menu with your own
- [ ] Replace the demo content in `src/Layout/AppHeader/Components/UserBox.jsx`
- [ ] Replace or delete `e2e/routes.spec.js` for your routes
- [ ] `npm run lint && npm run build` pass
- [ ] Swap `public/favicon.ico` and `index.html` `<title>` / `<meta description>` for your brand

You're done. The template's reliability floor (CI, ErrorBoundary, persistence, dark mode, accessibility basics) carries over unchanged.
