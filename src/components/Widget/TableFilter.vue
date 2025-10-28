<template>
  <div class="rounded-lg p-1" :class="include ? 'bg-green-50' : 'bg-red-50'">
    <div class="flex items-center gap-2">
      <WidgetSwitchFilter
        v-if="toggle == 'switch'"
        :modelValue="include"
        @click="$emit('update:include', !include)"
      />

      <div v-else class="text-gray-500">
        <span class="whitespace-nowrap">{{ $t(title) }}</span>
      </div>

      <div class="flex items-center gap-2 w-full">
        <div
          v-if="type == 'email_campaign' || type == 'wa_campaign'"
          class="w-full"
        >
          <transition name="fade">
            <div
              v-if="isShow && toggle !== 'text'"
              class="w-full flex justify-end h-1"
            >
              <button
                @click="$emit('removeFilter', index)"
                class="text-gray-500 hover:text-gray-700 text-xs"
              >
                ✕
              </button>
            </div>
          </transition>
          <EmailCampaign
            :key="`campaign-${index}-${fieldKey}`"
            @showChild="actshowChild"
            :mode="type"
            :selectedKey="fieldKey"
            :savedData="items"
            @apply="apply"
          />
          <CampaignChild
            v-if="showChild"
            :key="`campaign-${index}-${fieldKey}`"
            :field="
              (typeof items === 'object' &&
                !Array.isArray(items) &&
                items?.campaignField) ||
              getField
            "
            :fields="getFields"
            :condition="
              (typeof items === 'object' &&
                !Array.isArray(items) &&
                items?.campaignCondition) ||
              childCondition
            "
            :initialItems="
              (typeof items === 'object' &&
                !Array.isArray(items) &&
                items?.campaignItems) ||
              []
            "
            :type="type"
            @remove="handleRemoveChild"
            @update:condition="childCondition = $event"
            @apply="applyChild"
            @fetch="$emit('fetch', $event)"
          />
        </div>

        <div
          v-else-if="type == 'custom_text' || type == 'custom_phone number'"
          class="w-full"
        >
          <transition name="fade">
            <div
              v-if="isShow && toggle !== 'text'"
              class="w-full flex justify-between h-2"
            >
              <span class="text-gray-500 text-xs">{{
                display_text ? display_text : ""
              }}</span>
              <button
                @click="$emit('removeFilter', index)"
                class="text-gray-500 hover:text-gray-700 text-xs"
              >
                ✕
              </button>
            </div>
          </transition>
          <CustomText
            :modelValue="items"
            @apply="apply"
            @fetch="$emit('fetch', $event)"
            :list="list"
            :column="fieldKey"
            :key="fieldKey"
          />
        </div>

        <div v-else-if="type == 'custom_number'" class="w-full">
          <transition name="fade">
            <div
              v-if="isShow && toggle !== 'text'"
              class="w-full flex justify-between h-2"
            >
              <span class="text-gray-500 text-xs">{{
                display_text ? display_text : ""
              }}</span>
              <button
                @click="$emit('removeFilter', index)"
                class="text-gray-500 hover:text-gray-700 text-xs"
              >
                ✕
              </button>
            </div>
          </transition>
          <CustomNumber
            :modelValue="{ operator: operator, value: items }"
            @apply="apply"
          />
        </div>

        <div v-else-if="type == 'custom_date'" class="w-full">
          <transition name="fade">
            <div
              v-if="isShow && toggle !== 'text'"
              class="w-full flex justify-between h-2"
            >
              <span class="text-gray-500 text-xs">{{
                display_text ? display_text : ""
              }}</span>
              <button
                @click="$emit('removeFilter', index)"
                class="text-gray-500 hover:text-gray-700 text-xs"
              >
                ✕
              </button>
            </div>
          </transition>
          <CustomDate
            @apply="(evt) => applyDate(index, evt)"
            :modelValue="items"
          />
        </div>

        <div v-else class="w-full">
          <transition name="fade">
            <div
              v-if="isShow && toggle !== 'text'"
              class="w-full flex justify-between h-4 gap-2"
            >
              <span class="text-xs text-gray-500 font-medium">{{
                toggle == "switch" ? $t(title) : ""
              }}</span>
              <button
                @click="$emit('removeFilter', index)"
                class="text-gray-500 hover:text-gray-700 text-xs"
              >
                ✕
              </button>
            </div>
          </transition>
          <div
            class="relative border rounded-lg bg-white text-sm w-full px-1 py-1.5"
          >
            <div
              class="cursor-pointer flex justify-between items-center gap-1"
              @click="$emit('toggleOpen')"
            >
              <div
                v-if="
                  type == 'list'
                    ? itemsArray.length == 0
                    : type == 'custom_date'
                      ? !(
                          typeof items === 'object' &&
                          !Array.isArray(items) &&
                          items?.operator
                        )
                      : Array.isArray(items) && items.length == 0
                "
              >
                <span v-if="type == 'list'">{{ $t("All Values") }}</span>
                <span v-else-if="type == 'date'">{{
                  $t("Widget.TableFilter.4")
                }}</span>
                <span v-else-if="type == 'day'">{{
                  $t("Widget.TableFilter.4")
                }}</span>
                <span v-else-if="type == 'amount'">{{ $t("All Values") }}</span>
                <span v-else-if="type == 'input_custom'">{{
                  $t("All Values")
                }}</span>
                <span v-else-if="type == 'like' || type == 'likes'">{{ $t("All Values") }}</span>
                <span v-else-if="type == 'submission' || type == 'submissions'">{{
                  $t("All Values")
                }}</span>
                <span v-else-if="type == 'comment' || type == 'comments'">{{
                  $t("All Values")
                }}</span>
                <span v-else-if="type == 'contact'">{{
                  $t("Widget.TableFilter.5")
                }}</span>
                <span class="px-2" v-else-if="type == 'select'">{{
                  $t("Choose")
                }}</span>
                <span v-else-if="type == 'custom_date'">{{
                  $t("Choose")
                }}</span>
                <span v-else>{{ label }}</span>
              </div>
              <div v-else class="items-center flex justify-between px-2 gap-1">
                <template v-if="type == 'list'">
                  <div
                    v-for="(item, i) in visibleListItems"
                    :key="
                      typeof item === 'string'
                        ? item
                        : item?.label || item?.value || i
                    "
                    class="bg-gray-300 py-0.5 px-1 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>{{
                      $t(
                        typeof item === "string"
                          ? item
                          : item?.label || item?.value || ""
                      )
                    }}</span>
                    <button
                      @click="removeItem(itemsArray.indexOf(item))"
                      class="text-gray-500"
                    >
                      <WidgetIcon icon="x" class="w-3 h-3" />
                    </button>
                  </div>
                  <div
                    v-if="remainingListCount > 0"
                    class="bg-gray-300 text-sm font-bold rounded-full py-0.5 px-2 flex-shrink-0"
                  >
                    +{{ remainingListCount }}
                  </div>
                </template>
                <div
                  v-else-if="
                    type == 'amount' &&
                    itemsAsObject['min'] &&
                    itemsAsObject['max']
                  "
                  class="rounded-md py-0.5 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>
                    <span class="text-gray-400">{{ $t("Min:") }}</span>
                    {{ formatAmount(itemsAsObject["min"]) }}€
                  </span>

                  <span>
                    <span class="text-gray-400">{{ $t("Max:") }}</span>
                    {{ formatAmount(itemsAsObject["max"]) }}€
                  </span>
                </div>
                <div
                  v-else-if="
                    type == 'like' ||
                    type == 'likes' ||
                    type == 'submission' ||
                    type == 'submissions' ||
                    type == 'comment' ||
                    type == 'comments' ||
                    type == 'contact' ||
                    type == 'contacts' ||
                    type == 'input_custom' ||
                    itemsAsObject['min'] ||
                    itemsAsObject['max']
                  "
                  class="rounded-md py-0.5 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span
                    v-if="
                      itemsAsObject.min &&
                      (!itemsAsObject.max || itemsAsObject.max == 0)
                    "
                  >
                    <span class="text-gray-400">{{ $t("Min:") }}</span>
                    {{ itemsAsObject.minFormat }} {{ $t(itemsAsObject.value) }}
                  </span>

                  <span
                    v-else-if="
                      itemsAsObject.max &&
                      (!itemsAsObject.min || itemsAsObject.min === 0)
                    "
                  >
                    <span class="text-gray-400">{{ $t("Max:") }}</span>
                    {{ itemsAsObject.maxFormat }} {{ $t(itemsAsObject.value) }}
                  </span>

                  <span v-else>
                    <span class="text-gray-400">{{ $t("Min:") }}</span>
                    {{ itemsAsObject.minFormat }}
                    <span class="text-gray-400">{{ $t(" - Max:") }}</span>
                    {{ itemsAsObject.maxFormat }} {{ $t(itemsAsObject.value) }}
                  </span>
                </div>
                <div
                  v-else-if="
                    type == 'day' &&
                    itemsAsObject['value'] &&
                    itemsAsObject['unit']
                  "
                  class="rounded-md py-0.5 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span
                    >{{ itemsAsObject["value"] }}
                    {{ itemsAsObject["unit"] }}</span
                  >
                </div>
                <div
                  v-else-if="
                    type == 'date' &&
                    (itemsAsObject['startDateFormat'] ||
                      itemsAsObject['endDateFormat'])
                  "
                  class="rounded-md py-0.5 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span
                    v-if="
                      itemsAsObject['startDateFormat'] &&
                      itemsAsObject['endDateFormat']
                    "
                  >
                    {{ itemsAsObject["startDateFormat"] }} -
                    {{ itemsAsObject["endDateFormat"] }}
                  </span>

                  <span v-else-if="itemsAsObject['startDateFormat']">
                    {{ $t("From") }} {{ itemsAsObject["startDateFormat"] }}
                  </span>

                  <span v-else-if="itemsAsObject['endDateFormat']">
                    {{ $t("To") }} {{ itemsAsObject["endDateFormat"] }}
                  </span>
                </div>

                <div v-else-if="type == 'select' && itemsAsObject['value']">
                  <span>{{ itemsAsObject["value"] }}</span>
                </div>
                <div
                  v-else-if="type == 'custom_date' && itemsAsObject['operator']"
                  class="rounded-md py-0.5 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span class="text-gray-400"
                    >{{ $t(itemsAsObject["operator"].label) }}:</span
                  >
                  <span
                    v-if="
                      itemsAsObject['operator'].input === 'single' &&
                      itemsAsObject['value']?.single
                    "
                  >
                    {{ itemsAsObject["value"].single }}
                  </span>
                  <span
                    v-else-if="
                      itemsAsObject['operator'].input === 'range' &&
                      itemsAsObject['value']?.start &&
                      itemsAsObject['value']?.end
                    "
                  >
                    {{ itemsAsObject["value"].start }} -
                    {{ itemsAsObject["value"].end }}
                  </span>
                  <span v-else-if="itemsAsObject['operator'].input === 'none'">
                    {{ $t("Active") }}
                  </span>
                </div>
              </div>
              <WidgetIcon
                :icon="isOpen ? 'chevronup' : 'chevrondown'"
                class="w-4 h-4"
              />
            </div>

            <div
              v-if="isOpen"
              ref="dropdownRef"
              class="absolute z-10 mt-2 top-full left-0 bg-white border border-gray-200 rounded-md shadow-lg w-max"
            >
              <div v-if="type === 'list'">
                <FilterSelect
                  @apply="apply"
                  @fetch="$emit('fetch', $event)"
                  :isSearch="isSearch"
                  :searchPlacholder="placeSearch"
                  :list="list"
                  :column="fieldKey"
                  :modelValue="itemsArray"
                />
              </div>
              <div v-else-if="type === 'date'">
                <DatePicker
                  @apply="apply"
                  :initialStartDate="itemsAsObject['startDateFormat'] || ''"
                  :initialEndDate="itemsAsObject['endDateFormat'] || ''"
                />
              </div>
              <div v-else-if="type === 'day'">
                <FilterDate
                  @apply="apply"
                  :initialValue="itemsAsObject['value'] || 30"
                  :initialUnit="getOriginalUnit(itemsAsObject['unit'])"
                />
              </div>
              <div v-else-if="type === 'input_custom'">
                <Currency
                  @apply="apply"
                  :column="fieldKey"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                  :currencySymbol="''"
                />
              </div>
              <div v-else-if="type === 'amount'">
                <Currency
                  @apply="apply"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'like'">
                <Currency
                  @apply="apply"
                  :currencySymbol="'Likes'"
                  :column="fieldKey"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'comment'">
                <Currency
                  @apply="apply"
                  :currencySymbol="'Comments'"
                  :column="fieldKey"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'submission'">
                <Currency
                  @apply="apply"
                  :currencySymbol="'Submissions'"
                  :column="fieldKey"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'contact'">
                <Currency
                  @apply="apply"
                  :currencySymbol="'Contacts'"
                  :column="fieldKey"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'select'">
                <WidgetFilterLabel @apply="apply" :list="list" />
              </div>
              <!-- New Advanced Filter Types -->
              <div v-else-if="type === 'amount'">
                <AmountAdvanced
                  @apply="apply"
                  :initialMinAmount="
                    itemsAsObject['min'] ? Number(itemsAsObject['min']) : null
                  "
                  :initialMaxAmount="
                    itemsAsObject['max'] ? Number(itemsAsObject['max']) : null
                  "
                />
              </div>
              <div v-else-if="type === 'day'">
                <DayAdvanced
                  @apply="apply"
                  :initialDays="
                    Array.isArray(itemsAsObject['value'])
                      ? itemsAsObject['value']
                      : []
                  "
                />
              </div>
              <div v-else-if="type === 'like' || type === 'likes'">
                <LikeAdvanced
                  @apply="apply"
                  :initialStatus="itemsAsObject['status'] || 'any'"
                  :initialMinLikes="
                    itemsAsObject['minLikes'] ? Number(itemsAsObject['minLikes']) : 0
                  "
                />
              </div>
              <div v-else-if="type === 'submission' || type === 'submissions'">
                <SubmissionAdvanced
                  @apply="apply"
                  :initialStatuses="
                    Array.isArray(itemsAsObject['statuses'])
                      ? itemsAsObject['statuses']
                      : []
                  "
                  :initialFromDate="itemsAsObject['fromDate'] || ''"
                  :initialToDate="itemsAsObject['toDate'] || ''"
                />
              </div>
              <div v-else-if="type === 'comment' || type === 'comments'">
                <CommentAdvanced
                  @apply="apply"
                  :initialCountOperator="itemsAsObject['countOperator'] || 'gte'"
                  :initialCount="
                    itemsAsObject['count'] ? Number(itemsAsObject['count']) : 0
                  "
                  :initialText="itemsAsObject['text'] || ''"
                  :initialStatus="itemsAsObject['status'] || 'all'"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          v-if="isShow && toggle == 'text'"
          @click="$emit('removeFilter', index)"
          class="text-gray-500 hover:text-gray-700 text-xs p-1"
        >
          ✕
        </button>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent, ref } from "vue";
