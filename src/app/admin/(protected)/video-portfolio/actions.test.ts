import { beforeEach, describe, expect, it, vi } from "vitest";

let authed = true;
vi.mock("@/lib/auth/require-admin", () => ({
  requireAdmin: async () => {
    if (!authed) throw new Error("UNAUTHORIZED");
  },
}));

const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

import { saveVideoItem, deleteVideoItem, reorderVideoItems } from "./actions";
import { getVideoItems } from "@/lib/db/video-items";
import { getDb } from "@/lib/db/get-db";

function formDataFrom(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const VALID_FIELDS = {
  title: "Nunta Ana & Ștefan",
  embedCode: '<iframe src="https://vidflow.co/embed/abc"></iframe>',
};

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("videoItems").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveVideoItem", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getVideoItems()).toEqual([]);
  });

  it("creates a new item and returns its real id", async () => {
    const result = await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("success");
    expect(result.saved?.title).toBe(VALID_FIELDS.title);
    expect(typeof result.saved?.id).toBe("string");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/portofoliu-video");
  });

  it("rejects invalid input", async () => {
    const result = await saveVideoItem(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, embedCode: "" }),
    );
    expect(result.status).toBe("error");
    expect(await getVideoItems()).toEqual([]);
  });

  it("updates an existing item by id", async () => {
    const created = await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));
    const id = created.saved!.id;

    await saveVideoItem(
      { status: "idle" },
      formDataFrom({ ...VALID_FIELDS, title: "Titlu Nou", id }),
    );

    const items = await getVideoItems();
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe("Titlu Nou");
  });
});

describe("deleteVideoItem", () => {
  it("rejects when not authenticated", async () => {
    const created = await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));

    authed = false;
    await expect(deleteVideoItem(created.saved!.id)).rejects.toThrow("UNAUTHORIZED");
    expect(await getVideoItems()).toHaveLength(1);
  });

  it("removes the item when authenticated", async () => {
    const created = await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));
    await deleteVideoItem(created.saved!.id);
    expect(await getVideoItems()).toEqual([]);
  });
});

describe("reorderVideoItems", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(reorderVideoItems([])).rejects.toThrow("UNAUTHORIZED");
  });

  it("rewrites order", async () => {
    const a = await saveVideoItem({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, title: "A" }));
    const b = await saveVideoItem({ status: "idle" }, formDataFrom({ ...VALID_FIELDS, title: "B" }));

    await reorderVideoItems([b.saved!.id, a.saved!.id]);

    const items = await getVideoItems();
    expect(items.map((i) => i.title)).toEqual(["B", "A"]);
  });
});

describe("admin rate limiting", () => {
  it("throttles saveVideoItem after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));
    }
    const result = await saveVideoItem({ status: "idle" }, formDataFrom(VALID_FIELDS));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
