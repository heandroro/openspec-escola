import type { z } from "zod";
import { ValidationError } from "../domain/errors.js";

export function parseOrThrow<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".") || "_root";
      fields[key] = issue.message;
    }
    throw new ValidationError("Dados inválidos", fields);
  }
  return result.data;
}
