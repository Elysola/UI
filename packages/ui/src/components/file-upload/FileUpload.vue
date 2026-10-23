<template>
  <div :class="cn('space-y-3', props.class)">
    <input
      ref="input"
      class="sr-only"
      type="file"
      :accept="props.accept"
      :multiple="props.multiple"
      @change="onInputChange"
    />
    <div
      role="button"
      tabindex="0"
      :aria-label="effectiveLabel"
      :class="cn(
        'group relative flex min-h-44 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed bg-surface-muted px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        isDragging
          ? 'border-primary bg-primary/10'
          : 'border-border hover:border-primary hover:bg-primary/5',
      )"
      @click="openPicker"
      @keydown.enter.prevent="openPicker"
      @keydown.space.prevent="openPicker"
      @dragenter.prevent="isDragging = true"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
    >
      <div
        class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-card text-primary shadow-xs ring-1 ring-border transition-transform group-hover:-translate-y-0.5"
      >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <p class="text-sm font-semibold text-foreground"><span class="text-primary">{{ loc.dropzonePrefix }}</span> {{ loc.dropzoneSuffix }}</p>
      <p class="mt-1 text-xs leading-5 text-muted-foreground">{{ helpText }}</p>
    </div>

    <ul v-if="items.length" class="space-y-2" :aria-label="effectiveLabel">
      <li v-for="item in items" :key="item.id" class="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
        <img v-if="item.previewUrl" :src="item.previewUrl" :alt="item.file.name" class="h-10 w-10 rounded-lg object-cover ring-1 ring-border" />
        <div v-else class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold uppercase text-muted-foreground">{{ fileExtension(item.file.name) }}</div>
        <div class="min-w-0 grow">
          <div class="flex items-center gap-2">
            <p class="truncate text-sm font-medium text-card-foreground">{{ item.file.name }}</p>
            <span :class="statusClass(item.status)">{{ statusLabel(item.status) }}</span>
          </div>
          <p v-if="item.error" class="mt-0.5 text-xs text-destructive">{{ item.error }}</p>
          <p v-else class="mt-0.5 text-xs text-muted-foreground">{{ formatSize(item.file.size) }}</p>
          <div v-if="item.status === 'uploading'" class="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div class="h-full rounded-full bg-primary transition-[width] duration-200" :style="{ width: `${item.progress ?? 0}%` }" />
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <button v-if="item.status === 'uploading'" type="button" class="icon-button text-muted-foreground hover:bg-muted hover:text-destructive" :aria-label="loc.cancelAria(item.file.name)" @click="cancel(item.id)">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
          <button v-else-if="item.status === 'error' || item.status === 'cancelled'" type="button" class="icon-button text-primary hover:bg-muted" :aria-label="loc.retryAria(item.file.name)" @click="retry(item.id)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4" aria-hidden="true"><path d="M20 11a8 8 0 1 0 2 5.5" /><path d="M20 4v7h-7" /></svg>
          </button>
          <button v-if="item.status !== 'uploading'" type="button" class="icon-button text-muted-foreground hover:bg-muted hover:text-destructive" :aria-label="loc.removeAria(item.file.name)" @click="remove(item.id)">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { useComponentLocale } from "../../locale";
import { cn } from "../../utils/cn";
import type { FileUploadHandler, FileUploadItem } from "./types";

export interface FileUploadProps {
  modelValue?: FileUploadItem[];
  defaultItems?: FileUploadItem[];
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  label?: string;
  upload?: FileUploadHandler;
  class?: string;
}

const props = withDefaults(defineProps<FileUploadProps>(), {
  modelValue: undefined,
  defaultItems: () => [],
  accept: "",
  multiple: true,
  maxSize: undefined,
  maxFiles: undefined,
  label: undefined,
  upload: undefined,
  class: "",
});
const emit = defineEmits<{
  "update:modelValue": [items: FileUploadItem[]];
  change: [items: FileUploadItem[]];
  reject: [payload: { file: File; reason: string }];
  upload: [item: FileUploadItem];
  success: [item: FileUploadItem];
  error: [item: FileUploadItem];
  cancel: [item: FileUploadItem];
}>();

const loc = useComponentLocale("fileUpload");
const effectiveLabel = computed(() => props.label ?? loc.value.label);
const input = ref<HTMLInputElement>();
const uncontrolledItems = ref<FileUploadItem[]>([...props.defaultItems]);
const items = computed(() => props.modelValue ?? uncontrolledItems.value);
const isDragging = ref(false);
const controllers = new Map<string, AbortController>();
const helpText = computed(() => [
  props.accept ? loc.value.acceptRule(props.accept) : loc.value.anyFiles,
  props.maxSize ? loc.value.maxSizeRule(formatSize(props.maxSize)) : "",
].filter(Boolean).join(" · "));

const updateItems = (nextItems: FileUploadItem[]) => {
  if (props.modelValue === undefined) {
    uncontrolledItems.value = nextItems;
  }
  emit("update:modelValue", nextItems);
  emit("change", nextItems);
};

