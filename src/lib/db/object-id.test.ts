import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";
import { toObjectId } from "./object-id";

describe("toObjectId", () => {
  it("returns an ObjectId for a valid 24-character hex string", () => {
    const id = new ObjectId().toString();
    const result = toObjectId(id);
    expect(result).toBeInstanceOf(ObjectId);
    expect(result?.toString()).toBe(id);
  });

  it("returns null for a garbage string", () => {
    expect(toObjectId("not-a-valid-id")).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(toObjectId("")).toBeNull();
  });

  it("returns null for a string that is too short", () => {
    expect(toObjectId("abc123")).toBeNull();
  });

  it("returns null for a 24-character string with non-hex characters", () => {
    expect(toObjectId("zzzzzzzzzzzzzzzzzzzzzzzz")).toBeNull();
  });

  it("returns null for a URL-unsafe payload someone might paste into a form field", () => {
    expect(toObjectId("<script>alert(1)</script>")).toBeNull();
  });
});
