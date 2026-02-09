import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import { commonOptions, makeTooltipLabel } from './chartConfig'
import type { ChartOptions, TooltipItem } from 'chart.js'

export function SpendOverTimeChart({
  series,
  currency,
}: {
  series: { dateISO: string; valueCents: number }[]
  currency: string
}) {
  const tooltip = makeTooltipLabel(currency)

  const data = useMemo(() => {
    const labels = series.map((p) => p.dateISO.slice(8, 10))
    const values = series.map((p) => p.valueCents / 100)
    return {
      labels,
      datasets: [
        {
          label: 'Daily spend',
          data: values,
          borderColor: 'rgba(15, 118, 110, 0.9)',
          backgroundColor: 'rgba(15, 118, 110, 0.15)',
          fill: true,
          tension: 0.35,
          pointRadius: 2,
        },
      ],
    }
  }, [series])

  const options: ChartOptions<'line'> = useMemo(
    () => ({
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        tooltip: {
          callbacks: {
            label: (ctx: TooltipItem<'line'>) => {
              const raw = Number(ctx.raw ?? 0)
              return tooltip(Math.round(raw * 100))
            },
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => {
              const raw = Number(value ?? 0)
              return tooltip(Math.round(raw * 100))
            },
          },
        },
      },
    }),
    [tooltip],
  )

  if (!series.length) {
    return <div className="flex h-56 items-center justify-center text-sm text-[color:var(--color-muted)]">No data yet.</div>
  }

  return (
    <div className="h-56">
      <Line data={data} options={options} />
    </div>
  )
}
