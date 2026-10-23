import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const scanAccessibility = async (page: import("@playwright/test").Page) => {
  const results = await new AxeBuilder({ page }).disableRules(["landmark-one-main"]).analyze();

  expect(results.violations).toEqual([]);
};

test.describe("high-interaction component accessibility", () => {
  test("dialog closes with Escape and restores focus", async ({ page }) => {
    await page.goto("/components/dialog");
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

  test("command palette supports keyboard navigation", async ({ page }) => {
    await page.goto("/components/command-palette");
    await expect(page.getByRole("heading", { name: "CommandPalette 命令面板" })).toBeVisible();
    const trigger = page.getByRole("button", { name: /打开命令面板/ });

    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scanAccessibility(page);

    await page.getByRole("combobox").press("ArrowDown");
    await page.getByRole("combobox").press("Enter");
    await expect(page.getByText("最近选择：")).toContainText("管理 Webhooks");
  });

  test("file upload can open its picker with the keyboard", async ({ page }) => {
    await page.goto("/components/file-upload");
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
