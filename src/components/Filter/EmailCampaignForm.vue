<template>
  <div class="flex flex-col gap-3 p-2">
    <div class="flex flex-wrap items-center gap-2">
      <template v-for="(filter, index) in activeFilters" :key="index">
        <!-- Type selector -->
        <div v-if="filter.type === 'select'" class="flex-1 min-w-[200px]">
          <WidgetSelectList
            v-model="filter.value"
            :list="filter.options"
            empty-label="All Values"
            :selectAll="false"
            :isSearch="false"
            @actionApply="($event) => action(filter.action, $event)"
          />
        </div>

        <!-- Frequency -->
        <div
          v-else-if="filter.type === 'frequency'"
          class="flex-1 min-w-[200px]"
        >
          <div
            class="flex items-center rounded-lg bg-white border border-gray-300 h-[42px]"
          >
            <WidgetSelectList
              v-model="filter.value"
              :list="filter.options"
              empty-label="All Values"
              variant="softNoBorder"
              :selectAll="false"
              :isSearch="false"
            />
            <span class="text-gray-400 mx-1">|</span>
            <input
              type="text"
              v-model.number="filter.number"
              min="0"
              class="w-12 p-1 text-center text-sm focus:ring-0 focus:outline-none"
              @keypress="$helper.isNumber"
            />
            <span class="px-2 text-sm text-gray-600 whitespace-nowrap">{{
              $t("time(s)")
            }}</span>
          </div>
        </div>

        <!-- Date input -->
        <div v-else-if="filter.type === 'date'" class="flex-1 min-w-[200px]">
          <div
            class="flex flex-wrap items-center rounded-lg bg-white border border-gray-300 min-h-[42px] px-1 gap-1"
          >
            <div class="flex items-center flex-shrink-0">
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
            </div>
            <div
              v-if="
                filter.value.value == 'before' ||
                filter.value.value == 'after' ||
                filter.value.value == 'exactDate' ||
                filter.value.value == 'fixedPeriod'
              "
              class="flex items-center gap-1"
            >
              <span class="text-gray-400">|</span>
              <WidgetFilterInputCalendar
                v-if="filter.value.value == 'fixedPeriod'"
                mode="range"
              />
              <WidgetFilterInputCalendar v-else />
            </div>
            <div
              v-else-if="
                filter.value.value == 'moreThan' ||
                filter.value.value == 'inTheLast'
              "
              class="flex items-center gap-1"
            >
              <span class="text-gray-400">|</span>
              <input
                type="text"
                v-model.number="filter.number"
                min="0"
                class="w-12 p-1 text-center text-sm focus:ring-0 focus:outline-none"
                @keypress="$helper.isNumber"
              />
              <span class="text-gray-400">|</span>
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
        </div>

        <!-- Apple MPP -->
        <div v-else-if="filter.type === 'apple'" class="flex-1 min-w-[200px]">
          <div
            class="flex items-center rounded-lg bg-white border border-gray-300 h-[42px]"
          >
            <span class="text-gray-600 text-sm whitespace-nowrap px-3">{{
              $t("Apple MPP Opens")
            }}</span>
            <span class="text-gray-400 mx-1">|</span>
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
      </template>
    </div>

    <!-- Choose Campaign Button -->
    <div
      @click="showChild"
      class="text-primary flex gap-2 text-sm cursor-pointer items-center hover:underline"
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
  },
  data() {
    return {
      filterIndexes: "all" as any, // 'all' | number[]
      target: "emails" as any, // 'emails' | 'campaign'
      debounceTimer: null as any,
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
            { value: "campaign", label: "Email campaign", target: "campaign" },
            {
              value: "transactional",
              label: "Transactional email",
              target: "emails",
            },
          ],
        },
        {
          type: "frequency",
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
          value: { type: "item", label: "Over all time", value: "overallTime" },
          number: 30,
          time: { value: "day", label: "Day(s)" },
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
    getFilter() {
      return this.filters;
    },
    showChild() {
      this.$emit("showChild", (this.filters as any[])[1].value.target);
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
    exportFilter() {
      try {
        const subject = (this.filters as any[])?.[0]?.value ?? null;
        const targetSel = (this.filters as any[])?.[1]?.value ?? null;
        const frequency = (this.filters as any[])?.[2] ?? null;
        const date = (this.filters as any[])?.[3] ?? null;
        const apple = (this.filters as any[])?.[4]?.value ?? null;

        return {
          mode: this.mode, // 'email_campaign' | 'wa_campaign'
          subject: subject?.value ?? null, // e.g. 'sent' | 'whatsapp_campaign_sent'
          subjectLabel: subject?.label ?? null,
          target: targetSel?.value ?? null, // 'any' | 'campaign' | 'transactional'
          targetLabel: targetSel?.label ?? null,
          targetType: this.target, // 'emails' | 'campaign'
          frequency: frequency
            ? {
                operator: frequency.value?.value ?? null, // 'exactly' | 'morethan' | ...
                number: frequency.number ?? null,
              }
            : null,
          date: date
            ? {
                type: date.value?.value ?? null, // 'overallTime' | 'before' | 'inTheLast' | ...
                number: date.number ?? null,
                time: date.time?.value ?? null, // 'day' | 'week' | 'month'
              }
            : null,
          apple: apple?.value ?? apple ?? null, // 'excluded' | 'included'
        };
      } catch (e) {
        return {};
      }
    },
    emitApplyDebounced() {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.$emit("apply", this.exportFilter());
      }, 200);
    },
  },
  watch: {
    selectedKey(newVal: string) {
      this.setSubjectByKey(newVal);
    },
    filters: {
      deep: true,
      handler() {
        this.emitApplyDebounced();
      },
    },
  },
  computed: {
    activeFilters(): any[] {
      if (this.filterIndexes === "all") {
        return this.filters as any[];
      }
      if (Array.isArray(this.filterIndexes)) {
        return (this.filterIndexes as number[])
          .map((i: number) => (this.filters as any[])[i])
          .filter((f: any) => f);
      }
      return this.filters as any[]; // fallback default
    },
  },
  created() {
    const filterWa = {
      type: "select",
      action: "subject",
      value: {
        value: "whatsapp_campaign_sent",
        label: "WhatsApp campaign sent",
        filter: [2, 3],
      },
      options: [
        {
          value: "whatsapp_campaign_sent",
          label: "WhatsApp campaign sent",
          filter: [2, 3],
        },
        {
          value: "whatsapp_campaign_received",
          label: "WhatsApp campaign received",
          filter: [2, 3],
        },
        {
          value: "whatsapp_campaign_opened",
          label: "WhatsApp campaign opened",
          filter: [2, 3],
        },
        {
          value: "whatsapp_campaign_unsubscribed",
          label: "Unsubscribed from a campaign",
          filter: [2, 3],
        },
        {
          value: "whatsapp_campaign_not_sent",
          label: "WhatsApp campaign not sent",
          filter: [3],
        },
        {
          value: "whatsapp_campaign_not_received",
          label: "WhatsApp campaign not received",
          filter: [3],
        },
        {
          value: "whatsapp_campaign_not_opened",
          label: "WhatsApp campaign not opened",
          filter: [3],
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
        filter: [1, 2, 3],
      },
      options: [
        {
          value: "sent",
          label: "Email campaign sent",
          description: "By your team",
          filter: [1, 2, 3],
        },
        {
          value: "received",
          label: "Email campaign received",
          filter: [1, 2, 3],
        },
        {
          value: "opened",
          label: "Email campaign opened",
          filter: "all",
        },
        {
          value: "button_clicked",
          label: "Button clicked in an email",
          filter: [1, 2, 3],
        },
        {
          value: "unsubscribed",
          label: "Unsubscribed from emails",
          filter: [1, 2, 3],
        },
        {
          value: "soft_bounce",
          label: `Email classes as "soft bounce"`,
          description:
            "This address has not received one or more emails, but may receive some in future.",
          filter: [1, 2, 3],
        },
        {
          value: "hard_bounce",
          label: `Email classes as "hard bounce"`,
          description: "This address will no longer receive emails.",
          filter: [1, 2, 3],
        },
        {
          value: "not_sent",
          label: "Email not sent",
          description: "By your team",
          filter: [1, 3],
        },
        {
          value: "not_received",
          label: "Email not received",
          filter: [1, 3],
        },
        {
          value: "not_opened",
          label: "Email not opened",
          filter: [1, 3, 4],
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
    // Apply preselected key from parent (from FilterEmail/WhatsApp via TableFilter)
    if (this.selectedKey) {
      this.setSubjectByKey(this.selectedKey);
    }
    // Emit initial payload so parent can store applied filter and fetch
    this.emitApplyDebounced();
  },
});
</script>
