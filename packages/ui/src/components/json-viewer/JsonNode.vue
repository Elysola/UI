<template>
  <div :style="depth > 0 ? { paddingLeft: '1.25rem' } : undefined">
    <!-- expandable object / array -->
    <div v-if="isExpandable">
      <button
        type="button"
        class="group inline-flex items-baseline gap-1 rounded px-0.5 text-left hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        <span
          class="inline-block text-muted-foreground transition-transform"
          :class="expanded ? 'rotate-90' : ''"
          aria-hidden="true"
        >▸</span>
        <span v-if="name !== undefined" class="text-foreground/90">{{ displayName }}</span><span v-if="name !== undefined" class="text-muted-foreground">:</span>
        <span class="text-muted-foreground">{{ preview }}</span>
      </button>
      <template v-if="expanded">
        <JsonNode
          v-for="entry in entries"
          :key="entry.key"
          :name="entry.key"
          :value="entry.value"
          :depth="depth + 1"
          :initial-expand-depth="initialExpandDepth"
          :copyable="copyable"
        />
        <div :style="{ paddingLeft: '1.25rem' }" class="text-muted-foreground">{{ closeBracket }}</div>
      </template>
    </div>

    <!-- leaf value -->
    <div v-else class="group inline-flex w-full items-baseline gap-1 whitespace-pre-wrap break-all">
      <span class="w-3 shrink-0" aria-hidden="true" />
      <span v-if="name !== undefined" class="text-foreground/90">{{ displayName }}</span><span v-if="name !== undefined" class="text-muted-foreground">:</span>
      <span :class="valueClasses">{{ displayValue }}</span>
      <button
        v-if="copyable"
        type="button"
        class="invisible ml-1 shrink-0 rounded px-1 text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground group-hover:visible"
        :aria-label="copied ? 'copied' : 'copy value'"
        @click.stop="copyValue"
      >{{ copied ? '✓' : '⧉' }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClipboard } from '../../composables/useClipboard'

const props = withDefaults(defineProps<{
  name?: string | number
  value: unknown
  depth?: number
  initialExpandDepth?: number
  copyable?: boolean
  isRoot?: boolean
}>(), {
  name: undefined,
  depth: 0,
  initialExpandDepth: 1,
  copyable: false,
  isRoot: false
})

const expanded = ref(props.depth < props.initialExpandDepth)

const isArray = computed(() => Array.isArray(props.value))
const isObject = computed(
  () => props.value !== null && typeof props.value === 'object'
)
const isExpandable = computed(() => isObject.value)

const entries = computed(() => {
  if (!isObject.value) return []
  if (isArray.value) {
    return (props.value as unknown[]).map((value, key) => ({ key, value }))
  }
  return Object.entries(props.value as Record<string, unknown>).map(([key, value]) => ({ key, value }))
})

const openBracket = computed(() => (isArray.value ? '[' : '{'))
const closeBracket = computed(() => (isArray.value ? ']' : '}'))

const preview = computed(() => {
  const count = entries.value.length
  const unit = isArray.value ? 'items' : 'keys'
  if (expanded.value) return openBracket.value
  return `${openBracket.value} ${count} ${unit} ${closeBracket.value}`
})

const displayName = computed(() => {
  if (isArrayKey.value) return String(props.name)
  return `"${String(props.name)}"`
})
const isArrayKey = computed(() => typeof props.name === 'number')

const valueType = computed(() => {
  if (props.value === null) return 'null'
  if (props.value === undefined) return 'undefined'
  return typeof props.value
})

const valueClasses = computed(() => {
  switch (valueType.value) {
    case 'string':
      return 'text-emerald-700 dark:text-emerald-400'
    case 'number':
      return 'text-sky-700 dark:text-sky-400'
    case 'boolean':
      return 'text-amber-700 dark:text-amber-400'
    case 'null':
    case 'undefined':
      return 'text-muted-foreground italic'
    default:
      return 'text-foreground'
  }
})

const displayValue = computed(() => {
  if (valueType.value === 'string') return `"${String(props.value)}"`
  if (valueType.value === 'null') return 'null'
  if (valueType.value === 'undefined') return 'undefined'
  return String(props.value)
})

const { copied, copy } = useClipboard({ copiedDuration: 1200 })
function copyValue() {
  const text = valueType.value === 'string' ? String(props.value) : displayValue.value
  void copy(text)
}
</script>
