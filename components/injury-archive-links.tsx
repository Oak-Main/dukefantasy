import { injuryArchiveWeeks } from "@/lib/injury-archive";

export function InjuryArchiveLinks({ current }: { current?: number }) {
  return (
    <nav className="apex-container db-section injury-archive-links" aria-label="Injury archive">
      <strong>Earlier weeks</strong>
      {injuryArchiveWeeks.filter((week) => week !== current).map((week) => <a key={week} href={`/injuries/week-${week}`}>Week {week}</a>)}
    </nav>
  );
}
