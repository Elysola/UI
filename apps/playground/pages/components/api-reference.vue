<template>
  <div class="space-y-10">
    <PageHeader
      title="ApiReference API 参考"
      description="统一展示组件 Props、Events、Slots 与 Exposes，支持必填、废弃、版本和类型元数据。"
    />

    <ComponentExample
      title="组件 API 文档"
      description="通过标签切换不同 API 分类，适合组件文档页直接复用。"
      :code="codeExample"
    >
      <ApiReference
        :props="propsRows"
        :events="eventRows"
        :slots="slotRows"
        :exposes="exposeRows"
      />
    </ComponentExample>

    <ApiTable :rows="apiRows" />

    <DocPageNav name="api-reference" />
  </div>
</template>

<script setup lang="ts">
import { ApiReference } from '@recloudstudio/ui'

const propsRows = [
  { name: 'modelValue', type: 'string', default: "''", required: true, description: '受控组件值。', version: 'v1.0' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用交互。' },
  { name: 'legacyColor', type: 'string', description: '旧版颜色配置。', deprecated: true }
]
const eventRows = [
  { name: 'update:modelValue', type: '(value: string) => void', description: '值发生变化时触发。' },
  { name: 'blur', type: '(event: FocusEvent) => void', description: '失去焦点时触发。' }
]
const slotRows = [
  { name: 'default', description: '默认内容插槽。' },
  { name: 'actions', description: '右侧操作区域。' }
]
const exposeRows = [
  { name: 'focus', type: '() => void', description: '使内部输入控件获得焦点。' }
]

const codeExample = `<ApiReference
  :props="propsRows"
  :events="eventRows"
  :slots="slotRows"
  :exposes="exposeRows"
/>`

const apiRows = [
  { name: 'props', type: 'ApiReferenceRow[]', default: '[]', description: '组件 Props API 项目。' },
  { name: 'events', type: 'ApiReferenceRow[]', default: '[]', description: '组件 Emits / Events API 项目。' },
  { name: 'slots', type: 'ApiReferenceRow[]', default: '[]', description: '组件 Slots API 项目。' },
  { name: 'exposes', type: 'ApiReferenceRow[]', default: '[]', description: '组件 Exposes API 项目。' },
  { name: 'defaultSection', type: "'props' | 'events' | 'slots' | 'exposes'", default: "'props'", description: '初始激活的 API 分类。' }
]
</script>