import Currency from "./Filter/Currency.vue";
import FilterDate from "./Filter/Date.vue";
import DatePicker from "./Filter/DatePicker.vue";
import FilterSelect from "./Filter/Select.vue";
import EmailCampaign from "./Filter/EmailCampaign.vue";
import CampaignChild from "./Filter/CampaignChild.vue";
import CustomText from "./Filter/CustomText.vue";
import CustomNumber from "./Filter/CustomNumber.vue";
import CustomDate from "./Filter/CustomDate.vue";
// New Advanced Filter Components
import AmountAdvanced from "./Filter/Amount.vue";
import DayAdvanced from "./Filter/Day.vue";
import LikeAdvanced from "./Filter/Like.vue";
import SubmissionAdvanced from "./Filter/Submission.vue";
import CommentAdvanced from "./Filter/Comment.vue";
import api from "~/api/index";
import type { filters } from "~/model/format";
export default defineComponent({
  components: {
    FilterSelect,
    Currency,
    FilterDate,
    DatePicker,
    EmailCampaign,
    CampaignChild,
    CustomText,
    CustomNumber,
    CustomDate,
    AmountAdvanced,
    DayAdvanced,
    LikeAdvanced,
    SubmissionAdvanced,
    CommentAdvanced,
  },
  name: "TableFilter",
  mixins: [api],
  props: {
    title: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      required: true,
      default: "" as filters["type"],
    },
    index: {
      type: Number,
      required: true,
    },
    placeSearch: String,
    isSearch: Boolean,
    list: {
      type: Array as PropType<string[]>,
      default: [],
    },
    include: {
      type: Boolean,
      default: false,
    },
    items: {
      type: [Array, Object] as PropType<any[] | Record<string, any>>,
      default: () => [],
    },
    toggle: {
      type: String,
      default: "switch" as "switch" | "text",
    },
    fieldKey: {
      type: String,
      default: "",
    },
    display_text: {
      type: String,
      default: "",
    },
    isShow: {
      type: Boolean,
      default: false,
    },
    isOpen: {
      type: Boolean,
      default: false,
    },
    operator: {
      type: Object,
      default: () => ({ label: "Is equal to", value: "eq" }),
    },
  },
  data() {
    return {
      localInclude: true,
      showChild: false,
      childType: "emails",
      childData: null as any,
      parentCampaignData: null as any,
      childCondition: { value: "exactly", label: "Is exactly" } as {
        value: string;
        label: string;
      },
    };
  },
  setup() {
    const dropdownRef = ref<HTMLElement | null>(null);

    return {
      dropdownRef,
    };
  },

  watch: {
    isOpen(newVal) {
      if (newVal) {
        // Add global click listener when dropdown is opened
        document.addEventListener("mousedown", this.handleClickOutside);
      } else {
        // Remove when closed
        document.removeEventListener("mousedown", this.handleClickOutside);
      }
    },
    childCondition: {
      handler(newVal) {
        // When condition changes, update childData and re-emit if we have data
        if (this.childData && newVal) {
          this.childData = {
            ...this.childData,
            condition: newVal,
          };
          // Re-merge and emit the updated data
          const mergedData = this.mergeData();
          this.$emit("submitData", mergedData);
        }
      },
      deep: true,
    },
    items: {
      handler(newVal) {
        // Check if items contains campaign data from EmailCampaign component
        if (
          (this.type === "email_campaign" || this.type === "wa_campaign") &&
          newVal &&
          typeof newVal === "object" &&
          !Array.isArray(newVal)
        ) {
          // Check if campaign child data exists (means CampaignChild was shown and configured)
          if (
            newVal.campaignItems &&
            Array.isArray(newVal.campaignItems) &&
            newVal.campaignItems.length > 0
          ) {
            // Restore showChild state
            this.showChild = true;

            // Restore child condition if available
            if (newVal.campaignCondition) {
              this.childCondition = newVal.campaignCondition;
            }

            // Restore child type from targetType if available
            if (newVal.targetType) {
              this.childType = newVal.targetType;
            }

            // Update campaignDropdownOpen to true when showing child
            // Emit updated data to parent so it persists
            if (!newVal.campaignDropdownOpen) {
              const updatedData = {
                ...newVal,
                campaignDropdownOpen: true,
              };
              this.$emit("submitData", updatedData);
            }
          }
        }
      },
      deep: true,
      immediate: true,
    },
  },

  methods: {
    handleRemoveChild() {
      // Close the child component
      this.showChild = false;

      // Clear child data
      this.childData = null;

      // Update parent data to remove campaign child fields
      if (this.parentCampaignData) {
        const updatedData = {
          ...this.parentCampaignData,
          campaignField: null,
          campaignCondition: null,
          campaignItems: null,
          campaignDropdownOpen: false,
        };
        this.$emit("submitData", updatedData);
      }

      // Trigger fetch to refresh parent data
      this.$emit("fetch");
    },
    applyDate(index: number, value: any) {
      this.table.savedFilter[index].items = {
        ...this.table.savedFilter[index].items,
        ...value,
      };

      // Emit submitData to update the filter data
      this.$emit("submitData", value);

      // Emit fetch to trigger table data refresh
      this.$emit("fetch");
    },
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
    splitTitle(title: string) {
      const splited = title.split("-").map((item) => item.trim());

      return this.$t(splited[0]);
    },
    formatAmount(value) {
      if (value == null || value === "") return "";

      // normalize input (remove thousand dots, unify decimal separator)
      const num = parseFloat(
        String(value).replace(/\./g, "").replace(",", ".")
      );
      if (isNaN(num)) return value;

      // format with Intl.NumberFormat for European style
      return new Intl.NumberFormat("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num);
    },
    handleClickOutside(event: MouseEvent) {
      if (
        this.dropdownRef &&
        !this.dropdownRef.contains(event.target as Node)
      ) {
        this.$emit("toggleOpen"); // close
      }
    },
    actshowChild(data: any) {
      // Always set to true instead of toggling
      // This prevents the close/reopen flicker when data updates
      // User can close it via the X button if needed
      this.showChild = true;
      this.childType = data;
    },
    async toggleDropdown() {
      this.$emit("toggleOpen");

      // Trigger database search when opening list-type filters
      if (this.type === "list" && this.isSearch && this.fieldKey) {
        this.$emit("fetch", "");
      }
    },
    apply(data: any) {
      // For custom_number type, handle operator separately
      if (this.type === "custom_number" && data?.operator && data?.value) {
        // Emit the value part as items, operator will be handled by parent
        this.$emit("submitData", data.value);
        // Also update operator in parent
        this.$emit("update:operator", data.operator);
      } else {
        this.parentCampaignData = data;
        const mergedData = this.mergeData();
        console.log(
          "[TableFilter] Emitting merged data:",
          JSON.stringify(mergedData, null, 2)
        );
        this.$emit("submitData", mergedData);
      }
      this.$emit("toggleOpen"); // Close the filter after applying
    },
    applyChild(data: any) {
      this.childData = data;
      // Merge child data with parent data and emit
      const mergedData = this.mergeData();
      this.$emit("submitData", mergedData);
    },
    mergeData() {
      if (!this.parentCampaignData) {
        return this.childData;
      }

      // Merge parent campaign data with child data
      return {
        ...this.parentCampaignData,
        // Add child selections (field, condition, items, dropdownOpen from CampaignChild)
        ...(this.childData && {
          campaignField: this.childData.field,
          campaignCondition: this.childData.condition,
          campaignItems: this.childData.items,
          campaignDropdownOpen: this.childData.dropdownOpen,
        }),
      };
    },
    removeItem(index: number) {
      // Create a new array from itemsArray and remove the item
      const newItems = [...this.itemsArray];
      newItems.splice(index, 1);
      // Emit the updated array to parent
      this.$emit("submitData", newItems);
    },
  },
  computed: {
    itemsAsObject(): Record<string, any> {
      // Helper to safely access items as an object
      if (
        this.items &&
        typeof this.items === "object" &&
        !Array.isArray(this.items)
      ) {
        return this.items as Record<string, any>;
      }
      return {};
    },
    itemsArray(): any[] {
      if (this.type !== "list") {
        return [];
      }

      // Convert items to array if it's an object with numeric keys
      if (Array.isArray(this.items)) {
        return this.items;
      } else if (this.items && typeof this.items === "object") {
        // Handle object with numeric keys like {"0":"value1","1":"value2"}
        return Object.values(this.items);
      }

      return [];
    },
    visibleListItems(): any[] {
      if (this.type !== "list" || this.itemsArray.length === 0) {
        return [];
      }

      let totalLength = 0;
      const maxLength = 20;
      const visible: any[] = [];

      for (const item of this.itemsArray) {
        // Handle both plain strings and objects with label/value
        const itemText =
          typeof item === "string" ? item : item?.label || item?.value || "";
        const itemLength = this.$t(itemText).length;
        if (totalLength + itemLength > maxLength && visible.length > 0) {
          break;
        }
        visible.push(item);
        totalLength += itemLength;
      }

      return visible;
    },
    remainingListCount(): number {
      if (this.type !== "list") {
        return 0;
      }
      return this.itemsArray.length - this.visibleListItems.length;
    },
    getField() {
      // For WhatsApp mode
      if (this.type === "wa_campaign") {
        if (this.childType === "campaign") {
          return { value: "campaignName", label: "Campaign Name" };
        } else {
          return { value: "campaignName", label: "Campaign Name" };
        }
      }
      // For Email mode
      else {
        if (this.childType === "campaign") {
          return { value: "campaignName", label: "Campaign Name" };
        } else {
          return { value: "emailName", label: "Email name" };
        }
      }
    },
    getFields() {
      // For WhatsApp mode - only campaign name
      if (this.type === "wa_campaign") {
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
  },
  async created() {
    this.table.list = [];
  },
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>
