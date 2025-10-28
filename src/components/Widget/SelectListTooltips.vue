<template>
  <div class="relative w-full">
    <button
      @click="toggleDropdown"
      :variant="variant"
      class="whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-gray-500 underline-offset-4 border h-9 relative flex items-center justify-between w-full p-2 bg-white cursor-pointer"
      :class="classCustom"
    >
      <div class="flex justify-between overflow-hidden">
        <div v-if="modelValue.value === ''" class="px-2 truncate text-black">
          <span>{{ emptyLabel ? $t(emptyLabel) : "" }}</span>
        </div>
        <div
          v-else
          class="flex gap-1 pr-6 overflow-x-auto flex-nowrap scrollbar-hide"
        >
          <span>{{ modelValue.label ? $t(modelValue.label) : "" }}</span>
        </div>
      </div>
      <div v-if="isTrailing" class="right-3">
        <WidgetIcon
          :icon="isOpen ? 'chevronup' : 'chevrondown'"
          class="w-4 h-4 text-black"
        />
      </div>
    </button>

    <div
      v-if="isOpen && isTrailing"
      class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg min-w-full"
    >
      <div v-if="isSearch" class="relative p-2 mb-2">
        <input
          type="text"
          :placeholder="searchPlacholder ? $t(searchPlacholder) : ''"
          class="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          v-model="searchQuery"
        />
        <WidgetIcon
          icon="search"
          class="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2"
        />
      </div>

      <div v-for="(option, index) in list" :key="index">
        <!-- Title -->
        <div
          v-if="option.type === 'title'"
          class="px-2 py-2 text-xs font-bold tracking-wide"
        >
          {{ option.label ? $t(option.label) : "" }}
        </div>

        <!-- Line -->
        <div
          v-else-if="option.type === 'line'"
          class="my-1 border-t border-gray-200"
        ></div>

        <!-- Item with tooltip -->
        <div
          v-else
          @click="apply(option)"
          class="cursor-pointer p-2 text-sm whitespace-nowrap relative group"
          :class="classHoverItem ? classHoverItem : 'hover:bg-gray-100'"
        >
          {{ option.label ? $t(option.label) : "" }}

          <!-- Tooltip for applied_filters -->
          <div
            v-if="option.applied_filters && option.applied_filters.length > 0"
            class="absolute left-0 top-full mt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 ease-in-out bg-black text-white text-xs rounded-lg py-2 px-3 z-50 shadow-lg min-w-max max-w-md"
          >
            <div
              v-html="formatTooltips(option.applied_filters)"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
