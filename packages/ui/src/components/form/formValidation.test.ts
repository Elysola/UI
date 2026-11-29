// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, reactive } from "vue";
import Field from "../field/Field.vue";
import Input from "../input/Input.vue";
import Form from "./Form.vue";

const flush = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const Harness = defineComponent({
  components: { Form, Field, Input },
  setup() {
    const model = reactive({ name: "", replicas: 3 });
    const rules = {
      name: [
        { required: true, requiredMessage: "名称必填" },
        { pattern: /^[a-z-]+$/, message: "仅允许小写字母和连字符" },
      ],
      replicas: [{ min: 2, max: 10, message: "副本数需在 2-10 之间" }],
    };
    return { model, rules };
  },
  template: `
    <Form :model="model" :rules="rules">
      <Field name="name" label="名称">
        <template #default="field">
          <input :id="field.id" v-model="model.name" :aria-describedby="field.describedby" :aria-invalid="field.invalid || undefined" />
        </template>
      </Field>
      <Input name="replicas" type="number" v-model="model.replicas" label="副本数" />
    </Form>
  `,
});

describe("Form validation", () => {
  it("validates on input and shows the error inside the field", async () => {
    const wrapper = mount(Harness);
    const input = wrapper.find("input");
    await input.setValue("INVALID");
    await flush();
    expect(wrapper.text()).toContain("仅允许小写字母和连字符");
  });

  it("clears the error once the value becomes valid", async () => {
    const wrapper = mount(Harness);
    const input = wrapper.find("input");
    await input.setValue("INVALID");
    await flush();
    expect(wrapper.text()).toContain("仅允许小写字母和连字符");
    await input.setValue("valid-name");
    await flush();
    expect(wrapper.text()).not.toContain("仅允许小写字母和连字符");
  });

  it("shows the required marker for rules-marked fields", async () => {
    const wrapper = mount(Harness);
    const labels = wrapper.findAll("label");
    expect(labels[0].text()).toContain("*");
  });

  it("emits validate with errors and blocks submit when invalid", async () => {
    const wrapper = mount(Harness);
    await wrapper.find("form").trigger("submit");
    await flush();
    const validateEvents = wrapper.findComponent(Form).emitted("validate");
    expect(validateEvents).toBeTruthy();
    const last = validateEvents?.at(-1)?.[0] as { valid: boolean; errors: Record<string, string> };
    expect(last.valid).toBe(false);
    expect(last.errors.name).toBe("名称必填");
    expect(wrapper.findComponent(Form).emitted("submit")).toBeFalsy();
  });

  it("emits submit when the model passes validation", async () => {
    const wrapper = mount(Harness);
    const input = wrapper.find("input");
    await input.setValue("valid-name");
    await flush();
    await wrapper.find("form").trigger("submit");
    await flush();
    const form = wrapper.findComponent(Form);
    const submitEvents = form.emitted("submit");
    expect(submitEvents).toBeTruthy();
    const last = submitEvents?.at(-1)?.[0] as { valid: boolean };
    expect(last.valid).toBe(true);
  });

  it("validates Input controls bound by name through the same context", async () => {
    const wrapper = mount(Harness);
    const numberInput = wrapper.findAll("input")[1];
    await numberInput.setValue("99");
    await flush();
    expect(wrapper.text()).toContain("副本数需在 2-10 之间");
    await numberInput.setValue("5");
    await flush();
    expect(wrapper.text()).not.toContain("副本数需在 2-10 之间");
  });

  it("exposes validate and clearValidation on the component instance", async () => {
    const wrapper = mount(Harness);
    const form = wrapper.findComponent(Form);
    const vm = form.vm as unknown as {
      validate: () => Promise<{ valid: boolean }>;
      clearValidation: () => void;
    };
    const result = await vm.validate();
    expect(result.valid).toBe(false);
    expect(wrapper.text()).toContain("名称必填");
    vm.clearValidation();
    await flush();
    expect(wrapper.text()).not.toContain("名称必填");
  });

  it("sets aria-invalid and describedby on validated fields", async () => {
    const wrapper = mount(Harness);
    await wrapper.find("form").trigger("submit");
    await flush();
    const input = wrapper.find("input");
    expect(input.attributes("aria-describedby")).toBeTruthy();
  });
});

describe("Form validateOn modes", () => {
  const BlurHarness = defineComponent({
    components: { Form, Input },
    setup() {
      const model = reactive({ name: "" });
      const rules = { name: [{ required: true, message: "必填" }] };
      return { model, rules };
    },
    template: `
      <Form :model="model" :rules="rules" validate-on="blur">
        <Input name="name" v-model="model.name" />
      </Form>
    `,
  });

  it("does not validate on input in blur mode, but validates on blur", async () => {
    const wrapper = mount(BlurHarness);
    const input = wrapper.find("input");
    await input.setValue("x");
    await input.setValue("");
    await flush();
    expect(wrapper.text()).not.toContain("必填");
    await input.trigger("blur");
    await flush();
    expect(wrapper.text()).toContain("必填");
  });

  it("validates only manually in none mode", async () => {
    const NoneHarness = defineComponent({
      components: { Form, Input },
      setup() {
        const model = reactive({ name: "" });
        const rules = { name: [{ required: true, message: "必填" }] };
        return { model, rules };
      },
      template: `
        <Form :model="model" :rules="rules" validate-on="none">
          <Input name="name" v-model="model.name" />
        </Form>
      `,
    });
    const wrapper = mount(NoneHarness);
    const input = wrapper.find("input");
    await input.setValue("x");
    await input.setValue("");
    await input.trigger("blur");
    await flush();
    expect(wrapper.text()).not.toContain("必填");
    await wrapper.find("form").trigger("submit");
    await flush();
    expect(wrapper.text()).toContain("必填");
  });
});

describe("Field without a parent form", () => {
  it("still renders its own error prop", () => {
    const wrapper = mount(Field, {
      props: { label: "名称", error: "手动错误" },
      slots: { default: "<input />" },
    });
    expect(wrapper.text()).toContain("手动错误");
  });
});
