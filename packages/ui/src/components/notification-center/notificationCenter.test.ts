// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import NotificationCenter from "./NotificationCenter.vue";
import type { NotificationItem } from "./types";

const items: NotificationItem[] = [
  {
    id: 1,
    title: "部署完成",
    description: "gateway-api v1.5.0 已全量发布",
    severity: "success",
    time: "2 分钟前",
    group: "部署",
    unread: true,
  },
  {
    id: 2,
    title: "CPU 利用率超过阈值",
    description: "node-sh-03 持续 5 分钟超过 90%",
    severity: "warning",
    time: "14 分钟前",
    group: "告警",
    unread: true,
  },
  {
    id: 3,
    title: "证书将于 30 天后过期",
    severity: "info",
    time: "1 小时前",
    group: "告警",
    unread: false,
  },
];

describe("NotificationCenter", () => {
  it("shows the unread count badge", () => {
    const wrapper = mount(NotificationCenter, { props: { items } });
    expect(wrapper.text()).toContain("2");
  });

  it("caps the badge at maxCount", () => {
    const many = Array.from({ length: 120 }, (_, i) => ({
      id: i,
      title: `n${i}`,
      unread: true,
    }));
    const wrapper = mount(NotificationCenter, { props: { items: many } });
    expect(wrapper.text()).toContain("99+");
  });

  it("omits the badge when everything is read", () => {
    const read = items.map((item) => ({ ...item, unread: false }));
    const wrapper = mount(NotificationCenter, { props: { items: read } });
    const badge = wrapper.find(".bg-destructive");
    expect(badge.exists()).toBe(false);
  });

  it("groups items under sticky section headers when grouped", async () => {
    const wrapper = mount(NotificationCenter, {
      props: { items },
      global: { stubs: { PopoverPortal: false } },
      attachTo: document.body,
    });
    await wrapper.find("button").trigger("click");
    const text = document.body.textContent ?? "";
    expect(text).toContain("部署");
    expect(text).toContain("告警");
    wrapper.unmount();
  });

  it("emits select and markRead when an unread item is activated", async () => {
    const wrapper = mount(NotificationCenter, { props: { items }, attachTo: document.body });
    await wrapper.find("button").trigger("click");
    const rows = document.querySelectorAll("[role='listitem']");
    expect(rows.length).toBeGreaterThan(0);
    (rows[0] as HTMLElement).click();
    expect(wrapper.emitted("select")?.[0]?.[0]).toMatchObject({ id: 1 });
    expect(wrapper.emitted("markRead")?.[0]?.[0]).toMatchObject({ id: 1 });
    wrapper.unmount();
  });

  it("emits markAllRead and clear from header actions", async () => {
    const wrapper = mount(NotificationCenter, { props: { items }, attachTo: document.body });
    await wrapper.find("button").trigger("click");
    const buttons = Array.from(document.querySelectorAll("button"));
    const markAll = buttons.find((btn) => btn.textContent === "全部已读");
    const clear = buttons.find((btn) => btn.textContent === "清空");
    (markAll as HTMLElement).click();
    (clear as HTMLElement).click();
    expect(wrapper.emitted("markAllRead")).toBeTruthy();
    expect(wrapper.emitted("clear")).toBeTruthy();
    wrapper.unmount();
  });
});