const replaceItem = (id: string, update: (item: FileUploadItem) => FileUploadItem) => {
  const currentItem = items.value.find((item) => item.id === id);
  if (!currentItem) return;
  const nextItem = update(currentItem);
  updateItems(items.value.map((item) => item.id === id ? nextItem : item));
  return nextItem;
};

const openPicker = () => input.value?.click();

const onInputChange = (event: Event) => {
  addFiles(Array.from((event.target as HTMLInputElement).files ?? []));
  if (input.value) input.value.value = "";
};

const onDrop = (event: DragEvent) => {
  isDragging.value = false;
  addFiles(Array.from(event.dataTransfer?.files ?? []));
};

const matchesAccept = (file: File) => {
  if (!props.accept) return true;
  return props.accept.split(",").some((rule) => {
    const value = rule.trim().toLowerCase();
    if (value.startsWith(".")) return file.name.toLowerCase().endsWith(value);
    if (value.endsWith("/*")) return file.type.startsWith(value.slice(0, -1));
    return file.type === value;
  });
};

const addFiles = (files: File[]) => {
  const accepted = props.multiple ? files : files.slice(0, 1);
  accepted.forEach((file) => {
    if (props.maxFiles && items.value.length >= props.maxFiles) {
      emit("reject", { file, reason: loc.value.fileLimitReject(props.maxFiles) });
      return;
    }
    if (!matchesAccept(file)) {
      emit("reject", { file, reason: loc.value.typeReject });
      return;
    }
    if (props.maxSize && file.size > props.maxSize) {
      emit("reject", { file, reason: loc.value.sizeReject(formatSize(props.maxSize)) });
      return;
    }
    const item: FileUploadItem = {
      id: crypto.randomUUID(),
      file,
      status: props.upload ? "uploading" : "pending",
      progress: props.upload ? 0 : undefined,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    };
    updateItems([...items.value, item]);
    if (props.upload) void runUpload(item);
  });
};

const runUpload = async (item: FileUploadItem) => {
  if (!props.upload) return;
  const controller = new AbortController();
  controllers.set(item.id, controller);
  emit("upload", item);
  try {
    await props.upload({
      file: item.file,
      signal: controller.signal,
      setProgress: (progress) => {
        replaceItem(item.id, (currentItem) => ({
          ...currentItem,
          progress: Math.min(Math.max(progress, 0), 100),
        }));
      },
    });
    if (controller.signal.aborted) return;
    const completed = replaceItem(item.id, (currentItem) => ({
      ...currentItem,
      status: "success",
      progress: 100,
    }));
    if (completed) emit("success", completed);
  } catch (error) {
    if (controller.signal.aborted) return;
    const failed = replaceItem(item.id, (currentItem) => ({
      ...currentItem,
      status: "error",
      error: error instanceof Error ? error.message : loc.value.failedDefault,
    }));
    if (failed) emit("error", failed);
  } finally {
    controllers.delete(item.id);
  }
};

const cancel = (id: string) => {
  const item = items.value.find((entry) => entry.id === id);
  if (!item) return;
  controllers.get(id)?.abort();
  controllers.delete(id);
  const cancelled = replaceItem(id, (currentItem) => ({
    ...currentItem,
    status: "cancelled",
    error: loc.value.cancelled,
  }));
  if (cancelled) emit("cancel", cancelled);
};

const retry = (id: string) => {
  if (!props.upload) return;
  const retried = replaceItem(id, (item) => ({
    ...item,
    status: "uploading",
    progress: 0,
    error: undefined,
  }));
  if (retried) void runUpload(retried);
};

const remove = (id: string) => {
  const item = items.value.find((entry) => entry.id === id);
  controllers.get(id)?.abort();
  if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
  updateItems(items.value.filter((entry) => entry.id !== id));
};

const fileExtension = (name: string) => name.split(".").pop()?.slice(0, 4) || "file";

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
};

const statusLabel = (status: FileUploadItem["status"]) => {
  const labels: Record<FileUploadItem["status"], string> = {
    pending: loc.value.statusPending,
    uploading: loc.value.statusUploading,
    success: loc.value.statusSuccess,
    error: loc.value.statusError,
    cancelled: loc.value.statusCancelled,
  };
  return labels[status];
};

const statusClass = (status: FileUploadItem["status"]) => cn(
  "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
  status === "success" && "bg-success/10 text-success",
  status === "error" && "bg-destructive/10 text-destructive",
  status === "cancelled" && "bg-muted text-muted-foreground",
  status === "uploading" && "bg-primary/10 text-primary",
  status === "pending" && "bg-warning/10 text-warning",
);

onBeforeUnmount(() => {
  controllers.forEach((controller) => controller.abort());
  items.value.forEach((item) => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
  });
});
</script>

<style scoped>
.icon-button {
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  transition: color 150ms, background-color 150ms;
}
</style>
