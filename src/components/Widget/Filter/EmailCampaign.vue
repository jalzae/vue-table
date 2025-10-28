<template>
  <div
    :class="[
      'flex gap-2 p-2 rounded-md',
      isFlex ? 'flex-col items-stretch' : 'flex-wrap items-center',
    ]"
  >
    <div
      v-for="(filter, index) in activeFilters"
      :key="index"
      class="flex items-center"
    >
      <!-- Dropdown -->
      <WidgetSelectList
        v-if="
          filter.type === 'select' &&
          !(filter.action === 'target' && mode === 'wa_campaign')
        "
        v-model="filter.value"
        :list="filter.options"
        empty-label="All Values"
        :selectAll="false"
        :isSearch="false"
        @actionApply="($event) => action(filter.action, $event)"
        :isTrailing="filter.action != 'target' ? true : false"
      />

      <!-- Number input -->
      <div
        v-else-if="filter.type === 'number'"
        class="flex items-center border rounded-md"
      >
        <input
          type="number"
          v-model.number="filter.value"
          min="0"
          class="w-16 px-2 py-2 text-center border-none focus:ring-0 rounded-md"
        />
        <span class="px-2 text-sm text-gray-600">{{ filter.suffix }}</span>
      </div>

      <div
        v-else-if="filter.type === 'frequency'"
        class="flex items-center rounded-md bg-white border border-gray-400"
      >
        <!-- Dropdown -->
        <WidgetSelectList
          v-model="filter.value"
          :list="filter.options"
          empty-label="All Values"
          variant="softNoBorder"
          :selectAll="false"
          :isSearch="false"
        />
        <span class="text-gray-500">|</span>

        <input
          type="text"
          v-model.number="filter.number"
          min="0"
          class="w-8 p-1 text-center text-sm focus:ring-0 bg-bgprimary focus:outline-none rounded-lg"
          @keypress="$helper.isNumber"
        />

        <span class="px-2 text-sm text-gray-600">{{ $t("time(s)") }}</span>
      </div>

      <!-- Date input -->
      <div
        v-else-if="filter.type === 'date'"
        class="flex items-center rounded-md bg-white border border-gray-400"
      >
        <WidgetIcon
          icon="calendar"
          class="ml-1"
          v-if="
            filter.value.value == 'today' ||
            filter.value.value == 'yesterday' ||
            filter.value.value == 'overallTime'
          "
        />
        <WidgetSelectList
          v-model="filter.value"
          :list="filter.options"
          empty-label="All Values"
          :selectAll="false"
          variant="softNoBorder"
          :isSearch="false"
        />
        <div
          v-if="
            filter.value.value == 'before' ||
            filter.value.value == 'after' ||
            filter.value.value == 'exactDate' ||
            filter.value.value == 'fixedPeriod'
          "
          class="flex items-center gap-1"
        >
          <span class="text-gray-500">|</span>
          <WidgetFilterInputCalendar
            v-if="filter.value.value == 'fixedPeriod'"
            mode="range"
            :initialValue="filter.calendarDate"
            @confirm="handleDateRangeConfirm"
          />
          <WidgetFilterInputCalendar
            v-else
            :initialValue="filter.calendarDate"
            @confirm="handleDateSingleConfirm"
          />
        </div>
        <div
          v-else-if="
            filter.value.value == 'moreThan' ||
            filter.value.value == 'inTheLast'
          "
          class="flex items-center gap-1"
        >
          <span class="text-gray-500">|</span>
          <input
            type="text"
            v-model.number="filter.number"
            min="0"
            class="w-8 p-1 text-center text-sm focus:ring-0 bg-bgprimary focus:outline-none rounded-lg"
            @keypress="$helper.isNumber"
          />
          <span class="text-gray-500">|</span>
          <WidgetSelectList
            v-model="filter.time"
            :list="filter.timeOption"
            empty-label="All Values"
            variant="softNoBorder"
            :selectAll="false"
            :isSearch="false"
          />
        </div>
      </div>
      <div
        v-else-if="filter.type === 'apple' && mode !== 'wa_campaign'"
        class="items-center rounded-md bg-white border border-gray-400 gap-1 hidden"
      >
        <!-- Dropdown -->
        <span class="text-gray-500 text-xs whitespace-nowrap px-2">{{
          $t("Apple MPP Opens")
        }}</span>
        <span class="text-gray-500">|</span>
        <WidgetSelectList
          v-model="filter.value"
          :list="filter.options"
          empty-label="All Values"
          variant="softNoBorder"
          :selectAll="false"
          :isSearch="false"
        />
      </div>
    </div>
    <div
      @click="showChild"
      class="text-primary flex gap-1 text-sm cursor-pointer"
    >
      <WidgetIcon icon="CornerDownRight" />
      <span>{{ $t("choose_which", { target: $t(target) }) }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import CampaignChild from "./CampaignChild.vue";

export default defineComponent({
  name: "EmailCampaignFilterRow",
  components: { CampaignChild },
  emits: ["showChild", "apply"],
  props: {
    mode: {
      type: String,
      default: "email_campaign",
    },
    selectedKey: {
      type: String,
      default: "",
    },
    isFlex: {
      type: Boolean,
      default: false,
    },
    savedData: {
      type: Object as () => any,
      default: null,
    },
  },
  data() {
    return {
      filterIndexes: "all" as any, // 'all' | number[]
      target: "emails" as any, // 'emails' | 'campaign'
      debounceTimer: null as any,
      isImporting: false, // Flag to prevent double-emit during import
      filters: [
        {
          type: "select",
          action: "subject",
          value: {
            value: "sent",
            label: "Email campaign sent",
            description: "By your team",
            filter: [0, 1, 2, 3],
          },
          options: [
            {
              value: "sent",
              label: "Email campaign sent",
              description: "By your team",
              filter: [0, 1, 2, 3],
            },
            {
              value: "received",
              label: "Email campaign received",
              filter: [0, 1, 2, 3],
            },
            {
              value: "opened",
              label: "Email campaign opened",
              filter: "all",
            },
            {
              value: "button_clicked",
              label: "Button clicked in an email",
              filter: [0, 1, 2, 3],
            },
            {
              value: "unsubscribed",
              label: "Unsubscribed from emails",
              filter: [0, 1, 2, 3],
            },
            {
              value: "soft_bounce",
              label: "Email classes as “soft bounce”",
              description:
                "This address has not received one or more emails, but may receive some in future.",
              filter: [0, 1, 2, 3],
            },
            {
              value: "hard_bounce",
              label: "Email classes as “hard bounce”",
              description: "This address will no longer receive emails.",
              filter: [0, 1, 2, 3],
            },
            {
              value: "not_sent",
              label: "Email not sent",
              description: "By your team",
              filter: [0, 1, 3],
            },
            {
              value: "not_received",
              label: "Email not received",
              filter: [0, 1, 3],
            },
            {
              value: "not_opened",
              label: "Email not opened",
              filter: [0, 1, 3, 4],
            },
            {
              value: "button_not_clicked",
              label: "Button not clicked in an email",
              description:
                "Your contact opened the email, but did not click a link in it.",
              filter: "all",
            },
          ],
        },
        {
          type: "select",
          action: "target",
          value: { value: "any", label: "Any type of email", target: "emails" },
          options: [
            { value: "any", label: "Any type of email", target: "emails" },
            // { value: "campaign", label: "Email campaign", target: "campaign" },
          ],
        },
        {
          type: "frequency",
          action: "frequency",
          value: { value: "exactly", label: "Exactly" },
          number: 30,
          options: [
            { value: "exactly", label: "Exactly" },
            { value: "notequal", label: "Is not equal to" },
            { value: "atleast", label: "At least" },
            { value: "morethan", label: "More than" },
            { value: "atmost", label: "At most" },
            { value: "lessthan", label: "Less than" },
          ],
        },
        {
          type: "date",
          action: "date",
          value: { type: "item", label: "Over all time", value: "overallTime" },
          number: 30,
          time: { value: "day", label: "Day(s)" },
          calendarDate: null as any, // Store calendar selected date(s)
          timeOption: [
            { value: "day", label: "Day(s)" },
            { value: "week", label: "Week(s)" },
            { value: "month", label: "Month(s)" },
          ],
          options: [
            { type: "title", label: "Fixed Date", value: "fixed" },
            { type: "item", label: "Over all time", value: "overallTime" },
            { type: "item", label: "Exact Date", value: "exactDate" },
            { type: "item", label: "Before", value: "before" },
            { type: "item", label: "After", value: "after" },
            { type: "item", label: "Fixed Period", value: "fixedPeriod" },
            { type: "line" },
            { type: "title", label: "Dynamic Date", value: "dynamic" },
            { type: "item", label: "Today", value: "today" },
            { type: "item", label: "Yesterday", value: "yesterday" },
            { type: "item", label: "In the last", value: "inTheLast" },
            { type: "item", label: "More than", value: "moreThan" },
          ],
        },
        {
          type: "apple",
          action: "apple",
          value: { value: "excluded", label: "Excluded" },
          options: [
            { value: "excluded", label: "Excluded" },
            { value: "included", label: "Included" },
          ],
        },
      ] as any[],
    };
  },
  methods: {
    importFilter(data: any) {
      if (!data) return;

      // Set flag to prevent filters watcher from emitting during import
      this.isImporting = true;

      try {
        // Unwrap the entire data object first to handle reactive wrappers
        const unwrappedData = this.unwrapReactive(data);
        console.log(
          "[EmailCampaign] importFilter received data:",
          JSON.stringify(unwrappedData, null, 2)
        );

        // Restore subject (filter[0])
        if (unwrappedData.subject && (this.filters as any[])[0]) {
          const subjectOpt = (this.filters as any[])[0].options.find(
            (o: any) => o.value === unwrappedData.subject
          );
          if (subjectOpt) {
            (this.filters as any[])[0].value = subjectOpt;
            this.filterIndexes = subjectOpt.filter ?? "all";
          }
        }

        // Restore target (filter[1])
        if (unwrappedData.target && (this.filters as any[])[1]) {
          const targetOpt = (this.filters as any[])[1].options.find(
            (o: any) => o.value === unwrappedData.target
          );
          if (targetOpt) {
            (this.filters as any[])[1].value = targetOpt;
            this.target =
              unwrappedData.targetType || targetOpt.target || "emails";
            // Emit showChild if we have campaign data
            if (
              unwrappedData.campaignItems &&
              unwrappedData.campaignItems.length > 0
            ) {
              this.$emit("showChild", this.target);
            }
          }
        }

        // Restore frequency (filter[2])
        if (unwrappedData.frequency && (this.filters as any[])[2]) {
          const freqOperator = unwrappedData.frequency.operator;
          const freqNumber = unwrappedData.frequency.number;

          if (freqOperator) {
            const freqOpt = (this.filters as any[])[2].options.find(
              (o: any) => o.value === freqOperator
            );
            if (freqOpt) {
              (this.filters as any[])[2].value = freqOpt;
            }
          }

          if (freqNumber !== undefined && freqNumber !== null) {
            (this.filters as any[])[2].number = freqNumber;
          }
        }

        // Restore date (filter[3])
        if (unwrappedData.date && (this.filters as any[])[3]) {
          const dateType = unwrappedData.date.type;
          const dateNumber = unwrappedData.date.number;
          const dateTime = unwrappedData.date.time;

          if (dateType) {
            const dateOpt = (this.filters as any[])[3].options.find(
              (o: any) => o.value === dateType
            );
            if (dateOpt) {
              (this.filters as any[])[3].value = dateOpt;
            }
          }

          if (dateNumber !== undefined && dateNumber !== null) {
            (this.filters as any[])[3].number = dateNumber;
          }

          if (dateTime) {
            const timeOpt = (this.filters as any[])[3].timeOption.find(
              (o: any) => o.value === dateTime
            );
            if (timeOpt) {
              (this.filters as any[])[3].time = timeOpt;
            }
          }

          // Restore calendarDate if present
          if (
            unwrappedData.date.calendarDate !== undefined &&
            unwrappedData.date.calendarDate !== null
          ) {
            (this.filters as any[])[3].calendarDate =
              unwrappedData.date.calendarDate;
            console.log(
              "[EmailCampaign] Restored calendarDate:",
              unwrappedData.date.calendarDate
            );
          } else {
            console.log(
              "[EmailCampaign] No calendarDate to restore, value was:",
              unwrappedData.date.calendarDate
            );
          }
        }

        // Restore apple (filter[4])
        if (unwrappedData.apple && (this.filters as any[])[4]) {
          const appleOpt = (this.filters as any[])[4].options.find(
            (o: any) => o.value === unwrappedData.apple
          );
          if (appleOpt) {
            (this.filters as any[])[4].value = appleOpt;
          }
        }

        // Emit apply only if we're restoring from saved data (not from regular updates)
        // This prevents circular update cycles
        // The parent will save this clean data to prevent reactive wrapper accumulation
        this.$nextTick(() => {
          this.$emit("apply", unwrappedData);
          // Reset flag after emit completes
          this.isImporting = false;
        });
      } catch (e) {
        console.error("Error importing filter:", e);
        // Reset flag on error too
        this.isImporting = false;
      }
    },
    getFilter() {
      return this.filters;
    },
    showChild() {
      this.$emit("showChild", (this.filters as any[])[1].value.target);
    },
    handleDateSingleConfirm(date: string) {
      // Store single date (for before, after, exactDate)
      if ((this.filters as any[])[3]) {
        (this.filters as any[])[3].calendarDate = date;
        console.log("[EmailCampaign] Single date selected:", date);
        this.emitApplyDebounced();
      }
    },
    handleDateRangeConfirm(dateRange: { start: Date; end: Date }) {
      // Store date range (for fixedPeriod)
      if ((this.filters as any[])[3]) {
        (this.filters as any[])[3].calendarDate = dateRange;
        console.log("[EmailCampaign] Date range selected:", dateRange);
        this.emitApplyDebounced();
      }
    },
    action(action: string, data: any) {
      if (action == "subject") {
        this.filterIndexes = data.filter;
      } else if (action == "target") {
        this.target = data.target;
        this.$emit("showChild", (this.filters as any[])[1].value.target);
      }
      this.emitApplyDebounced();
    },
    setSubjectByKey(key: string) {
      if (!key) return;
      const emailMap: Record<string, string> = {
        email_sent: "sent",
        email_received: "received",
        email_opened: "opened",
        email_button_clicked: "button_clicked",
        email_unsubscribed: "unsubscribed",
        email_soft_bounce: "soft_bounce",
        email_hard_bounce: "hard_bounce",
        email_not_sent: "not_sent",
        email_not_received: "not_received",
        email_not_opened: "not_opened",
        email_button_not_clicked: "button_not_clicked",
      };
      const waMap: Record<string, string> = {
        whatsapp_sent: "whatsapp_campaign_sent",
        whatsapp_received: "whatsapp_campaign_received",
        whatsapp_opened: "whatsapp_campaign_opened",
        whatsapp_unsubscribed: "whatsapp_campaign_unsubscribed",
        whatsapp_not_sent: "whatsapp_campaign_not_sent",
        whatsapp_not_received: "whatsapp_campaign_not_received",
        whatsapp_not_opened: "whatsapp_campaign_not_opened",
      };
      const mapping = this.mode === "wa_campaign" ? waMap : emailMap;
      const targetVal = mapping[key];
      if (
        !targetVal ||
        !(this.filters as any[])[0] ||
        !(this.filters as any[])[0].options
      )
        return;
      const opt = (this.filters as any[])[0].options.find(
        (o: any) => o.value === targetVal
      );
      if (opt) {
        (this.filters as any[])[0].value = opt;
        this.filterIndexes = opt.filter ?? "all";
        this.emitApplyDebounced();
      }
    },
    unwrapReactive(obj: any): any {
      if (!obj) return obj;

      // Check if it's a reactive wrapper with _custom property
      if (obj && typeof obj === "object" && obj._custom) {
        return this.unwrapReactive(obj._custom.value);
      }

      // Handle Date objects - preserve them or convert to ISO string
      if (obj instanceof Date) {
        return obj.toISOString();
      }

      // If it's an array, recursively unwrap each element
      if (Array.isArray(obj)) {
        return obj.map((item) => this.unwrapReactive(item));
      }

      // If it's a plain object, recursively unwrap all properties
      if (typeof obj === "object") {
        const unwrapped: any = {};
        for (const key in obj) {
          unwrapped[key] = this.unwrapReactive(obj[key]);
        }
        return unwrapped;
      }

      // For primitives, return as is
      return obj;
    },
    exportFilter() {
      try {
        const subject = (this.filters as any[])?.[0]?.value ?? null;
        const targetSel = (this.filters as any[])?.[1]?.value ?? null;
        const frequency = (this.filters as any[])?.[2] ?? null;
        const date = (this.filters as any[])?.[3] ?? null;
        const apple = (this.filters as any[])?.[4]?.value ?? null;

        // Unwrap ALL reactive values before returning
        const unwrappedSubject = this.unwrapReactive(subject);
        const unwrappedTarget = this.unwrapReactive(targetSel);
        const unwrappedFrequency = this.unwrapReactive(frequency);
        const unwrappedDate = this.unwrapReactive(date);
        const unwrappedApple = this.unwrapReactive(apple);

        return {
          mode: this.mode, // 'email_campaign' | 'wa_campaign'
          subject: unwrappedSubject?.value ?? null, // e.g. 'sent' | 'whatsapp_campaign_sent'
          subjectLabel: unwrappedSubject?.label ?? null,
          target: unwrappedTarget?.value ?? null, // 'any' | 'campaign' | 'transactional'
          targetLabel: unwrappedTarget?.label ?? null,
          targetType: this.target, // 'emails' | 'campaign'
          frequency: unwrappedFrequency
            ? {
                operator: unwrappedFrequency.value?.value ?? null, // 'exactly' | 'morethan' | ...
                number: unwrappedFrequency.number ?? null,
              }
            : null,
          date: unwrappedDate
            ? {
                type: unwrappedDate.value?.value ?? null, // 'overallTime' | 'before' | 'inTheLast' | ...
                number: unwrappedDate.number ?? null,
                time: unwrappedDate.time?.value ?? null, // 'day' | 'week' | 'month'
                calendarDate: unwrappedDate.calendarDate ?? null, // Calendar selected date(s)
              }
            : null,
          apple: unwrappedApple?.value ?? unwrappedApple ?? null, // 'excluded' | 'included'
        };
      } catch (e) {
        console.error("Error exporting filter:", e);
        return {};
      }
    },
    emitApplyDebounced() {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        const exported = this.exportFilter();
        console.log(
          "[EmailCampaign] Emitting filter data:",
          JSON.stringify(exported, null, 2)
        );
        this.$emit("apply", exported);
      }, 200);
    },
  },
  computed: {
    activeFilters(): any[] {
      let filters: any[];
      if (this.filterIndexes === "all") {
        filters = this.filters as any[];
      } else if (Array.isArray(this.filterIndexes)) {
        filters = (this.filterIndexes as number[])
          .map((i: number) => (this.filters as any[])[i])
          .filter((f: any) => f);
      } else {
        filters = this.filters as any[]; // fallback default
      }

      // When isFlex is true, exclude the first filter (type: "select", action: "subject")
      // because it's provided by the parent component
      if (this.isFlex) {
        return filters.filter(
          (f: any) => !(f.type === "select" && f.action === "subject")
        );
      }

      return filters;
    },
  },
  watch: {
    selectedKey(newVal: string) {
      this.setSubjectByKey(newVal);
    },
    filters: {
      deep: true,
      handler() {
        // Don't emit during import to prevent double-emit
        if (!this.isImporting) {
          this.emitApplyDebounced();
        }
      },
    },
    savedData: {
      handler(newVal, oldVal) {
        // Only import on initial mount or when savedData reference changes
        // Don't trigger on deep nested property changes to prevent memory leaks
        if (newVal && !oldVal) {
          this.importFilter(newVal);
        }
      },
      immediate: true,
      // Remove deep: true to prevent excessive re-renders on nested changes
    },
  },
  mounted() {
    this.$nextTick(() => {
      if (this.selectedKey) this.setSubjectByKey(this.selectedKey);
    });
  },
  created() {
    const filterWa = {
      type: "select",
      action: "subject",
      value: {
        value: "whatsapp_campaign_sent",
        label: "WhatsApp campaign sent",
        filter: [0, 2, 3],
      },
      options: [
        {
          value: "whatsapp_campaign_sent",
          label: "WhatsApp campaign sent",
          filter: [0, 2, 3],
        },
        {
          value: "whatsapp_campaign_received",
          label: "WhatsApp campaign received",
          filter: [0, 2, 3],
        },
        {
          value: "whatsapp_campaign_opened",
          label: "WhatsApp campaign opened",
          filter: [0, 2, 3],
        },
        {
          value: "whatsapp_campaign_unsubscribed",
          label: "Unsubscribed from a campaign",
          filter: [0, 2, 3],
        },
        {
          value: "whatsapp_campaign_not_sent",
          label: "WhatsApp campaign not sent",
          filter: [0, 3],
        },
        {
          value: "whatsapp_campaign_not_received",
          label: "WhatsApp campaign not received",
          filter: [0, 3],
        },
        {
          value: "whatsapp_campaign_not_opened",
          label: "WhatsApp campaign not opened",
          filter: [0, 3],
        },
      ],
    };
    const filterEmail = {
      type: "select",
      action: "subject",
      value: {
        value: "sent",
        label: "Email campaign sent",
        description: "By your team",
        filter: [0, 1, 2, 3],
      },
      options: [
        {
          value: "sent",
          label: "Email campaign sent",
          description: "By your team",
          filter: [0, 1, 2, 3],
        },
        {
          value: "received",
          label: "Email campaign received",
          filter: [0, 1, 2, 3],
        },
        {
          value: "opened",
          label: "Email campaign opened",
          filter: "all",
        },
        {
          value: "button_clicked",
          label: "Button clicked in an email",
          filter: [0, 1, 2, 3],
        },
        {
          value: "unsubscribed",
          label: "Unsubscribed from emails",
          filter: [0, 1, 2, 3],
        },
        {
          value: "soft_bounce",
          label: "Email classes as “soft bounce”",
          description:
            "This address has not received one or more emails, but may receive some in future.",
          filter: [0, 1, 2, 3],
        },
        {
          value: "hard_bounce",
          label: "Email classes as “hard bounce”",
          description: "This address will no longer receive emails.",
          filter: [0, 1, 2, 3],
        },
        {
          value: "not_sent",
          label: "Email not sent",
          description: "By your team",
          filter: [0, 1, 3],
        },
        {
          value: "not_received",
          label: "Email not received",
          filter: [0, 1, 3],
        },
        {
          value: "not_opened",
          label: "Email not opened",
          filter: [0, 1, 3, 4],
        },
        {
          value: "button_not_clicked",
          label: "Button not clicked in an email",
          description:
            "Your contact opened the email, but did not click a link in it.",
          filter: "all",
        },
      ],
    };

    if (this.mode == "email_campaign") {
      (this.filters as any[])[0] = filterEmail as any;
      this.target = "emails";
    } else if (this.mode == "wa_campaign") {
      (this.filters as any[])[0] = filterWa as any;
      this.target = "campaign";
    }

    // Restore saved data if available
    if (this.savedData) {
      this.importFilter(this.savedData);
      // Don't emit again after import - importFilter already emitted the complete data
    }
    // Apply preselected key from parent (from FilterEmail/WhatsApp via TableFilter)
    else if (this.selectedKey) {
      this.setSubjectByKey(this.selectedKey);
    }
    // Only emit initial payload if we didn't import saved data
    else {
      this.emitApplyDebounced();
    }
  },
});
</script>
