// Sizes in metres, ESTIMATED from the photo. Change here after measuring.
// Origin = centre of the whole shelf. x,y = centre of each unit.
export type Unit = {
  id: string; label: string; kind: "books" | "display";
  shelves: number; x: number; y: number; w: number; h: number; d: number;
};

export const TOTAL = { w: 3.0, h: 2.4, d: 0.35 };
export const WINDOW = { x: 0, y: -0.3, w: 1.5, h: 1.8 }; // blind + wall below

const top = (id: string, label: string, x: number, kind: Unit["kind"] = "books"): Unit => ({
  id, label, kind, shelves: kind === "books" ? 2 : 0, x, y: 0.91, w: 1.0, h: 0.58, d: TOTAL.d,
});

// One compartment = 2 front doors. Each partition runs the full width behind both.
const side = (id: string, label: string, x: number, upper: boolean): Unit => ({
  id, label, kind: "books", shelves: 3, x,
  y: upper ? 0.16 : -0.75, w: 0.75, h: upper ? 0.92 : 0.9, d: TOTAL.d,
});

export const UNITS: Unit[] = [
  top("TL", "Top left", -1.0),
  top("TC", "Top centre (awards)", 0, "display"),
  top("TR", "Top right", 1.0),
  side("L1", "Left side · upper compartment", -1.125, true),
  side("L2", "Left side · lower compartment", -1.125, false),
  side("R1", "Right side · upper compartment", 1.125, true),
  side("R2", "Right side · lower compartment", 1.125, false),
];

export const SHELF_IDS = UNITS.flatMap((u) =>
  Array.from({ length: u.shelves }, (_, i) => `${u.id}-S${i + 1}`),
);
