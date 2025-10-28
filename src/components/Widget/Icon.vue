<template>
  <component
    v-if="iconData?.type === 'component'"
    :is="iconData.component"
    :class="iconClass"
  />
  <img
    v-else-if="iconData?.type === 'img'"
    :src="iconData.src"
    :class="iconClass"
    alt="icon"
  />
  <component
    v-else-if="iconData?.type === 'svg'"
    :is="iconData.src"
    :class="iconClass"
  />
  <span v-else class="text-red-500">{{ $t("Widget.Icon.1") }}</span>
</template>

<script setup lang="ts">
// Script Anda tidak perlu diubah
import { computed } from "vue";
import { getIconSource, type IconName } from "~/lib/iconmap";

const props = defineProps<{
  icon: IconName;
  class?: string;
  color?: string;
  tooltip?: string;
  tooltipPosition?: string; // Anda mungkin punya prop ini dari sebelumnya
}>();

const iconData = computed(() => getIconSource(props.icon));
const iconClass = computed(() => props.class || "");
</script>

<style scoped>
path {
  fill: #ff0009;
}

.has-tooltip {
  position: relative;
  cursor: help;
}

/* Tooltip Bubble (Kotak Teks) */
.has-tooltip::after {
  content: attr(data-tooltip);
  position: absolute;

  background-color: #111827;
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
  text-align: left;
  z-index: 20;
  width: 100px;

  /* --- INI BAGIAN PENTINGNYA ---
    Atur lebar tooltip di sini, bukan di <span>
  */
  max-width: 300px; /* Atur lebar maksimum yang Anda inginkan (misal: 300px) */
  white-space: normal; /* Izinkan teks untuk turun ke baris baru */

  /* Posisi (contoh: di bawah ikon) */
  right: 0;
  top: calc(100% + 5px);

  /* Sembunyikan secara default */
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s, visibility 0.2s;
}

/* Tooltip Arrow (Panah) */
.has-tooltip::before {
  content: "";
  position: absolute;
  right: 8px;
  top: 100%;
  border: 5px solid transparent;
  border-bottom-color: #111827;
  z-index: 20;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s, visibility 0.2s;
}

/* Tampilkan saat di-hover */
.has-tooltip:hover::before,
.has-tooltip:hover::after {
  opacity: 1;
  visibility: visible;
}
</style>
