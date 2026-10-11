<template>
  <div class="space-y-10">
    <PageHeader
      title="FeedbackBar 文档反馈"
      description="文档底部操作栏，提供编辑页面、报告问题、复制链接、原生分享、内容反馈与更新时间展示。"
    />

    <ComponentExample
      title="文档页底部操作"
      description="将 FeedbackBar 放在文章或组件 API 文档末尾，帮助用户快速反馈内容质量。"
      :code="codeExample"
    >
      <FeedbackBar
        edit-url="https://github.com/recloudstudio/ui/edit/dev/README.md"
        issue-url="https://github.com/recloudstudio/ui/issues/new"
        updated-at="2026-10-02"
        page-url="https://ui.recloud.studio/components/button"
      />
    </ComponentExample>

    <ApiTable :rows="apiRows" />

    <DocPageNav name="feedback-bar" />
  </div>
</template>

<script setup lang="ts">
import { FeedbackBar } from '@recloudstudio/ui'

const codeExample = `<FeedbackBar
  edit-url="https://github.com/recloudstudio/ui/edit/dev/README.md"
  issue-url="https://github.com/recloudstudio/ui/issues/new"
  updated-at="2026-10-02"
  page-url="https://ui.recloud.studio/components/button"
/>`

const apiRows = [
  { name: 'editUrl', type: 'string', default: "''", description: '编辑当前页面的外部链接。' },
  { name: 'issueUrl', type: 'string', default: "''", description: '报告文档问题的外部链接。' },
  { name: 'pageUrl', type: 'string', default: '当前 URL', description: '复制和分享使用的页面链接。' },
  { name: 'updatedAt', type: 'string', default: "''", description: '页面最后更新时间。' },
  { name: 'showShare', type: 'boolean', default: 'true', description: '是否显示分享按钮。' },
  { name: 'showFeedback', type: 'boolean', default: 'true', description: '是否显示有帮助反馈。' }
]
</script>
