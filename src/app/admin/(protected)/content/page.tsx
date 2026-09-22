import { getEditableContent } from "@/lib/db/editable-content";
import { ContentManager } from "./content-manager";

export default async function AdminContentPage() {
  const initialContent = await getEditableContent();
  return <ContentManager initialContent={initialContent} />;
}
