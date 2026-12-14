# 3D Library Finder — Complete Build Plan (v5)

**Goal:** A clean white-and-black website where dad types a book name (Malayalam or English), and the 3D shelf shows exactly which door, which shelf, and which position. Tap any shelf and it zooms in so only that shelf fills the screen, with the book highlighted, and the owner can add, edit and move books right there. Great on mobile (main use) and laptop.

**Status:** Logic reviewed twice. Library versions checked live on npm on **6 Dec 2026**.

### What changed in v5
- New Step 13 (keep the shelf true): putting away, "Not here?", "Found it here", last confirmed, voice, photo check. Reason: dad only opens the site when a book is missing or when shelving, and shelves cannot be changed (no stickers or NFC).

### What changed in v4
- Layout details added from the photo and rough drawing (Section 4b).
- Step 0 sizes are **estimates** for now. Steps 1 to 9 are done (see Section 13).

### What changed in v3
- **No login for now.** We build the whole site first. Login is added later in **Step 12**.
- A **login-ready seam** is built into every step: all edit buttons ask one hook, `useAccess().canEdit`. Adding login later means changing **one file** (`src/lib/access.ts`) plus the Firestore rules, not the whole app. See Section 9b.
- Temporary **expiring** Firestore rules while there is no login (safe default, explained in Section 9b).
- Phase 2 photo scan moved to **after login** (it costs money, so it must be protected).

### What changed in v2
- Tap a shelf = **zoom to that one shelf**, other parts fade out, books on it are shown, found book glows.
- **Add Book** button and a proper **Add / Edit form** inside the shelf view.
- Full **book fields** (language, name, author, type, publisher, year, volume, notes...).
- **Malayalam-first** design: fonts, search spelling in English letters, no 3D text (it breaks for Malayalam).
- **Design system:** white and black, clean fonts, performance targets.
- Browser **Back button** works (important on Android).
- Plan expanded from 10 to 12 steps, with new prompts.

---

## 1. The big idea in one minute

1. The shelf is **built from simple boxes in code** (not from the photo). Light, fast, works on cheap phones.
2. Every shelf board has an **ID** like `R1-S3` (right side, upper compartment, partition 3).
3. Every book is stored **inside its shelf**, in left-to-right order. Position = place in the list.
4. Search runs **in the browser** (3000 books is only a few hundred KB).
5. Two ways to find a book: **Search** (type) or **Tap the shelf** (browse).
6. Either way you end in the **Shelf View**: camera zooms to that one shelf, the door opens, books show as spines, the found book glows, and the books are also listed as a clean 2D strip below.
7. In Shelf View, the owner can **Add book**, edit, delete, move, reorder.
8. For now there is **no login**: anyone with the link can search, and edit buttons appear when Edit mode is switched on. Login comes later (Step 12), and the app is already prepared for it.

---

## 2. Stack (final) and versions

| Part | Choice | Version (6 Dec 2026) | Why |
|---|---|---|---|
| Framework | Next.js (App Router) | 16.5.0 | Easy Vercel deploy |
| UI | React | 19.3.1 | R3F v9 needs `>=19 <19.4` |
| 3D | three | 0.187.0 | Core 3D |
| 3D in React | @react-three/fiber | 9.8.2 | 3D as React components |
| 3D helpers | @react-three/drei | 10.7.9 | CameraControls, Html |
| Types | @types/three | 0.187.0 | Same as three |
| Search | fuse.js | 7.5.0 | Fuzzy search |
| State | zustand | 5.1.0 | Small store |
| Database (+ Auth later) | firebase | 13.4.0 | Firestore now, Auth added in Step 12. Free tier is enough |
| Forms | react-hook-form 7.93.0 + zod 4.6.7 + @hookform/resolvers 7.0.12 | | Professional, validated add/edit form |
| Reorder | @dnd-kit/core 6.3.1, @dnd-kit/sortable 10.0.0, @dnd-kit/utilities 3.2.2 | | Drag to reorder books on a shelf (touch friendly) |
| Toasts | sonner | 2.0.8 | "Book added" / "Undo" messages |
| Styling | Tailwind CSS | 4.3.5 | Fast, clean, mobile friendly |
| Fonts | `next/font/google`: **Inter** + **Noto Sans Malayalam** | | Self-hosted at build, fast, no layout jump |
| Tests | vitest | 5.1.2 | Test search + helpers |
| Hosting | Vercel + GitHub | free | Auto deploy |

**Version rules**
- Let `create-next-app` choose React, TypeScript and Tailwind. Do not upgrade them by hand.
- If install complains about peer dependencies, check React is inside `>=19 <19.4` first.
- Before starting, run `npm view <package> version` for the big ones. If something is much newer, tell Claude and we adjust.

**Not using (and why)**
- No Blender model of the shelf: boxes in code are easier to edit and much lighter.
- No service-worker PWA plugin: Next 16 uses Turbopack and these plugins can fight with it. Offline works through Firestore's offline cache + a web manifest (Step 9).
- No glass "transmission" material: heavy on phones. We use a plain transparent material.
- **No 3D text on spines:** Malayalam needs complex letter shaping, which common 3D text tools do not do properly. Titles are shown with normal HTML (see Section 7).

---

## 3. Logic review (problems found and fixed)

