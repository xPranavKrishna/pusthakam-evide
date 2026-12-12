import { expect, test } from "vitest";
import { parseBackup, toBackupJson } from "./backup";
import { seedShelves } from "./seed";

test("export then import gives the same data", () => {
  const s = seedShelves();
  expect(parseBackup(toBackupJson(s))).toEqual(JSON.parse(JSON.stringify(s)));
});
test("bad file is rejected", () => {
  expect(() => parseBackup('{"hello":1}')).toThrow();
  expect(() => parseBackup(toBackupJson({ "ZZ-S9": { unitId: "ZZ", shelfNo: 9, books: [], updatedAt: 0 } }))).toThrow();
});
