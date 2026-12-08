import rows from "./foods-usda.json";
import type { Food } from "./journal";
const substitutions: Record<string, string> = {
  roti: "chapati",
  dahl: "lentils",
  dal: "lentils",
  curd: "yogurt",
  bananas: "banana",
  eggs: "egg",
  oats: "oatmeal",
};
const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
const index = rows.map((r) => ({ row: r, words: words(String(r[0])) }));
export function searchCatalogue(term: string): Food[] {
  const query = words(term).map((w) => substitutions[w] ?? w);
  if (!query.length) return [];
  return index
    .filter((v) =>
      query.every((q) => v.words.some((w) => w === q || w.startsWith(q))),
    )
    .sort((a, b) => {
      function rank(v: typeof a) {
        return (
          (v.words.includes("raw") ? 12 : 0) +
          (String(v.row[0]).toLowerCase().split(",")[0] === query.join(" ")
            ? 45
            : 0) +
          (query.includes(v.words[0]) ? 100 : 0) +
          query.filter((q) => v.words.includes(q)).length * 10 -
          v.words.length
        );
      }
      return rank(b) - rank(a);
    })
    .slice(0, 12)
    .map(({ row: [name, fdc, kcal, protein, carbs, fat] }) => ({
      name: String(name),
      quantity: "1",
      unit: "100 g",
      basis: "100g",
      kcal: String(kcal),
      protein: protein == null ? "" : String(protein),
      carbs: carbs == null ? "" : String(carbs),
      fat: fat == null ? "" : String(fat),
      source: "USDA FNDDS 2021–2023 #" + fdc,
    }));
}