| # | Possible problem | Fix |
|---|---|---|
| 1 | One document per book makes insert/reorder painful. | Books are an **array inside the shelf document**. Position = index + 1. |
| 2 | "Left/right" confusion. | Always **as you face the shelf**. Shown on screen. |
| 3 | Shelf counts from the photo may be wrong. | **Step 0** physical count. Layout is one config file. |
| 4 | Real book widths differ, so slot number is approximate. | Shelf is exact, slot is "about". The 2D strip shows the true order. |
| 5 | Stripping accents can break Malayalam. | Only strip U+0300–U+036F (Latin). Malayalam never touched. |
| 6 | Glass transmission slow on phones. | Plain transparent material, `frameloop="demand"`. |
| 7 | Thousands of book meshes slow. | Book spines are drawn **only for the one selected shelf** (InstancedMesh). |
| 8 | No login means anyone with the link could change data. | Link kept private, temporary rules that **expire on a date**, size limit, JSON backup, and login added in Step 12. UI hiding is only convenience, **not** security. |
| 9 | (Only after login is added) works on localhost, fails live. | Add Vercel domain in Firebase Authorized domains (Step 12). |
| 10 | Old phone has no WebGL. | List view fallback, automatic. |
| 11 | Accidental data loss. | Export JSON, undo toast on delete, Firestore is the main copy. |
| 12 | 3D is hard for dad. | Home screen = big search box. 3D is helpful, never required. |
| 13 | R3F + Next SSR errors. | Load canvas with `dynamic(..., { ssr: false })`. |
| 14 | Plaques compartment has no books. | `display` type: shown in 3D, not a book location. |
| 15 | **Malayalam in 3D text** renders wrong. | No 3D text. Use HTML overlays + 2D shelf strip with proper fonts. |
| 16 | Dad types English letters for Malayalam books. | Each book has **`titleRoman`** (English-letter spelling) and `authorRoman`. Search checks both. Auto-suggested on save, editable. |
| 17 | Malayalam text has invisible joiner characters (ZWJ/ZWNJ) and old/new chillu forms, which break matching. | `norm()` removes `\u200c \u200d` and applies NFC before matching. |
| 18 | Firestore **rejects `undefined`** values. | Set `ignoreUndefinedProperties: true` and also clean objects before saving. |
| 19 | Two people edit the same shelf at once, one overwrites the other. | Add/edit/move use **Firestore transactions** (read, change, write). |
| 20 | Android **Back** button leaves the site when in zoomed shelf. | Sync view state to the URL (`?shelf=R1-S3&book=ab12cd`). Back goes shelf → overview. Also gives shareable links. |
| 21 | On phones the bottom sheet hides the zoomed shelf. | Camera target is **shifted** so the shelf sits in the visible top part (math in Step 4). |
| 22 | Same book added twice. | **Duplicate warning** on add: "Already in library at R1-S3 (3rd from left)". |
| 23 | Long form is painful when typing 200 books. | Short form first (language, name, author) + "More details" fold + **"Save & add next"** keeping language and category. |
| 24 | Multi-volume sets (like encyclopedia 1–11 in your photo). | `volume` field, and duplicate check ignores different volume numbers. |
| 25 | Mobile keyboard covers the form. | Form is a scrollable sheet, uses `100dvh`, focuses first field, buttons sticky at bottom above keyboard. |
| 26 | Adding login later forces rewriting every edit button. | All edit UI checks **one hook** `useAccess().canEdit` and all writes go through one `assertCanWrite()`. Login = swap the inside of those two. |
| 27 | Temporary open rules get forgotten and stay open forever. | Rules **expire on a fixed date**, a reminder is added to the calendar, and the site shows a small dev banner while auth mode is `off`. |
| 28 | Firestore rules cannot read `request.resource` on delete, so a wrong rule blocks deletes. | We never delete shelf documents. Removing a book is just an array update (a normal write), so it works. |
| 29 | The photo-scan API route could be abused by strangers and cost money. | Not built until login exists. |

---

## 4. Shelf layout (from your photo)

Stand facing the shelf.

```
+-------------------+-------------------+-------------------+
|  TL (top left)    |  TC (awards)      |  TR (top right)   |
+-------------------+-------------------+-------------------+
| L1  (2 doors)     |                   | R1  (2 doors)     |
+-------------------+  WINDOW + TABLE   +-------------------+
| L2  (2 doors)     |    (no books)     | R2  (2 doors)     |
+-------------------+-------------------+-------------------+
```

**ID rule:** `L1` = left side, upper compartment. `L1-S3` = third partition from the **top**. Each compartment has 2 front doors, and each partition runs the full width behind both. Both doors open together in 3D.

**From the photo (confirm in Step 0):** TL and TR 2 levels, TC display only, every side compartment 3 partitions.

### 4b. Structure and look (use in Step 3)
- Estimated size: 300 cm wide, 240 cm high, 35 cm deep. Side blocks 75 cm each, window gap 150 cm.
- Row heights from bottom: 90, 92, 58 cm. Top compartments 100 cm each, so they overhang the window.
- Top row has **sliding glass** panels. TL top level is empty, books sit on the lower level. TR holds a numbered volume set.
- TC has **three** items: oval award, rectangular wooden frame, oval award with two curved tusk-like sides.
- Side doors: white frame, glass middle, silver vertical handle near the centre of each door pair.
- Window: **brown striped blind** made of thin boxes (not a plain grey panel), white wall below.
- Overview also shows **decorative coloured book blocks** on every level (one InstancedMesh, colours like the photo),
  so it looks like the real shelf. The selected shelf still shows real spines in greys with amber for the found book.
  This replaces the "spines only for one shelf" rule for decoration only.
- Table and chair: left out so they do not block the lower shelves.

---

## 5. Data model (Malayalam first)

**Firestore collection `shelves`** (16 docs). Doc ID = shelf ID like `R1-S3`.

```ts
// src/lib/types.ts
export type Lang = "ml" | "en" | "other";

export const CATEGORIES = [
  "Novel", "Short stories", "Poetry", "Drama", "Biography / Autobiography",
  "History", "Politics", "Philosophy", "Religion", "Science", "Children",
  "Reference / Dictionary", "Magazine / Journal", "Textbook", "Travel",
  "Essays / Criticism", "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Book = {
  id: string;            // short random id
  title: string;         // REQUIRED, in original script (Malayalam or English)
  titleRoman?: string;   // English-letter spelling, used for search
  author?: string;
  authorRoman?: string;
  lang: Lang;            // REQUIRED
  category?: Category;   // "type" of the book
  publisher?: string;
  year?: number;
  volume?: string;       // "Vol 3", "Part 2"
  tags?: string[];
  note?: string;
  borrowedBy?: string;   // empty = in the library
  addedAt: number;
};

export type ShelfDoc = {
  unitId: string;        // "R1"
  shelfNo: number;       // 1 = top
  books: Book[];         // LEFT -> RIGHT as you face the shelf
  updatedAt: number;
};

export type SearchItem = {
  bookId: string; title: string; author?: string; lang: Lang;
  shelfId: string; index: number;      // position = index + 1
};
```

**Which fields are required?** Only **language** and **book name**. Everything else is optional so adding is fast.

**Layout config** lives in code: `src/lib/layout.ts` with `Unit` = `{ id, label, kind: "books" | "display", shelves, x, y, w, h, d }` in meters (from Step 0).

