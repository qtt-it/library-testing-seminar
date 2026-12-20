import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const localeDirectory = path.resolve(here, "../../libs/i18n");

function load(locale) {
  return JSON.parse(
    readFileSync(path.join(localeDirectory, `${locale}.json`), "utf8"),
  );
}

function keysOf(object, prefix = "") {
  return Object.entries(object).flatMap(([key, value]) => {
    const pathKey = prefix === "" ? key : `${prefix}.${key}`;
    return typeof value === "object" && value !== null
      ? keysOf(value, pathKey)
      : [pathKey];
  });
}

const vi = new Set(keysOf(load("vi")));
const en = new Set(keysOf(load("en")));
const missingVietnamese = [...en].filter((key) => !vi.has(key));
const missingEnglish = [...vi].filter((key) => !en.has(key));

if (missingVietnamese.length > 0 || missingEnglish.length > 0) {
  console.error("i18n key mismatch between libs/i18n/vi.json and en.json");
  if (missingVietnamese.length > 0)
    console.error("Missing from vi:", missingVietnamese);
  if (missingEnglish.length > 0)
    console.error("Missing from en:", missingEnglish);
  process.exit(1);
}

console.log(`i18n schema OK (${vi.size} shared keys)`);
