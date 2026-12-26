<template>
  <section class="relative py-14 sm:py-32 overflow-hidden">
    <div class="absolute inset-0">
      <picture>
        <source
          type="image/avif"
          srcset="
            /images/cta-hero-640.avif   640w,
            /images/cta-hero-1024.avif 1024w,
            /images/cta-hero-1600.avif 1600w,
            /images/cta-hero-1920.avif 1920w
          "
          sizes="100vw"
        />
        <source
          type="image/webp"
          srcset="
            /images/cta-hero-640.webp   640w,
            /images/cta-hero-1024.webp 1024w,
            /images/cta-hero-1600.webp 1600w,
            /images/cta-hero-1920.webp 1920w
          "
          sizes="100vw"
        />
        <img
          src="/images/cta-hero-1920.jpg"
          srcset="
            /images/cta-hero-640.jpg   640w,
            /images/cta-hero-1024.jpg 1024w,
            /images/cta-hero-1600.jpg 1600w,
            /images/cta-hero-1920.jpg 1920w
          "
          sizes="100vw"
          width="1920"
          height="1280"
          alt="Student athlete success"
          class="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <div
        class="absolute inset-0 bg-linear-to-r from-green-900/95 to-emerald-900/95"
      />
    </div>
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] text-white mb-6">
          {{
            foundingOpen ? "Join as a Founding Family" : "Start your free trial"
          }}
        </h2>
        <p v-if="foundingOpen" class="text-xl sm:text-2xl text-green-100 mb-8">
          The Recruiting Compass is live. Families who join by January 31, 2027
          keep full access free for life, for as long as the family account
          stays active and we offer the service.
        </p>
        <p v-else class="text-xl sm:text-2xl text-green-100 mb-8">
          The Recruiting Compass is live. Start with a 30-day free trial, no
          card required.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div
            class="bg-white/10 backdrop-blur-xs rounded-xl p-6 border border-white/20"
          >
            <GiftIcon class="w-10 h-10 text-green-300 mx-auto mb-3" />
            <h3 class="font-semibold text-white mb-2">
              {{ foundingOpen ? "Free for life" : "30-day free trial" }}
            </h3>
            <p v-if="foundingOpen" class="text-green-100 text-sm text-left">
              Join by January 31, 2027. No card required. It stays free for as
              long as your family account stays active and we offer the service.
            </p>
            <p v-else class="text-green-100 text-sm text-left">
              Try full access free for 30 days, no card required. Founding
              families, who signed up by January 31, 2027, keep it free for
              life, for as long as the family account stays active and we offer
              the service.
            </p>
          </div>
          <div
            class="bg-white/10 backdrop-blur-xs rounded-xl p-6 border border-white/20"
          >
            <UsersIcon class="w-10 h-10 text-green-300 mx-auto mb-3" />
            <h3 class="font-semibold text-white mb-2">
              One account per family
            </h3>
            <p class="text-green-100 text-sm text-left">
              Parents and athletes share one workspace built around one athlete
              &mdash; a parent with more than one athlete joins each
              athlete&rsquo;s family and switches between them.
            </p>
          </div>
          <div
            class="bg-white/10 backdrop-blur-xs rounded-xl p-6 border border-white/20"
          >
            <ClockIcon class="w-10 h-10 text-green-300 mx-auto mb-3" />
            <h3 class="font-semibold text-white mb-2">No sales calls</h3>
            <p class="text-green-100 text-sm text-left">
              Published pricing, no ads, and we never sell your data.
            </p>
          </div>
        </div>
        <div
          class="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <a
            :href="signupHref"
            class="inline-flex items-center justify-center bg-white text-green-900 hover:bg-green-50 px-10 py-5 text-xl font-semibold rounded-full shadow-2xl transition-all duration-300"
          >
            Start free on the web
            <ArrowRightIcon class="ml-2 w-6 h-6" />
          </a>
          <AppStoreBadge campaign="landing-cta" />
        </div>
        <p v-if="foundingOpen" class="mt-6 text-green-200 text-sm text-left sm:text-center max-w-xl mx-auto">
          After the founding period: 30-day free trial, then $99/year or
          $12.99/month for one athlete, and $147.99/year or $19.49/month for two
          athletes.
        </p>
        <p v-else class="mt-6 text-green-200 text-sm text-left sm:text-center max-w-xl mx-auto">
          After the 30-day free trial, your account is read-only until you
          subscribe: $99/year or $12.99/month for one athlete, and $147.99/year
          or $19.49/month for two athletes.
        </p>

        <div class="mt-10 pt-4 border-t border-white/10">
          <WaitlistForm />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  ArrowRightIcon,
  GiftIcon,
  ClockIcon,
  UsersIcon,
} from "~/components/landing-icons";
import AppStoreBadge from "~/components/AppStoreBadge.vue";
import WaitlistForm from "~/components/WaitlistForm.vue";
import { useSignupUrl } from "~/composables/useSignupUrl";
import { useFoundingOpen } from "~/composables/useFoundingOpen";

const foundingOpen = useFoundingOpen();
const signupHref = useSignupUrl("landing-cta");
</script>
