const pairs = (s: string) => Object.fromEntries(s.split(" ").map((p) => p.split(":")));
const C = pairs("ക:k ഖ:kh ഗ:g ഘ:gh ങ:ng ച:ch ഛ:chh ജ:j ഝ:jh ഞ:nj ട:t ഠ:th ഡ:d ഢ:dh ണ:n ത:th ഥ:th ദ:d ധ:dh ന:n പ:p ഫ:ph ബ:b ഭ:bh മ:m യ:y ര:r ല:l വ:v ശ:sh ഷ:sh സ:s ഹ:h ള:l ഴ:zh റ:r");
const V = pairs("അ:a ആ:aa ഇ:i ഈ:ee ഉ:u ഊ:oo ഋ:ri എ:e ഏ:e ഐ:ai ഒ:o ഓ:o ഔ:au ൻ:n ർ:r ൽ:l ൾ:l ൺ:n ം:m ഃ:h");
const S = pairs("ാ:a ി:i ീ:ee ു:u ൂ:oo ൃ:ri െ:e േ:e ൈ:ai ൊ:o ോ:o ൌ:au ൗ:au");

export function romanize(text: string): string {
  const ch = [...text.normalize("NFC").replace(/[\u200c\u200d]/g, "")];
  return ch.map((c, i) => {
    if (c === "്") return "";
    if (!C[c]) return S[c] ?? V[c] ?? c;
    const next = ch[i + 1];
    return C[c] + (next === "്" || S[next] ? "" : "a");
  }).join("");
}
