<!-- Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el teclado, la accesibilidad y el sonido. -->
<script setup>
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '@sillarui/vue';
import { computed } from 'vue';

const props = defineProps({
  tabs: { type: Array, required: true },
  value: String,
  label: { type: String, default: 'Tabs' },
  orientation: String,
});
const current = computed(() => props.value ?? props.tabs.find((tab) => !tab.disabled)?.id);
</script>

<template>
  <TabsRoot :orientation="orientation">
    <TabsList :label="label" :orientation="orientation">
      <TabsTrigger v-for="tab in tabs" :key="tab.id" :value="tab.id" :selected="tab.id === current" :icon="tab.icon" :count="tab.count" :tooltip="tab.tooltip" :disabled="tab.disabled">
        {{ tab.label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent v-for="tab in tabs" :key="tab.id" :value="tab.id" :selected="tab.id === current">
      <slot :name="tab.id">{{ tab.content }}</slot>
    </TabsContent>
  </TabsRoot>
</template>
