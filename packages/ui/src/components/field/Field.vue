<template>
  <div :class="fieldClasses">
    <label v-if="label" :for="id" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
      {{ label }}
      <span v-if="isRequired" class="text-red-500" aria-hidden="true">*</span>
    </label>
    <slot :id="id" :describedby="describedby" :invalid="invalid" />
    <p v-if="effectiveError" :id="errorId" class="mt-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
      {{ effectiveError }}
    </p>
    <p v-else-if="hint" :id="hintId" class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { cn } from '../../utils/cn'
import { useFormField } from '../form/useFormField'

export interface FieldProps {
  id?: string
  /** Dot-separated path into the parent Form model; enables validation binding. */
  name?: string
  label?: string
  hint?: string
  error?: string
  required?: boolean
  class?: string
}

const props = withDefaults(defineProps<FieldProps>(), {
  id: undefined,
  name: undefined,
  label: '',
  hint: '',
  error: '',
  required: false,
  class: ''
})

const formField = useFormField({ path: () => props.name })

const generatedId = useId()
const id = computed(() => props.id || `field-${generatedId}`)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)

const effectiveError = computed(() => props.error || formField.error() || '')
const isRequired = computed(() => props.required || formField.required())
const describedby = computed(() =>
  effectiveError.value ? errorId.value : props.hint ? hintId.value : undefined
)
const invalid = computed(() => Boolean(effectiveError.value))
const fieldClasses = computed(() => cn('w-full', props.class))
</script>
