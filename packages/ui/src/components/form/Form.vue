<template>
  <form :class="formClasses" novalidate @submit="onSubmit">
    <slot />
  </form>
</template>

<script setup lang="ts">
import { computed, provide, reactive, ref, watch } from 'vue'
import { cn } from '../../utils/cn'
import type {
  FormErrors,
  FormProps,
  FormValidationContext,
  FormValidationResult
} from './types'
import { formValidationKey, getPathValue } from './types'
import { normalizeRules, validateValue } from './validation'

const props = withDefaults(defineProps<FormProps>(), {
  model: undefined,
  rules: () => ({}),
  validateOn: 'input',
  class: ''
})

const emit = defineEmits<{
  (e: 'submit', payload: FormValidationResult): void
  (e: 'validate', result: FormValidationResult): void
}>()

const errors = ref<FormErrors>({})
const registeredFields = reactive(new Set<string>())

const rulesFor = (path: string) => normalizeRules(props.rules[path])

const clearFieldError = (path: string) => {
  if (path in errors.value) {
    const next = { ...errors.value }
    delete next[path]
    errors.value = next
  }
}

const validateField = async (path: string): Promise<string | undefined> => {
  const rules = rulesFor(path)
  if (rules.length === 0) {
    return undefined
  }
  const message = await validateValue(getPathValue(props.model, path), rules, {
    path,
    model: props.model ?? {}
  })
  if (message === undefined) {
    clearFieldError(path)
  } else {
    errors.value = { ...errors.value, [path]: message }
  }
  return message
}

const validate = async (): Promise<FormValidationResult> => {
  const paths = Array.from(new Set([...Object.keys(props.rules), ...registeredFields]))
  const messages = await Promise.all(paths.map((path) => validateField(path)))
  const valid = messages.every((message) => message === undefined)
  return { valid, errors: { ...errors.value } }
}

const clearValidation = () => {
  errors.value = {}
}

const onSubmit = async (event: Event) => {
  event.preventDefault()
  const result = await validate()
  emit('validate', result)
  if (result.valid) {
    emit('submit', result)
  }
}

const context: FormValidationContext = {
  get model() {
    return props.model
  },
  get rules() {
    return props.rules
  },
  get validateOn() {
    return props.validateOn
  },
  errors,
  rulesFor,
  validateField,
  clearFieldError,
  registerField: (path) => registeredFields.add(path),
  unregisterField: (path) => {
    registeredFields.delete(path)
  }
}

provide(formValidationKey, context)

watch(
  () => props.rules,
  () => {
    // Rule edits invalidate previous error messages.
    clearValidation()
  }
)

defineExpose({ validate, clearValidation, errors })

const formClasses = computed(() => cn('space-y-5', props.class))
</script>
