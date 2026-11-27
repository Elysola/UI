// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import DataTable from "./DataTable.vue";
import type { DataTableColumn } from "./types";

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
  status: string;
}

const rows: Row[] = [
  { id: 1, name: "gateway-api", status: "running" },
  { id: 2, name: "metrics-ingest", status: "pending" },
];

const editableColumns: DataTableColumn[] = [
  { key: "name", label: "名称", editable: true },
  { key: "status", label: "状态" },
];

describe("DataTable inline editing", () => {
  it("opens an input when an editable cell is clicked", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: editableColumns, rows, rowKey: "id" },
    });
    const firstCell = wrapper.find("tbody td");
    await firstCell.trigger("click");
    const input = wrapper.find("tbody input");
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe("gateway-api");
  });

  it("commits on Enter and emits cell-edit with the new value", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: editableColumns, rows, rowKey: "id" },
    });
    await wrapper.find("tbody td").trigger("click");
    const input = wrapper.find("tbody input");
    await input.setValue("gateway-api-v2");
    await input.trigger("keydown", { key: "Enter" });
    const events = wrapper.emitted("cell-edit");
    expect(events).toBeTruthy();
    expect(events?.[0]?.[0]).toMatchObject({
      column: "name",
      rowKey: "1",
      value: "gateway-api-v2",
    });
    // input closes after commit
    expect(wrapper.find("tbody input").exists()).toBe(false);
  });

  it("cancels on Escape without emitting", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: editableColumns, rows, rowKey: "id" },
    });
    await wrapper.find("tbody td").trigger("click");
    const input = wrapper.find("tbody input");
    await input.setValue("changed");
    await input.trigger("keydown", { key: "Escape" });
    expect(wrapper.emitted("cell-edit")).toBeFalsy();
    expect(wrapper.find("tbody input").exists()).toBe(false);
  });

  it("does not emit when the value is unchanged", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: editableColumns, rows, rowKey: "id" },
    });
    await wrapper.find("tbody td").trigger("click");
    const input = wrapper.find("tbody input");
    await input.trigger("keydown", { key: "Enter" });
    expect(wrapper.emitted("cell-edit")).toBeFalsy();
  });

  it("does not open editing on non-editable columns", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: editableColumns, rows, rowKey: "id" },
    });
    const statusCells = wrapper.findAll("tbody tr")[0].findAll("td");
    await statusCells[1].trigger("click");
    expect(wrapper.find("tbody input").exists()).toBe(false);
  });
});

describe("DataTable column resizing", () => {
  const resizableColumns: DataTableColumn[] = [
    { key: "name", label: "名称", resizable: true },
    { key: "status", label: "状态" },
  ];

  it("renders resize handles only for resizable columns", () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: resizableColumns, rows, rowKey: "id" },
    });
    const handles = wrapper.findAll("[role='separator']");
    expect(handles).toHaveLength(1);
  });

  it("marks the column as resizing while dragging", async () => {
    const wrapper = mount(DataTable<Row>, {
      props: { columns: resizableColumns, rows, rowKey: "id" },
    });
    const handle = wrapper.find("[role='separator']");
    const pointerDown = new Event("pointerdown", { bubbles: true }) as PointerEvent;
    Object.assign(pointerDown, { clientX: 120, pointerId: 1, preventDefault: () => undefined });
    handle.element.dispatchEvent(pointerDown);
    await wrapper.vm.$nextTick();
    expect(handle.classes()).toContain("bg-primary/40");
  });
});
