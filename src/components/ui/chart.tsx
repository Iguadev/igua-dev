'use client';

import { useId, type ComponentProps } from 'react';
import { Table2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { languageTags, type Language } from '@/lib/i18n/routing';
import { cn } from '@/lib/utils';
import { Disclosure } from './disclosure';

// Adapted from shadcn/ui's new-york-v4 ChartContainer for the site's semantic tokens.
export function ChartContainer({
  className,
  children,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  children: ComponentProps<typeof ResponsiveContainer>['children'];
}) {
  return (
    <div {...props} data-slot="chart" className={cn('h-56 w-full min-w-0 text-xs', className)}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export type ChartFigureProps = {
  title: string;
  summary: string;
  categoryLabel: string;
  seriesLabel: string;
  data: ReadonlyArray<{ label: string; value: number }>;
  language?: Language;
};

const chartCopy = {
  es: { table: 'Ver datos en tabla', empty: 'Todavía no hay datos para mostrar.' },
  pt: { table: 'Ver dados em tabela', empty: 'Ainda não há dados para mostrar.' },
  en: { table: 'View data table', empty: 'No data available yet.' },
};

function ChartFigure({
  type,
  title,
  summary,
  categoryLabel,
  seriesLabel,
  data,
  language = 'es',
}: ChartFigureProps & { type: 'bar' | 'line' }) {
  const id = useId();
  const copy = chartCopy[language];
  const locale = languageTags[language];
  const numbers = new Intl.NumberFormat(locale, { maximumSignificantDigits: 21 });
  const ticks = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  const Chart = type === 'bar' ? BarChart : LineChart;
  const seriesColor = type === 'bar' ? 'var(--chart-1)' : 'var(--chart-2)';
  const points = data.filter((point) => Number.isFinite(point.value));

  return (
    <figure className="m-0 grid min-w-0 gap-4 self-start" aria-labelledby={id}>
      <figcaption className="grid gap-1">
        <strong id={id} className="text-subheading text-foreground">
          {title}
        </strong>
        <p id={`${id}-summary`} className="text-sm text-muted-foreground">
          {summary}
        </p>
      </figcaption>
      {points.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.empty}</p>
      ) : (
        <>
          <div className="min-w-0">
            <div className="mb-2 text-caption text-muted-foreground">{seriesLabel}</div>
            <ChartContainer>
              <Chart
                data={points}
                accessibilityLayer
                title={title}
                aria-describedby={`${id}-summary`}
                margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  minTickGap={20}
                />
                <YAxis
                  width="auto"
                  tick={{ fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  tickFormatter={(value: number) => ticks.format(value)}
                  domain={
                    type === 'bar'
                      ? [(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]
                      : ['auto', 'auto']
                  }
                />
                <Tooltip
                  isAnimationActive={false}
                  cursor={
                    type === 'bar'
                      ? { fill: 'var(--muted)', fillOpacity: 0.16 }
                      : { stroke: 'var(--border)' }
                  }
                  formatter={(value) => (typeof value === 'number' ? numbers.format(value) : value)}
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    color: 'var(--popover-foreground)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                  }}
                  itemStyle={{ color: 'var(--popover-foreground)' }}
                  labelStyle={{ color: 'var(--popover-foreground)', fontWeight: 600 }}
                />
                {type === 'bar' ? (
                  <Bar
                    dataKey="value"
                    name={seriesLabel}
                    fill={seriesColor}
                    maxBarSize={48}
                    isAnimationActive={false}
                  />
                ) : (
                  <Line
                    dataKey="value"
                    name={seriesLabel}
                    type="linear"
                    stroke={seriesColor}
                    strokeWidth={2.5}
                    dot={points.length <= 12 ? { r: 3, fill: seriesColor } : false}
                    activeDot={{ r: 5 }}
                    isAnimationActive={false}
                  />
                )}
              </Chart>
            </ChartContainer>
          </div>
          <Disclosure label={copy.table} icon={<Table2 size={16} />}>
            <table className="w-full table-fixed text-sm">
              <caption className="sr-only">{title}</caption>
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2 text-start font-medium break-words">
                    {categoryLabel}
                  </th>
                  <th scope="col" className="py-2 text-end font-medium break-words">
                    {seriesLabel}
                  </th>
                </tr>
              </thead>
              <tbody>
                {points.map(({ label, value }, index) => (
                  <tr key={`${index}-${label}`} className="border-b border-border last:border-b-0">
                    <th scope="row" className="py-2 text-start font-normal break-words">
                      {label}
                    </th>
                    <td className="py-2 text-end font-mono break-words tabular-nums">
                      {numbers.format(value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Disclosure>
        </>
      )}
    </figure>
  );
}

export function BarChartFigure(props: ChartFigureProps) {
  return <ChartFigure {...props} type="bar" />;
}

export function LineChartFigure(props: ChartFigureProps) {
  return <ChartFigure {...props} type="line" />;
}
