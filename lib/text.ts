/** Lower-case, accent-free text for search ("Égalité" matches "egalite"). */
export const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const matches = (haystack: string, query: string) => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const h = fold(haystack);
  return words.every((w) => h.includes(w));
};

/** "Il reste {n} questions" + {n: 3} */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
