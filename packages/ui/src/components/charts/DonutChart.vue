<template>
  <figure :class="cn('flex flex-wrap items-center gap-4', props.class)">
    <svg
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      role="img"
      :aria-label="label || undefined"
      :aria-hidden="label ? undefined : 'true'"
      class="block shrink-0"
    >
      <g v-if="!arcs.length">
        <circle
          :cx="center"
          :cy="center"
          :r="radius"
          fill="none"
          stroke="var(--muted)"
          :stroke-width="thickness"
        />
      </g>
      <path
        v-for="arc in arcs"
        :key="arc.name"
        :d="arc.path"
        :fill="arc.color"
      />
      <circle
        :cx="center"
        :cy="center"
        :r="innerRadius"
        fill="var(--card, var(--background))"
      />
      <text
        v-if="centerValue"
        :x="center"
        :y="center - (centerLabel ? 4 : -4)"
        text-anchor="middle"
        dominant-baseline="middle"
        class="fill-foreground rc-tabular-nums"
        font-size="18"
        font-weight="600"
      >{{ centerValue }}</text>
      <text
        v-if="centerLabel"
        :x="center"
        :y="center + (centerValue ? 14 : 0)"
        text-anchor="middle"
        dominant-baseline="middle"
        class="fill-muted-foreground"
        font-size="10"
      >{{ centerLabel }}</text>
    </svg>

    <figcaption v-if="showLegend && arcs.length" class="min-w-32 space-y-1.5">
      <div v-for="arc in arcs" :key="arc.name" class="flex items-center gap-2 text-xs">
        <span class="h-2 w-2 shrink-0 rounded-full" :style="{ backgroundColor: arc.color }" aria-hidden="true" />
        <span class="flex-1 truncate text-muted-foreground">{{ arc.name }}</span>
        <span v-if="showPercentages" class="text-foreground rc-tabular-nums">{{ arc.percentage }}</span>
        <span v-else class="text-foreground rc-tabular-nums">{{ arc.value }}</span>
      </div>
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'
import type { DonutChartProps } from './types'
import { paletteColor } from './types'

const props = withDefaults(defineProps<DonutChartProps>(), {
  slices: () => [],
  size: 160,
  thickness: 22,
  centerLabel: '',
  centerValue: '',
  showLegend: true,
  showPercentages: true,
  label: '',
  class: ''
})

const center = computed(() => props.size / 2)
const radius = computed(() => props.size / 2 - props.thickness / 2 - 1)
const innerRadius = computed(() => props.size / 2 - props.thickness - 2)

const total = computed(() => {
  return props.slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0)
})

const polarPoint = (angleRatio: number, r: number): { x: number; y: number } => {
  const angle = angleRatio * Math.PI * 2 - Math.PI / 2
  return {
    x: center.value + r * Math.cos(angle),
    y: center.value + r * Math.sin(angle)
  }
}

interface DonutArc {
  name: string;
  value: number;
  color: string;
  path: string;
  percentage: string;
}

const arcs = computed<DonutArc[]>(() => {
  const sum = total.value
  if (sum <= 0) {
    return []
  }
  const outerR = radius.value + props.thickness / 2
  const innerR = Math.max(0, radius.value - props.thickness / 2)
  const output: DonutArc[] = []
  let cursor = 0

  props.slices.forEach((slice, index) => {
    const value = Math.max(0, slice.value)
    if (value === 0) {
      return
    }
    const ratio = value / sum
    const start = cursor
    const end = cursor + ratio
    cursor = end

    const color = paletteColor(index, slice.color)
    const percentage = `${(ratio * 100).toFixed(ratio < 0.1 ? 1 : 0)}%`

    // A full circle cannot be drawn with a single arc command; fall back
    // to two half arcs so a sole slice renders as a complete ring.
    if (ratio >= 0.9999) {
      const mid = polarPoint(0.5, outerR)
      const topOuter = polarPoint(0, outerR)
      const topInner = polarPoint(0, innerR)
      const midInner = polarPoint(0.5, innerR)
      const path = [
        `M ${topOuter.x} ${topOuter.y}`,
        `A ${outerR} ${outerR} 0 0 1 ${mid.x} ${mid.y}`,
        `A ${outerR} ${outerR} 0 0 1 ${topOuter.x} ${topOuter.y}`,
        `L ${topInner.x} ${topInner.y}`,
        `A ${innerR} ${innerR} 0 0 0 ${midInner.x} ${midInner.y}`,
        `A ${innerR} ${innerR} 0 0 0 ${topInner.x} ${topInner.y}`,
        'Z'
      ].join(' ')
      output.push({ name: slice.name, value, color, path, percentage })
      return
    }

    const outerStart = polarPoint(start, outerR)
    const outerEnd = polarPoint(end, outerR)
    const innerEnd = polarPoint(end, innerR)
    const innerStart = polarPoint(start, innerR)
    const largeArc = ratio > 0.5 ? 1 : 0
    const path = [
      `M ${outerStart.x} ${outerStart.y}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
      `L ${innerEnd.x} ${innerEnd.y}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
      'Z'
    ].join(' ')
    output.push({ name: slice.name, value, color, path, percentage })
  })
  return output
})
</script>
