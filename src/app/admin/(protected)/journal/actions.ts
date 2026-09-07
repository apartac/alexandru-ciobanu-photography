"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createArticle, updateArticle, deleteArticleById, getArticleById } from "@/lib/db/articles";
import { uploadImageFile, deleteImageFile, UploadError } from "@/lib/uploads";
import { ArticleSchema, parseBodyText } from "@/lib/validation/article";
import { checkAdminRateLimit } from "@/lib/rate-limit";

export interface ArticleFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function saveArticle(
  _prevState: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("journal");
  if (!allowed) {
    return { status: "error", message: `Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.` };
  }

  const parsed = ArticleSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    date: formData.get("date"),
    excerpt: formData.get("excerpt"),
    bodyText: formData.get("bodyText"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Completează toate câmpurile." };
  }

  const id = formData.get("id");
  const coverFile = formData.get("cover");
  const body = parseBodyText(parsed.data.bodyText);

  const input = {
    title: parsed.data.title,
    category: parsed.data.category,
    date: new Date(parsed.data.date),
    excerpt: parsed.data.excerpt,
    body,
  };

  try {
    if (typeof id === "string" && id) {
      const newCoverFile = coverFile instanceof File && coverFile.size > 0 ? coverFile : null;
      // Read the current cover before it's overwritten — only relevant (and
      // only fetched) when a replacement is actually being uploaded.
      const previousArticle = newCoverFile ? await getArticleById(id) : null;
      const coverImage = newCoverFile ? await uploadImageFile(newCoverFile, "articles") : undefined;
      await updateArticle(id, input, coverImage);
      if (previousArticle) await deleteImageFile(previousArticle.coverImage.publicId);
    } else {
      if (!(coverFile instanceof File) || coverFile.size === 0) {
        return { status: "error", message: "Adaugă o fotografie de copertă." };
      }
      const coverImage = await uploadImageFile(coverFile, "articles");
      await createArticle(input, coverImage);
    }
  } catch (err) {
    if (err instanceof UploadError) return { status: "error", message: err.message };
    throw err;
  }

  revalidatePath("/admin/journal");
  revalidatePath("/jurnal");
  return { status: "success" };
}

export async function deleteArticle(id: string) {
  await requireAdmin();
  const { allowed, retryAfterSeconds } = await checkAdminRateLimit("journal");
  if (!allowed) throw new Error(`Prea multe cereri. Așteaptă ${retryAfterSeconds} secunde.`);
  const article = await getArticleById(id);
  await deleteArticleById(id);
  if (article) await deleteImageFile(article.coverImage.publicId);
  revalidatePath("/admin/journal");
  revalidatePath("/jurnal");
}
