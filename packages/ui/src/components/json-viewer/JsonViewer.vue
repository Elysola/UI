<template>
  <div :class="cn('overflow-auto rounded-xl bg-card p-3 font-mono text-xs leading-6 ring-1 ring-inset ring-border', props.class)" :style="maxHeight ? { maxHeight } : undefined">
    <JsonNode
      :name="rootName"
      :value="data"
      :depth="0"
      :initial-expand-depth="initialExpandDepth"
      :copyable="copyable"
      is-root
    />
  </div>
</template>

<script setup lang="ts">
import { cn } from '../../utils/cn'
import JsonNode from './JsonNode.vue'
import type { JsonViewerProps } from './types'

const props = withDefaults(defineProps<JsonViewerProps>(), {
  data: undefined,
  rootName: 'root',
  initialExpandDepth: 1,
  maxHeight: '',
  copyable: false,
  class: ''
})
</script>
