import { z } from "zod";

const idSchema = z.string().trim().nonempty().length(36);
const titleSchema = z.string().trim().nonempty().max(255);
const authorSchema = z.string().trim().nonempty().max(100);
const pastDateSchema = z
  .string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/, { error: "Date format must be mm/dd/yyyy" })
  .transform((value, ctx) => {
    const [month, day, year] = value.split("/").map(Number);

    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      year > new Date().getFullYear()
    ) {
      ctx.addIssue({ code: "custom", message: "Invalid date" });
      return z.NEVER;
    }

    const zeroIndexMonth = month - 1;
    const date = new Date(year, zeroIndexMonth, day);

    const isReal =
      date.getFullYear() === year &&
      date.getMonth() === zeroIndexMonth &&
      date.getDate() === day;

    if (!isReal) {
      ctx.addIssue({ code: "custom", message: "Invalid date" });
      return z.NEVER;
    }

    return date;
  })
  .refine(
    (date) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return date <= today;
    },
    { error: "Date must be in the past" },
  );

const urlSchema = z.url().startsWith("https://").optional();
const keywordsSchema = z.array(z.string().trim()).min(1).max(3);
const readMinsSchema = z.number().min(1).max(20);
const sourceSchema = z.enum(["ARTICLE", "BLOG", "TWEET", "NEWSPAPER"]);

const ArticleSchema = z
  .object({
    id: idSchema,
    title: titleSchema,
    author: authorSchema,
    modifiedAt: pastDateSchema,
    publishedAt: pastDateSchema.optional(),
    url: urlSchema,
    keywords: keywordsSchema,
    readMins: readMinsSchema,
    source: sourceSchema,
  })
  .superRefine((value, ctx) => {
    if (!value.publishedAt) return;

    if (!value.url) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        error: "URL must be defined if publishedAt is provided",
      });
    }
  });

type FieldErrorItem = {
  field: string;
  errors: string[];
};

const printValidationErrors = (errors: FieldErrorItem[]) => {
  console.log(errors);
};

const parseErrorList = (validationErrors: z.ZodError): FieldErrorItem[] => {
  const { fieldErrors } = z.flattenError(validationErrors);
  const parsedErrors = [];

  for (const [key, value] of Object.entries(fieldErrors)) {
    parsedErrors.push({ field: key, errors: value as string[] });
  }

  return parsedErrors;
};

const validateArticle = (rawArticle: unknown): void => {
  const result = ArticleSchema.safeParse(rawArticle);

  if (result.success) {
    console.log("No errors found");
  } else {
    const parsedErrors = parseErrorList(result.error);
    printValidationErrors(parsedErrors);
  }
};

export default validateArticle;
