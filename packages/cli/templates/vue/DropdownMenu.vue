<!-- Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el teclado, la posición y el sonido. -->
<script setup>
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from '@sillarui/vue';

defineProps({ label: { type: String, required: true }, items: { type: Array, required: true }, icon: String, variant: String, size: String });
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger :icon="icon" :variant="variant" :size="size">{{ label }}</DropdownMenuTrigger>
    <DropdownMenuContent>
      <template v-for="(item, at) in items" :key="at">
        <DropdownMenuSeparator v-if="item.separator" />
        <DropdownMenuLabel v-else-if="item.heading">{{ item.label }}</DropdownMenuLabel>
        <DropdownMenuItem v-else :value="item.label" :href="item.href" :icon="item.icon" :shortcut="item.shortcut" :count="item.count" :tooltip="item.tooltip" :disabled="item.disabled" :tone="item.tone">
          {{ item.label }}
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenuRoot>
</template>
