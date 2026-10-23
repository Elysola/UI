// @vitest-environment jsdom
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import FileUpload from "./FileUpload.vue";
import type { FileUploadHandler, FileUploadItem, FileUploadRequest } from "./types";

interface FileInputHost {
  get: (selector: string) => {
    element: Element;
    trigger: (event: string) => Promise<void>;
  };
}

const createFile = (name: string, type = "text/plain") => new File([name], name, { type });

const selectFiles = async (wrapper: FileInputHost, files: File[]) => {
  const input = wrapper.get('input[type="file"]');
  Object.defineProperty(input.element, "files", { configurable: true, value: files });
  await input.trigger("change");
};

describe("FileUpload interactions", () => {
  it("emits the cumulative file list when several files are selected", async () => {
    const wrapper = mount(FileUpload);
    const first = createFile("first.txt");
    const second = createFile("second.txt");

    await selectFiles(wrapper, [first, second]);

    expect(wrapper.emitted("update:modelValue")).toHaveLength(2);
    expect(wrapper.emitted("update:modelValue")?.[1]?.[0]).toMatchObject([
      { file: first, status: "pending" },
      { file: second, status: "pending" },
    ]);
  });

  it("lets a v-model parent synchronize the controlled list", async () => {
    const parent = mount({
      components: { FileUpload },
      data: (): { items: FileUploadItem[] } => ({ items: [] }),
      template: '<FileUpload v-model="items" />',
    });
    const file = createFile("controlled.txt");

    await selectFiles(parent.getComponent(FileUpload), [file]);

    expect(parent.vm.items).toHaveLength(1);
    expect(parent.vm.items[0]).toMatchObject({ file, status: "pending" });
    expect(parent.get("li").text()).toContain("controlled.txt");
  });

  it("propagates upload progress and success through v-model", async () => {
    let resolveUpload: (() => void) | undefined;
    let request: FileUploadRequest | undefined;
    const upload = vi.fn<FileUploadHandler>((nextRequest) => {
      request = nextRequest;
      return new Promise<void>((resolve) => {
        resolveUpload = resolve;
      });
    });
    const parent = mount({
      components: { FileUpload },
      data: (): { items: FileUploadItem[] } => ({ items: [] }),
      setup: () => ({ upload }),
      template: '<FileUpload v-model="items" :upload="upload" />',
    });

    await selectFiles(parent.getComponent(FileUpload), [createFile("upload.txt")]);
    await flushPromises();

    expect(upload).toHaveBeenCalledOnce();
    if (!request) {
      throw new Error("Expected the upload request to be captured");
    }
    request.setProgress(45);
    await flushPromises();
    expect(parent.vm.items[0]).toMatchObject({ status: "uploading", progress: 45 });

    resolveUpload?.();
    await flushPromises();
    expect(parent.vm.items[0]).toMatchObject({ status: "success", progress: 100 });
  });
});
