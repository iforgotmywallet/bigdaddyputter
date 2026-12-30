import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEDIA_ORIGIN } from "@/lib/images/bucket";
import { createMediaUpload, deleteMedia } from "@/lib/images/s3";
import { S3Client, type DeleteObjectCommand } from "@aws-sdk/client-s3";

vi.mock("server-only", () => ({}));

const policyOf = (fields: Record<string, string>) => JSON.parse(Buffer.from(fields.Policy, "base64").toString()) as { conditions: unknown[] };

describe("S3 media storage", () => {
  beforeEach(() => {
    vi.stubEnv("S3_ACCESS_KEY_ID", "test");
    vi.stubEnv("S3_SECRET_ACCESS_KEY", "test");
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

  it("signs an image upload limited to one key, type and size", async () => {
    const upload = await createMediaUpload("image/png");
    expect(upload.storageKey).toMatch(/^bigdaddyputter\/products\/[\w-]+\.png$/);
    expect(upload.src).toBe(`${MEDIA_ORIGIN}/${upload.storageKey}`);
    expect(upload.poster).toBeUndefined();
    const { conditions } = policyOf(upload.file.fields);
    expect(conditions).toContainEqual({ key: upload.storageKey });
    expect(conditions).toContainEqual({ "Content-Type": "image/png" });
    expect(conditions).toContainEqual(["content-length-range", 1, 12 * 1024 * 1024]);
  });

  it("signs a poster upload next to each video", async () => {
    const upload = await createMediaUpload("video/quicktime");
    expect(upload.poster?.fields.key).toBe(upload.storageKey.replace(/\.mov$/, ".jpg"));
    expect(upload.poster?.fields["Content-Type"]).toBe("image/jpeg");
  });

  it("deletes a video together with its poster and refuses other keys", async () => {
    const send = vi.spyOn(S3Client.prototype, "send").mockImplementation(async () => ({}));
    await deleteMedia("bigdaddyputter/products/videos/a.mp4");
    expect(send.mock.calls.map(([command]) => (command as DeleteObjectCommand).input.Key)).toEqual(["bigdaddyputter/products/videos/a.mp4", "bigdaddyputter/products/videos/a.jpg"]);
    await expect(deleteMedia("other/a.jpg")).rejects.toThrow();
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("fails clearly without credentials", async () => {
    vi.stubEnv("S3_ACCESS_KEY_ID", "");
    await expect(createMediaUpload("image/jpeg")).rejects.toThrow("not configured");
  });
});
