import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUpload = vi.fn();
vi.mock("@/lib/cloudinary", () => ({
  default: { uploader: { upload: (...args: unknown[]) => mockUpload(...args) } },
}));

import { uploadImageFile, UploadError } from "./uploads";

function fakeFile(overrides: Partial<{ type: string; size: number }> = {}): File {
  const size = overrides.size ?? 1000;
  return {
    type: overrides.type ?? "image/png",
    size,
    arrayBuffer: async () => new ArrayBuffer(size),
  } as unknown as File;
}

beforeEach(() => {
  mockUpload.mockReset();
});

describe("uploadImageFile", () => {
  it("rejects a non-image file without calling Cloudinary", async () => {
    const file = fakeFile({ type: "application/pdf" });
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("rejects a file over 10MB without calling Cloudinary", async () => {
    const file = fakeFile({ size: 10 * 1024 * 1024 + 1 });
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("accepts a file exactly at the 10MB limit", async () => {
    mockUpload.mockResolvedValue({
      public_id: "articles/p1",
      secure_url: "https://res.cloudinary.com/x/articles/p1.jpg",
      width: 800,
      height: 600,
    });
    const file = fakeFile({ size: 10 * 1024 * 1024 });
    await expect(uploadImageFile(file, "articles")).resolves.toBeDefined();
  });

  it("uploads a valid image as a base64 data URI to the given folder", async () => {
    mockUpload.mockResolvedValue({
      public_id: "galleries/p1",
      secure_url: "https://res.cloudinary.com/x/galleries/p1.jpg",
      width: 1600,
      height: 1067,
    });

    const file = fakeFile({ type: "image/jpeg" });
    const result = await uploadImageFile(file, "galleries");

    expect(mockUpload).toHaveBeenCalledTimes(1);
    const [dataUri, options] = mockUpload.mock.calls[0];
    expect(dataUri).toMatch(/^data:image\/jpeg;base64,/);
    expect(options).toEqual({ folder: "galleries" });

    expect(result).toEqual({
      publicId: "galleries/p1",
      secureUrl: "https://res.cloudinary.com/x/galleries/p1.jpg",
      width: 1600,
      height: 1067,
    });
  });

  it("rejects a zero-byte file with an otherwise-valid image type, without calling Cloudinary", async () => {
    const file = fakeFile({ size: 0, type: "image/png" });
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("MIME-type check is case-sensitive — an uppercase type is rejected (documented limitation, not expected in practice since browsers report lowercase types)", async () => {
    const file = fakeFile({ type: "IMAGE/PNG" });
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("accepts other image subtypes (webp, gif, svg) equally", async () => {
    mockUpload.mockResolvedValue({
      public_id: "articles/p1",
      secure_url: "https://res.cloudinary.com/x/articles/p1.webp",
      width: 100,
      height: 100,
    });
    const file = fakeFile({ type: "image/webp" });
    await expect(uploadImageFile(file, "articles")).resolves.toBeDefined();
  });

  it("wraps an unexpected Cloudinary error as an UploadError instead of an uncaught exception", async () => {
    mockUpload.mockRejectedValue(new Error("Network timeout"));
    const file = fakeFile();
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    await expect(uploadImageFile(file, "articles")).rejects.toThrow("Network timeout");
  });

  it("wraps a plain-object Cloudinary API error (no Error prototype) using its .message", async () => {
    mockUpload.mockRejectedValue({ message: "cloud_name is disabled", name: "Error", http_code: 401 });
    const file = fakeFile();
    await expect(uploadImageFile(file, "articles")).rejects.toThrow(UploadError);
    await expect(uploadImageFile(file, "articles")).rejects.toThrow("cloud_name is disabled");
  });
});
