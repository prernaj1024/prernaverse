const US_TO_BRITISH: Record<string, string> = {
  analyze: "analyse",
  analyzing: "analysing",
  analyzed: "analysed",
  catalog: "catalogue",
  catalogs: "catalogues",
};

export function normaliseQuery(input: string) {
  let text = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  text = text
    .split(" ")
    .map((word) => US_TO_BRITISH[word] ?? word)
    .join(" ");

  return text;
}

export const BIO_PROBE =
  /\b(company|employer|salary|wage|years?|experience|age|college|university|location|city|live|based|metric|users?|revenue|profit|cgpa|gpa)\b/;
