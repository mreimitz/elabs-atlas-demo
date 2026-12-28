import { readFile, access } from "node:fs/promises";

const raw = JSON.parse(await readFile(new URL("../src/examples-data.json", import.meta.url), "utf8"));
const errors = [];
const ids = new Set();
const groups = new Set(["decision", "system", "project"]);
const kinds = new Set([
  "Architecture", "Catalog entry", "Chart", "Component", "Data model", "Document",
  "Document design", "Illustration", "Image", "Marketecture", "Process", "Product",
  "Project", "Sequence", "Story", "Story design", "Theme", "Tree", "Whiteboard",
]);
const nonempty = value => typeof value === "string" && value.trim().length > 0;

async function exists(path, prefix) {
  try {
    await access(new URL(path, import.meta.url));
  } catch {
    errors.push(`${prefix}: missing ${path}`);
  }
}

async function validateImage(image, prefix) {
  if (!image || typeof image !== "object") {
    errors.push(`${prefix}: missing image descriptor`);
    return;
  }
  for (const field of ["name", "alt", "file"]) {
    if (!nonempty(image[field])) errors.push(`${prefix}: ${field} is required`);
  }
  if (typeof image.reference !== "boolean") errors.push(`${prefix}: reference must be a boolean`);
  if (!nonempty(image.file) || !/^[a-z0-9][a-z0-9-]*\.(?:jpg|jpeg|png)$/i.test(image.file)) {
    errors.push(`${prefix}: invalid public image filename`);
    return;
  }
  await exists(`../public/assets/examples/${image.file}`, prefix);
  const stem = image.file.replace(/\.[^.]+$/, "");
  for (const width of [360, 720]) {
    await exists(`../public/assets/thumbnails/${stem}-${width}.webp`, prefix);
  }
}

if (!Array.isArray(raw) || !raw.length) throw new Error("The example catalogue must be a nonempty array.");
for (const [index, recipe] of raw.entries()) {
  if (!recipe || typeof recipe !== "object") {
    errors.push(`Recipe ${index + 1}: must be an object`);
    continue;
  }
  const prefix = `Recipe ${recipe.id ?? index + 1}`;
  for (const field of ["id", "title", "description", "prompt"]) {
    if (!nonempty(recipe[field])) errors.push(`${prefix}: ${field} is required`);
  }
  if (typeof recipe.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(recipe.id)) errors.push(`${prefix}: invalid recipe ID`);
  if (ids.has(recipe.id)) errors.push(`${prefix}: duplicate ID`);
  ids.add(recipe.id);
  if (!groups.has(recipe.group)) errors.push(`${prefix}: invalid workflow`);
  if (!kinds.has(recipe.kindLabel)) errors.push(`${prefix}: invalid asset type`);
  if (!Array.isArray(recipe.previews) || !recipe.previews.length) {
    errors.push(`${prefix}: at least one preview is required`);
  } else {
    for (const [index, image] of recipe.previews.entries()) {
      await validateImage(image, `${prefix} preview ${index + 1}`);
    }
  }
  if (recipe.detour !== undefined) await validateImage(recipe.detour, `${prefix} detour`);
}
if (errors.length) throw new Error(`Example catalogue validation failed:\n${errors.join("\n")}`);
console.log(`Validated ${raw.length} recipes, unique IDs, previews and responsive image files.`);
