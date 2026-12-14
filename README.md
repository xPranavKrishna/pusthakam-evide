# 📚 Pusthakam Evide? (പുസ്തകം എവിടെ?)

> "Where is that book?" Now the shelf can answer.

## The story

My dad has a library at home. White shelves, glass doors, awards on top, a window in the middle,
and a *lot* of books, many of them in Malayalam.

Finding one book usually means: open a door, tilt your head, read the spines, close the door, repeat.

So I'm building him a search box for his own shelf. Type a name, and a 3D copy of the shelf
flies to the right partition and opens the doors. The books stay where they are. Only the hunting goes away.

## What works today

- 🗄️ 3D model of the real shelf, built from plain boxes in code (no Blender, no photos)
- 🎥 Tap a shelf: the camera zooms in, doors open, titles appear on the spines, the found book glows
- 🔎 Fuzzy search in Malayalam, English, or Malayalam typed in English letters (`thakazhi`)
- ✏️ Add, edit, move, reorder, lend and delete books (Edit mode), with backup export and import
- 📱 Installable on a phone, large-text mode, works offline for searching
- 🧪 Tests for search and backup

## Coming next

- [x] Family password login
- [ ] "Putting a book away", "Not here?" and "Last confirmed" helpers
- [ ] Voice search and a photo check of a shelf

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

## How shelves are named

`R1-S2` = **R**ight side, compartment **1** (upper), **S**helf 2 from the top.
`L` is left, `T` is the top row. Left and right are as you face the shelf.

## Built with

Next.js · React Three Fiber · three.js · Fuse.js · Tailwind CSS

The full build plan is in [`plan.md`](./plan.md).

## Deploy (Vercel + Firebase)

1. Create a Firebase project, add a Web app, create a Firestore database, publish `firestore.rules`.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Import the GitHub repo in Vercel and add the same variables under Settings > Environment Variables.
4. Deploy, then open the link on a phone and choose **Add to Home Screen**.

Login: set `NEXT_PUBLIC_AUTH_MODE=password` and `NEXT_PUBLIC_FAMILY_EMAIL`, create that user in Firebase Authentication, and put its UID in `firestore.rules` before publishing.
