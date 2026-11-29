<template>
  <figure :class="cn('w-full', props.class)">
    <figcaption v-if="showLegend && series.length" class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
      <span v-for="(item, index) in series" :key="item.name" class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="h-2 w-2 rounded-sm" :style="{ backgroundColor: seriesColor(index) }" aria-hidden="true" />
        {{ item.name }}
      </span>
    </figcaption>

    <svg
      :width="width"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      class="block max-w-full"
    >
      <g v-if="showYAxis">
        <g v-for="tick in yScale.ticks" :key="tick">
          <line
            :x1="plot.left"
            :x2="width - plot.right"
            :y1="yScale.scale(tick)"
            :y2="yScale.scale(tick)"
            stroke="var(--border)"
            stroke-width="1"
            stroke-dasharray="3 4"
          />
          <text
            :x="plot.left - 8"
            :y="yScale.scale(tick)"
            text-anchor="end"
            dominant-baseline="middle"
            class="fill-muted-foreground"
            font-size="10"
          >{{ formatTick(tick) }}</text>
        </g>
      </g>

      <!-- bars -->
      <g v-for="bar in bars" :key="bar.key">
        <rect
          :x="bar.x"
          :y="bar.y"
          :width="bar.width"
          :height="bar.height"
          :fill="bar.color"
          rx="2"
        />
      </g>

      <!-- zero baseline -->
      <line
        :x1="plot.left"
        :x2="width - plot.right"
        :y1="baselineY"
        :y2="baselineY"
        stroke="var(--border)"
        stroke-width="1.5"
      />

      <g v-if="showXAxis">
        <text
          v-for="(item, index) in visibleLabels"
          :key="index"
          :x="categoryCenter(item.index)"
          :y="height - 6"
          text-anchor="middle"
          class="fill-muted-foreground"
          font-size="10"
        >{{ item.text }}</text>
      </g>
    </svg>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'
import { createLinearScale, formatTick } from './scale'
import type { BarChartProps } from './types'
import { paletteColor } from './types'

const props = withDefaults(defineProps<BarChartProps>(), {
  series: () => [],
  labels: () => [],
  width: 560,
  height: 240,
  showLegend: true,
  showXAxis: true,
  showYAxis: true,
  yTicks: 4,
  zeroBaseline: true,
  label: '',
  stacked: false,
  class: ''
})

const plot = computed(() => ({
  left: props.showYAxis ? 44 : 8,
  right: 8,
  top: 8,
  bottom: props.showXAxis ? 24 : 8
}))

const categoryCount = computed(() => {
  return Math.max(0, ...props.series.map((item) => item.data.length), props.labels.length)
})

const innerWidth = computed(() => props.width - plot.value.left - plot.value.right)
const categoryWidth = computed(() => (categoryCount.value ? innerWidth.value / categoryCount.value : 0))

const categoryCenter = (index: number): number => {
  return plot.value.left + categoryWidth.value * index + categoryWidth.value / 2
}

const domainExtent = computed(() => {
  if (props.stacked) {
    const positives: number[] = []
    const negatives: number[] = []
    for (let index = 0; index < categoryCount.value; index += 1) {
      let positiveSum = 0
      let negativeSum = 0
      for (const item of props.series) {
        const value = item.data[index] ?? 0
        if (value >= 0) {
          positiveSum += value
        } else {
          negativeSum += value
        }
      }
      positives.push(positiveSum)
      negatives.push(negativeSum)
    }
    return { min: Math.min(0, ...negatives), max: Math.max(0, ...positives) }
  }
  const values = props.series.flatMap((item) => item.data)
  return {
    min: values.length ? Math.min(0, ...values) : 0,
    max: values.length ? Math.max(0, ...values) : 1
  }
})

const yScale = computed(() => {
  return createLinearScale({
    domainMin: domainExtent.value.min,
    domainMax: domainExtent.value.max,
    outputMin: props.height - plot.value.bottom,
    outputMax: plot.value.top,
    targetTicks: props.yTicks,
    clampZero: props.zeroBaseline
  })
})

const baselineY = computed(() => {
  const clamped = Math.max(yScale.value.domainMin, Math.min(0, yScale.value.domainMax))
  return yScale.value.scale(clamped)
})

interface BarRect {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

const bars = computed<BarRect[]>(() => {
  const output: BarRect[] = []
  const seriesCount = props.series.length
  if (seriesCount === 0 || categoryCount.value === 0) {
    return output
  }
  const slotPadding = categoryWidth.value * 0.2
  const usableWidth = Math.max(1, categoryWidth.value - slotPadding)

  for (let category = 0; category < categoryCount.value; category += 1) {
    const slotX = plot.value.left + categoryWidth.value * category + slotPadding / 2

    if (props.stacked) {
      let positiveCursor = 0
      let negativeCursor = 0
      props.series.forEach((item, seriesIndex) => {
        const value = item.data[category] ?? 0
        if (value === 0) {
          return
        }
        const startCursor = value >= 0 ? positiveCursor : negativeCursor
        const endCursor = startCursor + value
        if (value >= 0) {
          positiveCursor = endCursor
        } else {
          negativeCursor = endCursor
        }
        const y1 = yScale.value.scale(startCursor)
        const y2 = yScale.value.scale(endCursor)
        output.push({
          key: `${seriesIndex}-${category}`,
          x: slotX,
          y: Math.min(y1, y2),
          width: usableWidth,
          height: Math.max(1, Math.abs(y2 - y1)),
          color: seriesColor(seriesIndex)
        })
      })
    } else {
      const barWidth = Math.max(1, usableWidth / seriesCount - 2)
      props.series.forEach((item, seriesIndex) => {
        const value = item.data[category] ?? 0
        const zeroY = yScale.value.scale(Math.max(yScale.value.domainMin, Math.min(0, yScale.value.domainMax)))
        const valueY = yScale.value.scale(value)
        output.push({
          key: `${seriesIndex}-${category}`,
          x: slotX + seriesIndex * (usableWidth / seriesCount) + 1,
          y: Math.min(zeroY, valueY),
          width: barWidth,
          height: Math.max(1, Math.abs(valueY - zeroY)),
          color: seriesColor(seriesIndex)
        })
      })
    }
  }
  return output
})

const visibleLabels = computed(() => {
  const count = categoryCount.value
  if (count === 0) {
    return []
  }
  const maxLabels = Math.max(2, Math.floor(innerWidth.value / 56))
  const stride = Math.max(1, Math.ceil(count / maxLabels))
  return props.labels
    .map((text, index) => ({ text, index }))
    .filter(({ index }) => index % stride === 0)
})

const seriesColor = (index: number): string => {
  return paletteColor(index, props.series[index]?.color)
}
</script>
