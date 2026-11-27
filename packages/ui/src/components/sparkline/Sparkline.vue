<template>
  <svg
    :class="cn('inline-block shrink-0 overflow-visible', props.class)"
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    role="img"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    preserveAspectRatio="none"
  >
    <defs v-if="area && geometry.points.length > 1">
      <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="toneColor" stop-opacity="0.25" />
        <stop offset="100%" :stop-color="toneColor" stop-opacity="0.02" />
      </linearGradient>
    </defs>

    <path
      v-if="area && geometry.areaPath"
      :d="geometry.areaPath"
      :fill="`url(#${gradientId})`"
      stroke="none"
    />

    <path
      v-if="geometry.linePath"
      :d="geometry.linePath"
      fill="none"
      :stroke="toneColor"
      :stroke-width="strokeWidth"
      stroke-linecap="round"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
    />

    <circle
      v-if="showLastPoint && lastPoint"
      :cx="lastPoint.x"
      :cy="lastPoint.y"
      :r="strokeWidth + 0.5"
      :fill="toneColor"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'
import { computeGeometry, seriesTrend } from './sparklineUtils'
import type { SparklineProps, SparklineTone } from './types'

const props = withDefaults(defineProps<SparklineProps>(), {
  data: () => [],
  width: 96,
  height: 28,
  strokeWidth: 1.5,
  smooth: true,
  area: true,
  showLastPoint: false,
  tone: 'auto',
  label: '',
  class: ''
})

let instanceCounter = 0
const gradientId = `rc-sparkline-${++instanceCounter}-${Math.random().toString(36).slice(2, 8)}`

const geometry = computed(() =>
  computeGeometry(props.data, {
    width: props.width,
    height: props.height,
    padding: Math.max(1, props.strokeWidth),
    smooth: props.smooth
  })
)

const lastPoint = computed(() => geometry.value.points[geometry.value.points.length - 1])

const resolvedTone = computed<Exclude<SparklineTone, 'auto'>>(() => {
  if (props.tone !== 'auto') return props.tone
  const trend = seriesTrend(props.data)
  if (trend === 'up') return 'success'
  if (trend === 'down') return 'destructive'
  return 'muted'
})

const toneColorClass: Record<Exclude<SparklineTone, 'auto'>, string> = {
  primary: 'var(--primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  destructive: 'var(--destructive)',
  muted: 'var(--muted-foreground)'
}

const toneColor = computed(() => toneColorClass[resolvedTone.value])
</script>
