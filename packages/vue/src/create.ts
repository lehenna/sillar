import { flatten, isSlot, mountAll, resolve, type Child, type Component, type Element } from '@lehenna/core';
import { defineComponent, h, onBeforeUnmount, onMounted, ref, useId, type Slots, type VNode } from 'vue';

function children(list: Child[], slots: Slots): (VNode | string)[] {
  return flatten(list).flatMap((child) => {
    if (typeof child === 'string') return [child];
    if (!isSlot(child)) return [element(child, slots)];
    const content = slots[child.slot]?.();
    if (!content) return children(child.fallback, slots);
    if (!child.wrap) return content;
    return [h(child.wrap.tag, child.wrap.attrs, content)];
  });
}

function element(node: Element, slots: Slots, extra: Record<string, unknown> = {}): VNode {
  return h(node.tag, { ...node.attrs, ...extra }, children(node.children, slots));
}

/** v-model: el valor entra como value o checked y sale con cada cambio. */
function model(component: Component<never>, attrs: Record<string, unknown>, emit: (value: unknown) => void) {
  if (!('modelValue' in attrs)) return {};
  const { modelValue } = attrs;
  const read = (e: Event) => e.target as HTMLInputElement;
  if ('checked' in (component.defaults as object)) return { checked: Boolean(modelValue), onChange: (e: Event) => emit(read(e).checked) };
  return { value: modelValue, onInput: (e: Event) => emit(read(e).value) };
}

export function create<P extends object>(component: Component<P>) {
  const own = Object.entries(component.defaults as Record<string, unknown>);
  return defineComponent({
    name: component.name,
    inheritAttrs: false,
    // Declaradas para que <Button busy /> llegue como true.
    props: Object.fromEntries(own.map(([key, value]) => [key, { type: typeof value === 'boolean' ? Boolean : null, default: undefined }])),
    emits: ['update:modelValue'],
    setup(props, { attrs, slots, emit }) {
      const root = ref<HTMLElement>();
      const id = useId();
      let cleanup = () => {};
      onMounted(() => (cleanup = mountAll(root.value!)));
      onBeforeUnmount(() => cleanup());
      return () => {
        const bound = model(component as unknown as Component<never>, attrs, (value) => emit('update:modelValue', value));
        const { modelValue: _, ...rest } = attrs;
        const tree = resolve(component, { ...rest, ...(props as object), ...bound }, id ?? 'sl');
        return element(tree, slots, { ref: root });
      };
    },
  });
}
