import { join } from "node:path";

const DATA_PATAH = "data";
const ARTICLE_FILE_NAME = "article.json";

export const ARTICLE_FILE_PATH = join(
  import.meta.dirname,
  "..",
  DATA_PATAH,
  ARTICLE_FILE_NAME,
);