**Location sentence** (one function used everywhere):
`"{unit.label}, shelf {shelfNo} from top, about {index+1} from left"`.
Malayalam version of the sentence is a Phase 2 option (dad may prefer it).

**Search normalization (important):**
```ts
export const norm = (s: string) =>
  s.normalize("NFC")
   .replace(/[\u200c\u200d]/g, "")          // Malayalam joiners
   .toLowerCase()
   .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Latin accents only
   .normalize("NFC")
   .trim();
```
(NFD on Malayalam is safe here because Malayalam has no combining marks in that range, and we re-compose to NFC after. Claude should add a unit test to prove Malayalam text is unchanged.)

**Fuse.js:** keys `title`, `titleRoman`, `author`, `authorRoman`, `publisher`, `tags`. `threshold: 0.35`, `ignoreLocation: true`, `minMatchCharLength: 2`. Filters (language, category) are applied **before** Fuse.

**Romanize helper:** `romanize(ml: string)` simple Malayalam → English-letter map (ക → ka, etc.). Approximate on purpose. It pre-fills `titleRoman`; the owner can correct it. Fuzzy search covers spelling differences like "thakazhi" vs "thakazhy".

---

## 6. Design system (clean white and black)

**Look:** calm, lots of white space, thin lines, one highlight colour.

| Token | Value |
|---|---|
| Background | `#FFFFFF` |
| Surface (cards, sheets) | `#FAFAFA` |
| Border | `#E5E5E5` (1px) |
| Text | `#0A0A0A` |
| Muted text | `#6B6B6B` |
| **Highlight (only accent)** | `#FFB800` amber, used only for the found book, active shelf, primary focus ring |
| Danger | `#D92D20`, only for delete |
| Radius | 12px cards, 999px chips |
| Buttons | Primary = black bg + white text. Secondary = white + 1px border. Min height 48px (56px in dad mode) |
| Base font size | 18px |

**Fonts**
```ts
import { Inter, Noto_Sans_Malayalam } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const ml = Noto_Sans_Malayalam({ subsets: ["malayalam", "latin"], variable: "--font-ml", display: "swap" });
// CSS: font-family: var(--font-inter), var(--font-ml), system-ui, sans-serif;
// Malayalam letters automatically use the Malayalam font.
// :lang(ml) { line-height: 1.7 }  (Malayalam needs more line height or letters get clipped)
```
Claude must check the exact `next/font` options (weights) in the Next.js docs, then use only 400, 500, 600 weights.

**3D look:** light-grey room (`#F2F2F2`), white shelf with thin dark edges, **spines in neutral greys and blacks** (colour from book id), the found book in amber. Clean, minimal, no clutter.

**Optimization targets (checked in Step 9)**
- First screen (search) JS under about 200 KB gzipped, **3D code loads lazily** after the page is usable.
- Lighthouse mobile: Performance 85+, Accessibility 95+, Best Practices 95+.
- LCP under 2.5 s on mid-range phone with 4G.
- 60 fps while zooming on a mid-range phone. If not, lower `dpr`.
- Keep fonts to 2 families, 3 weights, `display: swap`.
- Only spines of one shelf are drawn. Other units fade (just a material opacity change).
- `frameloop="demand"`: no frames when nothing moves (saves battery).
- Accessibility: keyboard works everywhere, focus trap in sheets, visible focus ring, labels on all inputs, `prefers-reduced-motion` respected.

---

## 7. Screens and interaction flow

**Layout:** phone portrait = 3D scene on top (about 55% height) + bottom sheet. Laptop (1024px and wider) = scene on left, side panel (about 420px) on right.

**View states** (stored in zustand and mirrored to the URL):
```
overview ──tap shelf / tap search result──▶ shelf ──tap "Add book"──▶ add form
   ▲                                          │ tap spine / list row ──▶ book card (edit, move, delete)
   └────────────── Back / "All shelves" ──────┘
```

### Home (overview)
- Big search box, language chips (All / മലയാളം / English), category dropdown.
- Results list below (title, author, language badge, location sentence).
- Tab: **Search | Shelf**. "Shelf" shows the whole 3D shelf; tapping any shelf board zooms in.
- Optional "Browse by door" grid matching real door stickers.

### Shelf view (what you asked for)
1. Camera **flies to that single shelf**: the shelf slice fills the visible area (not the whole door).
2. The door **opens**, the other units **fade** to about 12% opacity.
3. Books on that shelf appear as **spines** (neutral colours), numbered in order.
4. The **found book** glows amber and slightly pops forward. If you came by tapping a shelf, no book is highlighted until you tap one.
5. Below the 3D: a **shelf strip** (horizontal, scrollable cards, 1 to n, real titles in Malayalam or English). Tapping a card highlights its spine, tapping a spine scrolls the strip. This is how titles are read.
6. Header: `Right side · upper compartment · Shelf 3`, a Back button, and a small note "Left/right as you face the shelf".
7. Buttons: **+ Add book** (only when Edit mode is on, `canEdit`), and **Edit order** (drag to reorder).
8. Empty shelf: "No books on this shelf yet" and a big Add book button.

### Book card (sheet)
Title (big), author, language badge, category, publisher/year/volume, note, status (In library / Borrowed by X), location sentence. Actions for editors: **Edit**, **Move to another shelf**, **Mark borrowed**, **Delete** (with undo).

### Add / Edit book form (sheet on phone, side panel on laptop)
Opens when **+ Add book** is tapped.

**Header:** "Add book to Right side · upper compartment · Shelf 3"

**Main fields (always visible)**
1. **Language*** segmented buttons: മലയാളം · English · Other (remembers last used)
2. **Book name*** (big input, language-aware keyboard hint via `lang` attribute)
3. **Author**
4. **Type** (select from the Category list)

**"More details" fold (optional)**
5. Search spelling in English letters (book) — auto-filled for Malayalam, editable
6. Author in English letters
7. Publisher
8. Year
9. Volume / Part
10. Tags
11. Note

**Where on this shelf?** radio: **At the end** (default) · At the start · **After book:** (choose from dropdown or tap a spine in 3D)

**Buttons (sticky at bottom):** `Save` · `Save & add next` · `Cancel`

