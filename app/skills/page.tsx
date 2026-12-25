import PageShell from "@/components/layout/PageShell";
import SkillsTable from "@/components/sections/SkillsTable";
export const metadata = { title: "Skills" };
export default function Skills() {
  return (
    <PageShell n="02" label="TECHNICAL ASSESSMENT" title="Skills">
      <SkillsTable />
    </PageShell>
  );
}
