<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Sparkline 迷你趋势图</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        零依赖 SVG 时间序列微图，嵌入 MetricCard、表格行与状态摘要。<code>tone="auto"</code> 依据序列趋势自动着色：上行绿色、下行红色、平稳灰色，全部取自语义化设计令牌。
      </p>
    </div>

    <ComponentExample title="嵌入 MetricCard 的指标趋势">
      <template #description>
        Sparkline 通过 MetricCard 默认插槽组合，趋势色与 delta 颜色保持一致的语义。
      </template>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard title="CPU 利用率" value="62%" delta="+4.2%" trend="up" delta-description="较 1 小时前">
          <Sparkline :data="cpuSeries" :width="180" :height="36" class="mt-3 w-full" show-last-point label="CPU 利用率趋势" />
        </MetricCard>
        <MetricCard title="错误率" value="0.8%" delta="-0.3%" trend="down" delta-description="较 1 小时前">
          <Sparkline :data="errorSeries" :width="180" :height="36" class="mt-3 w-full" show-last-point label="错误率趋势" />
        </MetricCard>
        <MetricCard title="队列深度" value="1,204" delta-description="稳定在容量范围内">
          <Sparkline :data="queueSeries" :width="180" :height="36" class="mt-3 w-full" label="队列深度趋势" />
        </MetricCard>
      </div>
    </ComponentExample>

    <ComponentExample title="显式色调与形态变体">
      <template #description>
        可固定语义色调，或关闭平滑与面积填充获得更工程化的硬边折线。
      </template>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div v-for="variant in variants" :key="variant.name" class="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <p class="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">{{ variant.name }}</p>
          <Sparkline
            :data="cpuSeries"
            :width="140"
            :height="32"
            :tone="variant.tone"
            :smooth="variant.smooth"
            :area="variant.area"
            class="w-full"
          />
        </div>
      </div>
    </ComponentExample>

    <ComponentExample title="表格行内嵌">
      <template #description>
        在服务清单等密度较高的表格中内嵌趋势，tabular-nums 保持数字对齐。
      </template>
      <div class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <th class="px-4 py-2 font-medium">服务</th>
              <th class="px-4 py-2 font-medium">P99 延迟</th>
              <th class="px-4 py-2 font-medium">近 24h</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="service in services" :key="service.name" class="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
              <td class="px-4 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">{{ service.name }}</td>
              <td class="px-4 py-2 rc-tabular-nums text-slate-700 dark:text-slate-300">{{ service.p99 }}</td>
              <td class="px-4 py-2">
                <Sparkline :data="service.series" :width="120" :height="24" :area="false" :stroke-width="1.5" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
function wave(seed: number, length: number, base: number, amplitude: number): number[] {
  return Array.from({ length }, (_, i) => {
    const t = (i + seed) / 3
    return Math.round((base + Math.sin(t) * amplitude + Math.cos(t / 2.7) * amplitude * 0.4) * 10) / 10
  })
}

const cpuSeries = wave(0, 48, 55, 12).map((v, i) => v + i * 0.15)
const errorSeries = wave(7, 48, 3, 1.5).map((v, i) => Math.max(0.2, v - i * 0.04))
const queueSeries = wave(3, 48, 1200, 80)

const variants = [
  { name: 'auto（自动趋势色）', tone: 'auto' as const, smooth: true, area: true },
  { name: 'primary 品牌色', tone: 'primary' as const, smooth: true, area: true },
  { name: 'warning 警示', tone: 'warning' as const, smooth: true, area: true },
  { name: '硬边折线 · 无填充', tone: 'auto' as const, smooth: false, area: false }
]

const services = [
  { name: 'gateway-api', p99: '182ms', series: wave(1, 40, 170, 30) },
  { name: 'auth-service', p99: '94ms', series: wave(5, 40, 90, 12) },
  { name: 'metrics-ingest', p99: '310ms', series: wave(9, 40, 280, 60) },
  { name: 'console-web', p99: '68ms', series: wave(2, 40, 65, 9) }
]
</script>