**Behaviour**
- Validation with zod: language and name required, year 1000 to current year if given.
- **Duplicate warning** (same normalized title + same volume): shows where the existing copy is, with "Add anyway".
- After save: toast "Added", the new spine **pops and glows** briefly, strip scrolls to it.
- "Save & add next": clears name/author, keeps language, type and position (insert point moves after the new book, so typing a row of books left to right is quick).
- Unsaved changes: ask before closing.

### Edit mode
Drag handle on strip cards to reorder (dnd-kit, touch friendly, also Up/Down buttons for accessibility). One Save writes the whole shelf in one transaction.

---

## 8. Folder structure

```
library-finder/
  src/
    app/
      layout.tsx            # fonts, metadata
      page.tsx              # home: search + scene + panels
      admin/page.tsx        # placeholder now ("login coming soon"), real login in Step 12
      manifest.ts
      globals.css           # design tokens
    components/
      scene/Scene.tsx  ShelfModel.tsx  Door.tsx  Spines.tsx  CameraRig.tsx
      ui/SearchBar.tsx  ResultList.tsx  Sheet.tsx  Chips.tsx  LangBadge.tsx
      shelf/ShelfHeader.tsx  ShelfStrip.tsx  BookCard.tsx
      forms/BookForm.tsx  MoveBookDialog.tsx  schema.ts
      ListView.tsx
    lib/
      layout.ts  types.ts  firebase.ts  data.ts  search.ts  store.ts
      romanize.ts  describe.ts  urlState.ts  seed.ts
      access.ts             # THE login seam: useAccess(), assertCanWrite()
    components/auth/EditGate.tsx   # wraps any edit-only UI
  firestore.rules
  .env.local
```

---

## 9. Step-by-step plan with prompts

**How to use:** Paste the **Master Context Prompt** at the start of every new session. Then do one step at a time: give the step prompt, run the code, test the checklist, and only then continue.

### Master Context Prompt

```
I am building "Library Finder": a mobile-first Next.js website with a 3D bookshelf (React Three Fiber)
where my dad searches a book and sees which door, shelf and position it is in. Most books are
Malayalam, some English.

Stack (exact versions): Next.js 16.5 (App Router, TypeScript, src dir), React 19.3, three 0.187,
@react-three/fiber 9.8, @react-three/drei 10.7, fuse.js 7.5, zustand 5, firebase 13 (Firestore + Auth),
react-hook-form 7.93 + zod 4.6 + @hookform/resolvers 7, @dnd-kit/core 6.3 + sortable 10, sonner 2,
Tailwind 4, fonts Inter + Noto Sans Malayalam via next/font. Hosting: Vercel.

Design: clean white and black, thin 1px borders, one amber (#FFB800) highlight colour only for the found
book / active shelf. Base font 18px, tap targets min 48px, Malayalam line-height 1.7.

Rules:
- Mobile first, then laptop (side panel at 1024px+).
- Shelf is simple boxes in code. No heavy textures. No transmission glass. No 3D text (Malayalam breaks).
- Canvas: frameloop="demand", dpr capped at 1.75. Spines only for the one selected shelf (InstancedMesh).
- Books live inside shelf docs: shelves/{shelfId} with books[] ordered left to right. Use transactions for writes.
- There is NO login yet. Do not build login. But every edit button/form must check only useAccess().canEdit (src/lib/access.ts)
  and every write function must call assertCanWrite() first, so login can be added later by changing only access.ts and the rules.
- Left/right is always as the person faces the shelf.
- norm() must never damage Malayalam. Only strip U+0300-U+036F, remove U+200C/U+200D, use NFC.
- Firestore: ignoreUndefinedProperties true.
- View state is mirrored in the URL (?shelf=R1-S3&book=id) so the Back button works.
- Give complete files, not snippets. Give exact commands. Simple, informal English. End with a test checklist.
```

---

### Step 0 — Physical survey and decisions (30 min, no code)

- [ ] Measure total **width, height, depth** (cm), plus left block, window gap, right block, top row height.
- [ ] Count shelves in every door: `TL, TR, L1, L2, R1, R2`.
- [ ] Approx how many books in total.
- [ ] Stick small labels `L1 ... R2` on the doors (helps dad match screen and real shelf).
- [ ] Take one straight-on photo of each block in daylight.
- [ ] (Later, when we add login) decide who can edit: only you, or also dad / family.

**Prompt:**
```
Here are my shelf measurements and shelf counts: [paste]. Create src/lib/layout.ts (Unit[] in meters,
origin at centre of the whole shelf) and src/lib/describe.ts with describeLocation(shelfId, index).
Use my numbers exactly.
```

---

### Step 1 — Project setup, fonts, design tokens (45 min)

```bash
npx create-next-app@latest library-finder --ts --tailwind --app --eslint --src-dir --import-alias "@/*"
cd library-finder
npm i three @react-three/fiber @react-three/drei fuse.js firebase zustand \
  react-hook-form zod @hookform/resolvers @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities sonner
npm i -D @types/three vitest
npm run dev
```
**Prompt:**
```
Using the Master Context, set up: layout.tsx with Inter + Noto Sans Malayalam via next/font (check the docs
for correct options), globals.css with the design tokens (colours, radius, base 18px, :lang(ml) line-height 1.7,
focus ring), a base home page with big search input and empty states, the Sheet component (bottom sheet on
mobile, right side panel at 1024px+, focus trap, Esc to close, uses 100dvh), and the folder structure from my plan.
Add src/lib/types.ts exactly as in my plan (Lang, CATEGORIES, Book, ShelfDoc, SearchItem).
```
**Test:** looks clean on phone and laptop. Malayalam sample text shows with correct font and no clipped letters.

---

### Step 2 — Data helpers, search, romanize, seed (3 hours)

**Prompt:**
```
Create src/lib/search.ts with norm() (as in my plan), buildIndex(shelves), and search(query, {lang, category}).
Fuse keys: title, titleRoman, author, authorRoman, publisher, tags. Filters apply before Fuse.
Create src/lib/romanize.ts: simple Malayalam to English-letter transliteration (approximate is OK).
Create src/lib/seed.ts: 60 fake books on at least 10 shelves, 40 Malayalam (real Unicode titles and authors)
and 20 English, with all fields filled for some and only title+lang for others.
Write vitest tests: typo search, partial title, author, roman spelling finds Malayalam title,
Malayalam text is unchanged by norm(), ZWJ differences still match, language filter works.
```
**Test:** typing "thakazhi" or "gandi" finds the right books. All tests pass.

