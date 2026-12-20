# CINOVERSE Design Pattern: Cinema Archive

Reading this as: film catalogue and CRUD app for students and film viewers, in a cinema-archive dark editorial style, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

The app is implemented with Material UI only (theme, components, `sx`), with no separate stylesheet and no added dependency. The catalogue is the main surface: typographic poster tiles built from real film data replace the old admin table.

## Concept and reasons

- **Dark screening-room canvas.** A movie catalogue is a media-first product, so the page uses low-luminance neutral surfaces (`#0E1014` canvas, `#161A21` surface, `#1B2028` poster tiles) and lets the film titles lead. Dark here is a cinema metaphor, not an automatic tech-theme choice.
- **One accent.** Projector vermilion (`#E86B4A`) marks active navigation, primary actions, focus, and poster hover. Warm ivory (`#F2EFE9`) carries text instead of pure white; muted grey (`#A6ADB8`) carries metadata. Semantic red and green are reserved for error and success notices. This avoids a cloned streaming-service palette and avoids a second decorative accent.
- **Typography does the poster work.** The API has no poster artwork, so each poster tile is intentionally typographic: film code in mono, title in heavy Archivo, genre and runtime at the bottom. No fake images, fake ratings, or invented poster art are added.
- **Borders over shadows.** Shell and content surfaces use `1px` borders and flat fills; there are no gradients, glass blur, or decorative stripes. Hierarchy stays clear while the poster grid remains the focal point.
- **Calm motion.** Only a `160ms` border-color transition on poster hover is used. No scroll reveals, loops, or decorative animation; browsing a catalogue should stay fast and quiet.

## Theme tokens (`src/theme.js`)

| Token | Value | Use |
|---|---|---|
| `background.default` | `#0E1014` | Page canvas |
| `background.paper` | `#161A21` | Cards, forms, menus, detail surface |
| Shell | `#111419` | Sidebar and top bar |
| Poster surface | `#1B2028` | Typographic poster tiles and detail labels |
| Input surface | `#101318` | Outlined input fill |
| `divider` | `#2B313C` | Hairline borders and dividers |
| Interactive border | `#6B7584` | Input outlines and neutral outlined buttons |
| Active navigation surface | `#23262A` | Active sidebar item background |
| `text.primary` | `#F2EFE9` | Titles and primary copy |
| `text.secondary` | `#A6ADB8` | Metadata, labels, helper text |
| Placeholder | `#8791A0` | Input placeholders |
| `primary.main` / `primary.contrastText` | `#E86B4A` / `#160D0A` | Accent actions and dark button text |
| `primary.light` | `#F58E74` | Keyboard focus ring and focused input outline |
| `error.main` | `#FF8A80` | Destructive action label, errors |
| `success.main` | `#7CDD9A` | Success notice |

Measured contrast ratios (WCAG AA): ivory on canvas `16.59:1`; muted grey on surface `7.72:1`; accent on surface `5.51:1`; dark button text on accent `6.05:1`; interactive border on surface `3.74:1`; error on surface `7.64:1`; active accent on `#23262A` `4.80:1`; placeholder on input `5.84:1`.

## Typography

- Sans: `"Archivo Variable", "Archivo", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, self-hosted from `@fontsource-variable/archivo`. Reason: editorial grotesque with film-poster character and full 100-900 weights.
- Mono: `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`, self-hosted from `@fontsource/ibm-plex-mono` (400/500). Reason: stable-width identifiers keep NPM, roles, and film codes scannable.
- Page titles: `28-34px` on the catalogue, `26-32px` on detail and form pages, weight `700`, tight tracking (`-0.03em`).
- Poster titles: weight `700`, `line-height: 1.06`, tight tracking; genre/runtime `11-13px`.
- Body and metadata: `12-14px`; no uppercase micro-labels with wide tracking.
- Identity: `M. Rizki Algipari` and `NPM 2428240069` stay visible in the top bar on every page; the sidebar footer repeats both.

## Layout

- **Shell (`components/Layout.jsx`):** permanent MUI `Drawer` (`240px`) on `md+` and temporary drawer (`280px`) below `900px`; both use `#111419` with a divider border. The top bar is a solid sticky `64px` surface; no blur or shadow.
- **Top bar:** page title on the left; identity, role, auth controls, and `NPM 2428240069` on the right. Below `sm` the compact NPM remains visible and the page title hides below `360px`.
- **Content column:** max width `1200px`, padding `16px` mobile / `32px` desktop, vertical padding `20px` mobile / `32px` desktop. Below `900px` every control keeps a `44px` minimum target.
- **Catalogue (`pages/HomePage.jsx`):** page header with `Tambah Film` for authenticated users; outlined filter bar (`Genre`, `Filter`, `Urutkan`); responsive poster grid of 2 columns below `sm`, 3 columns at `sm`, 4 columns at `lg`. Each card is a typographic `FilmPoster` link, real studio and year metadata, and `Detail` plus authenticated `Edit` actions. Pagination keeps the existing API behavior and summary.
- **Detail (`pages/FilmDetailPage.jsx`):** stacked on small screens and a `320px` poster plus metadata panel at `lg+`. All fields remain visible (`Kode Film`, `Judul`, `Genre`, `Durasi`, `Sutradara`, `Tahun Produksi`, `Studio`); `Edit` is shown to authenticated users and `Hapus` is admin-only with the existing confirmation dialog.
- **Auth and forms:** centered outlined papers at `440px`, `560px`, and `780px` max widths; existing labels, nested `produksi` and `alamat` state, validation messages, and API calls are unchanged. Submit buttons use full width on narrow screens.

## Components and states

- **Buttons:** contained primary uses accent with dark contrast text; outlined neutral uses `#6B7584` border; destructive `Hapus` is outlined error; `disableElevation` is global.
- **Inputs:** dark outlined fields with `8px` radius and `#101318` fill; rest border `#6B7584`, hover `#A6ADB8`, focus `2px #F58E74`, error `#FF8A80`; inline helper errors.
- **Poster tiles (`components/FilmPoster.jsx`):** shared between the catalogue and detail page; uses only real `kodeFilm`, `judul`, `genre`, `durasiMenit`, and wrapped content. The detail poster is marked decorative because the same title and metadata appear in the definition list.
- **Loading / empty / error:** loading papers use `role="status"` with a spinner and text; empty states name the cause and offer a real `Tampilkan semua film` action when a genre filter is active; error alerts name the server problem and next step.
- **Keyboard focus:** global `2px #F58E74` outline with `2px` offset on links, buttons, and controls; MUI inputs use the focused notch instead so the outline does not double up. `aria-label` on repeated `Detail` and `Edit` card links includes the film title.
- **No horizontal overflow:** poster grid uses `minmax(0, 1fr)` tracks, text wraps with `overflow-wrap: anywhere`, and metadata rows use fixed label plus flexible value tracks.

## Files

- `src/theme.js`: palette, typography, global focus and component overrides.
- `src/components/Layout.jsx`: shell, navigation, identity, auth controls.
- `src/components/FilmPoster.jsx`: typographic poster tile.
- `src/pages/HomePage.jsx`: catalogue, filters, states, pagination.
- `src/pages/FilmDetailPage.jsx`: detail layout and actions.
- `src/components/FilmForm.jsx`, `src/pages/FilmCreatePage.jsx`, `src/pages/FilmEditPage.jsx`, `src/pages/LoginPage.jsx`, `src/pages/RegisterPage.jsx`: forms and auth surfaces.
