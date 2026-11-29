<template>
  <div :class="cn('flex flex-col overflow-hidden rounded-xl border border-border bg-slate-950 font-mono text-xs text-slate-200 shadow-sm', props.class)">
    <!-- Header toolbar -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-2">
      <div class="flex items-center gap-2">
        <span class="flex gap-1.5" aria-hidden="true">
          <span class="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span class="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        </span>
        <slot name="title">
          <span class="ml-1 font-medium text-slate-300">{{ title }}</span>
        </slot>
        <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400 rc-tabular-nums">
          {{ lines.length }} lines
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="copyable"
          type="button"
          class="rounded px-1.5 py-1 text-[11px] text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
          :aria-label="copied ? 'Output copied' : 'Copy output'"
          @click="copyOutput"
        >
          {{ copied ? 'Copied' : 'Copy' }}
        </button>
        <slot name="actions" />
      </div>
    </div>

    <!-- Terminal viewport -->
    <div
      ref="viewportRef"
      :style="{ height }"
      :class="cn('overflow-y-auto p-3 text-[12px] leading-relaxed select-text', wrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-x-auto')"
      role="log"
      aria-live="off"
      @scroll.passive="onScroll"
    >
      <div v-if="!lines.length" class="py-8 text-center text-slate-500">
        {{ emptyText }}
      </div>

      <div v-for="(line, lineIndex) in lines" :key="lineIndex" class="flex min-h-[1.25rem] items-baseline">
        <span
          v-if="showLineNumbers"
          class="w-8 shrink-0 select-none text-right text-slate-600 rc-tabular-nums mr-2"
        >
          {{ lineIndex + 1 }}
        </span>
        <span class="flex-1">
          <template v-if="line.spans.length">
            <span
              v-for="(span, spanIndex) in line.spans"
              :key="spanIndex"
              :style="spanCss(span)"
              :class="spanClasses(span)"
            >{{ span.text }}</span>
          </template>
          <template v-else>&nbsp;</template>
        </span>
      </div>

      <div v-if="showCursor" class="flex items-baseline" aria-hidden="true">
        <span v-if="showLineNumbers" class="w-8 shrink-0 mr-2" />
        <span class="terminal-cursor inline-block h-[1.1em] w-[0.6em] translate-y-[0.15em] bg-slate-300" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { cn } from '../../utils/cn'
import { useClipboard } from '../../composables/useClipboard'
import { parseAnsi, stripAnsi } from './ansiParser'
import type { AnsiSpan } from './ansiParser'
import type { TerminalProps } from './types'

const props = withDefaults(defineProps<TerminalProps>(), {
  content: '',
  title: 'Terminal',
  height: '20rem',
  showLineNumbers: false,
  copyable: true,
  autoScroll: true,
  wrap: false,
  emptyText: 'No output',
  showCursor: false,
  class: ''
})

const viewportRef = ref<HTMLElement | null>(null)
const isFollowing = ref(true)

const lines = computed(() => {
  if (!props.content) {
    return []
  }
  return parseAnsi(props.content)
})

const spanCss = (span: AnsiSpan): Record<string, string> => {
  const style: Record<string, string> = {}
  if (span.style.fg) {
    style.color = span.style.fg
  }
  if (span.style.bg) {
    style.backgroundColor = span.style.bg
  }
  return style
}

const spanClasses = (span: AnsiSpan): string => {
  return cn(
    span.style.bold && 'font-bold',
    span.style.dim && 'opacity-60',
    span.style.italic && 'italic',
    span.style.underline && 'underline underline-offset-2',
    span.style.strikethrough && 'line-through'
  )
}

const scrollToBottom = () => {
  if (!viewportRef.value || !isFollowing.value) {
    return
  }
  nextTick(() => {
    if (viewportRef.value) {
      viewportRef.value.scrollTop = viewportRef.value.scrollHeight
    }
  })
}

const onScroll = () => {
  if (!viewportRef.value) {
    return
  }
  const { scrollTop, scrollHeight, clientHeight } = viewportRef.value
  const atBottom = scrollHeight - scrollTop - clientHeight < 24
  isFollowing.value = atBottom
}

watch(
  () => props.content,
  () => {
    if (props.autoScroll && isFollowing.value) {
      scrollToBottom()
    }
  }
)

const { copied, copy } = useClipboard()

const copyOutput = async () => {
  await copy(stripAnsi(props.content))
}
</script>

<style scoped>
.terminal-cursor {
  animation: terminal-blink 1.06s step-end infinite;
}

@keyframes terminal-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}
</style>
