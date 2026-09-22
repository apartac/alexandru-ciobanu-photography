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

import { saveEditableContent } from "./actions";
import { getEditableContent } from "@/lib/db/editable-content";
import { getDb } from "@/lib/db/get-db";
import { DEFAULT_EDITABLE_CONTENT } from "@/lib/content/editable-content";
import type { EditableContent } from "@/lib/content/editable-content";

const VALID_CONTENT: EditableContent = {
  ...DEFAULT_EDITABLE_CONTENT,
  home: { ...DEFAULT_EDITABLE_CONTENT.home, intro: "Text nou de test." },
};

function formDataWithPayload(payload: unknown): FormData {
  const fd = new FormData();
  fd.set("payload", JSON.stringify(payload));
  return fd;
}

beforeEach(async () => {
  authed = true;
  mockRevalidatePath.mockClear();
  const db = await getDb();
  await db.collection("editableContent").deleteMany({});
  await db.collection("rateLimits").deleteMany({});
});

describe("saveEditableContent", () => {
  it("rejects when not authenticated", async () => {
    authed = false;
    await expect(
      saveEditableContent({ status: "idle" }, formDataWithPayload(VALID_CONTENT)),
    ).rejects.toThrow("UNAUTHORIZED");
    expect(await getEditableContent()).toEqual(DEFAULT_EDITABLE_CONTENT);
  });

  it("saves the content and revalidates the whole public site", async () => {
    const result = await saveEditableContent({ status: "idle" }, formDataWithPayload(VALID_CONTENT));
    expect(result).toEqual({ status: "success" });
    expect((await getEditableContent()).home.intro).toBe("Text nou de test.");

    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/content");
  });

  it("rejects a missing payload", async () => {
    const result = await saveEditableContent({ status: "idle" }, new FormData());
    expect(result.status).toBe("error");
  });

  it("rejects malformed JSON", async () => {
    const fd = new FormData();
    fd.set("payload", "{not valid json");
    const result = await saveEditableContent({ status: "idle" }, fd);
    expect(result.status).toBe("error");
  });

  it("rejects a submission with a blank required field, without persisting it", async () => {
    const result = await saveEditableContent(
      { status: "idle" },
      formDataWithPayload({ ...VALID_CONTENT, contact: { ...VALID_CONTENT.contact, title: "" } }),
    );
    expect(result.status).toBe("error");
    expect(await getEditableContent()).toEqual(DEFAULT_EDITABLE_CONTENT);
  });

  it("replaces a previous save rather than merging with it", async () => {
    await saveEditableContent({ status: "idle" }, formDataWithPayload(VALID_CONTENT));
    await saveEditableContent(
      { status: "idle" },
      formDataWithPayload({ ...VALID_CONTENT, home: { ...VALID_CONTENT.home, intro: "Alt text." } }),
    );

    expect((await getEditableContent()).home.intro).toBe("Alt text.");
  });
});

describe("admin rate limiting", () => {
  it("throttles saveEditableContent after 30 requests within the window", async () => {
    for (let i = 0; i < 30; i++) {
      await saveEditableContent({ status: "idle" }, formDataWithPayload(VALID_CONTENT));
    }
    const result = await saveEditableContent({ status: "idle" }, formDataWithPayload(VALID_CONTENT));
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/Prea multe cereri/);
  });
});
