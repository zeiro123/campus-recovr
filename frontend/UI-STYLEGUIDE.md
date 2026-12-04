# Campus RecovR — UI Style Guide (light + dark, professional)

Single source of truth for the interface. Every screen follows it.

## 1. Design tokens (`tailwind.config.js` + `src/index.css`)

Colours resolve through CSS variables, so one class name works in both themes.

| Token | Use |
|---|---|
| `bg-canvas` | Page background. Set once on `body`, never on sections. |
| `bg-surface`, `bg-surface-2/3/4` | Cards, inputs, hover fills, strongest fills. |
| `border-line`, `border-line-strong` | Hairlines and emphasised borders. |
| `text-ink` / `text-ink-dim` / `text-ink-mute` | Headings / body / meta. All pass 4.5:1 in both themes. |
| `text-accent`, `bg-accent` | The one accent. Links, active states, primary emphasis. |
| `text-accent-ink` | Text and icons sitting on an accent fill. Do not use `text-white`. |
| `text-canvas` | Text sitting on an ink fill (primary buttons, logo tile). |
| `text-ok` / `warn` / `bad` | Verified or resolved / pending / lost or error. |

Theme is switched by `.dark` on `<html>`; `components/theme/ThemeToggle.tsx` owns
it and persists the choice. Never hardcode a hex in a component.

## 2. Component classes (`src/index.css`)

- **Buttons** — `.btn` plus `.btn-primary` (solid ink, the one main action), `.btn-brand` (accent fill, hero only), `.btn-outline`, `.btn-ghost`, `.btn-danger`. Sizes `.btn-sm`, `.btn-lg`.
- **Surfaces** — `.card` (1px hairline + soft shadow), `.card-hover` (border and shadow only, no translation).
- **Forms** — `.field` (white, visible border, blue focus ring), `.field-label`, `.field-error`.
- **Badges** — `.badge` + `.badge-ok` / `danger` / `warn` / `accent` / `neutral`.
- **Headings** — `.eyebrow` (muted, not accent), `.section-title`, `.section-sub`, `.section-head` (left aligned with a hairline under it), `.link-accent`.
- **Loading** — `.skeleton`.

## 3. Hard rules

1. **One accent.** Blue is for interactive and active states. Status colours are semantic only. No third brand hue.
2. **No gradients** except a photo scrim where text sits over an image. No gradient logos, no gradient buttons, no gradient headlines.
3. **No emoji icons.** `react-icons` only, one weight per context, sized 12–16px inline.
4. **One primary action per screen.** Secondary actions are outline or ghost. A nav CTA must never out-shout the page CTA.
5. **No hover scale.** Cards lift with border and shadow; buttons change fill.
6. **Radii**: cards `rounded-xl`, controls `rounded-lg`, small chips `rounded-md`. Nothing `rounded-3xl`.
7. **Section rhythm**: `py-14 lg:py-20`, inner `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`.
8. **Section headers** are left aligned (`section-head`), with the count or a "view all" link on the right — never centred above a left-aligned grid.
9. **Cards that navigate are links.** No per-card "View details" button repeated in a grid.
10. **Status is shown only when it differs from the default.** An "Available" badge on every card is noise.
11. **Tables**: `text-[11px] uppercase tracking-wider text-ink-mute` heads, `text-sm text-ink-dim` cells, `border-line` rows, wrapped in `.card overflow-hidden`.
12. **Flowbite overlays** (Modal, Dropdown) get `className="border border-line bg-surface shadow-pop"`.

## 4. Constraints

- **Do not change behaviour**: no edits to data fetching, Redux hooks, form `register` names, validation, IDs, navigation targets or handlers. Class names, JSX structure for styling, and icon imports only.
- Keep every feature reachable (filters, pagination, modals, demo logins).
- Run `npm run build` in `frontend/` before finishing.
