/* global process */
// Preloaded with NODE_OPTIONS=--import so a child `nuxt build` sees a fixed
// clock; the FAQPage JSON-LD is prerendered from isFoundingOpen(Date.now()).
const fixed = Date.parse(process.env.FAKE_NOW ?? "");
if (!Number.isNaN(fixed)) Date.now = () => fixed;
