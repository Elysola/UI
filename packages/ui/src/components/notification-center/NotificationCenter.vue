<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button
        type="button"
        :class="cn(
          'relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          props.class
        )"
        :aria-label="`${title}${unreadCount > 0 ? `，${unreadCount} 条未读` : ''}`"
      >
        <svg
          class="h-4.5 w-4.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        <span
          v-if="unreadCount > 0"
          class="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-white rc-tabular-nums"
        >
          {{ badgeText }}
        </span>
      </button>
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        :side-offset="6"
        align="end"
        :class="cn(
          'z-50 overflow-hidden rounded-xl bg-card ring-1 ring-inset ring-border shadow-lg',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95'
        )"
        :style="{ width }"
      >
        <!-- Header -->
        <div class="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <h3 class="text-sm font-semibold text-foreground">{{ title }}</h3>
          <div class="flex items-center gap-1">
            <button
              v-if="hasUnread"
              type="button"
              class="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              @click="emit('markAllRead')"
            >
              {{ markAllReadLabel }}
            </button>
            <button
              v-if="items.length > 0"
              type="button"
              class="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              @click="emit('clear')"
            >
              {{ clearLabel }}
            </button>
          </div>
        </div>

        <!-- List -->
        <div v-if="items.length === 0" class="flex flex-col items-center gap-2 px-4 py-10 text-center">
          <svg class="h-8 w-8 text-muted-foreground/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <p class="text-sm text-muted-foreground">{{ emptyText }}</p>
        </div>

        <div v-else class="overflow-y-auto" :style="{ maxHeight }" role="list" :aria-label="title">
          <template v-for="section in sections" :key="section.name">
            <div
              v-if="section.name"
              class="sticky top-0 z-10 border-b border-border/60 bg-muted/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur"
            >
              {{ section.name }}
            </div>
            <div
              v-for="item in section.items"
              :key="item.id"
              role="listitem"
              :class="cn(
                'group relative flex w-full cursor-pointer gap-3 border-b border-border/50 px-3 py-2.5 text-left transition-colors last:border-0 hover:bg-muted/60',
                item.unread ? 'bg-primary/[0.04]' : ''
              )"
              tabindex="0"
              @click="handleSelect(item)"
              @keydown.enter.prevent="handleSelect(item)"
            >
              <!-- severity indicator -->
              <span
                class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                :class="severityDotClasses[item.severity ?? 'info']"
                aria-hidden="true"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline justify-between gap-2">
                  <p :class="cn('truncate text-sm', item.unread ? 'font-semibold text-foreground' : 'font-medium text-foreground/80')">
                    {{ item.title }}
                  </p>
                  <span v-if="item.time" class="shrink-0 text-[10px] text-muted-foreground rc-tabular-nums">{{ item.time }}</span>
                </div>
                <p v-if="item.description" class="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {{ item.description }}
                </p>
              </div>
              <!-- actions -->
              <div class="flex shrink-0 items-start gap-1">
                <span v-if="item.unread" class="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" aria-label="未读" />
                <button
                  v-if="item.unread"
                  type="button"
                  class="invisible rounded px-1 py-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground group-hover:visible"
                  @click.stop="emit('markRead', item)"
                >
                  已读
                </button>
              </div>
            </div>
          </template>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { cn } from '../../utils/cn'
import type { NotificationCenterEmits, NotificationCenterProps, NotificationItem, NotificationSeverity } from './types'

const props = withDefaults(defineProps<NotificationCenterProps>(), {
  items: () => [],
  maxCount: 99,
  title: '通知',
  markAllReadLabel: '全部已读',
  clearLabel: '清空',
  emptyText: '暂无通知',
  grouped: true,
  width: '22rem',
  maxHeight: '24rem',
  class: ''
})

const emit = defineEmits<NotificationCenterEmits>()

const open = ref(false)

const unreadCount = computed(() => props.items.filter((item) => item.unread).length)
const hasUnread = computed(() => unreadCount.value > 0)
const badgeText = computed(() =>
  unreadCount.value > props.maxCount ? `${props.maxCount}+` : String(unreadCount.value)
)

const severityDotClasses: Record<NotificationSeverity, string> = {
  info: 'bg-blue-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500'
}

interface NotificationSection {
  name: string
  items: NotificationItem[]
}

const sections = computed<NotificationSection[]>(() => {
  if (!props.grouped) return [{ name: '', items: props.items }]
  const order: string[] = []
  const buckets = new Map<string, NotificationItem[]>()
  for (const item of props.items) {
    const group = item.group || '其他'
    if (!buckets.has(group)) {
      buckets.set(group, [])
      order.push(group)
    }
    buckets.get(group)?.push(item)
  }
  return order.map((name) => ({ name, items: buckets.get(name) ?? [] }))
})

function handleSelect(item: NotificationItem) {
  emit('select', item)
  if (item.unread) emit('markRead', item)
}
</script>
