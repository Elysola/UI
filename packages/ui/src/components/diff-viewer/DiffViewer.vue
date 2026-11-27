<template>
  <div :class="cn('overflow-hidden rounded-xl ring-1 ring-inset ring-border bg-card', props.class)">
    <!-- Header -->
    <div class="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-3 py-2">
      <div class="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
        <span class="truncate">{{ oldLabel }}</span>
        <span aria-hidden="true">→</span>
        <span class="truncate">{{ newLabel }}</span>
      </div>
      <div class="flex shrink-0 items-center gap-2 font-mono text-xs rc-tabular-nums">
        <span v-if="diff.addedCount > 0" class="text-emerald-600 dark:text-emerald-400">+{{ diff.addedCount }}</span>
        <span v-if="diff.removedCount > 0" class="text-red-600 dark:text-red-400">−{{ diff.removedCount }}</span>
        <span v-if="diff.addedCount === 0 && diff.removedCount === 0" class="text-muted-foreground">无变更</span>
      </div>
    </div>

    <!-- Unified mode -->
    <div v-if="mode === 'unified'" class="overflow-x-auto font-mono text-xs leading-5" role="table" aria-label="文本差异对比">
      <template v-for="(row, index) in collapsedRows" :key="index">
        <div
          v-if="row.kind === 'gap'"
          class="flex items-center gap-2 border-y border-border/60 bg-muted/40 px-3 py-1 text-[10px] text-muted-foreground select-none"
        >
          ⋯ 隐藏 {{ row.hiddenCount }} 行未变更内容
        </div>
        <div
          v-else-if="row.line"
          :class="cn('flex min-w-0', unifiedRowClasses[row.line.type], wrap ? '' : 'whitespace-pre')"
          role="row"
        >
          <template v-if="showLineNumbers">
            <span class="w-10 shrink-0 select-none border-r border-border/50 px-2 text-right text-muted-foreground/60 rc-tabular-nums">
              {{ row.line.oldLineNumber ?? '' }}
            </span>
            <span class="w-10 shrink-0 select-none border-r border-border/50 px-2 text-right text-muted-foreground/60 rc-tabular-nums">
              {{ row.line.newLineNumber ?? '' }}
            </span>
          </template>
          <span class="w-5 shrink-0 select-none text-center" :class="signClasses[row.line.type]" aria-hidden="true">
            {{ signOf[row.line.type] }}
          </span>
          <span :class="cn('flex-1 px-2', wrap ? 'whitespace-pre-wrap break-all' : '')" role="cell">
            {{ row.line.content || ' ' }}
          </span>
        </div>
      </template>
    </div>

    <!-- Split mode -->
    <div v-else class="overflow-x-auto font-mono text-xs leading-5" role="table" aria-label="文本差异对比">
      <div class="grid min-w-fit grid-cols-2">
        <div class="border-r border-border px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground select-none">
          {{ oldLabel }}
        </div>
        <div class="px-3 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground select-none">
          {{ newLabel }}
        </div>
      </div>
      <template v-for="(row, index) in splitRows" :key="index">
        <div
          v-if="row.kind === 'gap'"
          class="border-y border-border/60 bg-muted/40 px-3 py-1 text-center text-[10px] text-muted-foreground select-none"
        >
          ⋯ 隐藏 {{ row.hiddenCount }} 行未变更内容
        </div>
        <div v-else class="grid min-w-fit grid-cols-2" role="row">
          <!-- old side -->
          <div
            :class="cn(
              'flex min-w-0 border-r border-border',
              row.left?.type === 'removed' ? unifiedRowClasses.removed : '',
              wrap ? '' : 'whitespace-pre'
            )"
          >
            <span v-if="showLineNumbers" class="w-10 shrink-0 select-none border-r border-border/50 px-2 text-right text-muted-foreground/60 rc-tabular-nums">
              {{ row.left?.oldLineNumber ?? '' }}
            </span>
            <span class="w-5 shrink-0 select-none text-center" :class="row.left?.type === 'removed' ? signClasses.removed : 'text-transparent'" aria-hidden="true">
              {{ row.left?.type === 'removed' ? '−' : '·' }}
            </span>
            <span :class="cn('flex-1 px-2', wrap ? 'whitespace-pre-wrap break-all' : '')" role="cell">
              {{ row.left?.content ?? '' }}
            </span>
          </div>
          <!-- new side -->
          <div
            :class="cn(
              'flex min-w-0',
              row.right?.type === 'added' ? unifiedRowClasses.added : '',
              wrap ? '' : 'whitespace-pre'
            )"
          >
            <span v-if="showLineNumbers" class="w-10 shrink-0 select-none border-r border-border/50 px-2 text-right text-muted-foreground/60 rc-tabular-nums">
              {{ row.right?.newLineNumber ?? '' }}
            </span>
            <span class="w-5 shrink-0 select-none text-center" :class="row.right?.type === 'added' ? signClasses.added : 'text-transparent'" aria-hidden="true">
              {{ row.right?.type === 'added' ? '+' : '·' }}
            </span>
            <span :class="cn('flex-1 px-2', wrap ? 'whitespace-pre-wrap break-all' : '')" role="cell">
              {{ row.right?.content ?? '' }}
            </span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'
