<template>
  <div class="space-y-10">
    <PageHeader title="Field / Form 表单布局" description="Field 将标签、说明与错误信息关联到控件；Form 提供一致的字段垂直间距。" />

    <ComponentExample title="关联输入框" description="传入 id 后，Field 的 label 与说明文本会自动关联到插槽内控件。" :code="rcCode0">
      <Form class="max-w-md">
        <Field id="cluster-name" label="集群名称" hint="仅可使用小写字母、数字和连字符" required>
          <template #default="field">
            <input
              :id="field.id"
              v-model="clusterName"
              :aria-describedby="field.describedby"
              :aria-invalid="field.invalid || undefined"
              class="h-10 w-full rounded-lg bg-white px-3.5 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-[#2563EB] dark:bg-[#0F172A] dark:text-slate-100 dark:ring-slate-700 dark:focus:ring-[#70ACFE]"
            >
          </template>
        </Field>
        <Input v-model="endpoint" label="API 端点" error="该端点未通过 TLS 证书校验" required />
      </Form>
    </ComponentExample>

    <ComponentExample title="声明式校验" description="Form 接收 model 与 rules；Field 与 Input 通过 name 绑定字段路径，输入时自动校验，提交时聚合错误。" :code="rcCode1">
      <Form :model="formModel" :rules="formRules" class="max-w-md" @submit="onValidSubmit">
        <Input v-model="formModel.name" name="name" label="集群名称" placeholder="production-cn" />
        <Input v-model="formModel.replicas" name="replicas" type="number" label="副本数" hint="2-10 之间的整数" />
        <Field name="endpoint" label="API 端点">
          <template #default="field">
            <input
              :id="field.id"
              v-model="formModel.endpoint"
              :aria-describedby="field.describedby"
              :aria-invalid="field.invalid || undefined"
              class="h-10 w-full rounded-lg bg-white px-3.5 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 outline-none focus:ring-2 focus:ring-[#2563EB] dark:bg-[#0F172A] dark:text-slate-100 dark:ring-slate-700 dark:focus:ring-[#70ACFE]"
              placeholder="https://api.example.com"
            >
          </template>
        </Field>
        <div class="flex items-center gap-3">
          <Button type="submit">创建集群</Button>
          <span v-if="submitted" class="text-sm text-emerald-600 dark:text-emerald-400">校验通过，已提交</span>
        </div>
      </Form>
    </ComponentExample>

    <ComponentExample title="失焦校验与异步规则" description="validateOn 设为 blur 时延迟到失焦校验；validator 支持异步，适合名称占用检查。" :code="rcCode2">
      <Form :model="asyncModel" :rules="asyncRules" validate-on="blur" class="max-w-md">
        <Input v-model="asyncModel.subdomain" name="subdomain" label="子域名" hint="失焦后校验唯一性（demo 中 taken 为已占用）" />
      </Form>
    </ComponentExample>

    <ApiTable :rows="apiRows" />
    <DocPageNav name="field" />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormRules } from '@elysola/ui'

const clusterName = ref('production-cn')
const endpoint = ref('edge-http://insecure')
const submitted = ref(false)

const formModel = reactive({ name: '', replicas: 3, endpoint: '' })
const formRules: FormRules = {
  name: [
    { required: true, requiredMessage: '集群名称必填' },
    { pattern: /^[a-z0-9-]+$/, message: '仅允许小写字母、数字和连字符' },
    { min: 3, max: 32, message: '长度需在 3-32 之间' }
  ],
  replicas: [{ min: 2, max: 10, message: '副本数需在 2-10 之间' }],
  endpoint: [
    { required: true, requiredMessage: '端点必填' },
    { pattern: /^https:\/\//, message: '仅允许 https:// 端点' }
  ]
}

const onValidSubmit = () => {
  submitted.value = true
  setTimeout(() => {
    submitted.value = false
  }, 2000)
}

const asyncModel = reactive({ subdomain: '' })
const asyncRules: FormRules = {
  subdomain: [
    { required: true, requiredMessage: '子域名必填' },
    { pattern: /^[a-z0-9-]+$/, message: '仅允许小写字母、数字和连字符' },
    {
      validator: async (value) => {
        await new Promise((resolve) => setTimeout(resolve, 300))
        return value === 'taken' ? '该子域名已被占用' : undefined
      }
    }
  ]
}

const rcCode0 = `<Form class="max-w-md">
  <Field id="cluster-name" label="集群名称" hint="仅可使用小写字母、数字和连字符" required>
    <template #default="field">
      <input :id="field.id" :aria-describedby="field.describedby" />
    </template>
  </Field>
  <Input v-model="endpoint" label="API 端点" error="该端点未通过 TLS 证书校验" required />
</Form>`

const rcCode1 = `<Form :model="model" :rules="rules" @submit="onSubmit">
  <Input v-model="model.name" name="name" label="集群名称" />
  <Input v-model="model.replicas" name="replicas" type="number" label="副本数" />
  <Field name="endpoint" label="API 端点">
    <template #default="field">
      <input v-model="model.endpoint" :aria-describedby="field.describedby" />
    </template>
  </Field>
  <Button type="submit">创建集群</Button>
</Form>

const rules: FormRules = {
  name: [
    { required: true, requiredMessage: '集群名称必填' },
    { pattern: /^[a-z0-9-]+$/, message: '仅允许小写字母、数字和连字符' }
  ],
  replicas: [{ min: 2, max: 10, message: '副本数需在 2-10 之间' }],
  endpoint: [{ pattern: /^https:\/\//, message: '仅允许 https 端点' }]
}`

const rcCode2 = `<Form :model="model" :rules="rules" validate-on="blur">
  <Input v-model="model.subdomain" name="subdomain" label="子域名" />
</Form>

const rules: FormRules = {
  subdomain: [{
    validator: async (value) => {
      const res = await checkAvailability(value)
      return res.taken ? '该子域名已被占用' : undefined
    }
  }]
}`

const apiRows = [
  { name: 'id', type: 'string', default: '自动生成', description: '控件关联 ID；显式传入可确保稳定 SSR 输出。' },
  { name: 'name', type: 'string', default: '—', description: 'Form model 中的点分隔字段路径，启用声明式校验绑定。' },
  { name: 'label / hint / error', type: 'string', default: '—', description: '标签、说明和错误文案；错误优先于说明。' },
  { name: 'required', type: 'boolean', default: 'false', description: '展示必填标记；规则含 required 时自动显示。' },
  { name: 'default slot', type: '{ id, describedby, invalid }', default: '—', description: '将字段语义传递给任意控件。' },
  { name: 'Form.model / rules', type: 'object / FormRules', default: '—', description: '表单数据对象与按字段路径声明的校验规则。' },
  { name: 'Form.validateOn', type: "'input' | 'blur' | 'none'", default: "'input'", description: '自动校验时机；none 时仅在提交或手动 validate 时校验。' },
  { name: 'Form rules', type: 'FormRule', default: '—', description: 'required、min/max/len、pattern、enum 与同步/异步 validator。' },
  { name: 'submit / validate 事件', type: 'FormValidationResult', default: '—', description: '提交时先聚合校验；validate 始终发射，submit 仅在全部通过时发射。' },
  { name: 'expose', type: 'validate / clearValidation', default: '—', description: '模板引用上的程序化校验与错误清除方法。' }
]
</script>
