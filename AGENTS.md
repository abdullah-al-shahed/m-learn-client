# Mamun's Learning Academy: client

Website for a coaching teacher ("Mamun Sir"): public pages, student area, admin panel.
Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4. There is NO `src/` folder: `app/`, `components/`, `lib/` are in the project root. Import alias `@/*` maps to the project root.
The API server is a separate project (plain JS Express).

## Commands
- `npm run dev`, `npm run build`, `npm run lint`. After a change, `npm run build` must pass.

## React Compiler rules (the build enforces them)
- Never call `Date.now()`, `new Date()` without arguments, or `Math.random()` inside a component or hook body. Put them in a small module-level helper function, for example `function currentTime() { return Date.now(); }`, and call that.
- Do not call `setState` synchronously inside the body of a `useEffect`. Set state after an `await`, or inside a timer or event callback.
- Do not use `useSearchParams`. Read `new URLSearchParams(window.location.search)` inside an effect or handler.
- Do not enable `cacheComponents` in `next.config.ts`.

## Talking to the server
- `api<T>(path, { method, body, auth })` from `lib/api.ts`. It throws `ApiError` (use `err instanceof ApiError ? err.message : "Something went wrong"`). The token is stored in `localStorage` under `mla_token`.
- `useAuth()` from `components/AuthProvider` gives `{ user, loading, signIn, signUp, signOut }`.
- Server base URL is `NEXT_PUBLIC_API_URL`. Types shared with the API live in `lib/types.ts`.

## UI conventions
- Mobile-first and polished: many students use phones. Smooth, modern, friendly.
- Tailwind tokens: `brand-50/100/600/800/900`, `accent-400/500`, `ink`, `muted`, `line`, `canvas`, `success`, `danger`. Helper classes: `.btn .btn-primary .btn-accent .btn-outline .card .input`, animation `animate-fade-up`.
- Existing components to reuse: `Field`, `Spinner`, `PasswordInput`, `Navbar`, `Footer`, `AdminShell`, `CourseCard`.
- Toasts with `sonner` (`toast.success`, `toast.error`). Icons from `lucide-react` (use only long-standing icons; draw brand logos as inline SVG).
- Every page that loads data must have: a skeleton while loading (`animate-pulse`), an error card with a "Try again" button (the `retryKey` state pattern used in existing pages), and an empty state.
- Admin pages live in `app/admin/` and use the shared layout. Student pages redirect to `/sign-in?next=<path>` when not signed in.
- Dates are shown in Bangladesh time with helpers from `lib/format.ts`.
- Admin pages are English. Public and student-facing pages use Bengali text kept in `lib/text.ts` (import `text`). Never hard-code Bengali strings in components. If a string is missing, add it to the right group in `lib/text.ts` in Bengali. Bengali is rendered with the Hind Siliguri font.
- Bengali text: never write Bengali through a shell echo/heredoc/PowerShell pipeline. Use the normal file-edit tool or a Node script with fs.writeFileSync(path, content, 'utf8'). After every edit that adds Bengali text run `npm run check:text`. If the edit tool turns Bengali into '?', write the strings with \uXXXX escapes instead. The build fails when damaged text is found.
- Keep changes small and focused. Do not edit unrelated files. Do not run `git commit`; the human commits.