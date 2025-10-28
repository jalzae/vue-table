<template>
  <div class="relative w-full">
    <Button
      @click="isOpen = !isOpen"
      variant="cancel"
      class="relative p-2 w-full bg-white text-black border-gray-300 flex items-center justify-between"
    >
      <div class="flex overflow-hidden justify-between">
        <div v-if="modelValue.length === 0" class="px-2 truncate">
          <span>{{ $t(emptyLabel) }}</span>
        </div>
        <div
          v-else
          class="flex gap-1 flex-nowrap pr-6 overflow-x-auto scrollbar-hide"
          :class="modelValue.length > 2 ? 'px-2' : ''"
        >
          <div
            v-for="(item, index) in modelValue"
            :key="item.value"
            class="bg-gray-300 rounded-md py-0.5 px-2 flex items-center gap-1 text-sm whitespace-nowrap shrink-0"
          >
            <span class="truncate max-w-[100px]">{{ item.label }}</span>
            <button @click.stop="remove(index)" class="text-gray-500">
              <WidgetIcon icon="x" class="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      <div class="right-3">
        <WidgetIcon
          :icon="isOpen ? 'chevronup' : 'chevrondown'"
          class="w-4 h-4"
        />
      </div>
    </Button>

    <div
      v-if="isOpen"
      class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg w-max"
    >
      <WidgetFilterSelectOption
        @apply="apply"
        :selectAll="selectAll"
        :isSearch="isSearch"
        :searchPlacholder="$t('Search')"
        :border="false"
        :list="list"
        :modelValue="modelValue"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
interface Select {
  label: string;
  value: string;
}
interface Props {
  modelValue: Select[];
  list: Select[];
  emptyLabel?: string;
  selectAll?: boolean;
  isSearch?: boolean;
  actionApply?: string;
  actionRemove?: string;
}

const emit = defineEmits(["update:modelValue", "actionApply", "actionRemove"]);

const props = withDefaults(defineProps<Props>(), {
  emptyLabel: "All Values",
  selectAll: true,
  isSearch: false,
});

const isOpen = ref(false);

function apply(data: Select[]) {
  emit("update:modelValue", data);
  emit("actionApply");
  // isOpen.value = false;
}

function remove(index: number) {
  const newValue = [...props.modelValue];
  newValue.splice(index, 1);
  emit("update:modelValue", newValue);
  emit("actionRemove");
}
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE/Edge */
}
</style>
