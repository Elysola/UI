<template>
  <footer :class="cn('flex flex-col gap-4 border-t border-border py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between', props.class)">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a v-if="editUrl" :href="editUrl" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4Z" /></svg>
        编辑此页
      </a>
      <a v-if="issueUrl" :href="issueUrl" target="_blank" rel="noopener noreferrer" class="transition-colors hover:text-foreground">报告问题</a>
      <button v-if="showShare" type="button" class="transition-colors hover:text-foreground" @click="sharePage">分享页面</button>
      <button type="button" class="transition-colors hover:text-foreground" @click="copyPageUrl">{{ copied ? '链接已复制' : '复制页面链接' }}</button>
    </div>
    <div class="flex flex-wrap items-center gap-4">
      <div v-if="showFeedback" class="flex items-center gap-2" role="group" aria-label="文档反馈">
        <span>内容有帮助吗？</span>
        <button type="button" :aria-pressed="feedback === 'yes'" class="rounded p-1 transition-colors hover:bg-muted hover:text-foreground" @click="setFeedback('yes')" aria-label="内容有帮助">👍</button>
        <button type="button" :aria-pressed="feedback === 'no'" class="rounded p-1 transition-colors hover:bg-muted hover:text-foreground" @click="setFeedback('no')" aria-label="内容没有帮助">👎</button>
      </div>
      <time v-if="updatedAt" class="whitespace-nowrap">最后更新于 {{ updatedAt }}</time>
    </div>
    <span v-if="feedback" class="sr-only" role="status" aria-live="polite">感谢您的反馈</span>
  </footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { cn } from '../../utils/cn'
import type { FeedbackBarProps } from './types'

const props = withDefaults(defineProps<FeedbackBarProps>(), {
  editUrl: '',
  issueUrl: '',
  updatedAt: '',
  pageUrl: '',
  showShare: true,
  showFeedback: true,
  class: ''
})

const emit = defineEmits<{
  (event: 'feedback', value: 'yes' | 'no'): void
  (event: 'copied'): void
  (event: 'shared'): void
}>()

const copied = ref(false)
const feedback = ref<'yes' | 'no' | ''>('')

function getPageUrl() {
  return props.pageUrl || (typeof window !== 'undefined' ? window.location.href : '')
}

async function copyPageUrl() {
  const url = getPageUrl()
  if (!url) return
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    emit('copied')
    window.setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Clipboard permissions may be unavailable in non-secure contexts.
  }
}

async function sharePage() {
  const url = getPageUrl()
  if (typeof navigator !== 'undefined' && 'share' in navigator) {
    await navigator.share({ title: document.title, url })
    emit('shared')
  } else {
    await copyPageUrl()
  }
}

function setFeedback(value: 'yes' | 'no') {
  feedback.value = value
  emit('feedback', value)
}
</script>
