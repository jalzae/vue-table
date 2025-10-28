<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const props = defineProps<{
  modelValue: string
  options: string[]
}>()

const emit = defineEmits(['update:modelValue'])

function select(option: string) {
  emit('update:modelValue', option)
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" class="w-[140px] justify-between">
        {{ $t(modelValue) }}
        <WidgetIcon icon="chevrondown" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-[140px]">
      <DropdownMenuItem v-for="option in options" :key="$t(option)" @click="select(option)">
        {{ $t(option) }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
