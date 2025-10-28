<template>
  <div class="relative w-full">
    <Button
      @click="isOpen = !isOpen"
      variant="cancel"
      class="relative h-[42px] px-3 w-full bg-white text-sm text-black border border-gray-300 flex items-center justify-between cursor-pointer"
    >
      <div class="flex overflow-hidden justify-between">
        <div v-if="modelArray.length === 0" class="px-2 truncate">
          <span>{{ $t(emptyLabel) }}</span>
        </div>
        <div
          v-else
          :class="{
            'flex items-center w-full gap-2 pr-2': isCustom,
            'flex gap-1 flex-nowrap pr-6 overflow-x-auto scrollbar-hide':
              !isCustom,
            'px-2': modelArray.length > 2,
          }"
        >
          <div v-if="isCustom" class="flex flex-1 gap-1 overflow-hidden">
            <div
              v-for="(item, index) in modelArray.slice(0, 2)"
              :key="item"
              class="bg-gray-300 rounded-md py-0.5 px-1 flex items-center text-sm"
            >
              <span
                :class="{
                  'truncate md:max-w-[50px] xl:max-w-[100px]':
                    modelArray.length > 1,
                }"
              >
                <span v-if="item === 'Archive'">{{ $t("Archived") }}</span>
                <span v-else>{{ $t(item) }}</span>
              </span>
              <button @click.stop="remove(index)" class="text-gray-500">
                <WidgetIcon icon="x" class="w-3 h-3" />
              </button>
            </div>
            <div
              v-if="modelArray.length > 2"
              class="bg-gray-300 text-sm font-bold rounded-md py-0.5 px-2 flex-shrink-0 items-center"
            >
              +{{ modelArray.length - 2 }}
            </div>
          </div>

          <template v-else>
            <div
              v-for="(item, index) in visibleItems"
              :key="item"
              class="bg-gray-300 rounded-md py-0.5 px-2 flex items-center gap-1 text-sm whitespace-nowrap shrink-0"
            >
              <span>{{ $t(item) }}</span>
              <button @click.stop="remove(modelArray.indexOf(item))" class="text-gray-500">
                <WidgetIcon icon="x" class="w-3 h-3" />
              </button>
            </div>
            <div
              v-if="remainingCount > 0"
              class="bg-gray-300 text-sm font-bold rounded-md py-0.5 px-2 flex-shrink-0"
            >
              +{{ remainingCount }}
            </div>
          </template>
        </div>
      </div>
      <div class="right-3">
        <WidgetIcon icon="chevrondown" class="w-4 h-4" />
      </div>
    </Button>

    <div
      v-if="isOpen"
      class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg w-full"
    >
      <WidgetFilterSelect
        @apply="apply"
        :selectAll="selectAll"
        :isSearch="isSearch"
        :searchPlacholder="$t('Search')"
        :border="false"
        :list="list"
        class="w-full"
        :column="column"
        :modelValue="modelArray"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";
export default defineComponent({
  name: "WidgetMultiSelectChips",
  props: {
    modelValue: {
      type: [Array, Object] as PropType<string[] | Record<string, string>>,
      required: true,
      default: () => [],
    },
    list: {
      type: Array as PropType<string[]>,
      required: true,
      default: () => [],
    },
    emptyLabel: {
      type: String,
      default: "All Values",
    },
    selectAll: {
      type: Boolean,
      default: true,
    },
    isSearch: {
      type: Boolean,
      default: false,
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
    isDragLeave: {
      type: Boolean,
      default: true,
    },
    column: {
      type: String,
      default: "",
    },
  },
  emits: {
    "update:modelValue": (value: string[]) => Array.isArray(value),
  },
  data() {
    return {
      isOpen: false as boolean,
    };
  },
  computed: {
    modelArray(): string[] {
      if (Array.isArray(this.modelValue)) {
        return this.modelValue;
      } else if (this.modelValue && typeof this.modelValue === 'object') {
        // Handle object with numeric keys like {"0":"value1","1":"value2"}
        return Object.values(this.modelValue);
      }
      return [];
    },
    visibleItems(): string[] {
      if (this.isCustom) return this.modelArray;

      let totalLength = 0;
      const maxLength = 30;
      const visible: string[] = [];

      for (const item of this.modelArray) {
        const itemLength = this.$t(item).length;
        if (totalLength + itemLength > maxLength && visible.length > 0) {
          break;
        }
        visible.push(item);
        totalLength += itemLength;
      }

      return visible;
    },
    remainingCount(): number {
      return this.modelArray.length - this.visibleItems.length;
    },
  },
  mounted() {
    document.addEventListener("mousedown", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("mousedown", this.handleClickOutside);
  },
  methods: {
    handleClickOutside(event: MouseEvent) {
      if (!this.isOpen) return;
      if (this.$el && !this.$el.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
    apply(data: string[]) {
      this.$emit("update:modelValue", data);
      this.isOpen = false;
    },
    remove(index: number) {
      const newValue = [...this.modelArray];
      newValue.splice(index, 1);
      this.$emit("update:modelValue", newValue);
    },
  },
});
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
