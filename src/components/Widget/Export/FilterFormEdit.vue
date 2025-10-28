<template>
  <div v-if="forms.length > 0" class="rounded-lg">
    <div class="flex flex-col">
      <button
        v-if="forms.length > 0"
        class="text-[#AD5160] text-sm hover:underline text-right mb-4 cursor-pointer"
        @click="clearFilters"
      >
        {{ $t("Clear filters") }}
      </button>
      <div class="bg-white border rounded-md p-2 space-y-4 w-full">
        <div
          v-for="(item, index) in forms"
          :key="item.id"
          class="relative p-1 space-y-4"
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
                class="cursor-pointer min-w-24 flex justify-between p-2 border rounded-lg gap-2"
                @click.stop="toggleItemDropdown(index)"
              >
                <div class="flex items-center gap-1 flex-wrap flex-1 min-w-0">
                  <span class="text-gray-900 font-medium whitespace-nowrap">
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
                  class="cursor-pointer min-w-24 flex justify-between p-2 border rounded-lg"
                  @click.stop="toggleOperatorDropdown(index)"
                >
                  <span class="text-gray-900 font-medium whitespace-nowrap">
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
                item.type == 'custom_phone number'
              "
            >
              <CustomText
                :modelValue="item.items"
                @apply="(val) => apply(index, val)"
                :list="getList(item.key, item.type, item.list)"
                :column="item.key"
                :key="item.key"
                :isFlex="true"
              />
            </template>
            <template v-else-if="item.type === 'custom_number'">
              <CustomNumber
                :modelValue="item.items"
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
                  :condition="getCampaignCondition(item)"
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
import { defineComponent } from "vue";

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
      isInitialized: false,
      lastEmittedForms: null as any,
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
      this.$emit("applyFilter", this.forms);

      if (index)
        this.forms[index].showDropdown = !this.forms[index].showDropdown;
    },
    actshowChild(index: number, data: any) {
      this.childShowIndexes.add(index);
      this.childType = data;
    },

    addFilterCustom(selected: any) {
      const filters = this.getFilters;
      const foundFilter = filters.find((item) => item.key === selected.key);

      if (!foundFilter) return;

      const newFilter = {
        id: this.forms.length,
        include: true,
        showDropdown: false,
        showOperator: false,
        items: [],
        operator: { ...this.operator[0] },
        key: foundFilter.key,
        text: foundFilter.text,
        type: foundFilter.type,
        display: foundFilter.display,
        list: foundFilter.list ? [...foundFilter.list] : undefined,
        isSearch: foundFilter.isSearch,
      };

      this.forms.push(newFilter);
      this.isOpenFilter = false;
      this.$emit("applyFilter", this.forms);
    },
    changeLabel(index: number, option: any) {
      console.log("option", option);
      if (this.forms[index]) {
        this.forms[index] = option;
        this.forms[index].include = true;
        this.forms[index].showDropdown = false;
        this.forms[index].items = [];
      }

      this.$emit("applyFilter", this.forms);
    },
    selectOp(index: number, op: any) {
      this.forms[index].operator = op;
      this.forms[index].showOperator = false;
      this.$emit("applyFilter", this.forms);
    },
    addFilter() {
      const filters = this.getFilters;
      const firstFilter = filters[0];

      if (!firstFilter) return;

      const newFilter = {
        id: this.forms.length,
        include: true,
        showDropdown: false,
        showOperator: false,
        items: [],
        operator: { ...this.operator[0] },
        key: firstFilter.key,
        text: firstFilter.text,
        type: firstFilter.type,
        display: firstFilter.display,
        list: firstFilter.list ? [...firstFilter.list] : undefined,
        isSearch: firstFilter.isSearch,
      };

      this.forms.push(newFilter);
      this.$emit("applyFilter", this.forms);
    },
    removeFilter(index: number) {
      this.forms.splice(index, 1);
      this.$emit("applyFilter", this.forms);
    },
    clearFilters() {
      this.forms = [];
      this.$emit("applyFilter", this.forms);
    },
    apply(index: number, data: any) {
      // Preserve campaign child data if it exists
      const existingItems = this.forms[index].items;
      const hasCampaignChildData =
        existingItems?.campaignField ||
        existingItems?.campaignCondition ||
        existingItems?.campaignItems;

      if (hasCampaignChildData) {
        // Merge new data with existing campaign child data
        this.forms[index].items = {
          ...data,
          campaignField: existingItems.campaignField,
          campaignCondition: existingItems.campaignCondition,
          campaignItems: existingItems.campaignItems,
          campaignDropdownOpen: existingItems.campaignDropdownOpen,
        };
        console.log(
          "[FilterFormEdit] Preserved campaign child data during apply"
        );
      } else {
        // No campaign child data to preserve
        this.forms[index].items = data;
      }

      this.$emit("applyFilter", this.forms);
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
      this.$emit("applyFilter", this.forms);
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
      // Return field from items without reactive wrapper complications
      let field = item.items?.campaignField;
      if (!field) return this.getField();
      return field;
    },
    getCampaignCondition(item: any) {
      // Return condition directly from items
      let condition = item.items?.campaignCondition;
      if (!condition) return { value: "exactly", label: "Is exactly" };
      return condition;
    },
    getCampaignItems(item: any) {
      // campaignItems is already an array
      const items = item.items?.campaignItems;
      if (!items) return [];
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
    setFilterType() {
      switch (this.selected.value) {
        case "pharmacies":
        case "pharmacy_db":
          this.route.allFilter.params.type = 1;
          break;

        case "supplier":
          this.route.allFilter.params.type = 2;
          break;

        case "general":
          this.route.allFilter.params.type = 3;
          break;

        case "community":
          this.route.allFilter.params.type = 4;
          break;

        default:
          this.route.allFilter.params.type = null; // or 0 if you prefer
      }
    },
    initializeForms(formData) {
      if (Array.isArray(formData) && formData.length > 0) {
        // Temporarily disable watcher emissions during initialization
        this.isInitialized = false;

        this.forms = formData.map((item, i) => {
          // Auto-show CampaignChild if campaignItems exist
          if (
            (item.type === "email_campaign" || item.type === "wa_campaign") &&
            item.items?.campaignItems?.length > 0
          ) {
            this.childShowIndexes.add(i);
          }

          if (item.type === "list" && (!item.list || item.list.length === 0)) {
            // Add default "contains" operator if not already set
            if (!item.operator) {
              item.operator = this.operator.find(
                (op) => op.value === "contains"
              );
            }
          }

          return {
            id: i,
            include: item.include ?? true,
            showDropdown: false,
            showOperator: false,
            items: item.items || [],
            operator: item.operator || {
              label: "Is equal to",
              value: "is_equal_to",
            },
            key: item.key,
            text: item.text,
            type: item.type,
            list: item.list,
            isSearch: item.isSearch,
            display: item.display,
            ...item,
          };
        });

        // Re-enable watcher after initialization
        this.$nextTick(() => {
          this.isInitialized = true;
        });
      }
    },
  },
  watch: {
    defaultForm: {
      handler(newVal, oldVal) {
        // Only reinitialize if defaultForm actually changed (not just created)
        if (newVal && Array.isArray(newVal) && newVal.length > 0) {
          // Check if it's actually different from current forms
          const hasChanged = JSON.stringify(newVal) !== JSON.stringify(oldVal);
          if (hasChanged || this.forms.length === 0) {
            console.log(
              "[FilterFormEdit] Reinitializing forms from defaultForm"
            );
            // initializeForms handles disabling/enabling isInitialized flag
            this.initializeForms(newVal);
            // Don't emit here - let parent keep its data
          }
        } else if (!newVal || newVal.length === 0) {
          // If defaultForm is cleared, clear forms too (only when user changes contact type)
          if (oldVal && oldVal.length > 0) {
            console.log(
              "[FilterFormEdit] Clearing forms because defaultForm was cleared"
            );
            // Temporarily disable to prevent emit on clear from parent
            this.isInitialized = false;
            this.forms = [];
            this.$nextTick(() => {
              this.isInitialized = true;
            });
          }
        }
      },
      deep: true,
      immediate: false,
    },
    forms: {
      handler(newVal) {
        // Only emit after initialization is complete
        // This catches v-model changes like toggling include/exclude
        if (this.isInitialized) {
          // Check if forms actually changed to avoid duplicate emits
          const currentForms = JSON.stringify(newVal);
          if (currentForms !== this.lastEmittedForms) {
            this.lastEmittedForms = currentForms;
            console.log("[FilterFormEdit] Forms changed, emitting applyFilter");
            this.$emit("applyFilter", this.forms);
          }
        }
      },
      deep: true,
    },
  },
  created() {
    this.table.list = [];

    // First check if defaultForm prop has data (for editing saved filters)
    if (
      this.defaultForm &&
      Array.isArray(this.defaultForm) &&
      this.defaultForm.length > 0
    ) {
      this.initializeForms(this.defaultForm);
    } else if (this.table.savedFilter && this.table.savedFilter.length > 0) {
      this.forms = this.table.savedFilter.map((filter) => {
        if (
          filter.type === "list" &&
          (!filter.list || filter.list.length === 0)
        ) {
          // Add default "contains" operator if not already set
          if (!filter.operator) {
            filter.operator = this.operator.find(
              (op) => op.value === "contains"
            );
          }
        }
        return filter;
      });
    } else {
    }

    // Mark as initialized after setup is complete
    this.$nextTick(() => {
      this.isInitialized = true;
    });
  },
});
</script>
