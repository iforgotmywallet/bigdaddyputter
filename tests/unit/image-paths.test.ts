import { describe, expect, it } from "vitest";
import { isApprovedImageSource, isManagedMediaKey, isVideoSource, mediaKindForKey, productMediaKey, stillSource } from "@/lib/images/paths";

const origin = "https://putters.s3.us-east-1.amazonaws.com";

describe("product media paths", () => {
  it("accepts product media from the configured bucket only", () => {
    const image = `${origin}/bigdaddyputter/products/face.jpg`;
    expect(isApprovedImageSource(image, origin)).toBe(true);
    expect(isApprovedImageSource(`${origin}/bigdaddyputter/products/videos/a.mov`, origin)).toBe(true);
    expect(isApprovedImageSource(image, "https://other.s3.us-east-1.amazonaws.com")).toBe(false);
    expect(isApprovedImageSource(`${origin}/private/face.jpg`, origin)).toBe(false);
    expect(isApprovedImageSource("/images/a.jpg", origin)).toBe(true);
  });

  it("recognises product videos and finds their poster", () => {
    const src = `${origin}/bigdaddyputter/products/videos/a.mov`;
    expect(isVideoSource(src)).toBe(true);
    expect(stillSource(src)).toBe(`${origin}/bigdaddyputter/products/videos/a.jpg`);
    expect(isVideoSource(`${origin}/bigdaddyputter/products/a.jpg`)).toBe(false);
    expect(stillSource("/images/a.jpg")).toBe("/images/a.jpg");
  });

  it("builds keys with the folder and extension for the file type", () => {
    expect(productMediaKey("image/jpeg", "a")).toBe("bigdaddyputter/products/a.jpg");
    expect(productMediaKey("video/quicktime", "a")).toBe("bigdaddyputter/products/videos/a.mov");
    expect(mediaKindForKey(productMediaKey("video/mp4", "a"))).toBe("video");
    expect(mediaKindForKey(productMediaKey("image/png", "a"))).toBe("image");
  });

  it("rejects lookalike and insecure remote URLs", () => {
    expect(isApprovedImageSource(`${origin}.evil.test/bigdaddyputter/products/a.jpg`, origin)).toBe(false);
    expect(isApprovedImageSource(`${origin.replace("https", "http")}/bigdaddyputter/products/a.jpg`, origin)).toBe(false);
  });

  it("limits managed deletion keys to the product folder", () => {
    expect(isManagedMediaKey("bigdaddyputter/products/item-123.jpg")).toBe(true);
    expect(isManagedMediaKey("bigdaddyputter/products/videos/item-123.mp4")).toBe(true);
    expect(isManagedMediaKey("bigdaddyputter/avatars/item-123.jpg")).toBe(false);
    expect(isManagedMediaKey("bigdaddyputter/products/../avatars/item-123.jpg")).toBe(false);
  });
});
