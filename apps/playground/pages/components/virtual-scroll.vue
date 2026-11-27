<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">VirtualScroll 虚拟滚动</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        面向大规模控制台数据的窗口化渲染基元：一万行日志只挂载可见的几十行 DOM，行高自动测量、支持过扫描与程序化定位。底层 <code>useVirtualizer</code> 可独立用于表格、日志流与树形视图。
      </p>
    </div>

    <ComponentExample title="10,000 行日志流">
      <template #description>
        滚动观察渲染性能与行号连续性。所有行等高，行高由估算直接命中。
      </template>
      <VirtualScroll :items="logRows" :estimate-size="32" height="320px" :item-key="(row: LogRow) => row.id">
        <template #default="{ item }">
          <div class="flex h-8 items-center gap-3 border-b border-slate-100 px-3 font-mono text-xs dark:border-slate-800/60">
            <span class="w-14 shrink-0 text-right text-slate-400 dark:text-slate-500">{{ item.id }}</span>
            <span
              class="w-12 shrink-0 rounded px-1 text-center text-[10px] font-semibold uppercase"
              :class="levelClasses[item.level]"
            >{{ item.level }}</span>
            <span class="truncate text-slate-700 dark:text-slate-300">{{ item.message }}</span>
          </div>
        </template>
      </VirtualScroll>
    </ComponentExample>

    <ComponentExample title="变高行与程序化定位">
      <template #description>
        行高随内容变化时由虚拟器自动测量重排。按钮演示 <code>scrollToIndex</code> 定位到中段与末尾。
      </template>
      <div class="space-y-3">
        <div class="flex items-center gap-2">
          <Button size="sm" variant="outline" @click="scrollMiddle">定位到第 500 行</Button>
          <Button size="sm" variant="outline" @click="scrollEnd">定位到末尾</Button>
        </div>
        <VirtualScroll ref="mixedScroll" :items="mixedRows" :estimate-size="40" height="280px">
          <template #default="{ item }">
            <div class="border-b border-slate-100 px-3 py-2 text-sm dark:border-slate-800/60">
              <p class="font-medium text-slate-800 dark:text-slate-200">部署事件 #{{ item.id }}</p>
              <p class="text-slate-500 dark:text-slate-400" :class="{ 'line-clamp-3': item.long }">
                {{ item.detail }}
              </p>
            </div>
          </template>
        </VirtualScroll>
      </div>
    </ComponentExample>

    <ComponentExample title="空态">
      <template #description>
        数据为空时渲染可替换的 empty 插槽。
      </template>
      <VirtualScroll :items="[]" height="120px" empty-text="暂无可展示的行" />
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const levels = ['info', 'warn', 'error', 'debug'] as const
const levelClasses: Record<string, string> = {
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  warn: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  error: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  debug: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
}

interface LogRow {
  id: number
  level: string
  message: string
}

const logRows: LogRow[] = Array.from({ length: 10000 }, (_, i) => {
  const level = levels[i % 17 === 0 ? 2 : i % 5 === 0 ? 1 : i % 7 === 0 ? 3 : 0]
  return {
    id: i,
    level,
    message: `[node-sh-${String(i % 8).padStart(2, '0')}] request handled in ${(i * 37) % 400}ms upstream=10.0.${i % 16}.${i % 255}`
  }
})

const mixedRows = Array.from({ length: 1000 }, (_, i) => ({
  id: i,
  long: i % 3 === 0,
  detail:
    i % 3 === 0
      ? '流水线 build → test → canary → promote 完成，镜像 sha256:' + 'a'.repeat(12 + (i % 20)) + '，共 4 个阶段全部通过，金丝雀观察窗口内无异常指标回滚信号。'
      : '镜像推送完成，耗时 ' + ((i * 13) % 90) + 's'
}))

const mixedScroll = ref<{ scrollToIndex: (index: number, align?: 'start' | 'center' | 'end') => void } | null>(null)

function scrollMiddle() {
  mixedScroll.value?.scrollToIndex(500)
}
function scrollEnd() {
  mixedScroll.value?.scrollToIndex(999)
}
</script>
