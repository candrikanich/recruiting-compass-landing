<template>
  <div class="w-full max-w-md mx-auto mt-6">
    <div
      v-if="state === 'success'"
      class="bg-white/10 backdrop-blur-xs border border-green-400/50 rounded-2xl px-6 py-4 text-center"
    >
      <p class="text-white font-medium">
        ✅ You're in! Watch your inbox for this month's recruiting dates.
      </p>
    </div>

    <div
      v-else
      class="bg-white/10 backdrop-blur-xs border border-green-400/50 rounded-2xl px-6 py-4"
    >
      <p class="text-green-200 text-sm text-center mb-1 font-medium">
        📅 Get the month's key recruiting dates by email — no spam
      </p>
      <p class="text-green-200/80 text-xs text-center mb-3">
        For parents and guardians of high school athletes
      </p>
      <label
        for="waitlist-email"
        class="block text-green-100 text-xs font-medium mb-1"
      >
        Email address
      </label>
      <div class="flex gap-2">
        <input
          v-model="fax"
          type="text"
          name="fax"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
          class="absolute left-[-9999px] h-px w-px opacity-0"
        />
        <input
          v-model="email"
          id="waitlist-email"
          type="email"
          placeholder="your@email.com"
          :disabled="state === 'loading'"
          class="flex-1 min-w-0 bg-white/15 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-green-200 text-sm focus:outline-hidden focus:border-green-400/70 disabled:opacity-50"
          @keydown.enter="submit"
        />
        <button
          type="button"
          :disabled="!canSubmit"
          class="bg-green-700 hover:bg-green-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          @click="submit"
        >
          <span
            v-if="state === 'loading'"
            class="inline-flex items-center gap-1.5"
          >
            <svg
              class="animate-spin h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
            Sending...
          </span>
          <span v-else>Get the dates</span>
        </button>
      </div>
      <p v-if="state === 'error'" class="text-red-300 text-xs mt-2 text-center">
        {{ errorMessage }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FetchError } from "ofetch";

type State = "idle" | "loading" | "success" | "error";

const email = ref("");
// Honeypot: hidden from people, so a value here means a bot filled the form.
const fax = ref("");
const state = ref<State>("idle");
const errorMessage = ref("");
// Client-only plugin: absent while prerendering, present by the time a visitor submits.
const { $analytics } = useNuxtApp();

const canSubmit = computed(
  () => state.value !== "loading" && email.value.trim().length > 0,
);

async function submit() {
  if (!canSubmit.value) return;
  state.value = "loading";
  errorMessage.value = "";

  try {
    await $fetch("/api/waitlist", {
      method: "POST",
      body: { email: email.value.trim(), fax: fax.value },
    });
    state.value = "success";
    $analytics?.capture("waitlist_subscribed");
  } catch (err) {
    state.value = "error";
    const fetchErr = err as FetchError;
    errorMessage.value =
      fetchErr?.data?.error ?? "Something went wrong. Please try again.";
  }
}
</script>
