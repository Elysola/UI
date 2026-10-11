<template>
  <div class="space-y-10">
    <PageHeader
      title="SecretField 敏感信息"
      description="面向 API Token、Access Key、Webhook Secret 与连接字符串的安全凭据输入组件，默认脱敏并支持显隐切换与真实值复制。"
    />

    <ComponentExample
      title="凭据输入"
      description="复制操作直接写入真实值，不需要先显示敏感信息；复制完成后自动恢复脱敏状态。"
      :code="codeExample"
    >
      <div class="max-w-xl space-y-4">
        <SecretField
          v-model="token"
          label="Production API Token"
          hint="复制后请妥善保存，不要将 Token 提交到代码仓库。"
          placeholder="输入 API Token"
        />
        <SecretField
          model-value="ak_live_recloud_7f3d9a2c"
          label="只读 Access Key"
          readonly
          :revealable="false"
        />
        <p class="text-xs text-muted-foreground">当前 Token 长度：{{ token.length }}</p>
      </div>
    </ComponentExample>

    <ApiTable :rows="apiRows" />

    <DocPageNav name="secret-field" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SecretField } from '@recloudstudio/ui'

const token = ref('sk_live_recloud_4f7d9a2c81e6')

const codeExample = `<SecretField
  v-model="token"
  label="Production API Token"
  hint="复制后请妥善保存，不要将 Token 提交到代码仓库。"
/>

<SecretField
  model-value="ak_live_recloud_7f3d9a2c"
  label="只读 Access Key"
  readonly
  :revealable="false"
/>`

const apiRows = [
  { name: 'modelValue', type: 'string', default: "''", description: '受控敏感信息值，通过 v-model 使用。' },
  { name: 'revealable', type: 'boolean', default: 'true', description: '是否显示显隐切换按钮。' },
  { name: 'copyable', type: 'boolean', default: 'true', description: '是否允许直接复制真实值。' },
  { name: 'readonly', type: 'boolean', default: 'false', description: '是否以只读凭据展示模式呈现。' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '输入框尺寸。' }
]
</script>
