<template>
  <section :class="cn('space-y-4', props.class)" aria-label="API reference">
    <div class="flex flex-wrap items-center gap-1 border-b border-border" role="tablist" aria-label="API sections">
      <button
        v-for="section in visibleSections"
        :key="section.key"
        type="button"
        role="tab"
        :id="`${section.key}-tab`"
        :aria-selected="activeSection === section.key"
        :aria-controls="`${section.key}-panel`"
        :class="cn(
          'border-b-2 px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
          activeSection === section.key
            ? 'border-primary text-primary'
            : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
        )"
        @click="activeSection = section.key"
      >
        {{ section.label }}
        <span class="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
          {{ section.rows.length }}
        </span>
      </button>
    </div>

    <div
      :id="`${activeSection}-panel`"
      role="tabpanel"
      :aria-labelledby="`${activeSection}-tab`"
      tabindex="0"
      class="overflow-hidden rounded-lg border border-border bg-card"
    >
      <div class="overflow-x-auto">
        <table class="w-full min-w-[44rem] border-collapse text-left text-sm">
          <thead class="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-3 font-medium">名称</th>
              <th scope="col" class="px-4 py-3 font-medium">类型</th>
              <th scope="col" class="px-4 py-3 font-medium">默认值</th>
              <th scope="col" class="px-4 py-3 font-medium">说明</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="row in activeRows" :key="row.name" class="align-top">
              <td class="whitespace-nowrap px-4 py-3 font-mono text-[13px] text-primary">
                {{ row.name }}
                <span v-if="row.required" class="ml-1 text-destructive" title="必填">*</span>
              </td>
              <td class="whitespace-nowrap px-4 py-3 font-mono text-xs text-foreground">
                {{ row.type || '—' }}
              </td>
              <td class="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                {{ row.default || '—' }}
              </td>
              <td class="px-4 py-3 leading-6 text-muted-foreground">
                <span :class="row.deprecated && 'line-through'">{{ row.description }}</span>
                <span v-if="row.deprecated" class="ml-2 rounded bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive">已废弃</span>
                <span v-if="row.version" class="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{{ row.version }}</span>
              </td>
            </tr>
            <tr v-if="activeRows.length === 0">
              <td colspan="4" class="px-4 py-8 text-center text-muted-foreground">暂无 API 项目</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { cn } from '../../utils/cn'
import type { ApiReferenceProps, ApiReferenceRow, ApiReferenceSection } from './types'

const props = withDefaults(defineProps<ApiReferenceProps>(), {
  props: () => [],
  events: () => [],
  slots: () => [],
  exposes: () => [],
  defaultSection: 'props',
  class: ''
})

const labels: Record<ApiReferenceSection, string> = {
  props: 'Props',
  events: 'Events',
  slots: 'Slots',
  exposes: 'Exposes'
}

const rowsBySection = computed<Record<ApiReferenceSection, ApiReferenceRow[]>>(() => ({
  props: props.props,
  events: props.events,
  slots: props.slots,
  exposes: props.exposes
}))

const visibleSections = computed(() => {
  return (Object.keys(labels) as ApiReferenceSection[])
    .map((key) => ({ key, label: labels[key], rows: rowsBySection.value[key] }))
    .filter((section) => section.rows.length > 0)
})

const activeSection = ref<ApiReferenceSection>(props.defaultSection)
const activeRows = computed(() => rowsBySection.value[activeSection.value] || [])
</script>
