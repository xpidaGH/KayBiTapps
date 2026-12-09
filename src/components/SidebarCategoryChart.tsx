import React, { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TUTORIAL_CATEGORIES } from '../data/appConfig';
import { ParsedTutorial, TutorialCategoryKey, UiScaffoldTranslation } from '../types/tutorial';
import { classifyTutorialCategory } from '../utils/tutorialHelpers';

interface SidebarCategoryChartProps {
  allTutorials: ParsedTutorial[];
  completedTutorialIds: ReadonlySet<string>;
  scaffold: UiScaffoldTranslation;
}

interface CategoryChartDatum {
  key: TutorialCategoryKey;
  label: string;
  completed: number;
  remaining: number;
  total: number;
  percent: number;
}

interface TooltipPayloadEntry {
  payload?: CategoryChartDatum;
}

const CategoryTooltip: React.FC<{
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  completedLabel: string;
}> = ({ active, payload, completedLabel }) => {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5 text-xs shadow-sm">
      <div className="font-semibold text-[var(--theme-ink)]">{item.label}</div>
      <div className="mt-0.5 text-[var(--theme-ink-muted)] tabular-nums">
        {item.completed}/{item.total} {completedLabel.toLowerCase()} ({item.percent}%)
      </div>
    </div>
  );
};

export const SidebarCategoryChart: React.FC<SidebarCategoryChartProps> = ({
  allTutorials,
  completedTutorialIds,
  scaffold,
}) => {
  const chartData = useMemo<CategoryChartDatum[]>(() => {
    const totals: Record<TutorialCategoryKey, { completed: number; total: number }> = {
      aiData: { completed: 0, total: 0 },
      securityNet: { completed: 0, total: 0 },
      mediaUi: { completed: 0, total: 0 },
      webFintech: { completed: 0, total: 0 },
      systemsDev: { completed: 0, total: 0 },
    };

    for (const tut of allTutorials) {
      const cat = classifyTutorialCategory(tut);
      totals[cat].total += 1;
      if (completedTutorialIds.has(tut.id)) {
        totals[cat].completed += 1;
      }
    }

    return TUTORIAL_CATEGORIES.map((cfg) => {
      const bucket = totals[cfg.key];
      const total = bucket.total;
      const completed = bucket.completed;
      const remaining = Math.max(0, total - completed);
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        key: cfg.key,
        label: scaffold[cfg.scaffoldKey],
        completed,
        remaining,
        total,
        percent,
      };
    });
  }, [allTutorials, completedTutorialIds, scaffold]);

  return (
    <div className="mb-3 border-b border-[var(--theme-border-subtle)] pb-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--theme-ink)]">
          {scaffold.dashboardHeading || 'Completion by Category'}
        </span>
        <span className="font-medium text-[var(--theme-ink-muted)] tabular-nums">
          {completedTutorialIds.size}/{allTutorials.length}
        </span>
      </div>

      <div dir="ltr" className="mt-2 h-[142px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 2, right: 6, left: 0, bottom: 2 }}
            barSize={10}
          >
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis
              type="category"
              dataKey="label"
              width={92}
              tick={{ fontSize: 11, fill: 'var(--theme-ink-muted)', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--theme-surface-muted)', fillOpacity: 0.6 }}
              content={<CategoryTooltip completedLabel={scaffold.completedLabel || 'Completed'} />}
            />
            <Bar
              dataKey="completed"
              stackId="category"
              fill="#059669"
              radius={[3, 0, 0, 3]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="remaining"
              stackId="category"
              fill="var(--theme-surface-muted)"
              radius={[0, 3, 3, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
