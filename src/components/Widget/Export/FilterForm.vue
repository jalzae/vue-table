<template>
  <div v-if="forms.length > 0" class="bg-gray-50 p-4 rounded-lg shadow">
    <p class="py-2 text-gray-400 text-sm">
      {{
        $t(
          "Define new filter criteria to segment your contacts based on area,purchase value, and more."
        )
      }}
    </p>
    <div class="flex flex-col">
      <button
        v-if="forms.length > 0"
        class="text-[#AD5160] text-sm hover:underline text-right mb-4"
        @click="clearFilters"
      >
        {{ $t("Clear filters") }}
      </button>
      <div class="bg-white border rounded-md p-4 space-y-4 w-full">
        <div
          v-for="(item, index) in forms"
          :key="item.id"
          class="relative p-4 space-y-4"
        >
          <label class="font-bold">{{ item.text ? $t(item.text) : "" }}</label>
          <WidgetIcon
            icon="x"
            class="absolute top-2 right-2 text-gray-400 cursor-pointer text-sm"
            @click="removeFilter(index)"
          >
          </WidgetIcon>

          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <label class="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  v-model="forms[index].include"
                  class="sr-only"
                />
                <div
                  :class="[
                    'w-10 h-5 flex items-center bg-gray-300 rounded-full p-1',
                    item.include ? 'bg-green-500' : 'bg-primary',
                  ]"
                >
                  <div
                    :class="[
                      'bg-white w-4 h-4 rounded-full shadow transform transition-transform',
                      item.include ? 'translate-x-4' : '',
                    ]"
                  ></div>
                </div>
              </label>
              <span class="text-sm font-medium">{{
                forms[index].include ? $t("Include") : $t("Exclude")
              }}</span>
            </div>

            <div class="relative w-full">
              <div
                ref="itemToggle"
                class="cursor-pointer min-w-24 h-[42px] flex items-center justify-between px-3 border border-gray-300 rounded-lg gap-2"
                @click.stop="toggleItemDropdown(index)"
              >
                <div class="flex items-center gap-1 flex-wrap flex-1 min-w-0">
                  <span
                    class="text-gray-900 text-sm font-medium whitespace-nowrap"
                  >
                    {{ item.text ? $t(item.text) : "" }}
                  </span>
                </div>

                <div class="flex gap-1 items-center flex-shrink-0">
                  <WidgetIcon
                    :icon="item.showDropdown ? 'chevronup' : 'chevrondown'"
                    class="text-gray-500"
                  />
                </div>
              </div>

              <div
                v-if="item.showDropdown"
                tabindex="-1"
                ref="itemDropdown"
                class="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-96 overflow-y-auto"
              >
                <EmailFilter
                  v-if="activeTab == 'Email'"
                  @goBack="activeTab = ''"
                  @selectFilter="($event) => changeLabel(index, $event)"
                />
                <WhatsAppFilter
                  v-else-if="activeTab == 'WhatsApp'"
                  @goBack="activeTab = ''"
                  @selectFilter="($event) => changeLabel(index, $event)"
                />
                <WidgetFilterList
                  v-else
                  :filter="getFiltersTop"
                  @selectFilter="($event) => changeLabel(index, $event)"
                  @activeTab="($event) => (activeTab = $event)"
                />
              </div>
            </div>

            <template v-if="item.type === 'list'">
              <div v-if="item.list.length == 0" class="relative w-full">
                <div
                  ref="operatorToggle"
                  class="cursor-pointer min-w-24 h-[42px] flex items-center justify-between px-3 border border-gray-300 rounded-lg"
                  @click.stop="toggleOperatorDropdown(index)"
                >
                  <span
                    class="text-gray-900 text-sm font-medium whitespace-nowrap"
                  >
                    {{
                      item.operator && item.operator.label
                        ? $t(item.operator.label)
                        : $t("All Values")
                    }}
                  </span>

                  <div class="flex gap-1 items-center">
                    <WidgetIcon
                      :icon="item.showOperator ? 'chevronup' : 'chevrondown'"
                      class="text-gray-500"
                    />
                  </div>
                </div>

                <div
                  v-if="item.showOperator"
                  tabindex="-1"
                  ref="operatorDropdown"
                  class="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto"
                >
                  <div
                    v-for="op in operator"
                    :key="op.value"
                    class="px-3 py-2 hover:bg-bgprimary cursor-pointer flex justify-between items-center"
                    @click="selectOp(index, op)"
                  >
                    <span class="text-gray-500">{{ $t(op.label) }}</span>
                  </div>
                </div>
              </div>

              <WidgetMulti
                v-if="
                  item.list.length > 0 ||
                  (item.operator && item.operator.selection)
                "
                v-model="item.items"
                :list="getList(item.key, item.type, item.list)"
                :isSearch="item.isSearch"
                :selectAll="false"
                :column="item.key"
              />
            </template>
            <template v-else-if="item.type === 'date'">
              <DatePicker
                :initialStartDate="
                  item.items?.startDateFormat ?? item.items?.startDate ?? ''
                "
                :initialEndDate="
                  item.items?.endDateFormat ?? item.items?.endDate ?? ''
                "
                @apply="(val) => apply(index, val)"
                :isFlex="true"
              />
            </template>
            <template v-else-if="item.type === 'day'">
              <FilterDate
                :modelValue="item.items"
                @apply="(val) => apply(index, val)"
                :isFlex="true"
                :initialValue="item.items['value'] || 30"
                :initialUnit="getOriginalUnit(item.items['unit'])"
              />
            </template>
            <template v-else-if="item.type === 'amount'">
              <AmountReview
                :decimalPlaces="2"
                :initialMinAmount="item.items?.min ?? null"
                :initialMaxAmount="item.items?.max ?? null"
                @apply="(val) => apply(index, val)"
                :isFlex="true"
                :currencySymbol="'€'"
              />
            </template>
            <template v-else-if="item.type === 'input_custom'">
              <AmountReview
                :initialMinAmount="item.items?.min ?? null"
                :initialMaxAmount="item.items?.max ?? null"
                @apply="(val) => apply(index, val)"
                :isFlex="true"
              />
            </template>
            <template v-else-if="item.type === 'like'">
              <AmountReview
                :isFlex="true"
                :initialMinAmount="item.items?.min ?? null"
                :initialMaxAmount="item.items?.max ?? null"
                @apply="(val) => apply(index, val)"
              />
            </template>
            <template v-else-if="item.type === 'submission'">
              <AmountReview
                :isFlex="true"
                :initialMinAmount="item.items?.min ?? null"
                :initialMaxAmount="item.items?.max ?? null"
                @apply="(val) => apply(index, val)"
              />
            </template>
            <template v-else-if="item.type === 'comment'">
              <AmountReview
                :isFlex="true"
                :initialMinAmount="item.items?.min ?? null"
                :initialMaxAmount="item.items?.max ?? null"
                @apply="(val) => apply(index, val)"
              />
            </template>
            <template
              v-else-if="
                item.type === 'custom_text' ||
                item.type === 'custom_phone number'
              "
            >
              <CustomText
  :modelValue="{ operator: item.operator, value: item.items }"
  @apply="(val) => apply(index, val)"
  :list="getList(item.key, item.type, item.list)"
  :column="item.key"
  :key="item.key"
  :isFlex="true"
