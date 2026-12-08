import { isFoundingOpen } from "~/data/founding";

// The page is prerendered, so the build-time answer ships in the HTML and the
// browser re-checks the clock after hydrating. A visitor after the cutoff then
// sees post-founding copy even when the deployed build predates it.
export function useFoundingOpen() {
  const open = useState("founding-open", () => isFoundingOpen());
  onMounted(() => {
    open.value = isFoundingOpen();
  });
  return open;
}
