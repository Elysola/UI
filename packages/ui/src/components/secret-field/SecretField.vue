<template>
  <Field :id="id" :label="label" :hint="hint" :error="error" :required="required">
    <template #default="field">
      <div :class="fieldClasses">
        <input
          :id="field.id"
          :type="isRevealed ? 'text' : 'password'"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :aria-describedby="field.describedby"
          :aria-invalid="field.invalid || undefined"
          :class="controlClasses"
          @input="onInput"
          @focus="$emit('focus', $event)"
          @blur="$emit('blur', $event)"
        />
        <button
          v-if="revealable"
          type="button"
          :disabled="disabled"
          class="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          :aria-label="isRevealed ? '隐藏敏感信息' : '显示敏感信息'"
          :aria-pressed="isRevealed"
          @click="isRevealed = !isRevealed"
        >
          <svg v-if="isRevealed" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.92 0 1.82-.12 2.67-.34M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.774 3.162 10.066 7.5a10.523 10.523 0 01-4.293 5.223M6.228 6.228L3 3m3.228 3.228l3.65 3.65m0 0a3 3 0 104.243 4.243m-4.243-4.243L21 21" />
          </svg>
          <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.644C3.423 7.51 7.364 4.5 12 4.5c4.636 0 8.577 3.01 9.964 7.178.07.21.07.434 0 .644C20.577 16.49 16.636 19.5 12 19.5c-4.636 0-8.577-3.01-9.964-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          v-if="copyable"
          type="button"
          :disabled="disabled || !modelValue"
          class="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="复制敏感信息"
          @click="copyValue"
        >
          <svg v-if="!copied" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>
          <svg v-else class="h-4 w-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
        </button>
        <span class="sr-only" role="status" aria-live="polite">{{ copied ? '已复制' : '' }}</span>
      </div>
    </template>
  </Field>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Field from '../field/Field.vue'
import { cn } from '../../utils/cn'
import type { SecretFieldProps } from './types'

const props = withDefaults(defineProps<SecretFieldProps>(), {
  modelValue: '',
  id: undefined,
  label: '',
  hint: '',
  error: '',
  placeholder: '',
  size: 'md',
  mask: '••••••••',
  revealable: true,
  copyable: true,
  disabled: false,
  readonly: false,
  required: false,
  class: ''
})

const emit = defineEmits<{
  (eventName: 'update:modelValue', value: string): void
  (eventName: 'focus', event: FocusEvent): void
  (eventName: 'blur', event: FocusEvent): void
  (eventName: 'copy', value: string): void
}>()

const isRevealed = ref(false)
const copied = ref(false)

const sizeClasses: Record<NonNullable<SecretFieldProps['size']>, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-11 px-4 text-base'
}

const fieldClasses = computed(() => cn(
  'flex w-full items-center gap-1.5 rounded-lg bg-card text-card-foreground shadow-xs ring-1 ring-inset transition-all duration-150 focus-within:ring-2 disabled:opacity-50 disabled:bg-muted',
  sizeClasses[props.size],
  props.error ? 'ring-destructive focus-within:ring-destructive' : 'ring-border focus-within:ring-ring',
  props.class
))

const controlClasses = computed(() => cn(
  'min-w-0 flex-1 bg-transparent font-mono outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed'
))

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

async function copyValue() {
  if (!props.modelValue) return
  try {
    await navigator.clipboard.writeText(String(props.modelValue))
    copied.value = true
    emit('copy', String(props.modelValue))
    window.setTimeout(() => {
      copied.value = false
      isRevealed.value = false
    }, 2000)
  } catch {
    // Clipboard permissions may be unavailable in non-secure contexts.
  }
}
</script>