/>
            </template>
            <template v-else-if="item.type === 'custom_number'">
              <CustomNumber
                :modelValue="{ operator: item.operator, value: item.items }"
                @apply="(val) => apply(index, val)"
                :isFlex="true"
              />
            </template>
            <template v-else-if="item.type === 'custom_date'">
              <CustomDate
                :modelValue="item.items"
                @apply="(val) => apply(index, val)"
                :isFlex="true"
              />
            </template>
            <template
              v-else-if="
                item.type === 'email_campaign' || item.type === 'wa_campaign'
              "
            >
              <div class="w-full">
                <EmailCampaign
                  :mode="item.type"
                  :selectedKey="item.key"
                  :savedData="item.items"
                  @showChild="actshowChild(index, $event)"
                  @apply="(val) => apply(index, val)"
                  :isFlex="true"
                />
                <CampaignChild
                  v-if="childShowIndexes.has(index)"
                  :field="getCampaignField(item)"
                  :fields="getFields(item.type)"
                  :condition="getCampaignCondition(index, item)"
                  :initialItems="getCampaignItems(item)"
                  @remove="childShowIndexes.delete(index)"
                  :type="item.type"
                  @apply="(val) => applyChild(index, val)"
                />
              </div>
            </template>
          </div>

          <span
            v-if="index !== forms.length - 1"
            class="flex justify-content items-center"
          >
            {{ $t("And") }}
            <WidgetLine class="mt-8 w-full mb-6 ml-2" />
          </span>
        </div>

        <Button @click="addFilter" variant="primaryCancelNoBorder">
          <WidgetIcon icon="plus" /> {{ $t("And") }}
        </Button>
      </div>
    </div>
  </div>
  <div v-else class="relative">
    <div ref="addFilterButton">
      <Button @click.stop="toggleMainFilter" variant="cancel" class="mt-2">
        <WidgetIcon icon="plus" /> {{ $t("Add Filter") }}
      </Button>
    </div>

    <div
      v-if="isOpenFilter"
      ref="filterDropdown"
      class="absolute left-0 z-10 w-[316px] mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-96 overflow-y-auto"
    >
      <EmailFilter
        v-if="activeTab == 'Email'"
        @goBack="activeTab = ''"
        @selectFilter="($event) => selectFilter($event)"
      />
      <WhatsAppFilter
        v-else-if="activeTab == 'WhatsApp'"
        @goBack="activeTab = ''"
        @selectFilter="($event) => selectFilter($event)"
      />
      <WidgetFilterList
        v-else
        :filter="getFiltersTop"
        @selectFilter="addFilterCustom"
        @activeTab="($event) => (activeTab = $event)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, toRaw } from "vue";