---

### Step 3 — Static 3D shelf, clean look (half a day)

**Prompt:**
```
Build the 3D shelf with React Three Fiber, loaded with next/dynamic ssr:false.
- Scene.tsx: <Canvas frameloop="demand" dpr={[1,1.75]}>, light grey background (#F2F2F2), soft ambient light
  and one directional light, no shadows.
- ShelfModel.tsx: from Unit[] draw white frame with thin dark edge lines, shelf boards (evenly spaced by unit.shelves),
  transparent door fronts (opacity 0.15). TC shows the three awards and the window has a striped blind (see Section 4b).
- Each shelf board is clickable (large invisible hit-box so fingers can tap it) and logs shelfId.
- Door.tsx: hinge group that can open/close with a lerp in useFrame, invalidating until finished.
Give full files.
```
**Test:** shape matches the photo. Tapping a board logs the right ID. Smooth on phone.

---

### Step 4 — Camera: overview and zoom-to-one-shelf (half a day)

**Prompt:**
```
Create CameraRig.tsx using drei CameraControls (makeDefault) with limits: azimuth +-35 deg, polar limited,
min/max distance. Add functions:
- flyToOverview()
- flyToShelf(shelfId): target = centre of that shelf slice (unit x, plus the y between this board and the
  board above it, height = gap between boards). Distance so the slice fits both width and height:
  d = max( (h/2)/tan(fov/2), (w/2)/(tan(fov/2)*aspect) ) * 1.15
- Mobile bottom-sheet offset: if the sheet covers a fraction f of screen height, shift target.y down by
  (2*d*tan(fov/2)) * f/2 so the shelf appears in the visible top part.
Animate with setLookAt(..., true). Keep rendering during animation (frameloop demand). If prefers-reduced-motion,
jump without animation. When zoomed, fade all other units to opacity 0.12 and open the target door.
Add a Back button that returns to overview.
```
**Test:** tap any board: only that shelf fills the visible screen, on portrait phone, landscape, and laptop.

---

### Step 5 — Firebase, rules, data layer (1–2 hours)

In Firebase console: create project, add Web app, copy config into `.env.local` as `NEXT_PUBLIC_FIREBASE_*`, and enable **Firestore** (production mode). **Do not enable Authentication yet.**

`firestore.rules` for the **no-login phase** (temporary, expires):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /shelves/{shelfId} {
      allow read: if true;
      // TEMPORARY until login is added (Step 12). Change the date to about 3-4 weeks from today.
      allow write: if request.time < timestamp.date(2027, 1, 10)
                   && request.resource.data.books.size() < 400;
    }
  }
}
```
Rules for this phase:
- Keep the website link **private** (do not share it widely yet).
- Put a calendar reminder a few days before the expiry date: "Add login to Library Finder".
- Export a JSON backup after every long data-entry session.
- We never delete shelf documents (only update their `books` array), so these rules are enough.

**Prompt:**
```
Create src/lib/firebase.ts (modular SDK, initializeFirestore with persistentLocalCache + multi-tab manager,
ignoreUndefinedProperties: true). Do NOT import or initialize Firebase Auth yet.
Create src/lib/access.ts as the single login seam:
- type Access = { canEdit: boolean; user: { uid: string } | null; loading: boolean }
- useAccess(): for now returns canEdit = value of an "Edit mode" switch stored in localStorage
  (also turned on by ?edit=1). Add a comment: "AUTH_MODE=off. Replace the inside of this hook with Firebase Auth in Step 12."
- assertCanWrite(): for now does nothing, but EVERY write function in data.ts must call it first.
- const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "off" ("off" | "firebase").
Create components/auth/EditGate.tsx: renders children only if useAccess().canEdit.
All edit buttons and forms must be wrapped in EditGate or check useAccess().canEdit. Never check anything else.
Show a small "Edit mode" switch in the page footer and a thin dev banner "No login yet" while AUTH_MODE is "off".
Create src/lib/data.ts:
- subscribeShelves(cb) onSnapshot on collection "shelves"
- addBook(shelfId, book, position: {mode:"end"|"start"|"after", afterBookId?}) using runTransaction
- updateBook(shelfId, book), deleteBook(shelfId, bookId) returning the removed book + index for Undo
- moveBook(fromShelfId, bookId, toShelfId, position) transaction touching both docs
- reorderShelf(shelfId, orderedIds)
- seedIfEmpty()
- stripUndefined() helper used before every write
Zustand store in src/lib/store.ts: shelves map, search query/filters, view state {mode, shelfId, bookId, sheet}.
Rebuild the Fuse index only when shelves change. Add src/lib/urlState.ts that syncs view state
to ?shelf=&book= using history.pushState so Back works.
```
**Test:** turn Wi-Fi off, reload: books still searchable. With Edit mode off, no add/edit buttons show anywhere. Back button goes shelf → overview. Change the rule date to yesterday in the emulator or console once, confirm writes fail, then set it back (proves the expiry works).

---

### Step 6 — Search to shelf zoom with highlight (half a day)

**Prompt:**
```
Wire search to the scene:
1. SearchBar: debounced 150 ms, big input, clear button, language chips, category select.
2. ResultList rows >= 64px: title (Malayalam or English with correct font), author, language badge, location sentence.
3. Tap a result: set view {mode:"shelf", shelfId, bookId}, flyToShelf, open door, fade others, render Spines for that
   shelf only. Selected spine = amber glow and slightly forward. Other spines neutral greys from book id hash.
4. Spines.tsx uses InstancedMesh, widths seeded by book.id (0.02-0.05 m), scaled down if the shelf is full.
5. Tapping a spine selects it (updates URL and the strip).
6. LocationCard shows the sentence and "Left/right as you face the shelf".
7. List View toggle and automatic fallback when WebGL is not available.
Scene code must load lazily (dynamic import) after the page is interactive.
```
**Test:** search, tap, camera lands on that one shelf, correct spine glows, Back returns to overview, works in portrait and landscape.

---

### Step 7 — Shelf strip and book card (half a day)

**Prompt:**
```
Build the shelf view UI:
- ShelfHeader: "Right side - upper compartment - Shelf 3", Back/"All shelves" button.
- ShelfStrip: horizontal scrollable cards 1..n in shelf order (title, author, language badge, volume).
  Tapping a card selects the book (highlights spine); selecting a spine scrolls the strip to it
  (scrollIntoView, smooth, respects reduced motion).
