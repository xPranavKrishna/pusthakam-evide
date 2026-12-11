import { SHELF_IDS } from "./layout";
import { romanize } from "./romanize";
import type { ShelfDoc } from "./types";

// Fake DEMO placement, only for testing.
const ML: [string, string[]][] = [
  ["തകഴി", ["ചെമ്മീൻ", "കയർ", "രണ്ടിടങ്ങഴി", "ഏണിപ്പടികൾ", "തോട്ടിയുടെ മകൻ"]],
  ["ബഷീർ", ["ബാല്യകാലസഖി", "പാത്തുമ്മായുടെ ആട്", "മതിലുകൾ", "ശബ്ദങ്ങൾ", "പ്രേമലേഖനം"]],
  ["എം. ടി. വാസുദേവൻ നായർ", ["രണ്ടാമൂഴം", "നാലുകെട്ട്", "മഞ്ഞ്", "കാലം", "അസുരവിത്ത്"]],
  ["ഒ. വി. വിജയൻ", ["ഖസാക്കിന്റെ ഇതിഹാസം", "ധർമ്മപുരാണം", "ഗുരുസാഗരം", "മധുരം ഗായതി", "തലമുറകൾ"]],
  ["എസ്. കെ. പൊറ്റെക്കാട്ട്", ["ഒരു ദേശത്തിന്റെ കഥ", "ഒരു തെരുവിന്റെ കഥ", "വിഷകന്യക", "നാടൻപ്രേമം", "കാപ്പിരികളുടെ നാട്ടിൽ"]],
  ["എം. മുകുന്ദൻ", ["മയ്യഴിപ്പുഴയുടെ തീരങ്ങളിൽ", "ദൈവത്തിന്റെ വികൃതികൾ", "ഡൽഹി", "കേശവന്റെ വിലാപങ്ങൾ", "ഹരിദ്വാറിൽ മണികൾ മുഴങ്ങുന്നു"]],
  ["കുമാരനാശാൻ", ["വീണപൂവ്", "നളിനി", "ലീല", "കരുണ", "ചണ്ഡാലഭിക്ഷുകി"]],
  ["ഉറൂബ്", ["സുന്ദരികളും സുന്ദരന്മാരും", "ഉമ്മാച്ചു", "മിണ്ടാപ്പെണ്ണ്", "അണിയറ", "അമ്മിണി"]],
];
const EN = "The Story of My Experiments with Truth:M. K. Gandhi|The Discovery of India:Jawaharlal Nehru|Glimpses of World History:Jawaharlal Nehru|Wings of Fire:A. P. J. Abdul Kalam|Annihilation of Caste:B. R. Ambedkar|India Wins Freedom:Maulana Azad|Gitanjali:Rabindranath Tagore|The God of Small Things:Arundhati Roy|Malgudi Days:R. K. Narayan|The Guide:R. K. Narayan|Train to Pakistan:Khushwant Singh|Midnight's Children:Salman Rushdie|A Brief History of Time:Stephen Hawking|Animal Farm:George Orwell|The Old Man and the Sea:Ernest Hemingway|War and Peace:Leo Tolstoy|The Argumentative Indian:Amartya Sen|India After Gandhi:Ramachandra Guha|An Era of Darkness:Shashi Tharoor|Sapiens:Yuval Noah Harari";

export function seedShelves(): Record<string, ShelfDoc> {
  const books = [
    ...ML.flatMap(([author, titles]) => titles.map((title) => ({
      title, author, lang: "ml" as const, titleRoman: romanize(title), authorRoman: romanize(author),
    }))),
    ...EN.split("|").map((p) => {
      const [title, author] = p.split(":");
      return { title, author, lang: "en" as const };
    }),
  ];
  const out: Record<string, ShelfDoc> = {};
  books.forEach((b, i) => {
    const id = SHELF_IDS[i % 12];
    const [unitId, n] = id.split("-S");
    out[id] ??= { unitId, shelfNo: Number(n), books: [], updatedAt: 0 };
    out[id].books.push({ ...b, id: `demo${i}`, addedAt: 0 });
  });
  return out;
}
