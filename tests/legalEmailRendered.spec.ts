import { describe, it, expect, beforeAll } from "vitest";
import { mount } from "@vue/test-utils";
import TermsPage from "~/pages/legal/terms.vue";
import PrivacyPage from "~/pages/legal/privacy.vue";

const SENTENCE = "Each non-transactional email has an unsubscribe link.";

const readerText = (page: object): string =>
  mount(page, {
    global: { stubs: { NuxtLink: { template: "<a><slot /></a>" } } },
  })
    .text()
    .replace(/\s+/g, " ");

describe.each([
  ["terms", TermsPage, "December 23, 2026"],
  ["privacy", PrivacyPage, "December 20, 2026"],
])("rendered %s page: unsubscribe wording (#2268)", (_name, page, updated) => {
  let text = "";
  beforeAll(() => {
    text = readerText(page);
  });

  it("shows the unsubscribe sentence to the reader", () => {
    expect(text).toContain(SENTENCE);
  });

  it("shows its own Last Updated date", () => {
    expect(text).toContain(`Last Updated: ${updated}`);
  });

  it("no longer says any email has no unsubscribe link", () => {
    expect(text).not.toMatch(/no unsubscribe link/i);
    expect(text).not.toContain("Follow-up reminders and event alerts do not.");
  });
});