- BookCard sheet with all fields, status (In library / Borrowed by X) and location sentence.
- Empty shelf state with a big "Add first book" button (editors only).
- Keyboard: Left/Right arrows move selection, Esc goes back.
All text uses proper fonts and line heights. No 3D text.
```
**Test:** titles in Malayalam are fully readable. Strip and spines stay in sync.

---

### Step 8 — Add, edit, move, reorder, delete (1 day)

**Prompt:**
```
Build the editor features (visible only when useAccess().canEdit is true, wrap in EditGate; there is NO login yet, /admin is a simple placeholder page):
1. "+ Add book" button in shelf view opens BookForm (sheet on phone, side panel on laptop).
   Fields per my plan: Language* (segmented ml/en/other, remember last), Book name*, Author, Type (CATEGORIES select),
   and a "More details" fold: titleRoman, authorRoman, publisher, year, volume, tags, note.
   Auto-fill titleRoman/authorRoman with romanize() for Malayalam but keep them editable.
   "Where on this shelf?": At the end (default), At the start, After book [dropdown, or tap a spine].
   Buttons sticky at the bottom: Save, Save & add next, Cancel.
2. react-hook-form + zod validation (language and name required, year valid).
3. Duplicate warning (same normalized title and same volume anywhere in the library) showing its location, with "Add anyway".
4. After save: sonner toast, new spine pops with amber glow, strip scrolls to it.
5. "Save & add next": keep language, type and position (insert point moves after the new book), clear name/author, focus name.
6. Edit (same form), Delete with Undo toast (restore at same index), Mark borrowed, Move to another shelf (dialog with
   door and shelf pickers), drag-to-reorder in the strip with dnd-kit (touch sensor with press delay) plus Up/Down buttons.
7. Ask before closing a dirty form. Form is scrollable with 100dvh, so the mobile keyboard never hides the buttons.
8. Export all as JSON, Import JSON (validated with zod). Seed demo data only if the collection is empty.
```
**Test checklist**
- [ ] Add 10 Malayalam books in a row using "Save & add next": order is correct left to right
- [ ] Add a duplicate: warning appears with the right location
- [ ] Delete then Undo: book returns to the same position
- [ ] Two phones add to the same shelf at the same time: nothing lost
- [ ] With Edit mode off, no add/edit/delete buttons appear anywhere (check the shelf view, book card and strip)
- [ ] Every write function in data.ts calls assertCanWrite() first (search the code to confirm)

**Data entry tip:** work door by door, top shelf first, left to right. Roughly 20 minutes per door.

---

### Step 9 — Polish, accessibility, offline, performance (half a day)

**Prompt:**
```
- Add src/app/manifest.ts (name "Our Library", standalone, black/white theme, icons 192 and 512).
- Dad mode (default): 20px text, 56px buttons, 3D optional, Malayalam labels for the main buttons if I provide them.
- Recent searches (last 5) as chips in localStorage.
- Empty and no-result states: "Not found. Try fewer letters, the author name, or English spelling."
- "Browse by door" grid matching the real door labels.
- Skeleton loaders, no layout shift, error boundary around the 3D scene with fallback to ListView.
- Accessibility pass: labels, focus order, focus trap, aria-live for toasts, contrast >= 4.5:1.
- Performance pass: confirm 3D chunk is lazy, fonts limited to 3 weights, images none, bundle analysis.
- Run Lighthouse mobile and fix issues until Performance 85+ and Accessibility 95+.
```
**Test:** Add to Home Screen on dad's phone, open from icon, airplane mode, search still works.

---

### Step 10 — Deploy (45 min)

1. Push to GitHub, import in Vercel.
2. Add all `NEXT_PUBLIC_FIREBASE_*` env vars in Vercel, plus `NEXT_PUBLIC_AUTH_MODE=off`.
3. Publish `firestore.rules` (the temporary expiring version) in the Firebase console.
4. Open the live URL on dad's phone, Add to Home Screen. Keep the link private.
5. Set the calendar reminder for adding login (Step 12) before the rule expiry date.

**Final acceptance test**
- [ ] Dad finds 10 random books in under 15 seconds each
- [ ] Zoom works on every shelf (all 15)
- [ ] Add, edit, move, delete all work on the live site (with Edit mode on)
- [ ] Edit mode is off by default on dad's phone, and the dev banner is visible
- [ ] Offline search works
- [ ] Malayalam search (script and English-letter spelling) works
- [ ] JSON export saved in Google Drive

---

### Step 11 — Phase 2 (only after dad is happily using it)

1. **Photo-to-books** (only **after login exists**; the "Check this shelf" comparison is in Step 13e): photo of a shelf, Claude vision reads the spines (including Malayalam), you review and save. API key stays in a Vercel server env var. Needs an admin check, otherwise strangers could run up your bill.
2. **Voice search** (see Step 13d; check Malayalam support on dad's phone).
3. **Malayalam version of location sentence** and Malayalam button labels.
4. **Borrowed tracking** filter and history.
5. **QR sticker** on the shelf that opens the site.
6. **Dad avatar** near the table, pure decoration, last.
7. **Print shelf labels** (PDF) for doors and shelves.

**Prompt for photo feature (later):**
```
Add POST /api/scan-shelf. Input: one shelf photo (resized client-side to max 1600px) and shelfId.
Call the Claude API with vision. Ask for JSON only: {"books":[{"title":"","author":"","lang":"ml|en"}]} ordered
left to right, using "?" for unreadable spines. Validate with zod, then show the result in BookForm-style review
list so I can fix it before saving. Key only from process.env on the server. Verify the Firebase ID token
and admin UID before running.
```

---

### Step 12 — Add login later (about half a day, only when you are ready)

**What you do in Firebase:** enable **Authentication → Email/Password**, create your user, copy your **UID**, and add your Vercel domain under Authentication → Settings → **Authorized domains**.

**Prompt:**
```
Add login now. Change only these places:
1. src/lib/firebase.ts: initialize Firebase Auth.
2. src/lib/access.ts: when NEXT_PUBLIC_AUTH_MODE === "firebase", useAccess() returns canEdit = signed-in user whose
   uid is in NEXT_PUBLIC_EDITOR_UIDS (comma separated), plus loading state. assertCanWrite() throws if not allowed.
   Remove the localStorage Edit-mode switch and the dev banner in this mode.
