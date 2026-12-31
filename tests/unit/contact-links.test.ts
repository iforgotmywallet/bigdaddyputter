import { describe, expect, it } from "vitest";
import { emailIn, mailLink, replyLink } from "@/lib/contact-links";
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

describe("writing to a customer", () => {
  it("finds an address whatever contact method was picked", () => {
    expect(emailIn("ada@example.com")).toBe("ada@example.com");
    expect(emailIn("+852 9123 4567, ada.lee+golf@example.co.uk.")).toBe("ada.lee+golf@example.co.uk");
    expect(emailIn("邮箱：ada@example.com")).toBe("ada@example.com");
    for (const value of ["+852 9123 4567", "wechat_ada", "ada@", "@ada", "a@b"]) expect(emailIn(value)).toBeNull();
    expect(emailIn("ada@example.com?bcc=other@example.com")).toBe("ada@example.com");
  });

  it("fills in the address and an encoded subject", () => {
    expect(mailLink("ada@example.com")).toBe("mailto:ada@example.com");
    expect(mailLink("ada@example.com", "Re: A & B?")).toBe("mailto:ada@example.com?subject=Re%3A%20A%20%26%20B%3F");
  });
});
