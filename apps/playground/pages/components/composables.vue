<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Composables 组合式函数</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        面向控制台场景的异步状态、剪贴板、防抖节流、轮询与键盘快捷键基础设施。这些组合式函数支撑 CopySnippet、CommandPalette 等组件的内部实现，也可以直接用于业务侧的数据视图。
      </p>
    </div>

    <ComponentExample title="useClipboard 剪贴板">
      <template #description>
        一键复制文本，自带成功反馈窗口与降级方案。CopySnippet、InlineCode 均复用此能力。
      </template>
      <div class="flex items-center gap-3">
        <Input v-model="clipboardText" class="max-w-xs" placeholder="输入要复制的文本" />
        <Button size="sm" variant="outline" @click="copyText">
          {{ clipboardCopied ? '已复制' : '复制' }}
        </Button>
      </div>
    </ComponentExample>

    <ComponentExample title="useDebounce 搜索防抖">
      <template #description>
        输入停止 300ms 后才触发一次"查询"，适合搜索联想场景。观察查询次数远少于输入次数。
      </template>
      <div class="space-y-3">
        <Input v-model="searchText" class="max-w-xs" placeholder="快速输入试试" />
        <p class="text-sm text-slate-600 dark:text-slate-400">
          输入次数：<span class="font-mono">{{ keystrokes }}</span>，
          实际查询次数：<span class="font-mono">{{ queryCount }}</span>，
          最近查询：<span class="font-mono">{{ lastQuery || '—' }}</span>
        </p>
      </div>
    </ComponentExample>

    <ComponentExample title="useAsyncState 异步状态">
      <template #description>
        为手动触发的异步任务托管 loading / error / state 生命周期，并丢弃过期结果。
      </template>
      <div class="space-y-3">
        <div class="flex items-center gap-3">
          <Button size="sm" :loading="taskLoading" @click="runTask">模拟拉取节点列表</Button>
          <Button size="sm" variant="outline" @click="runFailingTask">模拟失败请求</Button>
        </div>
        <p v-if="taskError" class="text-sm text-red-600 dark:text-red-400">错误：{{ taskError }}</p>
        <p v-else-if="taskState" class="text-sm text-slate-600 dark:text-slate-400">
          结果：<span class="font-mono">{{ taskState }}</span>
        </p>
      </div>
    </ComponentExample>

    <ComponentExample title="usePolling 轮询">
      <template #description>
        控制台实时视图的轮询基元：开始/停止可控，组件卸载自动清理。
      </template>
      <div class="space-y-3">
        <div class="flex items-center gap-3">
          <Button size="sm" :variant="pollingActive ? 'outline' : 'primary'" @click="togglePolling">
            {{ pollingActive ? '停止轮询' : '开始轮询' }}
          </Button>
          <span class="text-sm text-slate-600 dark:text-slate-400">
            已刷新 <span class="font-mono">{{ pollCount }}</span> 次
          </span>
        </div>
      </div>
    </ComponentExample>

    <ComponentExample title="useHotkeys 快捷键">
      <template #description>
        <code>mod+k</code> 语法（macOS 为 Cmd，其他平台为 Ctrl）。在输入框内默认不触发，避免抢占文本输入。
      </template>
      <div class="space-y-3">
        <p class="text-sm text-slate-600 dark:text-slate-400">
          按下 <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>（macOS 为 <Kbd>⌘</Kbd> + <Kbd>K</Kbd>）触发计数：
          <span class="font-mono">{{ hotkeyCount }}</span>
        </p>
      </div>
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  useAsyncState,
  useClipboard,
  useDebounce,
  useHotkeys,
  usePolling,
} from '@elysola/ui'

const clipboardText = ref('curl -fsSL https://install.elysola.org | sh')
const { copied: clipboardCopied, copy } = useClipboard()
function copyText() {
  void copy(clipboardText.value)
}

const searchText = ref('')
const keystrokes = ref(0)
const queryCount = ref(0)
const lastQuery = ref('')
const runQuery = useDebounce((value: string) => {
  queryCount.value += 1
  lastQuery.value = value
}, 300)
watch(searchText, (value) => {
  keystrokes.value += 1
  runQuery(value)
})

const {
  state: taskState,
  isLoading: taskLoading,
  error: taskError,
  execute,
} = useAsyncState(async (mode: string) => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (mode === 'fail') throw new Error('节点 API 返回 502')
  return '3 个节点在线 · 1 个节点维护中'
})
function runTask() {
  void execute('ok')
}
function runFailingTask() {
  void execute('fail')
}

const { isActive: pollingActive, count: pollCount, start, stop } = usePolling(
  () => undefined,
  1500,
)
function togglePolling() {
  if (pollingActive.value) stop()
  else start()
}

const hotkeyCount = ref(0)
useHotkeys('mod+k', () => {
  hotkeyCount.value += 1
})
</script>
