import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import { commonOptions, makeTooltipLabel } from './chartConfig'
import type { ChartOptions, TooltipItem } from 'chart.js'

export function SpendByCategoryChart({
  items,
  currency,
}: {
  items: { label: string; valueCents: number; color?: string }[]
  currency: string
}) {
  const tooltip = makeTooltipLabel(currency)

  const data = useMemo(() => {
    const labels = items.map((i) => i.label)
    const values = items.map((i) => i.valueCents / 100)
    const colors = items.map((i) => i.color ?? '#94a3b8')
    return {
      labels,
      datasets: [
        {
          label: 'Spend',
          data: values,
          backgroundColor: colors,
          borderColor: 'rgba(0,0,0,0.12)',
          borderWidth: 1,
        },
      ],
    }
  }, [items])

  const options: ChartOptions<'doughnut'> = useMemo(
    () => ({
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        tooltip: {
          callbacks: {
            label: (ctx: TooltipItem<'doughnut'>) => {
              const raw = Number(ctx.raw ?? 0)
              return `${ctx.label ?? ''}: ${tooltip(Math.round(raw * 100))}`
            },
          },
        },
      },
    }),
    [tooltip],
  )

  if (!items.length) {
    return <div className="flex h-56 items-center justify-center text-sm text-[color:var(--color-muted)]">No data yet.</div>
  }

  return (
    <div className="h-56">
      <Doughnut data={data} options={options} />
    </div>
  )
}
