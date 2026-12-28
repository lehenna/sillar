<!-- Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el foco, el cierre y el sonido. -->
<script setup>
import { DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTool } from '@sillarui/vue';

defineProps({ title: { type: String, required: true }, description: String, icon: String, movable: Boolean, maximizable: Boolean });
</script>

<template>
  <DialogContent :movable="movable" :maximizable="maximizable">
    <DialogHeader :draggable="movable">
      <DialogTitle :icon="icon">{{ title }}</DialogTitle>
      <span class="sl-tools">
        <DialogTool v-if="movable" kind="move" />
        <DialogTool v-if="maximizable" kind="maximize" />
        <DialogClose />
      </span>
    </DialogHeader>
    <DialogDescription v-if="description">{{ description }}</DialogDescription>
    <DialogBody><slot /></DialogBody>
    <DialogFooter v-if="$slots.footer"><slot name="footer" /></DialogFooter>
  </DialogContent>
</template>
