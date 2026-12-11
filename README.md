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
- 🎥 Tap a shelf: the camera zooms in, doors open, everything else fades
- 🔎 Fuzzy search in Malayalam, English, or Malayalam typed in English letters (`thakazhi`)
- 🧪 Tests for the search

The books you see are **demo data**, for now.

## Coming next

- [ ] Firebase database and working Back button
- [ ] The found book glows on its shelf
- [ ] Add, edit and move books
- [ ] Offline use on dad's phone
- [ ] Login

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