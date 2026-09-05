import { getArticles } from "@/lib/db/articles";
import { JournalManager, type ClientArticle } from "./journal-manager";

export default async function AdminJournalPage() {
  const articles = await getArticles();

  const items: ClientArticle[] = articles.map((article) => ({
    id: article._id.toString(),
    title: article.title,
    category: article.category,
    dateInput: article.date.toISOString().slice(0, 10),
    excerpt: article.excerpt,
    bodyText: article.body.join("\n\n"),
    coverImageUrl: article.coverImage.secureUrl,
  }));

  return <JournalManager articles={items} />;
}
