import { expect, test } from "@playwright/test";

const openDemo = async (page: import("@playwright/test").Page, name: string) => {
  await page.goto(`/components/${name}`);
  await page.waitForFunction(() =>
    Boolean(
      (document.querySelector("#__nuxt") as HTMLElement & { __vue_app__?: unknown })?.__vue_app__,
    ),
  );
};

test("terminal progresses through four stages, finishes and resets", async ({ page }) => {
  await openDemo(page, "terminal");
  const output = page.getByRole("log").first();
  await expect(output).toContainText("等待开始构建");
  await page.getByRole("button", { name: "开始构建", exact: true }).click();
  await expect(output).toContainText("bun install");

  await page.getByLabel("显示行号", { exact: true }).check();
  await expect(page.getByLabel("显示行号", { exact: true })).toBeChecked();
  await page.getByLabel("长行换行", { exact: true }).uncheck();
  await expect(page.getByLabel("长行换行", { exact: true })).not.toBeChecked();

  for (let stage = 0; stage < 3; stage += 1) {
    await page.getByRole("button", { name: "执行下一阶段", exact: true }).click();
  }
  await expect(page.getByRole("button", { name: "构建已完成", exact: true })).toBeDisabled();
  await expect(output).toContainText("Build completed. Ready to deploy.");
  await expect(output.locator(".terminal-cursor")).toHaveCount(0);
  await page.getByRole("button", { name: "重置任务", exact: true }).click();
  await expect(output).toContainText("等待开始构建");
  await expect(page.getByRole("button", { name: "开始构建", exact: true })).toBeEnabled();
});

test("charts expose range, layout and empty-state controls", async ({ page }) => {
  await openDemo(page, "charts");
  const summary = page.getByLabel("资源数据摘要");
  await expect(summary).toContainText("61%");
  const range = page.getByRole("button", { name: "近 24 小时", exact: true });
  await range.focus();
  await page.keyboard.press("Enter");
  await expect(range).toHaveAttribute("aria-pressed", "true");
  await expect(summary).toContainText("59%");
  await expect(summary).toContainText("81%");

  const graph = page.getByRole("region", { name: "资源趋势图，窄屏可横向滚动" });
  await page.getByLabel("数据点", { exact: true }).check();
  await expect(graph.locator("circle")).toHaveCount(24);
  await page.getByLabel("面积填充", { exact: true }).uncheck();
  await expect(graph.locator('path[stroke="none"]')).toHaveCount(0);

  const bars = page.getByRole("region", { name: "一周请求量图，窄屏可横向滚动" });
  const stackedX = await bars.locator("rect").nth(1).getAttribute("x");
  await page.getByRole("button", { name: "分组", exact: true }).click();
  expect(await bars.locator("rect").nth(1).getAttribute("x")).not.toBe(stackedX);
  await expect(page.getByRole("button", { name: "分组", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "空集群", exact: true }).click();
  await expect(page.getByRole("img", { name: "空集群，没有实例" })).toBeVisible();
  await expect(page.getByText("尚无实例。创建实例后，这里会显示状态分布。")).toBeVisible();
  await page.getByRole("button", { name: "已有实例", exact: true }).click();
  await expect(page.getByRole("img", { name: "32 个实例的状态分布" })).toBeVisible();
});

for (const name of ["terminal", "charts"]) {
  test(`${name} contains overflow and respects reduced motion on mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDemo(page, name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const api = page.getByRole("region", { name: "组件 API 参考，窄屏可横向滚动" });
    expect(await api.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
    if (name === "terminal") {
      await page.getByRole("button", { name: "开始构建", exact: true }).click();
      expect(
        await page
          .locator(".terminal-cursor")
          .evaluate((element) => getComputedStyle(element).animationName),
      ).toBe("none");
    }
  });
}
