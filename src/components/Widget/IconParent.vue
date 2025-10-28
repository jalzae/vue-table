<template>
  <component v-if="iconData?.type === 'component'" :is="iconData.component" :class="iconClass" />
  <img v-else-if="iconData?.type === 'img'" :src="iconData.src" :class="iconClass" alt="" viewBox="0 0 24 24"/>
  <component v-else-if="iconData?.type === 'svg'" :is="iconData.src" :class="iconClass" />
  <span v-else class="text-red-500">{{ $t('Widget.IconParent.1') }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getIconSource, type IconName } from '~/lib/iconmap'

const props = defineProps<{
  icon: IconName
  customClass?: string
  color?: string
}>()

const iconData = computed(() => getIconSource(props.icon))
const iconClass = computed(() => props.customClass || '')
</script>