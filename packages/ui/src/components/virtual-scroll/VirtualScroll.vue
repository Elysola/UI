<template>
  <div
    ref="container"
    :class="cn('relative overflow-y-auto overscroll-contain', props.class)"
    :style="{ maxHeight: props.maxHeight, height: props.height }"
    role="list"
    :aria-rowcount="items.length"
  >
    <div :style="{ height: `${totalSize}px`, position: 'relative' }">
      <div
        v-for="virtualItem in virtualItems"
        :key="keyOf(items[virtualItem.index], virtualItem.index)"
        :ref="(el) => measureElement(el, virtualItem)"
        :data-index="virtualItem.index"
        role="listitem"
        :style="{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          transform: `translateY(${virtualItem.start}px)`,
        }"
      >
        <slot :item="items[virtualItem.index]" :index="virtualItem.index" />
      </div>
    </div>
    <div
      v-if="items.length === 0"
      class="flex items-center justify-center py-10 text-sm text-muted-foreground"
    >
      <slot name="empty">{{ emptyText }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T">
import { type ComponentPublicInstance, useTemplateRef } from 'vue'
import { useVirtualizer, type VirtualItem } from '../../composables/useVirtualizer'
import { cn } from '../../utils/cn'
import type { VirtualScrollProps } from './types'

const props = withDefaults(defineProps<VirtualScrollProps<T>>(), {
  items: () => [],
  estimateSize: 36,
  overscan: 4,
  itemKey: undefined,
  height: undefined,
  maxHeight: '24rem',
  emptyText: '暂无数据',
  class: ''
})

const container = useTemplateRef<HTMLElement>('container')

const { virtualItems, totalSize, measureItem, scrollToIndex } = useVirtualizer({
  element: container,
  count: () => props.items.length,
  estimateSize: props.estimateSize,
  overscan: props.overscan
})

defineExpose({ scrollToIndex })

function keyOf(item: T | undefined, index: number): string | number {
  if (item !== undefined && props.itemKey) {
    const key = props.itemKey(item)
    if (key !== undefined && key !== null) return key
  }
  return index
}

function measureElement(el: Element | ComponentPublicInstance | null, virtualItem: VirtualItem) {
  if (!(el instanceof HTMLElement)) return
  measureItem(virtualItem.index, el.getBoundingClientRect().height)
}
</script>
