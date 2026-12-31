import { describe, expect, it } from "vitest";
import { replyLink } from "@/lib/contact-links";
import { itemCount } from "@/lib/formatting";
import { inquirySchema } from "@/lib/validation/inquiry";

describe("reply links", () => {
  it.each([
    ["email", "ada@example.com", "mailto:ada@example.com"],
    ["email", "ada@example.com?bcc=x@example.com", null],
    ["email", "+852 5555 1234", null],
    ["phone", "+852 5555 1234", "tel:+85255551234"],
    ["whatsapp", "+852 5555 1234", "https://wa.me/85255551234"],
    ["whatsapp", "5555 1234", null],
    ["wechat", "ada_wong", null],
  ])("builds a %s link for %s", (method, value, link) => expect(replyLink(method, value)).toBe(link));
});

it("uses the singular only for one item in English", () => {
  expect(itemCount(1, "items", "en")).toBe("1 item");
  expect(itemCount(2, "items", "en")).toBe("2 items");
  expect(itemCount(1, "件藏品", "zh-hant")).toBe("1 件藏品");
});

it("needs a real address when a customer asks for an email reply", () => {
  const inquiry = { name: "Ada Wong", message: "Is this still available?", locale: "en", consent: "on" };
  expect(inquirySchema.safeParse({ ...inquiry, contactMethod: "email", contactValue: "+852 5555 1234" }).success).toBe(false);
  expect(inquirySchema.safeParse({ ...inquiry, contactMethod: "phone", contactValue: "+852 5555 1234" }).success).toBe(true);
});
