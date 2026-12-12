import { expect, test } from "vitest";
import { buildIndex, norm, search } from "./search";
import { seedShelves } from "./seed";

const items = buildIndex(seedShelves());
const titles = (q: string, f = {}) => search(items, q, f).map((b) => b.title);

test("typo", () => expect(titles("gandi")).toContain("India After Gandhi"));
test("partial", () => expect(titles("malgud")).toContain("Malgudi Days"));
test("author", () => expect(titles("orwell")).toContain("Animal Farm"));
test("roman spelling", () => expect(titles("thakazhi")).toContain("ചെമ്മീൻ"));
test("norm keeps Malayalam", () => expect(norm("ചെമ്മീൻ കോ")).toBe("ചെമ്മീൻ കോ"));
test("joiners ignored", () => expect(titles("രണ്ടാ\u200dമൂഴം")).toContain("രണ്ടാമൂഴം"));
test("old and new chillu match", () => expect(norm("ബെന്യാമിൻ")).toBe(norm("ബെന്യാമിന്\u200d")));
test("language filter", () => expect(titles("gandhi", { lang: "ml" })).not.toContain("India After Gandhi"));
