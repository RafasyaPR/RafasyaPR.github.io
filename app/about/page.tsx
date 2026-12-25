import PageShell from "@/components/layout/PageShell";
import AboutRecord from "@/components/sections/AboutRecord";

export const metadata = { title: "About Me" };

export default function About() {
  return (
    <PageShell n="01" label="PERSONNEL PROFILE" title="About Me">
      <AboutRecord as="h2" />
    </PageShell>
  );
}
