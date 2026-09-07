import { getVideoItems } from "@/lib/db/video-items";
import { VideoPortfolioManager, type ClientVideoItem } from "./video-portfolio-manager";

export default async function AdminVideoPortfolioPage() {
  const items = await getVideoItems();

  const clientItems: ClientVideoItem[] = items.map((item) => ({
    id: item._id.toString(),
    title: item.title,
    embedCode: item.embedCode,
  }));

  return <VideoPortfolioManager items={clientItems} />;
}
