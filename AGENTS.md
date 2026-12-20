<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Kodyx)

- Stack: TanStack Start (not Next.js, which this platform cannot host), TypeScript strict, Tailwind v4, Framer Motion, Lucide, Zustand.
- Folders: `src/features/<feature>/` holds page sections, `src/components/` shared UI (`effects/`, `layout/`), `src/lib/` logic and Zustand stores (`lib/stores/`), `src/content/` data and copy. Why: route files stay thin.
- All user-facing copy lives in `src/content/locales/` and is read with `useT()` / `getDictionary()`; `en.ts` must satisfy the `Dictionary` type from `ru.ts`. Why: Russian now, English later without touching components.
- Motion goes through Framer Motion under the root `MotionConfig reducedMotion="user"`; pointer effects (tilt, magnetic) also check `useReducedMotion()`. Why: prefers-reduced-motion must be honoured.
- Theme is a `dark` class on `<html>` (dark by default), set before paint by `themeInitScript`. Why: no flash of the wrong theme with SSR.
