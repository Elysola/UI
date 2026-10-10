<template>
  <div :class="cardClasses">
    <div
      v-if="accent"
      class="h-1 w-full bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600"
    />
    <div
      v-if="$slots.header || title"
      class="px-5 py-4 flex items-center justify-between"
    >
      <slot name="header">
        <div>
          <h3 v-if="title" class="text-sm font-semibold tracking-tight text-foreground">
            {{ title }}
          </h3>
          <p v-if="description" class="text-xs text-muted-foreground mt-0.5">
            {{ description }}
          </p>
        </div>
        <slot name="action" />
      </slot>
    </div>

    <div :class="bodyClasses">
      <slot />
    </div>

    <div
      v-if="$slots.footer"
      class="px-5 py-3.5 bg-muted/40"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '../../utils/cn'

export interface CardProps {
  title?: string
  description?: string
  variant?: 'outline' | 'soft' | 'subtle'
  accent?: boolean
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  class?: string
}

const props = withDefaults(defineProps<CardProps>(), {
  title: '',
  description: '',
  variant: 'outline',
  accent: false,
  hoverable: false,
  padding: 'md',
  class: ''
})

const variantClasses: Record<NonNullable<CardProps['variant']>, string> = {
  outline: 'bg-card ring-1 ring-inset ring-border divide-y divide-border/60 shadow-xs',
  soft: 'bg-muted/60 divide-y divide-border/50',
  subtle: 'bg-card/70 ring-1 ring-inset ring-border/70 divide-y divide-border/40'
}

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6'
}

const cardClasses = computed(() => {
  return cn(
    'relative rounded-xl overflow-hidden transition-all duration-150',
    variantClasses[props.variant],
    props.hoverable && 'hover:ring-ring/50 hover:shadow-sm cursor-pointer',
    props.class
  )
})

const bodyClasses = computed(() => {
  return cn(paddingClasses[props.padding])
})
</script>
