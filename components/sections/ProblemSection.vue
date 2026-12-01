<template>
  <section class="bg-gray-50 py-14 sm:py-24">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2
        class="text-3xl sm:text-5xl font-bold text-gray-900 mb-12 text-center text-balance"
      >
        Recruiting Is a Second Job Nobody Trained You For
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        <div
          v-for="problem in problems"
          :key="problem.title"
          class="bg-white p-6 rounded-2xl border-t-4 border-green-600 shadow-xs"
        >
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            {{ problem.title }}
          </h3>
          <p class="text-gray-600">{{ problem.description }}</p>
        </div>
      </div>
      <p
        class="mt-12 text-center text-xl sm:text-2xl font-semibold text-gray-900 text-balance"
      >
        The Recruiting Compass puts all of it in one place, for the whole
        family.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
const problems = [
  {
    title: "It's scattered",
    description:
      "Schools in a spreadsheet, coach emails in three inboxes, deadlines on the fridge.",
  },
  {
    title: "The rules change by sport and month",
    description:
      "When a coach can contact your athlete depends on the NCAA calendar for that sport and division.",
  },
  {
    title: "The alternative is expensive",
    description:
      "Recruiting services can charge thousands of dollars for work a family can do themselves.",
  },
];
</script>
