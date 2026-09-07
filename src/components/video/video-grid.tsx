import type { VideoItem } from "@/lib/db/models";
import { EmbedHtml } from "./embed-html";

export function VideoGrid({ items }: { items: VideoItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item._id.toString()} className="flex flex-col gap-3.5">
          <EmbedHtml html={item.embedCode} />
          <span className="text-center text-xl font-light">{item.title}</span>
        </div>
      ))}
    </div>
  );
}