3. src/app/admin/page.tsx: clean email + password login page (same design system), sign-out button,
   friendly message for non-editors.
4. Add a small "Editor login" link in the footer.
Do not touch any other component: they already use useAccess().canEdit. Then give me the final firestore.rules.
```

**Final rules (replace the temporary ones):**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /shelves/{shelfId} {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.uid in ['PASTE_YOUR_UID']
        && request.resource.data.books.size() < 400;
    }
  }
}
```
**Then:** set `NEXT_PUBLIC_AUTH_MODE=firebase` and `NEXT_PUBLIC_EDITOR_UIDS=...` in Vercel, redeploy, publish the rules.

**Test:** logged out = no edit buttons AND a direct write from the browser console is denied. Logged in as you = everything works. A second account that is not in the list = denied.

---

### Step 13 — Keep the shelf true (how dad really uses the site)

**Why:** Dad opens the site mostly when a book is **not found** or when he is **putting a book away**. He will not tap "lend" and "return" every time. So the app should fix itself **at the moment he is already using it**. No stickers, NFC or shelf changes (not allowed on the shelves). He uses a **phone or tablet** (both have a camera and microphone).

**Build order:** 13a, 13b, 13c need no AI and no login. 13d is a small bonus. 13e needs Step 12 first.

**13a. Putting a book away (2 taps).** Home button "Putting a book away". Search the book, tap the shelf it went on, done. It uses the existing move function and puts the book at the end of that shelf (he can say "after which book" only if he wants).

**13b. "Not here?" and "Found it here".** On the book card and shelf header: **Not here?** shows where to look, in this order: same shelf, shelves above and below it in the same compartment, the other shelves of that door, then the nearest compartments. Each place has a **Found it here** button that moves the book there with one tap. A small "I looked, nothing" check-off helps him keep track.

**13c. "Last confirmed" on every book.** New optional field `seenAt` (a time). It is updated on add, edit, move, putting away, "Found it here" and a new **Still here** button. The app shows "Seen 2 days ago" or "Not checked for 6 months", and old data is shown as less sure (never claims a spot with full confidence).

**13d. Voice search (bonus).** A microphone button on the search box using the browser's speech feature (Malayalam: `ml-IN`). Hide the button if the browser does not support it. Test with real book names on dad's device first.

**13e. "Check this shelf" photo scan (after Step 12).** Open the door, take one photo straight on. The server asks Claude vision to read the spines left to right (use "?" when unreadable). The app compares with the saved list and shows differences ("3 books look out of order"). Dad or you review, then tap **Apply**. It never changes data by itself. Unreadable books stay where they are. Needs login so strangers cannot use the API credits, and photos must be resized on the phone first.

**Prompt for 13a to 13c:**
```
Read plan.md (Step 13) and src/lib/data.ts. Add optional seenAt?: number to Book and to the backup schema.
Set seenAt in addBook, updateBook, moveBook. Build: (1) "Putting a book away" flow on the home page (search, tap shelf,
moveBook to the end); (2) "Not here?" list of places to check in the order described, each with "Found it here"
(moveBook); (3) a "Still here" button, and "Seen ... ago" text on the book card, with older than 6 months shown muted.
Big buttons (min 56px), no new packages. Write tests for the "places to check" ordering function.
```

---

## 9b. Login-ready seams (how "add login later" stays easy)

| Seam | Today (no login) | After Step 12 |
|---|---|---|
| `useAccess().canEdit` | Edit-mode switch (localStorage / `?edit=1`) | Signed-in user in editor list |
| `assertCanWrite()` | Does nothing | Throws if not allowed |
| `EditGate` component | Shows children if `canEdit` | Same code, nothing changes |
| `/admin` page | Placeholder | Login form |
| `firestore.rules` | Expiring open writes | UID allow-list |
| `NEXT_PUBLIC_AUTH_MODE` | `off` | `firebase` |

**Be honest about security in the no-login phase:** the Edit-mode switch only hides buttons. It is **not** protection. Real protection is only the rules, and without login the rules cannot tell you from a stranger. That is why we keep the link private, set the rules to expire, and keep backups. This is a fine trade-off for a private family library for a few weeks.

---

## 10. Open questions (my defaults are in brackets, tell me if you want a change)

