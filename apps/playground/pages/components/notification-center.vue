<template>
  <div class="space-y-12">
    <div>
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">NotificationCenter 通知中心</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">
        面向控制台产品的持久通知收件箱：未读徽标、分组、严重级别指示、逐条已读与批量操作。与 Toast 的瞬时反馈互补——Toast 说完即走，通知中心负责需要回溯的事件流。数据完全由调用方持有，组件只发出意图事件。
      </p>
    </div>

    <ComponentExample title="运维事件流">
      <template #description>
        点击铃铛展开面板。激活条目自动标记已读，头部支持全部已读与清空。状态由调用方响应事件后更新——组件自身不持有数据所有权。
      </template>
      <div class="flex items-center gap-6 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div class="flex items-center gap-3">
          <NotificationCenter
            :items="notifications"
            @select="handleSelect"
            @mark-read="handleMarkRead"
            @mark-all-read="handleMarkAllRead"
            @clear="handleClear"
          />
          <span class="text-sm text-slate-600 dark:text-slate-400">
            {{ unreadCount }} 条未读 · 共 {{ notifications.length }} 条
          </span>
        </div>
        <div class="flex items-center gap-2">
          <Button size="sm" variant="outline" @click="injectAlert">注入一条告警</Button>
          <Button size="sm" variant="ghost" @click="resetDemo">重置</Button>
        </div>
      </div>
      <p v-if="lastSelected" class="mt-3 text-sm text-slate-500 dark:text-slate-400">
        最近激活：<span class="font-medium text-slate-700 dark:text-slate-300">{{ lastSelected }}</span>
      </p>
    </ComponentExample>

    <ComponentExample title="空态与不分组模式">
      <template #description>
        无通知时的空态；<code>:grouped="false"</code> 渲染扁平列表。
      </template>
      <div class="flex items-center gap-6">
        <div class="flex items-center gap-2">
          <NotificationCenter :items="[]" title="通知（空态）" />
          <span class="text-sm text-slate-500">空态</span>
        </div>
        <div class="flex items-center gap-2">
          <NotificationCenter :items="flatNotifications" :grouped="false" title="扁平列表" />
          <span class="text-sm text-slate-500">不分组</span>
        </div>
      </div>
    </ComponentExample>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { NotificationItem } from '@elysola/ui'

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    title: 'gateway-api v1.5.0 发布完成',
    description: '5 个副本全部就绪，金丝雀观察窗口内错误率无异常。',
    severity: 'success',
    time: '2 分钟前',
    group: '部署',
    unread: true
  },
  {
    id: 2,
    title: 'node-sh-03 CPU 利用率超过 90%',
    description: '持续 5 分钟，已触发垂直扩容建议。当前负载主要来自 metrics-ingest。',
    severity: 'warning',
    time: '14 分钟前',
    group: '告警',
    unread: true
  },
  {
    id: 3,
    title: '证书 console.elysola.org 将于 30 天后过期',
    description: '建议开启自动续期或提前轮换。',
    severity: 'info',
    time: '1 小时前',
    group: '告警',
    unread: true
  },
  {
    id: 4,
    title: '每日快照备份成功',
    description: 'prod-db-01 快照已写入异地存储桶，耗时 4 分 12 秒。',
    severity: 'success',
    time: '3 小时前',
    group: '备份',
    unread: false
  },
  {
    id: 5,
    title: '镜像仓库垃圾回收失败',
    description: '配额不足，需先扩容对象存储或调整保留策略。',
    severity: 'error',
    time: '昨天 23:40',
    group: '系统',
    unread: true
  }
]

const notifications = ref<NotificationItem[]>(initialNotifications.map((n) => ({ ...n })))
const lastSelected = ref('')
let injected = 0

const unreadCount = computed(() => notifications.value.filter((n) => n.unread).length)

function handleSelect(item: NotificationItem) {
  lastSelected.value = item.title
}

function handleMarkRead(item: NotificationItem) {
  const target = notifications.value.find((n) => n.id === item.id)
  if (target) target.unread = false
}

function handleMarkAllRead() {
  for (const n of notifications.value) n.unread = false
}

function handleClear() {
  notifications.value = []
}

function injectAlert() {
  injected += 1
  notifications.value.unshift({
    id: 100 + injected,
    title: `延迟告警：gateway-api P99 升至 ${300 + injected * 40}ms`,
    description: '过去 5 分钟延迟持续爬升，已超出 SLO 预算消耗速率。',
    severity: 'error',
    time: '刚刚',
    group: '告警',
    unread: true
  })
}

function resetDemo() {
  notifications.value = initialNotifications.map((n) => ({ ...n }))
  lastSelected.value = ''
}

const flatNotifications: NotificationItem[] = [
  { id: 'f1', title: '构建 #1042 成功', severity: 'success', time: '10:24', unread: true },
  { id: 'f2', title: '构建 #1041 失败', severity: 'error', time: '09:58', unread: false },
  { id: 'f3', title: '新成员加入团队 space-ops', severity: 'info', time: '昨天', unread: false }
]
</script>
