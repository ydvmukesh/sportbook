import { cn } from "@/lib/cn";

export type ResultMatchStatItem = {
  label: string;
  value: string;
  detail?: string;
};

type ResultsMatchStatsTableProps = {
  stats: ResultMatchStatItem[];
};

/** 2-column alternating match statistics breakdown shown under an expanded result row. */
export function ResultsMatchStatsTable({ stats }: ResultsMatchStatsTableProps) {
  return (
    <div className="border-t border-l-2 border-border-list border-l-accent-cta">
      {stats.map((stat, idx) => (
        <div
          key={stat.label}
          className={cn(
            "flex items-start border-b border-border-list px-2.5 py-2 text-md text-text-primary last:border-b-0",
            idx % 2 === 0 ? "bg-sidebar-menu-section-band" : "bg-surface-main",
          )}
        >
          <div className="w-[19.375rem] shrink-0 pr-2.5 sm:w-[21.375rem]">
            {stat.label}
          </div>
          <div className="min-w-0 flex-1 pl-2.5 tabular-nums">
            {stat.detail ? (
              <>
                <span className="font-bold">{stat.value}</span>{" "}
                <span>{stat.detail}</span>
              </>
            ) : (
              <span>{stat.value}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
