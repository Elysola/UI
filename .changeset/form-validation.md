---
"@elysola/ui": minor
---

Add declarative form validation: `Form` now accepts `model`, `rules` and `validateOn` props with aggregated submit validation, while `Field` and `Input` bind to validation rules through a `name` path prop. Rules support `required`, `min`/`max`/`len`, `pattern`, `enum` and synchronous or asynchronous custom validators, with `validateValue` and `useFormField` exposed for custom controls. `Input` also emits numeric values when `type="number"`.
