import { readFile } from "node:fs/promises";
import { ARTICLE_FILE_PATH } from "./constants.ts";
import validateArticle from "./utils/validation.ts";

try {
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- Path comes from internal constant
  const fileContent = await readFile(ARTICLE_FILE_PATH, { encoding: "utf8" });
  const rawArticle: unknown = JSON.parse(fileContent);

  validateArticle(rawArticle);
} catch (error: unknown) {
  console.error("Failed to read parse article", error);
}
