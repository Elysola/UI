import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const scanAccessibility = async (page: import("@playwright/test").Page) => {
  const results = await new AxeBuilder({ page }).disableRules(["landmark-one-main"]).analyze();

  expect(results.violations).toEqual([]);
};

// Navigate and wait for Nuxt hydration. The SSR HTML is visible long before
// hydration completes, so a heading-visible check alone lets clicks land on
// inert elements whose handlers are not attached yet.
const gotoHydrated = async (page: import("@playwright/test").Page, path: string) => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
};

test.describe("high-interaction component accessibility", () => {
  test("dialog closes with Escape and restores focus", async ({ page }) => {
    await gotoHydrated(page, "/components/dialog");
    await expect(page.getByRole("heading", { name: "Dialog 对话框" })).toBeVisible();
    const trigger = page.getByRole("button", { name: "打开对话框" });

    await trigger.focus();
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scanAccessibility(page);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("sheet closes with Escape and restores focus", async ({ page }) => {
    await gotoHydrated(page, "/components/sheet");
    await expect(page.getByRole("heading", { name: "Sheet 抽屉面板" })).toBeVisible();
    const trigger = page.getByRole("button", { name: "查看实例详情" });

    await trigger.focus();
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scanAccessibility(page);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("command palette supports keyboard navigation", async ({ page }) => {
    await gotoHydrated(page, "/components/command-palette");
    await expect(page.getByRole("heading", { name: "CommandPalette 命令面板" })).toBeVisible();
    const trigger = page.getByRole("button", { name: /打开命令面板/ });

    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scanAccessibility(page);

    await page.getByRole("combobox").press("ArrowDown");
    await page.getByRole("combobox").press("Enter");
    await expect(page.getByText("最近选择：")).toContainText("管理 Webhooks");
  });

  test("combobox selects an option with the keyboard", async ({ page }) => {
    await gotoHydrated(page, "/components/combobox");
    await expect(page.getByRole("heading", { name: "Combobox 组合框" })).toBeVisible();
    const combobox = page.getByRole("combobox", { name: "边缘节点" });

    await combobox.focus();
    await combobox.press("ArrowDown");
    await expect(page.getByRole("option", { name: "nrt-edge-02" })).toBeVisible();
    await scanAccessibility(page);

    await combobox.press("Enter");
    await expect(page.getByText("当前值：")).toContainText("nrt-edge-02");
  });

  test("multi-select removes an item and announces its selected state", async ({ page }) => {
    await gotoHydrated(page, "/components/multi-select");
    await expect(page.getByRole("heading", { name: "MultiSelect 多选" })).toBeVisible();
    const combobox = page.getByRole("combobox", { name: "部署区域" });

    await combobox.focus();
    await combobox.press("ArrowDown");
    await expect(page.getByRole("option", { name: /德国法兰克福/ })).toBeVisible();
    await scanAccessibility(page);

    await page.getByRole("button", { name: "移除中国香港 · HKG" }).click();
    await expect(page.getByText("已选择：")).toContainText("nrt");
    await expect(page.getByText("已选择：")).not.toContainText("hkg");
  });

  test("resizable panel responds to keyboard sizing", async ({ page }) => {
    await gotoHydrated(page, "/components/resizable-panel");
    await expect(page.getByRole("heading", { name: "ResizablePanel 可调面板" })).toBeVisible();
    const separator = page.getByRole("separator", { name: "调整面板大小" });

    await separator.focus();
    await scanAccessibility(page);
    await separator.press("ArrowRight");
    await expect(page.getByText("左侧宽度：256px")).toBeVisible();
    await separator.press("Home");
    await expect(page.getByText("左侧宽度：160px")).toBeVisible();
  });

  test("toast exposes status feedback", async ({ page }) => {
    await gotoHydrated(page, "/components/toast");
    await expect(page.getByRole("heading", { name: "Toast 吐司提示" })).toBeVisible();

    await page.getByRole("button", { name: "Success" }).click();
    // Multiple live regions exist on the page (copy feedback, secrets), so
    // match the toast container by content instead of role alone.
    await expect(page.getByRole("status").filter({ hasText: "操作已成功执行" })).toBeVisible();
    await scanAccessibility(page);
  });

  test("file upload can open its picker with the keyboard", async ({ page }) => {
    await gotoHydrated(page, "/components/file-upload");
    await expect(page.getByRole("heading", { name: "FileUpload 文件上传" })).toBeVisible();
    const dropzone = page.getByRole("button", { name: /上传文件/ }).first();

    await dropzone.focus();
    await expect(dropzone).toBeFocused();
    await scanAccessibility(page);

    const fileChooser = page.waitForEvent("filechooser");
    await page.keyboard.press("Enter");
    await fileChooser;
  });
});
