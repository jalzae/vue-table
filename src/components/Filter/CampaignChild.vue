<template>
  <div class="flex items-center gap-1 px-2 py-1">
    <WidgetIcon
      @click="$emit('remove')"
      icon="circlex"
      class="cursor-pointer w-12 text-gray-500"
    />

    <div class="flex items-center rounded-md bg-white border border-gray-400">
      <!-- Fields select -->
      <WidgetSelectList
        v-model="localField"
        :list="fields"
        empty-label="All Values"
        variant="softNoBorder"
        :selectAll="false"
        :isSearch="false"
        :isTrailing="fields.length > 1"
      />
      <span class="text-gray-500">|</span>

      <!-- Conditions select -->
      <WidgetSelectList
        v-model="localCondition"
        :list="conditions"
        empty-label="All Values"
        variant="softNoBorder"
        :selectAll="false"
        :isSearch="false"
      />
      <span class="text-gray-500">|</span>

      <!-- Items dropdown -->
      <div class="relative text-sm px-1 py-1.5" ref="dropdownRef">
        <div
          @click="toggleDropdown"
          class="cursor-pointer flex items-center justify-between gap-2 min-w-[200px]"
        >
          <!-- Left: content area -->
          <div class="flex items-center gap-2 min-w-0">
            <!-- When no items -->
            <span v-if="items.length === 0" class="text-gray-500">
              {{ $t("Search") }}
            </span>

            <!-- When there ARE items -->
            <template v-else>
              <!-- CLOSED: show first full + +N -->
              <div  class="flex items-center gap-2">
                <!-- First item: full string (wraps if needed). Adjust max-w-[50ch] as desired -->
                <div
                  class="bg-gray-300 py-0.5 px-3 rounded-full text-sm flex items-center gap-2 whitespace-normal break-words"
                  :title="items[0]"
                  style="max-width: 50ch"
                >
                  <span class="leading-tight">{{ items[0] }}</span>
                  <button @click.stop="removeTag(0)" class="text-gray-500">
                    <WidgetIcon icon="x" class="w-3 h-3" />
                  </button>
                </div>

                <!-- Counter for remaining items -->
                <div
                  v-if="items.length > 1"
                  class="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs"
                >
                  +{{ items.length - 1 }}
                </div>
              </div>

              <!-- OPEN: show all items as small capsules -->
           
            </template>
          </div>

          <!-- Right: chevron -->
          <WidgetIcon
            :icon="isOpen ? 'chevronup' : 'chevrondown'"
            class="w-4 h-4 text-gray-500 shrink-0"
          />
        </div>

        <!-- Dropdown panel -->
        <div
          v-if="isOpen"
          class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg w-max max-w-[28rem] p-1"
        >
          <FilterSelect
            @apply="apply"
            :isSearch="true"
            :searchPlacholder="$t('Search...')"
            :list="list"
            @fetch="$emit('fetch', $event)"
            :column="
              field.value === 'emailName' && type === 'email_campaign'
                ? 'email'
                : field.value === 'campaignName' && type === 'email_campaign'
                  ? 'campaign_email'
                  : 'campaign'
            "
            :modelValue="items"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import FilterSelect from "./SelectCapsuled.vue";

export default defineComponent({
  name: "FilterCampaign",
  components: { FilterSelect },
  emits: ["remove", "update:field", "update:condition", "apply", "fetch"],
  props: {
    field: {
      type: Object as () => { value: string; label: string },
      required: false,
      default: () => ({ value: "emailName", label: "Email name" }),
    },
    fields: {
      type: Array as () => { value: string; label: string }[],
      required: false,
      default: () => [{ value: "emailName", label: "Email name" }],
    },
    condition: {
      type: Object as () => { value: string; label: string },
      required: false,
      default: () => ({ value: "exactly", label: "Is exactly" }),
    },
    conditions: {
      type: Array as () => { value: string; label: string }[],
      required: false,
      default: () => [
        { value: "exactly", label: "Is exactly" },
        { value: "not", label: "Is not" },
      ],
    },
    type: {
      type: String,
      required: false,
      default: "",
    },
    initialItems: {
      type: Array as () => string[],
      default: () => [],
    },
  },
  data() {
    return {
      isOpen: false,
      list: [] as any[],
      items:
        this.initialItems && this.initialItems.length > 0
          ? [...this.initialItems]
          : ([] as string[]),
      localFieldValue: this.fields[0],
      localConditionValue: this.condition,
    };
  },
  computed: {
    localField: {
      get(): { value: string; label: string } {
        return this.localFieldValue;
      },
      set(value: { value: string; label: string }) {
        this.localFieldValue = value;
        this.$emit("update:field", value);
        this.emitApply();
      },
    },
    localCondition: {
      get(): { value: string; label: string } {
        return this.localConditionValue;
      },
      set(value: { value: string; label: string }) {
        this.localConditionValue = value;
        this.$emit("update:condition", value);
        this.emitApply();
      },
    },
  },
  watch: {
    field: {
      handler(newVal) {
        this.localFieldValue = newVal;
      },
      deep: true,
    },
    condition: {
      handler(newVal) {
        this.localConditionValue = newVal;
      },
      deep: true,
    },
    initialItems: {
      handler(newVal, oldVal) {
        // Only sync if initialItems actually changed AND has data
        // Don't clear local items if parent sends empty array
        if (!newVal || newVal.length === 0) {
          // Don't clear existing items when parent sends empty array
          return;
        }

        // Check if the arrays are actually different
        const itemsChanged =
          !oldVal ||
          newVal.length !== oldVal.length ||
          !newVal.every(
            (item: string, index: number) => item === oldVal[index]
          );

        if (itemsChanged) {
          this.items = [...newVal];
        }
      },
      deep: true,
    },
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
    // Emit initial state when component is mounted
    // This ensures the parent has the current state even if items exist from initialItems
    this.$nextTick(() => {
      this.emitApply();
    });
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
  methods: {
    removeTag(index: number) {
      if (index < 0 || index >= this.items.length) return;
      this.items.splice(index, 1);
      this.emitApply();
    },
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(data: any) {
      // Accept array or single value; merge without duplicates.
      if (!data) {
        this.isOpen = false;
        return;
      }
      const incoming = Array.isArray(data) ? data : [data];

      if (this.items.length === 0) {
        // replace if no items present
        this.items = [...incoming];
      } else {
        // append new ones that are not already present
        for (const it of incoming) {
          if (!this.items.includes(it)) this.items.push(it);
        }
      }
      this.isOpen = false;
      this.emitApply();
    },
    emitApply() {
      this.$emit("apply", {
        field: this.localField,
        condition: this.localCondition,
        items: this.items,
        dropdownOpen: this.isOpen,
      });
    },
    handleClickOutside(event: MouseEvent) {
      const dropdownRef = this.$refs.dropdownRef as HTMLElement;
      if (dropdownRef && !dropdownRef.contains(event.target as Node)) {
        this.isOpen = false;
      }
    },
  },
});
</script>
