import { describe, it, expect } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import FooterSection from "~/components/sections/FooterSection.vue";

describe("footer", () => {
  it("links to the app's public About page", async () => {
    const footer = await mountSuspended(FooterSection);
    const link = footer.get('a[href="https://myrecruitingcompass.com/about"]');
    expect(link.text()).toBe("About us");
  });
});
