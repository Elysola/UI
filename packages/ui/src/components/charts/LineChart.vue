<template>
  <figure :class="cn('w-full', props.class)">
    <figcaption v-if="showLegend && series.length" class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
      <span v-for="(item, index) in series" :key="item.name" class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: seriesColor(index) }" aria-hidden="true" />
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
      <defs>
        <linearGradient v-for="(item, index) in series" :id="`${uid}-area-${index}`" :key="item.name" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="seriesColor(index)" stop-opacity="0.22" />
          <stop offset="100%" :stop-color="seriesColor(index)" stop-opacity="0.02" />
        </linearGradient>
      </defs>

      <!-- horizontal gridlines and y ticks -->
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

      <!-- x-axis category labels -->
      <g v-if="showXAxis">
        <text
          v-for="(item, index) in visibleLabels"
          :key="index"
          :x="xPosition(item.index)"
          :y="height - 6"
          text-anchor="middle"
          class="fill-muted-foreground"
          font-size="10"
        >{{ item.text }}</text>
      </g>

      <!-- area fills -->
      <template v-if="area">
        <path
          v-for="(item, index) in seriesGeometries"
          :key="`area-${item.name}`"
          :d="item.areaPath"
          :fill="`url(#${uid}-area-${index})`"
          stroke="none"
        />
      </template>

      <!-- series lines -->
      <path
        v-for="(item, index) in seriesGeometries"
        :key="`line-${item.name}`"
        :d="item.linePath"
        fill="none"
        :stroke="seriesColor(index)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <!-- point markers -->
      <template v-if="showPoints">
        <circle
          v-for="point in allPoints"
          :key="point.key"
          :cx="point.x"
          :cy="point.y"
          r="2.5"
          :fill="point.color"
        />
      </template>
    </svg>
  </figure>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { cn } from '../../utils/cn'
import { createLinearScale, formatTick } from './scale'
import type { LineChartProps } from './types'
import { paletteColor } from './types'

const props = withDefaults(defineProps<LineChartProps>(), {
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
  smooth: true,
  area: false,
  showPoints: false,
  class: ''
})

const uid = useId()

const plot = computed(() => ({
  left: props.showYAxis ? 44 : 8,
  right: 8,
  top: 8,
  bottom: props.showXAxis ? 24 : 8
}))

const pointCount = computed(() => {
  return Math.max(0, ...props.series.map((item) => item.data.length), props.labels.length)
})

const xPosition = (index: number): number => {
  const count = pointCount.value
  const innerWidth = props.width - plot.value.left - plot.value.right
  if (count <= 1) {
    return plot.value.left + innerWidth / 2
  }
  return plot.value.left + (index / (count - 1)) * innerWidth
}

const yScale = computed(() => {
  const values = props.series.flatMap((item) => item.data)
  const min = values.length ? Math.min(...values) : 0
  const max = values.length ? Math.max(...values) : 1
  return createLinearScale({
    domainMin: min,
    domainMax: max,
    outputMin: props.height - plot.value.bottom,
    outputMax: plot.value.top,
    targetTicks: props.yTicks,
    clampZero: props.zeroBaseline
  })
})

const buildLinePath = (points: Array<{ x: number; y: number }>, smooth: boolean): string => {
  if (points.length === 0) {
    return ''
  }
  if (points.length === 1) {
    const point = points[0]
    return `M ${point.x} ${point.y} L ${point.x + 0.01} ${point.y}`
  }
  if (!smooth || points.length === 2) {
    return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  }
  const segments: string[] = [`M ${points[0].x} ${points[0].y}`]
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index]
    const next = points[index + 1]
    const midX = (current.x + next.x) / 2
    const midY = (current.y + next.y) / 2
    if (index === 0) {
      segments.push(`Q ${current.x} ${current.y} ${midX} ${midY}`)
    } else {
      segments.push(`T ${midX} ${midY}`)
    }
  }
  const last = points[points.length - 1]
  segments.push(`T ${last.x} ${last.y}`)
  return segments.join(' ')
}

const seriesGeometries = computed(() => {
  return props.series.map((item) => {
    const points = item.data.map((value, index) => ({
      x: xPosition(index),
      y: yScale.value.scale(value),
      value,
      index
    }))
    const linePath = buildLinePath(points, props.smooth)
    let areaPath = ''
    if (linePath && points.length > 0) {
      const baselineY = yScale.value.scale(Math.max(0, yScale.value.domainMin))
      const first = points[0]
      const last = points[points.length - 1]
      areaPath = `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`
    }
    return { name: item.name, points, linePath, areaPath }
  })
})

const allPoints = computed(() => {
  return seriesGeometries.value.flatMap((geometry, seriesIndex) =>
    geometry.points.map((point) => ({
      key: `${seriesIndex}-${point.index}`,
      x: point.x,
      y: point.y,
      color: seriesColor(seriesIndex)
    }))
  )
})

const visibleLabels = computed(() => {
  const count = pointCount.value
  if (count === 0) {
    return []
  }
  const maxLabels = Math.max(2, Math.floor((props.width - plot.value.left - plot.value.right) / 64))
  const stride = Math.max(1, Math.ceil(count / maxLabels))
  return props.labels
    .map((text, index) => ({ text, index }))
    .filter(({ index }) => index % stride === 0)
})

const seriesColor = (index: number): string => {
  return paletteColor(index, props.series[index]?.color)
}
</script>
