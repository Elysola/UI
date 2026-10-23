<template>
  <DialogRoot :open="props.open" @update:open="$emit('update:open', $event)">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogContent :class="contentClasses" :style="{ '--sheet-size': props.size }">
        <div v-if="title || description || $slots.header" class="shrink-0 border-b border-border px-5 py-4">
          <slot name="header">
            <DialogTitle v-if="title" class="pr-8 text-base font-semibold tracking-tight text-card-foreground">{{ title }}</DialogTitle>
            <DialogDescription v-if="description" class="mt-1 text-sm leading-6 text-muted-foreground">{{ description }}</DialogDescription>
          </slot>
        </div>

        <div class="min-h-0 grow overflow-y-auto px-5 py-5"><slot /></div>

        <div v-if="$slots.footer" class="shrink-0 border-t border-border px-5 py-4"><slot name="footer" /></div>

        <DialogClose :aria-label="commonLoc.close" class="absolute top-3.5 right-3.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { cn } from '../../utils/cn'
import { useComponentLocale } from '../../locale'

export interface SheetProps {
  open?: boolean
  side?: 'left' | 'right' | 'top' | 'bottom'
  /** CSS size value; width for left/right and height for top/bottom. */
  size?: string
  title?: string
  description?: string
  class?: string
}

const props = withDefaults(defineProps<SheetProps>(), {
  open: undefined,
  side: 'right',
  size: '28rem',
  title: '',
  description: '',
  class: ''
})

const commonLoc = useComponentLocale('common')

defineEmits<{
  (event: 'update:open', value: boolean): void
}>()

const contentClasses = computed(() => {
  const position = {
    right: 'top-0 right-0 h-dvh w-[var(--sheet-size)] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
    left: 'top-0 left-0 h-dvh w-[var(--sheet-size)] data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
    top: 'top-0 left-0 h-[var(--sheet-size)] w-full data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
    bottom: 'bottom-0 left-0 h-[var(--sheet-size)] w-full data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom'
  }[props.side]

  return cn(
    'fixed z-50 flex max-w-full flex-col bg-card text-card-foreground shadow-2xl outline-none ring-1 ring-border data-[state=open]:animate-in data-[state=closed]:animate-out',
    position,
    props.class
  )
})
</script>
