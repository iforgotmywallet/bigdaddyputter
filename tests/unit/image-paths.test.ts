import { describe, expect, it } from "vitest";
import { isApprovedImageSource, isCloudinaryDeliveryUrl, isManagedCloudinaryKey, isVideoSource, mediaKindForKey, productMediaKey, stillSource, webVideoSource } from "@/lib/images/paths";

describe("product image path validation", () => {
  it("accepts product images from the configured Cloudinary cloud", () => {
    const src = "https://res.cloudinary.com/putter-archive/image/upload/v123/bigdaddyputter/products/face.jpg";
    expect(isCloudinaryDeliveryUrl(src, "putter-archive")).toBe(true);
    expect(isApprovedImageSource(src, "putter-archive")).toBe(true);
    expect(isCloudinaryDeliveryUrl(src, "another-cloud")).toBe(false);
  });

  it("recognises product videos and builds their web and poster versions", () => {
    const src = "https://res.cloudinary.com/demo/video/upload/v1/bigdaddyputter/products/videos/a.mov";
    expect(isApprovedImageSource(src, "demo")).toBe(true);
    expect(isApprovedImageSource(src, "other")).toBe(false);
    expect(isVideoSource(src)).toBe(true);
    expect(webVideoSource(src)).toMatch(/vc_h264.*\/v1\/.*\/a\.mp4$/);
    expect(stillSource(src)).toMatch(/so_0.*\/v1\/.*\/a\.jpg$/);
    expect(stillSource("/images/a.jpg")).toBe("/images/a.jpg");
    expect(mediaKindForKey(productMediaKey("video", "a"))).toBe("video");
    expect(mediaKindForKey(productMediaKey("image", "a"))).toBe("image");
  });

  it("rejects lookalike and insecure remote URLs", () => {
    expect(isCloudinaryDeliveryUrl("http://res.cloudinary.com/demo/image/upload/item.jpg")).toBe(false);
    expect(isCloudinaryDeliveryUrl("https://example.com/demo/image/upload/item.jpg")).toBe(false);
    expect(isApprovedImageSource("https://res.cloudinary.com.evil.test/demo/image/upload/item.jpg", "demo")).toBe(false);
  });

  it("limits managed deletion keys to the product folder", () => {
    expect(isManagedCloudinaryKey("bigdaddyputter/products/item-123")).toBe(true);
    expect(isManagedCloudinaryKey("bigdaddyputter/avatars/item-123")).toBe(false);
    expect(isManagedCloudinaryKey("bigdaddyputter/products/../avatars/item-123")).toBe(false);
  });
});
