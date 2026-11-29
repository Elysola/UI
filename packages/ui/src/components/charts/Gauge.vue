<template>
  <figure :class="cn('inline-flex flex-col items-center', props.class)">
    <svg
      :width="width"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      :aria-label="label || `${displayValue}${unit}`"
      class="block"
    >
      <!-- background track -->
      <path
        :d="trackPath"
        fill="none"
        stroke="var(--muted)"
        :stroke-width="thickness"
        stroke-linecap="round"
      />
      <!-- value arc -->
      <path
        v-if="valuePath"
        :d="valuePath"
        fill="none"
        :stroke="toneColor"
        :stroke-width="thickness"
        stroke-linecap="round"
      />
      <!-- threshold ticks -->
      <g v-for="tick in thresholdTicks" :key="tick.at">
        <line
          :x1="tick.x1"
          :y1="tick.y1"
          :x2="tick.x2"
          :y2="tick.y2"
          stroke="var(--muted-foreground)"
          stroke-width="1"
          opacity="0.6"
        />
      </g>
      <text
        :x="centerX"
        :y="centerY - 6"
        text-anchor="middle"
        dominant-baseline="middle"
        class="fill-foreground rc-tabular-nums"
        font-size="22"
        font-weight="600"
      >{{ displayValue }}<tspan v-if="unit" font-size="12" font-weight="400" class="fill-muted-foreground">{{ unit }}</tspan></text>
      <text
        v-if="caption"
        :x="centerX"
        :y="centerY + 18"
        text-anchor="middle"
        dominant-baseline="middle"
        class="fill-muted-foreground"
        font-size="11"
      >{{ caption }}</text>
    </svg>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'
import { clamp } from './scale'
import type { GaugeProps } from './types'

const props = withDefaults(defineProps<GaugeProps>(), {
  value: 0,
  min: 0,
  max: 100,
  unit: '%',
  width: 200,
  warningAt: 0.7,
  criticalAt: 0.9,
  caption: '',
  label: '',
  class: ''
})

const thickness = 14
// A 240° arc sweeping from -210° to 30° (0° pointing right, clockwise positive).
const startAngle = -210
const endAngle = 30
const sweepDegrees = endAngle - startAngle

const centerX = computed(() => props.width / 2)
const centerY = computed(() => props.width / 2)
const radius = computed(() => props.width / 2 - thickness - 4)
const height = computed(() => {
  // The 240° arc does not reach the bottom of the circle; crop it.
  return centerY.value + radius.value * Math.sin((endAngle * Math.PI) / 180) + thickness + 4
})

const ratio = computed(() => {
  const span = props.max - props.min
  if (span <= 0) {
    return 0
  }
  return clamp((props.value - props.min) / span, 0, 1)
})

const polar = (degrees: number, r: number): { x: number; y: number } => {
  const rad = (degrees * Math.PI) / 180
  return {
    x: centerX.value + r * Math.cos(rad),
    y: centerY.value + r * Math.sin(rad)
  }
}

const arcPath = (fromDegrees: number, toDegrees: number): string => {
  const start = polar(fromDegrees, radius.value)
  const end = polar(toDegrees, radius.value)
  const largeArc = Math.abs(toDegrees - fromDegrees) > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${radius.value} ${radius.value} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

const trackPath = computed(() => arcPath(startAngle, endAngle))

const valuePath = computed(() => {
  if (ratio.value <= 0) {
    return ''
  }
  return arcPath(startAngle, startAngle + sweepDegrees * ratio.value)
})

const displayValue = computed(() => {
  if (Number.isInteger(props.value)) {
    return String(props.value)
  }
  return props.value.toFixed(1)
})

const toneColor = computed(() => {
  if (ratio.value >= props.criticalAt) {
    return 'var(--destructive)'
  }
  if (ratio.value >= props.warningAt) {
    return 'var(--warning)'
  }
  return 'var(--success)'
})

const thresholdTicks = computed(() => {
  return [props.warningAt, props.criticalAt]
    .filter((at) => at > 0 && at < 1)
    .map((at) => {
      const degrees = startAngle + sweepDegrees * at
      const outer = polar(degrees, radius.value + thickness / 2 + 1)
      const inner = polar(degrees, radius.value - thickness / 2 - 1)
      return { at, x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }
    })
})
</script>