interface Option {
  label: string;
  value: string | number;
  type?: string;
  applied_filters?: any[];
}
export default defineComponent({
  name: "CustomDropdown",
  props: {
    modelValue: {
      type: Object as PropType<Option>,
      required: true,
    },
    list: {
      type: Array as PropType<Option[]>,
      required: true,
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
    actionApply: {
      type: String,
      default: "",
    },
    actionRemove: {
      type: String,
      default: "",
    },
    searchPlacholder: {
      type: String,
      default: "Search..",
    },
    classHoverItem: {
      type: String,
      default: "",
    },
    isTrailing: {
      type: Boolean,
      default: true,
    },
    variant: { type: String as any, default: "cancel" },
    classCustom: { type: String, default: "" },
  },
  emits: ["update:modelValue", "actionApply", "actionRemove", "fetch"],
  data() {
    return {
      isOpen: false,
      searchQuery: "",
      debounceTimeout: null,
    };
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
    toggleDropdown() {
      this.isOpen = !this.isOpen;
    },
    apply(option: Option) {
      this.$emit("update:modelValue", option);
      this.$emit("actionApply", option);
      this.isOpen = false;
    },
    debounceSearch() {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.$emit("fetch", this.searchQuery);
      }, 500);
    },
    formatTooltips(filters: any[]) {
      try {
        if (!Array.isArray(filters)) return "";

        const renderFilter = (filter: any) => {
          // Unwrap Vue reactive objects if present
          let item = filter;
          if (item._custom?.value) {
            item = item._custom.value;
          }

          // Unwrap nested items if they are reactive
          let items = item.items;
          if (items?._custom?.value) {
            items = items._custom.value;
          }

          const filterText = `<span class="text-gray-500">${this.$t(item.include ? "Include" : "Exclude")}</span>`;
          const labelText = `<span class="text-gray-500">${this.$t(item.text)}</span>`;
          const colonText = `<span class="text-gray-500">:</span>`;

          switch (item.type) {
            case "list": {
              let itemsArray = [];
              // Handle items as array
              if (Array.isArray(items) && items.length > 0) {
                itemsArray = items;
              }
              // Handle items as object (e.g., {"0": "Email Subscribers"})
              else if (items && typeof items === 'object' && !Array.isArray(items)) {
                itemsArray = Object.values(items);
              }

              const itemsText = itemsArray.length > 0
                ? itemsArray.map((i) => this.$t(i)).join(", ")
                : "-";
              return `${filterText}${colonText} ${labelText}${colonText} ${itemsText}`;
            }

            case "amount":
            case "input_custom": {
              const isCurrency = ["average_purchase", "total_purchase", "purchase_average", "purchase_total"].includes(item.key);
              const isSimpleDots = ["amount_purchase"].includes(item.key);

              const formatValue = (val: any) => {
                if (val == null || val === "") return "-";

                // If already a formatted string (contains dots or commas), use it directly
                if (typeof val === 'string' && (val.includes('.') || val.includes(','))) {
                  // For currency types, ensure € is at the end
                  if (isCurrency && !val.includes('€')) {
                    return val + " €";
                  }
                  return val;
                }

                if (isCurrency) {
                  const formatted = new Intl.NumberFormat("de-DE", {
                    style: "currency",
                    currency: "EUR",
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  }).format(val);
                  return formatted.replace("€", "").trim() + " €";
                }

                if (isSimpleDots) {
                  return new Intl.NumberFormat("de-DE", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  }).format(val);
                }

                return val;
              };

              const hasMin = items?.min != null || items?.minFormat != null;
              const hasMax = items?.max != null || items?.maxFormat != null;
              const minText = formatValue(items?.minFormat ?? items?.min);
              const maxText = formatValue(items?.maxFormat ?? items?.max);

              if (hasMin && hasMax) {
                return `${filterText}${colonText} ${labelText}${colonText} ${this.$t("Min")} ${minText}, ${this.$t("Max")} ${maxText}`;
              }
              if (hasMin) {
                return `${filterText}${colonText} ${labelText}${colonText} ${this.$t("Min")} ${minText}`;
              }
              if (hasMax) {
                return `${filterText}${colonText} ${labelText}${colonText} ${this.$t("Max")} ${maxText}`;
              }
              return `${filterText}${colonText} ${labelText}${colonText} -`;
            }

            case "like":
            case "comment":
            case "submission": {
              const min = items?.minFormat ?? items?.min ?? "-";
              const max = items?.maxFormat ?? items?.max;
              const maxStr = max ? `, ${this.$t("Max")} ${max}` : "";
              return `${filterText}${colonText} ${labelText}${colonText} ${this.$t("Min")} ${min}${maxStr}`;
            }

            case "date":
              return `${filterText}${colonText} ${labelText}${colonText} ${items?.startDateFormat ?? "-"} - ${items?.endDateFormat ?? "-"}`;

            case "day":
              return `${filterText}${colonText} ${labelText}${colonText} ${this.$t("Last")} ${items?.value ?? "-"} ${this.$t(items?.unit ?? "")}`;

            case "custom_text":
            case "custom_phone number": {
              // Unwrap operator if reactive
              let operator = items?.operator;
              if (operator?._custom?.value) {
                operator = operator._custom.value;
              }
              const operatorText = operator?.label ? this.$t(operator.label) : "";
              const valueText = Array.isArray(items?.value) && items.value.length > 0
                ? items.value.map((v: string) => this.$t(v)).join(", ")
                : "-";
              return `${filterText}${colonText} ${this.$t(item.display_text || item.text)} ${colonText} ${operatorText}${colonText} ${valueText}`;
            }

            case "custom_number": {
              // Unwrap operator if reactive
              let operator = items?.operator;
              if (operator?._custom?.value) {
                operator = operator._custom.value;
              }
              // Unwrap value if reactive
              let value = items?.value;
              if (value?._custom?.value) {
                value = value._custom.value;
              }
              const operatorText = operator?.label ? this.$t(operator.label) : "";

              let valueText = "-";
              if (value?.single != null && value.single !== "") {
                valueText = this.$helper.formatNumber(value.single);
              } else if (value?.min != null && value.min !== "" && value?.max != null && value.max !== "") {
                valueText = `${this.$t("Min")} ${this.$helper.formatNumber(value.min)}, ${this.$t("Max")} ${this.$helper.formatNumber(value.max)}`;
              } else if (value?.min != null && value.min !== "") {
                valueText = `${this.$t("Min")} ${this.$helper.formatNumber(value.min)}`;
              } else if (value?.max != null && value.max !== "") {
                valueText = `${this.$t("Max")} ${this.$helper.formatNumber(value.max)}`;
              }

              return `${filterText}${colonText} ${this.$t(item.display_text || item.text)} ${colonText} ${operatorText}${colonText} ${valueText}`;
            }

            case "custom_date": {
              // Unwrap operator if reactive
              let operator = items?.operator;
              if (operator?._custom?.value) {
                operator = operator._custom.value;
              }
              // Unwrap value if reactive
              let value = items?.value;
              if (value?._custom?.value) {
                value = value._custom.value;
              }
              const operatorText = operator?.label ? this.$t(operator.label) : "";

              let valueText = "-";
              if (value?.single) {
                // Format single date to DD.MM.YYYY
                const formatSingleDate = (d: any) => {
                  if (!d) return "-";
                  if (typeof d === "string") return d;
                  if (d instanceof Date) {
                    const day = String(d.getDate()).padStart(2, '0');
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const year = d.getFullYear();
                    return `${day}.${month}.${year}`;
                  }
                  return d.toString();
                };
                valueText = formatSingleDate(value.single);
              } else if (value?.start && value?.end) {
                // Unwrap date objects if reactive
                let startDate = value.start;
                let endDate = value.end;
                if (startDate?._custom?.displayText) {
                  startDate = startDate._custom.displayText;
                }
                if (endDate?._custom?.displayText) {
                  endDate = endDate._custom.displayText;
                }

                // Format dates to DD.MM.YYYY
                const formatDateValue = (d: any) => {
                  if (!d) return "-";
                  if (typeof d === "string") return d;
                  if (d instanceof Date) {
                    const day = String(d.getDate()).padStart(2, '0');
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const year = d.getFullYear();
                    return `${day}.${month}.${year}`;
                  }
                  return d.toString();
                };

                valueText = `${formatDateValue(startDate)} - ${formatDateValue(endDate)}`;
              } else if (value?.amount && value?.month) {
                valueText = `${this.$t("Last")} ${value.amount} ${this.$t(value.month)}`;
              }

              return `${filterText}${colonText} ${this.$t(item.display_text || item.text)} ${colonText} ${operatorText}${colonText} ${valueText}`;
            }

            case "email_campaign": {
              // Unwrap frequency if reactive
              let frequency = items?.frequency;
              if (frequency?._custom?.value) {
                frequency = frequency._custom.value;
              }
              // Unwrap date if reactive
              let date = items?.date;
              if (date?._custom?.value) {
                date = date._custom.value;
              }
              // Unwrap campaign field if reactive
              let campaignField = items?.campaignField;
              if (campaignField?._custom?.value) {
                campaignField = campaignField._custom.value;
              }
              // Unwrap campaign condition if reactive
              let campaignCondition = items?.campaignCondition;
              if (campaignCondition?._custom?.value) {
                campaignCondition = campaignCondition._custom.value;
              }

              const subjectText = items?.subjectLabel ? this.$t(items.subjectLabel) : this.$t(item.text);
              const targetText = items?.targetLabel ? this.$t(items.targetLabel) : "-";
              const frequencyText = frequency?.operator && frequency?.number
                ? `${this.$t(frequency.operator)} ${frequency.number}`
                : "-";
              const dateText = date?.type && date?.number && date?.time
                ? `${this.$t(date.type)}: ${date.number} ${this.$t(date.time)}`
                : "-";

              let campaignItemsText = "";
              if (items?.campaignItems && Array.isArray(items.campaignItems) && items.campaignItems.length > 0) {
                const fieldLabel = campaignField?.label ? this.$t(campaignField.label) : "";
                const conditionLabel = campaignCondition?.label ? this.$t(campaignCondition.label) : "";
                const itemsList = items.campaignItems.map((i: string) => this.$t(i)).join(", ");
                campaignItemsText = `, ${fieldLabel} ${conditionLabel} ${itemsList}`;
              }

              return `${filterText}${colonText} ${subjectText}${colonText} ${targetText}, ${this.$t("Frequency")}${colonText} ${frequencyText}, ${this.$t("Date")}${colonText} ${dateText}${campaignItemsText}`;
            }

            case "wa_campaign": {
              // Unwrap frequency if reactive
              let frequency = items?.frequency;
              if (frequency?._custom?.value) {
                frequency = frequency._custom.value;
              }
              // Unwrap date if reactive
              let date = items?.date;
              if (date?._custom?.value) {
                date = date._custom.value;
              }

              const subjectText = items?.subjectLabel ? this.$t(items.subjectLabel) : this.$t(item.text);
              const targetText = items?.targetLabel ? this.$t(items.targetLabel) : "-";
              const frequencyText = frequency?.operator && frequency?.number
                ? `${this.$t(frequency.operator)} ${frequency.number}`
                : "-";
              const dateText = date?.type && date?.number && date?.time
                ? `${this.$t(date.type)}: ${date.number} ${this.$t(date.time)}`
                : "-";

              return `${filterText}${colonText} ${subjectText}${colonText} ${targetText}, ${this.$t("Frequency")}${colonText} ${frequencyText}, ${this.$t("Date")}${colonText} ${dateText}`;
            }

            default:
              return `${filterText}${colonText} ${labelText}${colonText} ${JSON.stringify(items)}`;
          }
        };

        return filters
          .map((f) => `<div class="py-1">${renderFilter(f)}</div>`)
          .join("");
      } catch (error) {
        console.log(error);
        return "";
      }
    },
  },
  watch: {
    searchQuery() {
      this.debounceSearch();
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
  -ms-overflow-style: none;
}
</style>