1. Login: **later (Step 12)**. When we add it, who can edit? [Only you. Add dad's account if he wants.]
2. Should books on a shelf be sorted in any way (e.g. by author)? [No, keep real left-to-right order.]
3. Do you want the screen language switch Malayalam / English? [English UI first, Malayalam labels in Phase 2.]
4. Should "borrowed by" exist now? [Yes, simple text field.]
5. Any categories missing from the Type list? [Edit the `CATEGORIES` list in Step 1.]

---

## 11. Time estimate

| Step | Time |
|---|---|
| 0 Survey | 30 min |
| 1–2 Setup, fonts, search, romanize | ~4 hours |
| 3–4 3D shelf + zoom camera | ~1.5 days |
| 5 Firebase | ~2 hours |
| 6–7 Search to zoom, strip, book card | ~1 day |
| 8 Add/edit/move/reorder forms | ~1 day |
| 9–10 Polish + deploy | ~1 day |
| Data entry (hundreds of books) | a few evenings, in parallel |
| Step 12 login (later) | about half a day |

**A working version dad can use: about 6 to 7 focused days.**

---

## 12. Quick troubleshooting

- **Black or blank canvas:** the canvas parent needs a height, and Scene must be dynamic-imported with `ssr: false`.
- **Nothing updates after a click:** with `frameloop="demand"` call `invalidate()` after changes made outside React or during animations.
- **Peer dependency error:** React must be inside `>=19 <19.4` for R3F 9.8.
- **Firebase "permission denied" when saving:** the temporary rule date has passed (change it, or finish Step 12), or the shelf has 400+ books.
- **Login fails only live (after Step 12):** Authorized domains in Firebase Authentication settings.
- **Malayalam letters clipped:** set `:lang(ml)` line-height to about 1.7.
- **Malayalam not matching in search:** check `norm()` (joiners removed, NFC) and that tests pass.
- **"Unsupported field value: undefined":** use `stripUndefined()` and `ignoreUndefinedProperties: true`.
- **Form hidden by keyboard on phone:** use `100dvh` and a scrollable sheet with sticky buttons.

---

*Next action: do Step 0 (measure and count), then send me the numbers and we start Step 1 together.*

---

## 13. Progress log

**11 Dec 2026**
- Done: Step 0 (estimated sizes only: `layout.ts`, `describe.ts`), Step 1 (fonts, design tokens, home page, Sheet, types, folders, admin placeholder).
- Versions: Next 16.5.1, React 19.3.1.
- Pending: confirm shelf counts and sizes; (answered: no divider, one compartment = 2 doors)
- Next: Step 2 (search, romanize, seed, tests).
- Done: Step 2 (search, romanize, 60 demo books, 7 tests) and Step 3 (3D shelf, doors, awards, blind, decorative books).
- The home page uses demo data until Firebase (Step 5).
- Assumed: top left and right have 2 levels (not confirmed).
- Step 4 added: `CameraRig.tsx` (zoom, turn limits, reduced motion), fading of other units, "All shelves" button.
- Bottom-sheet offset is coded (`covered`) but stays 0 until the sheet exists (Step 7).
- Android Back button comes with URL sync in Step 5.
- Fixed the Step 4 crash for compartments with no books.
- Step 5 added: Firebase project `pusthakam-evide`, rules (expire 10 Jan 2027), `access.ts`, edit mode, `data.ts`, store, URL sync.
- Edit functions are written but have no screens yet. The sheet view state comes with Step 7.
- Step 6 added: `Spines.tsx`, amber highlight, SearchBar, ResultList, location text, list view and no-WebGL fallback.
- The shelf strip comes with Step 7.
- Step 7 added: `ShelfHeader`, `ShelfStrip` (cards in shelf order, synced with spines, sideways scroll only), `BookCard` (Details sheet), empty-shelf message, keyboard (Left/Right, Esc).
- "Add first book" is shown to editors but disabled until Step 8.
- Note: demo books fill only 12 of 15 shelves, so R1-S3 and R2 are empty. Kept on purpose, to see the empty-shelf view.
- Step 8 added: `BookForm` (add and edit, zod checks, auto English letters for Malayalam, position choice, duplicate warning, Save / Save & add next / Cancel, asks before closing a changed form), delete with Undo, lend and return, `MoveSheet`, reorder by drag or ◀ ▶ buttons, Export and Import backup (checked with zod), toasts, new book glows.
- `assertCanWrite()` now really blocks writes when Edit mode is off.
- Differences from plan: "After book" uses a dropdown only (tapping a spine for it is not built). Form opens as a bottom sheet on phone and a right-side panel on laptop.
- Known: a book you add on another phone appears here after a moment.
- Fix: language buttons (All / മലയാളം / English / Other) and the type filter now also work without search text (they list matching books).
- Fix: active language/type filters are shown above the results with a "Clear filters" button; result count shown; old and new Malayalam chillu spellings match in search.
- Step 9 added: app icons and `manifest.ts`, offline helper `public/sw.js` (only in the production build), large text by default (switch "Large text"), recent searches (last 5), better "Not found" text, "Browse by door" grid, loading placeholders, 3D error safety net (falls back to List view).
- Not done by me: Lighthouse scores (you run it, see guide), Malayalam button labels (not provided yet).
- Name changed: heading "പ്രിയപ്പെട്ട പുസ്തകങ്ങൾ" with the caption "Every book has a story. Every page has a world."; home-screen name "പ്രിയം" (house name).
- Look: heading font is Chilanka (handwriting style, one weight). New icon: amber "പ്ര" on black (bold Manjari), used for favicon, home-screen icons and Apple icon.
- Fix: `suppressHydrationWarning` on `<body>` hides the dev-only warning caused by browser extensions (Grammarly) that add attributes to the page.
- Mobile check (headless Chromium at 320, 360, 390, 740x360 sideways, 768, 1280): no sideways scrolling, no page errors, all buttons at least 44 px. Fixes: 3D box now matches the shelf shape on phones (no wasted grey space), shelf info shortened with buttons in one row, Type dropdown full width, Add-book form footer has 2 buttons (Close at top is the cancel), Malayalam heading line gap fixed. Not tested on a real phone or with the real Chilanka font.
- Zoom out: "⤢ Zoom out" button on the corner of the 3D view, tap the empty wall, double-click (mouse only), plus the old All shelves button, Back and Esc.
- Fix: double-click (or double-tap on the button) no longer leaves the site. Zoom out is now ignored when already zoomed out, and Back is only used for a history entry made in the same page load.
- Fix: tapping empty space inside the open shelf no longer zooms out (only tapping outside shelves does), and a quick second tap right after zooming out no longer zooms back in.
- Icon changed: black "പ്ര" on white (was amber on black). Apple icon and the maskable icon are now full square, so phones do not show black corners.
- Titles on spines: the open shelf shows each book title sideways on its spine (white on dark, dark on light; amber book is dark text), plus one small white label above the found book. The full view stays plain colour blocks. Label is a normal page element placed by projecting the 3D point (the drei Html helper did not render here).
- Decisions: no stickers or NFC (shelves cannot be changed); dad uses a phone or tablet, both with a camera. Added Step 13 to the plan.
- Step 10 prepared: `.env.example`, `robots.ts` and a noindex tag (private site), README refreshed with a Deploy section. The Vercel and Firebase clicks are done by you (see the guide).
- Step 12 built (password-only variant): one hidden family login (email in `NEXT_PUBLIC_FAMILY_EMAIL`, people type only the password), the **whole site is locked** until sign-in, stays signed in on the device, Forgot password sends the reset link to the family email, Sign out button. Rules now allow read and write only for the one UID (no date any more). Edit mode switch stays as a safety switch. Needs Firebase setup by you (see guide). Not tested against real Firebase here.
- Order for going live: set up Firebase, test on your laptop, add the two Vercel variables and redeploy, publish the new rules last.
- Text size: normal (16px) everywhere by default. The "Large text" box (inside the library only) turns on 20px and is remembered on that device. The password screen is never affected.
- **Current next step: Steps 13a-13c** (putting a book away, "Not here?", last confirmed).
