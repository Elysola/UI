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
    <ComponentExample title="useStreaming + LogViewer：实时日志追加">
      <template #description>
        数据源（WebSocket / SSE / 轮询）由调用方持有，<code>useStreaming</code> 负责暂停缓冲与环形上限，LogViewer 负责渲染与跟随滚动。暂停期间到达的日志不会丢失，恢复时一次性补齐。
      </template>
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <Button size="sm" :variant="streamRunning ? 'destructive' : 'primary'" @click="toggleStream">
            {{ streamRunning ? '停止模拟流' : '启动模拟流' }}
          </Button>
          <Button size="sm" variant="outline" @click="stream.togglePause()">
            {{ streamPaused ? '恢复追加' : '暂停追加' }}
          </Button>
          <Button size="sm" variant="ghost" @click="stream.clear()">清空</Button>
          <span class="text-sm text-slate-500 dark:text-slate-400">
            累计接收 {{ streamTotalReceived }} 条
            <template v-if="streamPendingCount > 0">
              · 暂停缓冲中 {{ streamPendingCount }} 条
            </template>
          </span>
        </div>
        <LogViewer
          :logs="streamEntries"
          title="gateway-api · live tail"
          height="16rem"
          :auto-scroll="!streamPaused"
          :show-line-numbers="true"
        />
      </div>
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import {
  useAsyncState,
  useClipboard,
  useDebounce,
  useHotkeys,
  usePolling,
  useStreaming,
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

const stream = useStreaming<string>({ maxEntries: 500 })
const {
  entries: streamEntries,
  paused: streamPaused,
  pendingCount: streamPendingCount,
  totalReceived: streamTotalReceived,
} = stream
const streamRunning = ref(false)
let streamTimer: ReturnType<typeof setInterval> | null = null

const streamSamples = [
  '[info] GET /api/v1/nodes 200 12ms',
  '[info] GET /api/v1/deployments 200 8ms',
  '[debug] cache hit: node-metrics shard-3',
  '[warn] slow query: list pods (412ms)',
  '[info] POST /api/v1/deployments/gateway-api/scale 204 31ms',
  '[error] upstream timeout: metrics-ingest:9090 (3000ms exceeded)',
  '[info] GET /healthz 200 1ms',
  '[debug] leader lease renewed',
  '[warn] memory pressure on node-sh-03: 91% used',
  '[info] reconciliation complete in 2.4s',
]

function timestamp() {
  return new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

function startStream() {
  if (streamTimer) return
  streamRunning.value = true
  streamTimer = setInterval(() => {
    const batchSize = 1 + Math.floor(Math.random() * 3)
    const batch: string[] = []
    for (let i = 0; i < batchSize; i += 1) {
      const sample = streamSamples[Math.floor(Math.random() * streamSamples.length)]
      batch.push(`${timestamp()} ${sample}`)
    }
    stream.append(batch)
  }, 700)
}

function stopStream() {
  if (streamTimer) {
    clearInterval(streamTimer)
    streamTimer = null
  }
  streamRunning.value = false
}

function toggleStream() {
  if (streamRunning.value) stopStream()
  else startStream()
}

onBeforeUnmount(() => {
  stopStream()
})
</script>