import { collapseContext, diffLines, type DiffLine } from './diffUtils'
import type { DiffViewerProps } from './types'

const props = withDefaults(defineProps<DiffViewerProps>(), {
  oldText: '',
  newText: '',
  mode: 'unified',
  oldLabel: '当前配置',
  newLabel: '变更后',
  contextLines: 3,
  showLineNumbers: true,
  wrap: false,
  class: ''
})

const diff = computed(() => diffLines(props.oldText, props.newText))

const collapsedRows = computed(() => collapseContext(diff.value.lines, props.contextLines))

const unifiedRowClasses: Record<DiffLine['type'], string> = {
  added: 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-200',
  removed: 'bg-red-500/10 text-red-900 dark:text-red-200',
  context: 'text-foreground/80'
}

const signClasses: Record<DiffLine['type'], string> = {
  added: 'text-emerald-600 dark:text-emerald-400',
  removed: 'text-red-600 dark:text-red-400',
  context: 'text-transparent'
}

const signOf: Record<DiffLine['type'], string> = {
  added: '+',
  removed: '−',
  context: '·'
}

interface SplitRow {
  kind: 'line' | 'gap'
  left?: DiffLine
  right?: DiffLine
  hiddenCount?: number
}

/**
 * Zip the unified line stream into side-by-side rows: consecutive removed
 * and added runs pair up index-by-index; context rows render on both sides.
 */
const splitRows = computed<SplitRow[]>(() => {
  const rows: SplitRow[] = []
  const source = collapsedRows.value
  let index = 0
  while (index < source.length) {
    const row = source[index]
    if (row.kind === 'gap') {
      rows.push({ kind: 'gap', hiddenCount: row.hiddenCount })
      index += 1
      continue
    }
    const line = row.line
    if (!line) {
      index += 1
      continue
    }
    if (line.type === 'context') {
      rows.push({ kind: 'line', left: line, right: line })
      index += 1
      continue
    }
    // Collect the contiguous change block (removed and/or added lines).
    const removed: DiffLine[] = []
    const added: DiffLine[] = []
    while (index < source.length) {
      const current = source[index]
      if (current.kind !== 'line' || !current.line || current.line.type === 'context') break
      if (current.line.type === 'removed') removed.push(current.line)
      else added.push(current.line)
      index += 1
    }
    const pairs = Math.max(removed.length, added.length)
    for (let k = 0; k < pairs; k += 1) {
      rows.push({ kind: 'line', left: removed[k], right: added[k] })
    }
  }
  return rows
})
</script>