import Currency from "../Filter/Currency.vue";
import InputCustom from "../Filter/InputCustom.vue";
import FilterDate from "../Filter/Date.vue";
import DatePicker from "../Filter/DatePicker.vue";
import FilterSelect from "../Filter/Select.vue";
import EmailCampaign from "../Filter/EmailCampaign.vue";
import CampaignChild from "../Filter/CampaignChild.vue";
import AmountReview from "../Filter/AmountReview.vue";
import CustomText from "../Filter/CustomTextForm.vue";
import CustomNumber from "../Filter/CustomNumberForm.vue";
import CustomDate from "../Filter/CustomDate.vue";

import FilterEmail from "@/components/Widget/Filter/Email.vue";
import FilterWhatsApp from "@/components/Widget/Filter/WhatsApp.vue";
import api from "~/api";
import type { Filter } from "~/model/filter";
export default defineComponent({
  name: "FilterBuilder",
  components: {
    FilterSelect,
    Currency,
    InputCustom,
    FilterDate,
    DatePicker,
    EmailCampaign,
    CampaignChild,
    EmailFilter: FilterEmail,
    WhatsAppFilter: FilterWhatsApp,
    AmountReview,
    CustomText,
    CustomNumber,
    CustomDate,
  },
  mixins: [api],
  props: {
    selected: {
      type: Object,
      required: true,
    },
    defaultForm: {
      type: Array as PropType<Filter[]>,
      default: [],
    },
    custom: {
      type: Array as PropType<Filter[]>,
      default: [],
    },
  },
  emits: ["applyFilter"],
  computed: {
    getFilters() {
      let baseFilters = [];

      if (
        this.selected.value === "pharmacies" ||
        this.selected.value === "supplier" ||
        this.selected.value === "general" ||
        this.selected.value === "community" ||
        this.selected.value === "pharmacy_db"
      ) {
        baseFilters =
          this.table.filterExport[this.selected.value]?.filter(
            (item) => item.display !== "label"
          ) ?? [];
      }
      //created_date
      const subscription = {
        key: "subscription",
        text: "Subscribed to",
        type: "list",
        list: ["Email Subscribers", "WhatsApp Subscribers"],
      };

      // Insert before created_date if exists
      const createdIndex = baseFilters.findIndex(
        (item) => item.key === "created_date"
      );

      if (createdIndex !== -1) {
        baseFilters = [
          ...baseFilters.slice(0, createdIndex),
          subscription,
          ...baseFilters.slice(createdIndex),
        ];
      }

      if (this.custom && this.custom.length > 0) {
        return [
          ...baseFilters,
          {
            text: "CUSTOM ATTRIBUTE",
            display: "label",
          },
          ...this.custom,
        ];
      }

      return baseFilters;
    },
    getFiltersTop() {
      const value = this.selected.value;

      if (
        value === "pharmacies" ||
        value === "supplier" ||
        value === "general" ||
        value === "community" ||
        value === "pharmacy_db"
      ) {
        const search = {
          text: "CREATION",
          display: "label",
          key: "creation",
        };

        const channel = [
          {
            text: "CHANNEL",
            display: "label",
            key: "channel",
          },
          {
            key: "subscription",
            text: "Subscribed to",
            type: "list",
            list: ["Email Subscribers", "WhatsApp Subscribers"],
          },
        ];

        const baseFilters = this.table.filterExport[value] || [];

        // Insert channel before search for pharmacies or supplier
        let filters = baseFilters;
        if (value === "pharmacies" || value === "supplier") {
          const creationIndex = filters.findIndex(
            (item) => item.key === "creation" && item.display === "label"
          );

          if (creationIndex !== -1) {
            filters = [
              ...filters.slice(0, creationIndex),
              ...channel,
              ...filters.slice(creationIndex),
            ];
          }
        }

        // Add custom attributes if available
        if (this.custom && this.custom.length > 0) {
          return [
            ...filters,
            {
              text: "CUSTOM ATTRIBUTE",
              display: "label",
            },
            ...this.custom,
          ];
        }
        return filters;
      } else {
        return [];
      }
    },
  },
  data() {
    return {
      forms: [],
      isOpenFilter: false,
      searchFilter: "",
      operator: [
        { label: "Is equal to", value: "is_equal_to", selection: true },
        { label: "Is not equal to", value: "is_not_equal_to", selection: true },
        { label: "Contains", value: "contains", selection: true },
        { label: "Does not contains", value: "not_contains", selection: true },
        { label: "Is empty", value: "is_empty", selection: false },
        { label: "Has any value", value: "is_not_empty", selection: false },
      ],
      childShowIndexes: new Set() as Set<number>,
      childType: "emails" as "emails" | "campaign",
      activeTab: "",
    };
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
  methods: {
    getOriginalUnit(translatedUnit: string) {
      if (!translatedUnit) {
        return "Day(s)";
      }

      // Default units from FilterDate component
      const units = [
        { label: "Day", value: "Day(s)" },
        { label: "Month", value: "Month(s)" },
        { label: "Year", value: "Year(s)" },
      ];

      // Find the unit by comparing translated values
      for (const unit of units) {
        if (this.$t(unit.value) === translatedUnit) {
          return unit.value;
        }
      }

      // If no match found, default to Day(s)
      return "Day(s)";
    },
    deepUnwrap(data: any): any {
      if (!data) return data;
      return data;
    },
    unwrapReactiveValues(items: any): any {
      if (!items) return items;

      // Deep clone to avoid mutating original
      const unwrapped: any = {};

      for (const key in items) {
        const value = items[key];

        // Check if it's a reactive wrapper with _custom property
        if (value && typeof value === "object" && value._custom) {
          unwrapped[key] = value._custom.value;
        } else {
          unwrapped[key] = value;
        }
      }

      return unwrapped;
    },
    emitFilters() {
      // Deep unwrap forms before emitting to ensure no reactive wrappers
      const cleanForms = this.deepUnwrap(this.forms);
      console.log("[FilterForm] Emitting filters:", cleanForms);
      this.$emit("applyFilter", cleanForms);
    },
    toggleMainFilter() {
      // Close all item and operator dropdowns
      this.forms.forEach((item) => {
        item.showDropdown = false;
        item.showOperator = false;
      });
      // Toggle main filter
      this.isOpenFilter = !this.isOpenFilter;
      if (!this.isOpenFilter) {
        this.activeTab = "";
      }
    },
    toggleItemDropdown(index: number) {
      const newState = !this.forms[index].showDropdown;

      // Close all dropdowns
      this.isOpenFilter = false;
      this.activeTab = "";
      this.forms.forEach((item) => {
        item.showDropdown = false;
        item.showOperator = false;
      });

      // Toggle the selected dropdown
      this.forms[index].showDropdown = newState;
    },
    toggleOperatorDropdown(index: number) {
      const newState = !this.forms[index].showOperator;

      // Close all dropdowns
      this.isOpenFilter = false;
      this.activeTab = "";
      this.forms.forEach((item) => {
        item.showDropdown = false;
        item.showOperator = false;
      });

      // Toggle the selected dropdown
      this.forms[index].showOperator = newState;
    },
    handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const filterDropdown = this.$refs.filterDropdown as HTMLElement;
      const addFilterButton = this.$refs.addFilterButton as HTMLElement;

      // Get all refs as arrays (Vue creates arrays for refs in v-for)
      const itemDropdowns = this.$refs.itemDropdown as
        | HTMLElement[]
        | HTMLElement;
      const itemToggles = this.$refs.itemToggle as HTMLElement[] | HTMLElement;
      const operatorDropdowns = this.$refs.operatorDropdown as
        | HTMLElement[]
        | HTMLElement;
      const operatorToggles = this.$refs.operatorToggle as
        | HTMLElement[]
        | HTMLElement;

      // Close main filter dropdown if clicking outside (but not on the button itself)
      if (
        this.isOpenFilter &&
        filterDropdown &&
        !filterDropdown.contains(target) &&
        !(addFilterButton && addFilterButton.contains(target))
      ) {
        this.isOpenFilter = false;
        this.activeTab = "";
      }

      // Helper function to check if target is inside any of the ref elements
      const isInsideAnyRef = (refs: HTMLElement[] | HTMLElement) => {
        if (!refs) return false;
        const refArray = Array.isArray(refs) ? refs : [refs];
        return refArray.some((el) => el && el.contains(target));
      };

      // Close individual item dropdowns if clicking outside them and their toggles
      this.forms.forEach((item) => {
        if (item.showDropdown) {
          const isInsideDropdown = isInsideAnyRef(itemDropdowns);
          const isInsideToggle = isInsideAnyRef(itemToggles);

          if (!isInsideDropdown && !isInsideToggle) {
            item.showDropdown = false;
          }
        }
      });

      // Close individual operator dropdowns if clicking outside them and their toggles
      this.forms.forEach((item) => {
        if (item.showOperator) {
          const isInsideDropdown = isInsideAnyRef(operatorDropdowns);
          const isInsideToggle = isInsideAnyRef(operatorToggles);

          if (!isInsideDropdown && !isInsideToggle) {
            item.showOperator = false;
          }
        }
      });
    },
    selectFilter(data: any, index = null) {
      this.forms.push(data);
      this.isOpenFilter = false;
      this.emitFilters();

      if (index)
        this.forms[index].showDropdown = !this.forms[index].showDropdown;
    },
    actshowChild(index: number, data: any) {
      this.childShowIndexes.add(index);
      this.childType = data;
    },

    addFilterCustom(selected: any) {
      const newFilter = {
        id: this.forms.length ?? 0,
        include: true,
        items: [],
        text: selected.display_text,
        operator: this.operator[0],
        ...this.getFilters.find((item) => item.key === selected.key),
        showDropdown: false,
        showOperator: false,
      };

      if (selected.list && selected.list.length > 0) {
        delete newFilter.operator;
        delete newFilter.showOperator;
        delete newFilter.showDropdown;
      }
      this.forms.push(newFilter);
      this.isOpenFilter = false;
      this.emitFilters();
    },
    changeLabel(index: number, option: any) {
      if (this.forms[index]) {
        this.forms[index] = option;
        this.forms[index].include = true;
        this.forms[index].showDropdown = false;
        this.forms[index].items = [];
      }

      this.emitFilters();
    },
    selectOp(index: number, op: any) {
      this.forms[index].operator = op;
      this.forms[index].showOperator = false;
      this.emitFilters();
    },
    addFilter() {
      const newFilter = {
        id: this.forms.length ?? 0,
        include: true,
        items: [],
        operator: this.operator[0],
        ...this.getFilters[0],
        showDropdown: false,
        showOperator: false,
      };
      this.forms.push(newFilter);
      this.emitFilters();
    },
    removeFilter(index: number) {
      this.forms.splice(index, 1);
      this.emitFilters();
    },
    clearFilters() {
      this.forms = [];
    },
    apply(index: number, data: any) {
  if (index == null || !this.forms[index]) {
    console.warn("[FilterForm] apply called with invalid index:", index, data);
    return;
  }

  const existingItems = this.forms[index].items;
  const hasCampaignChildData =
    existingItems?.campaignField ||
    existingItems?.campaignCondition ||
    existingItems?.campaignItems;

  if (data && data.operator) {
    const op = data.operator;
    this.forms[index].operator =
      typeof op === "object" && op !== null ? op : { label: String(op), value: op };
  }

  const incomingValue = data && data.hasOwnProperty("value") ? data.value : data;

  const opVal =
    (this.forms[index].operator && this.forms[index].operator.value) ||
    (data && data.operator && data.operator.value) ||
    null;

  const noValueOps = ["empty", "any", "is_empty", "is_not_empty", "is not empty", "has any value"];
  const operatorIndicatesNoValue = opVal && noValueOps.includes(String(opVal));

  if (operatorIndicatesNoValue) {
    this.forms[index].items = [];
  } else {
    if (hasCampaignChildData && (existingItems || typeof existingItems === "object")) {
      // preserve campaign child data
      const preserved = {
        ...incomingValue,
        campaignField: existingItems.campaignField,
        campaignCondition: existingItems.campaignCondition,
        campaignItems: existingItems.campaignItems,
        campaignDropdownOpen: existingItems.campaignDropdownOpen,
      };
      this.forms[index].items = preserved;
      console.log("[FilterForm] Preserved campaign child data during apply");
    } else {
      // normal replace
      this.forms[index].items = incomingValue;
    }
  }

  const cleanForm = this.deepUnwrap(this.forms[index]);
  this.table.savedFilter[index] = cleanForm;

  this.emitFilters();
},
    applyChild(index: number, data: any) {
      // Merge child data with existing parent items
      if (this.forms[index].items) {
        this.forms[index].items = {
          ...this.forms[index].items,
          campaignField: data.field,
          campaignCondition: data.condition,
          campaignItems: data.items,
          campaignDropdownOpen: data.dropdownOpen,
        };
      } else {
        this.forms[index].items = {
          campaignField: data.field,
          campaignCondition: data.condition,
          campaignItems: data.items,
          campaignDropdownOpen: data.dropdownOpen,
        };
      }

      // Unwrap before saving to table.savedFilter to prevent _custom wrapper accumulation
      const cleanForm = this.deepUnwrap(this.forms[index]);
      this.table.savedFilter[index] = cleanForm;
      console.log(
        "[FilterForm] Saved clean form to table.savedFilter:",
        cleanForm
      );

      this.emitFilters();
    },
    getList(key: string, type: string, list: any[]): string[] {
      if (type == "list" || type == "custom_text") {
        if (key == "subscription" && type == "list") {
          return ["Email Subscribers", "WhatsApp Subscribers"];
        } else if (list && list.length > 0) {
          return list;
        } else {
          return this.table.list ?? [];
        }
      } else {
        return [];
      }
    },
    getField() {
      if (this.childType === "campaign") {
        return { value: "campaignName", label: "Campaign name" };
      } else {
        return { value: "emailName", label: "Email name" };
      }
    },
    getFields(type: string) {
      // For WhatsApp mode - only campaign name
      if (type === "wa_campaign") {
        return [{ value: "campaignName", label: "Campaign Name" }];
      }
      // For Email mode - offer both options
      else {
        if (this.childType === "campaign") {
          return [{ value: "campaignName", label: "Campaign Name" }];
        } else {
          // When childType is "emails", offer both email name and campaign name
          return [
            { value: "emailName", label: "Email name" },
            { value: "campaignName", label: "Campaign Name" },
          ];
        }
      }
    },
    getCampaignField(item: any) {
      // Unwrap reactive wrapper from campaignField
      let field = item.items?.campaignField;
      if (!field) return this.getField();

      // Try toRaw first to remove Vue's reactive proxy
      try {
        field = toRaw(field);
      } catch (e) {
        // toRaw failed, continue with manual unwrapping
      }

      // Recursively unwrap until we get the actual value
      let unwrapped = field;
      let depth = 0;
      while (
        unwrapped &&
        typeof unwrapped === "object" &&
        unwrapped._custom &&
        depth < 10
      ) {
        unwrapped = unwrapped._custom.value;
        depth++;
      }

      return unwrapped || this.getField();
    },
    getCampaignCondition(index: number, item: any) {
      // Unwrap reactive wrapper from campaignCondition
      let condition = this.table.savedFilter[index].items.campaignCondition;
      if (!condition) return { value: "exactly", label: "Is exactly" };

      //get from table.savedFilter[index].items.campaignCondition
      // Try toRaw first to remove Vue's reactive proxy
      return condition;
    },
    getCampaignItems(item: any) {
      // campaignItems is already an array, but check for wrapper just in case
      const items = item.items?.campaignItems;
      if (!items) return [];

      // If it has _custom wrapper, unwrap it
      if (items && typeof items === "object" && items._custom) {
        return items._custom.value;
      }
      return items;
    },
    hasSelectedItems(item: any) {
      if (!item.items) return false;

      // For list type with array items
      if (
        item.type === "list" &&
        Array.isArray(item.items) &&
        item.items.length > 0
      ) {
        return true;
      }

      // For date type
      if (
        item.type === "date" &&
        item.items &&
        (item.items.startDate || item.items.endDate)
      ) {
        return true;
      }

      // For day type
      if (item.type === "day" && item.items && item.items.days) {
        return true;
      }

      // For amount/input_custom type
      if (
        (item.type === "amount" || item.type === "input_custom") &&
        item.items &&
        (item.items.min || item.items.max)
      ) {
        return true;
      }

      return false;
    },
    getDisplayItems(item: any) {
      if (!item.items) return [];

      // For list type - return array items
      if (item.type === "list" && Array.isArray(item.items)) {
        return item.items;
      }

      // For date type - return formatted date range
      if (item.type === "date" && item.items) {
        const dates = [];
        if (item.items.startDate) dates.push(item.items.startDate);
        if (item.items.endDate) dates.push(item.items.endDate);
        return dates;
      }

      // For day type
      if (item.type === "day" && item.items && item.items.days) {
        return [`${item.items.days} days`];
      }

      // For amount type
      if (
        (item.type === "amount" || item.type === "input_custom") &&
        item.items
      ) {
        const amounts = [];
        if (item.items.min) amounts.push(`Min: ${item.items.min}`);
        if (item.items.max) amounts.push(`Max: ${item.items.max}`);
        return amounts;
      }

      return [];
    },
    getItemCount(item: any) {
      const items = this.getDisplayItems(item);
      return items.length;
    },
    formatDisplayItem(item: any) {
      if (typeof item === "string") return item;
      if (typeof item === "number") return String(item);
      return String(item);
    },
  },
  watch: {
    forms: {
      handler() {
        // Emit changes whenever forms are updated (including when items are selected)
        this.emitFilters();
      },
      deep: true,
    },
  },
  created() {
    this.table.list = [];

    // Check if defaultForm prop has data first
    const hasDefaultForm = this.defaultForm && this.defaultForm.length > 0;
    const hasSavedFilter = this.table.savedFilter.length > 0;

    // Prioritize defaultForm if it exists, otherwise use savedFilter
    const sourceFilters = hasDefaultForm ? this.defaultForm : (hasSavedFilter ? this.table.savedFilter : []);

    if (sourceFilters.length > 0) {
      // Process filters and add default operator for list types without lists
      this.forms = sourceFilters.map((filter) => {
        const processedFilter = { ...filter };
        if (
          processedFilter.type === "list" &&
          (!processedFilter.list || processedFilter.list.length === 0)
        ) {
          // Add default "contains" operator if not already set
          if (!processedFilter.operator) {
            processedFilter.operator = this.operator.find(
              (op) => op.value === "contains"
            );
          }
        }
        return processedFilter;
      });

      // Update table.savedFilter to keep them in sync
      this.table.savedFilter = [...this.forms];
      this.emitFilters();
    } else {
      // this.addFilter();
    }
  },
});
</script>
