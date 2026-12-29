import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import {
  createApp,
  createError,
  eventHandler,
  readBody,
  toWebHandler,
} from "h3";
import { createFetch } from "ofetch";
// Nitro's production handler, so the error body is the one visitors' browsers get.
import nitroErrorHandler from "nitropack/runtime/internal/error/prod";
import { addToWaitlist } from "../server/utils/waitlist";
import WaitlistForm from "../components/WaitlistForm.vue";

const requests = vi.fn();
const { send } = vi.hoisted(() => ({
  send: { current: (..._args: unknown[]): unknown => undefined },
}));
mockNuxtImport(
  "$fetch",
  () => ((...args: unknown[]) => send.current(...args)) as never,
);

const useFetcher = (fetcher: ReturnType<typeof createFetch>) => {
  send.current = fetcher as unknown as typeof send.current;
};

const serve = (handler: (email: unknown) => unknown) => {
  const app = createApp({
    onError: (error, event) => nitroErrorHandler(error, event),
  });
  app.use(
    "/api/waitlist",
    eventHandler(async (event) => handler((await readBody(event)).email)),
  );
  const respond = toWebHandler(app);
  return createFetch({
    fetch: (url, init) => {
      requests(init);
      return respond(
        new Request(new URL(String(url), "http://site.test"), init),
      );
    },
    defaults: { retry: 0 },
  });
};

const useServer = (handler: (email: unknown) => unknown) =>
  useFetcher(serve(handler));

const submit = async (email: string) => {
  const wrapper = await mountSuspended(WaitlistForm);
  await wrapper.get("#waitlist-email").setValue(email);
  await wrapper.get("form").trigger("submit");
  await vi.waitFor(async () => {
    await flushPromises();
    expect(wrapper.text()).not.toContain("Sending");
  });
  return wrapper;
};

const emailValue = (wrapper: Awaited<ReturnType<typeof submit>>) =>
  (wrapper.get("#waitlist-email").element as HTMLInputElement).value;

describe("recruiting dates form", () => {
  beforeEach(() => requests.mockClear());

  it("says what to fix when the email is invalid, tied to the input", async () => {
    useServer((email) =>
      addToWaitlist(email, { resendApiKey: "k", resendAudienceId: "a" }),
    );
    const wrapper = await submit("bad@");

    const alert = wrapper.get('[role="alert"]');
    expect(alert.text()).toBe(
      "Enter a valid email address, like name@example.com.",
    );
    const input = wrapper.get("#waitlist-email");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(input.attributes("aria-describedby")).toBe(alert.attributes("id"));
    expect(emailValue(wrapper)).toBe("bad@");
  });

  it("shows a plain message for a server error and keeps the email", async () => {
    useServer(() => {
      throw createError({ statusCode: 500, data: { error: "resend_key_bad" } });
    });
    const wrapper = await submit("parent@example.com");

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "Something went wrong. Please try again.",
    );
    expect(
      wrapper.get("#waitlist-email").attributes("aria-invalid"),
    ).toBeUndefined();
    expect(emailValue(wrapper)).toBe("parent@example.com");
  });

  it("explains a lost connection and keeps the email", async () => {
    useFetcher(
      createFetch({
        fetch: () => Promise.reject(new TypeError("Failed to fetch")),
        defaults: { retry: 0 },
      }),
    );
    const wrapper = await submit("parent@example.com");

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "We couldn't connect. Check your internet connection and try again.",
    );
    expect(emailValue(wrapper)).toBe("parent@example.com");
  });

  it("announces success", async () => {
    useServer(() => ({ success: true }));
    const wrapper = await submit("parent@example.com");

    expect(wrapper.get('[role="status"]').text()).toContain("You're in!");
    // The email goes out on the 1st, not on signup.
    expect(wrapper.get('[role="status"]').text()).toContain(
      "Your next recruiting dates email arrives on the 1st.",
    );
    expect(wrapper.find("form").exists()).toBe(false);
  });

  it("has the announcement region in place before there is anything to say", async () => {
    const wrapper = await mountSuspended(WaitlistForm);
    expect(wrapper.get('[role="status"]').text()).toBe("");
  });

  it("is a real form that browsers can autofill", async () => {
    const wrapper = await mountSuspended(WaitlistForm);
    expect(wrapper.get("form button").attributes("type")).toBe("submit");
    expect(wrapper.get("#waitlist-email").attributes("autocomplete")).toBe(
      "email",
    );
  });

  it("sends once when submitted twice", async () => {
    useServer(() => ({ success: true }));
    const wrapper = await mountSuspended(WaitlistForm);
    await wrapper.get("#waitlist-email").setValue("parent@example.com");
    const form = wrapper.get("form");
    void form.trigger("submit");
    void form.trigger("submit");
    await flushPromises();
    expect(requests).toHaveBeenCalledTimes(1);
  });
});
