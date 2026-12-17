<template>
  <section id="features" class="py-14 sm:py-32 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-10 sm:mb-16">
        <h2 class="text-3xl sm:text-5xl font-bold leading-[1.15] text-gray-900 mb-4">
          Everything You Need in One Place
        </h2>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto">
          Know where you stand with every school and coach, and what to do next.
        </p>
      </div>
      <div
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8"
      >
        <div
          v-for="feature in features"
          :key="feature.title"
          class="bg-linear-to-br from-gray-50 to-green-50 p-5 sm:p-6 rounded-2xl border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all duration-300"
        >
          <div class="flex items-center gap-4 mb-2 sm:block">
            <div
              class="bg-green-600 w-12 h-12 shrink-0 rounded-lg flex items-center justify-center sm:mb-4"
            >
              <component :is="feature.icon" class="w-6 h-6 text-white" />
            </div>
            <h3 class="text-lg font-semibold text-gray-900 sm:mb-2">
              {{ feature.title }}
            </h3>
          </div>
          <p class="text-gray-600 text-sm">{{ feature.description }}</p>
        </div>
      </div>

      <div class="mt-16 text-center">
        <h3 class="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">
          Built for 19 Sports
        </h3>
        <p class="text-gray-600 mb-6 max-w-2xl mx-auto">
          Each with its own recruiting calendar, performance metrics, and NCAA
          rules &mdash; not a baseball app with other sports bolted on.
        </p>
        <ul class="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
          <li
            v-for="sport in sports"
            :key="sport"
            class="px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-sm font-medium text-gray-800"
          >
            {{ sport }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  TargetIcon,
  UsersIcon,
  MessageSquareIcon,
  CalendarIcon,
  ClockIcon,
  BarChartIcon,
} from "~/components/landing-icons";

const features = [
  {
    icon: TargetIcon,
    title: "Build Your School List, Then Work It",
    description:
      "Know exactly where you stand with every school. A 5-stage pipeline takes each one from Researching to Committed, with College Scorecard data — graduation rates, enrollment, costs — to compare them on the facts.",
  },
  {
    icon: UsersIcon,
    title: "Know Every Coach and Where You Stand",
    description:
      "See which coaches are engaging and which need a nudge, with response rates, days since last contact, follow-up reminders, and the full history for every coach.",
  },
  {
    icon: MessageSquareIcon,
    title: "Send the Right Message at the Right Time",
    description:
      "Write to coaches with confidence. 30+ outreach templates cover intros, thank-yous, and visit follow-ups, and intro templates switch to a pre-window version until your sport's NCAA contact window opens.",
  },
  {
    icon: CalendarIcon,
    title: "A 4-Year Roadmap, Not Just a To-Do List",
    description:
      "Always know what to do this month, from freshman year through signing day. Action items flag coaches who haven't replied, upcoming deadlines, and gaps in your profile, with guidance on NCAA eligibility, test prep, and financial aid.",
  },
  {
    icon: ClockIcon,
    title: "Know When Coaches Can Contact You",
    description:
      "Never reach out at the wrong time. 22 NCAA recruiting calendars, built from official NCAA PDFs, show contact, quiet, and dead periods for your sport and division.",
  },
  {
    icon: BarChartIcon,
    title: "Log the Numbers That Get You Recruited",
    description:
      "Give coaches the numbers they look for. Log 66+ sport-specific metrics, from 60-yard dash to GPA, lead with your best one, and share it all on a public profile that shows when coaches view it.",
  },
];

// Same 19 sports, same order, as the canonical FAQ in data/faqs.ts (web PR #1056).
const sports = [
  "Baseball",
  "Softball",
  "Basketball",
  "Football",
  "Soccer",
  "Volleyball",
  "Beach Volleyball",
  "Lacrosse",
  "Field Hockey",
  "Ice Hockey",
  "Track & Field",
  "Cross Country",
  "Swimming",
  "Wrestling",
  "Rowing",
  "Water Polo",
  "Gymnastics",
  "Tennis",
  "Golf",
];
</script>
