<template>
  <section
    class="relative min-h-svh flex items-center justify-center overflow-hidden bg-linear-to-br from-green-950 via-green-900 to-emerald-900"
  >
    <div class="absolute inset-0 overflow-hidden">
      <div class="hero-blob hero-blob-1" />
      <div class="hero-blob hero-blob-2" />
      <div class="hero-blob hero-blob-3" />
    </div>

    <div
      class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center"
    >
      <h1
        class="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight sm:leading-[1.1] text-balance"
      >
        College recruiting, organized
        <span
          class="block bg-linear-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent"
        >
          for athletes and their families
        </span>
      </h1>
      <p
        class="hero-subhead text-lg sm:text-2xl text-green-100 mb-12 max-w-3xl mx-auto text-balance"
      >
        Every school, coach, and NCAA deadline in one place, so you always know
        where you stand and what to do next. For 19 sports. No recruiting
        service required.
      </p>
      <div
        class="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in delay-1"
      >
        <a
          :href="signupHref"
          class="inline-flex items-center justify-center bg-linear-to-r from-green-700 to-emerald-700 hover:from-green-800 hover:to-emerald-800 text-white px-6 sm:px-8 py-4 sm:py-5 text-base sm:text-xl font-semibold rounded-full shadow-2xl transition-all duration-300"
        >
          Start free on the web
          <ArrowRightIcon class="ml-2 w-5 h-5" />
        </a>
        <AppStoreBadge campaign="landing-hero" />
      </div>
      <p v-if="foundingOpen" class="mt-6 text-green-100 fade-in delay-2">
        Join by January 31, 2027 as a Founding Family and get full access
        <strong class="text-white">free for life</strong>, for as long as your
        family account stays active and we offer the service. No card required.
      </p>
      <p v-else class="mt-6 text-green-100 fade-in delay-2">
        Start with a
        <strong class="text-white">30-day free trial</strong>, no card required,
        then pricing is per athlete.
      </p>

      <p class="mt-16 text-green-200 text-sm fade-in delay-3">
        {{
          iosLive
            ? "Available now on Web, iPhone & iPad"
            : "Live now on the web"
        }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import AppStoreBadge from "~/components/AppStoreBadge.vue";
import { ArrowRightIcon } from "~/components/landing-icons";
import { iosLive } from "~/data/site";
import { useSignupUrl } from "~/composables/useSignupUrl";
import { useFoundingOpen } from "~/composables/useFoundingOpen";

const foundingOpen = useFoundingOpen();
const signupHref = useSignupUrl("landing-hero");
</script>

<style scoped>
@reference "../../assets/css/main.css";

.hero-blob {
  @apply absolute rounded-full mix-blend-multiply filter blur-xl opacity-20;
  width: 20rem;
  height: 20rem;
}

.hero-blob-1 {
  @apply bg-green-500;
  top: -10rem;
  left: -10rem;
  animation: blob1 20s ease-in-out infinite;
}

.hero-blob-2 {
  @apply bg-emerald-500;
  top: 10rem;
  right: -10rem;
  animation: blob2 25s ease-in-out infinite;
}

.hero-blob-3 {
  @apply bg-teal-500;
  bottom: -10rem;
  left: 33%;
  animation: blob3 15s ease-in-out infinite;
}

@keyframes blob1 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  33% {
    transform: translate(100px, 50px);
  }
  66% {
    transform: translate(0, 0);
  }
}

@keyframes blob2 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  33% {
    transform: translate(-100px, 100px);
  }
  66% {
    transform: translate(0, 0);
  }
}

@keyframes blob3 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  33% {
    transform: translate(50px, -50px);
  }
  66% {
    transform: translate(0, 0);
  }
}

.fade-in {
  opacity: 0;
  animation: fadeInUp 0.8s ease forwards;
}

.fade-in.delay-1 {
  animation-delay: 0.2s;
}

.fade-in.delay-2 {
  animation-delay: 0.4s;
}

.fade-in.delay-3 {
  animation-delay: 0.6s;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-blob,
  .fade-in {
    animation: none;
    opacity: 1;
  }
}
</style>
