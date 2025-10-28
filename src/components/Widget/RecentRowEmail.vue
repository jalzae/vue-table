<template>
  <div class="flex flex-col gap-4 p-4 md:flex-row md:justify-between">
    <!-- Left: name, dates, status -->
    <div class="basis-[30%] shrink-0 cursor-pointer" @click="$emit('newpage', campaign)">
      <h3 class="font-semibold text-base text-gray-900">{{ campaign.name }}</h3>
      <p class="text-sm text-gray-700">{{ $t("Sent") }}:  {{ formatDateTime(campaign.sent_at) }}</p>
      <span :class="[
        'inline-block mt-1 px-3 py-1 text-xs font-medium rounded-full',
        statusClass,
      ]">
        {{ $t(campaignStatus(campaign))  }}
      </span>
    </div>

    <!-- Right: metrics grid -->
    <div class="grid flex-1 grid-cols-1 gap-1 text-sm text-gray-700 sm:grid-cols-6">
      <!-- Recipients -->
      <div>
        <p class="font-semibold">{{ $t("Recipients") }}</p>
        <p>{{ displayMetric("recipients") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("recipients") }}</p>
      </div>

      <!-- Opened -->
      <div>
        <p class="font-semibold">{{ $t("Opened") }}</p>
        <p>{{ displayMetric("opened") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("opened") }}</p>
      </div>

      <!-- Clicked -->
      <div>
        <p class="font-semibold">{{ $t("Header Clicks") }}</p>
        <p>{{ displayMetric("clicks") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("clicks") }}</p>
      </div>

      <!-- Unsubscribed -->
      <div>
        <p class="font-semibold">{{ $t("Unsubscribed") }}</p>
        <p>{{ displayMetric("unsubscribed") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("unsubscribed") }}</p>
      </div>

      <!-- Complaints -->
      <div>
        <p class="font-semibold">{{ $t("Complaints") }}</p>
        <p>{{ displayMetric("complaints") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("complaints") }}</p>
      </div>

      <!-- Bounces -->
      <div>
        <p class="font-semibold">{{ $t("Bounces") }}</p>
        <p>{{ displayMetric("bounces") }}</p>
        <p class="text-xs text-gray-500">{{ showPercentage("bounces") }}</p>
      </div>
    </div>

    <!-- Row actions -->
    <div class="flex items-center justify-center w-10 h-10 text-gray-500">
        <div
          @click="$emit('tobrevo', campaign)"
          class="flex items-center justify-center w-10 h-10 text-gray-500"
        >
        <svg
          class="block"
          width="25"
          height="25"
          viewBox="0 0 25 25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.26367 4.36328H4.26367V18.3633L9.84367 8.69328L15.8537 12.1633L19.4737 5.90328L20.3337 6.40328L16.2237 13.5333L10.2137 10.0633L4.26367 20.3633H20.2637V21.3633H3.26367V4.36328Z"
            fill="#666666"
          />
        </svg>
      </div>
    </div>

  </div>
</template>

<script lang="ts">
import type { PropType } from "vue";
import api from "~/api";

interface Campaign {
  id?: string | number;
  name: string;
  status: string;
  // dates (both shapes supported)
  sentDate?: string;
  sent_at?: string;
  sendingDate?: string;
  startDate?: string;

  // metrics (both shapes supported)
  recipients?: number;
  recipient_percent?: number | string;
  recipientPercentage?: number | string;

  opened?: number;
  opened_percent?: number | string;
  openedPercentage?: number | string;

  clicks?: number;
  clicks_percent?: number | string;
  clicksPercentage?: number | string;

  unsubscribed?: number;
  unsubscribed_percent?: number | string;
  unsubscribedPercentage?: number | string;

  complaints?: number;
  complaints_percent?: number | string;
  complaintsPercentage?: number | string;

  bounces?: number;
  bounces_percent?: number | string;
  bouncesPercentage?: number | string;

  // legacy / fallbacks
  sentTo?: number;
  sent_to?: number;
  delivered?: number;
  delivered_percent?: number | string;
  deliveredPercentage?: number | string;
}

export default defineComponent({
  name: "CampaignRowEmail",
  props: {
    campaign: { type: Object as PropType<Campaign>, required: true },
  },
  mixins: [api],
  emits: ["edit", "del", "menu", "archive", "duplicate", "tobrevo", "newpage"],
  data() {
    return { showMenu: false };
  },
  computed: {
    statusClass() {
      const status = (this.campaign?.status || "").toLowerCase();
      switch (status) {
        case "sending in progress":
        case "sending complete":
        case "complete":
          return "bg-green-100 text-green-700";
        case "in_progress":
          return "bg-green-50 text-green-600";
        case "scheduled":
          return "bg-blue-100 text-blue-700";
        case "draft - approved":
          return "bg-yellow-100 text-yellow-700";
        case "draft - not submitted for review":
        case "draft - in review":
        case "archive":
        case "archived":
          return "bg-gray-300 text-gray-700";
        case "draft - disapproved by meta":
          return "bg-yellow-100 text-yellow-700";
        default:
          return "";
      }
    },
    canEdit() {
      const s = (this.campaign?.status || "").toLowerCase();
      if (s.includes("sending") || s.includes("in_progress")) return false;
      if (s === "draft - approved") return false;
      return true;
    },
    canDelete() {
      const s = (this.campaign?.status || "").toLowerCase();
      return !(s.includes("sending") || s.includes("in_progress"));
    },
    canMenu() {
      const s = (this.campaign?.status || "").toLowerCase();
      return !(s.includes("sending") || s.includes("in_progress"));
    },
    displayDateLabel() {
      if (this.campaign.status === "complete" && this.firstNonEmpty(this.campaign.sentDate, this.campaign.sent_at)) {
        return "Sent";
      } else if (this.campaign.status === "in_progress" && this.campaign.sendingDate) {
        return "Sending";
      } else if (this.campaign.status === "scheduled" && this.campaign.startDate) {
        return "Sending starts";
      }
      return "";
    },
    displayDateValue() {
      if (this.campaign.status === "complete") {
        const v = this.firstNonEmpty(this.campaign.sentDate, this.campaign.sent_at);
        return v || "";
      } else if (this.campaign.status === "in_progress" && this.campaign.sendingDate) {
        return this.campaign.sendingDate;
      } else if (this.campaign.status === "scheduled" && this.campaign.startDate) {
        return this.campaign.startDate;
      }
      return "";
    },
  },
  methods: {
    // helpers
    firstNonEmpty<T>(...vals: (T | undefined | null | "" )[]) {
      return vals.find(v => v !== undefined && v !== null && v !== "") as T | undefined;
    },
    formatDateTime(dateStr?: string) {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      const fmt = new Intl.DateTimeFormat("de-DE", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
      return fmt.format(date).replace(",","");
    },
    // map value for metric (supports snake_case + camelCase + legacy)
    valueFor(field: "recipients" | "opened" | "clicks" | "unsubscribed" | "complaints" | "bounces") {
      const c = this.campaign as any;
      const map: Record<string, string[]> = {
        recipients: ["recipients"],
        opened: ["opened", "sentTo", "sent_to"], // keep sentTo as soft fallback
        clicks: ["clicks", "clicked"],
        unsubscribed: ["unsubscribed"],
        complaints: ["complaints"],
        bounces: ["bounces"],
      };
      const keys = map[field] || [field];
      for (const k of keys) {
        if (c[k] !== undefined && c[k] !== null && c[k] !== "") return c[k];
      }
      return "-";
    },
    percentFor(field: "recipients" | "opened" | "clicks" | "unsubscribed" | "complaints" | "bounces") {
      const c = this.campaign as any;
      const map: Record<string, string[]> = {
        recipients: ["recipientPercentage", "recipient_percent"],
        opened: ["openedPercentage", "opened_percent"],
        clicks: ["clicksPercentage", "clicks_percent"],
        unsubscribed: ["unsubscribedPercentage", "unsubscribed_percent"],
        complaints: ["complaintsPercentage", "complaints_percent"],
        bounces: ["bouncesPercentage", "bounces_percent"],
      };
      const keys = map[field] || [];
      for (const k of keys) {
        if (c[k] !== undefined && c[k] !== null && c[k] !== "") return this.formatPercent(c[k]);
      }
      // If backend always sends *_percent as number (0-100), show that:
      // Try a generic snake_case fallback:
      const genericSnake = `${field}_percent`;
      if (c[genericSnake] !== undefined && c[genericSnake] !== null && c[genericSnake] !== "") {
        return this.formatPercent(c[genericSnake]);
      }
      const genericCamel = `${field}Percentage`;
      if (c[genericCamel] !== undefined && c[genericCamel] !== null && c[genericCamel] !== "") {
        return this.formatPercent(c[genericCamel]);
      }
      return "-";
    },
    formatPercent(val: string | number) {
      if (val === "-" || val === "" || val === null || val === undefined) return "-";
      const n = Number(val);
      if (Number.isFinite(n)) return `${n}%`;
      return String(val);
    },

    displayMetric(field: "recipients" | "opened" | "clicks" | "unsubscribed" | "complaints" | "bounces") {
      const status = (this.campaign.status || "").toLowerCase();
      if (status.includes("draft") || status.includes("schedule")) return "-";
      return this.valueFor(field);
    },
    showPercentage(field: "recipients" | "opened" | "clicks" | "unsubscribed" | "complaints" | "bounces") {
      const status = (this.campaign.status || "").toLowerCase();
      if (status.includes("draft") || status.includes("schedule")) return "-";
      return this.percentFor(field);
    },

    toggleMenu() {
      if (!this.canMenu) return;
      this.showMenu = !this.showMenu;
    },
    campaignStatus(campaign: Campaign) {
      return this.$t(campaign.status);
    },

    // actions (unchanged)
    async archive(id: string | number) {
      this.showMenu = false;
      try {
        const token = localStorage.getItem("token");
        const res = await this.sendRequest({
          method: "POST",
          url: `/api/v1/wa-campaign/newsletter/archive`,
          headers: { Authorization: `Bearer ${token}` },
          body: { newsletter_id: id },
        });
        if (res.status) {
          await this.$helper.showAlert("success", "success", this.$t(res.message || "Campaign archived successfully"));
          this.$emit("archive", id);
        } else {
          await this.$helper.showAlert("danger", "danger", this.$t("Failed to archive the campaign"));
        }
      } catch (e) {
        if (this.getDev()) console.error(e);
        await this.$helper.showAlert("danger", "danger", this.$t("Archive failed"));
      }
    },

    async duplicate(id: string | number) {
      this.showMenu = false;
      try {
        const token = localStorage.getItem("token");
        const res = await this.sendRequest({
          method: "POST",
          url: `/api/v1/wa-campaign/newsletter/duplicate`,
          headers: { Authorization: `Bearer ${token}` },
          body: { newsletter_id: id },
        });
        if (res.status) {
          await this.$helper.showAlert("success", "success", this.$t(res.message || "Campaign duplicated successfully"));
          this.$emit("duplicate", id);
        } else {
          await this.$helper.showAlert("danger", "danger", this.$t("Failed to duplicate the campaign"));
        }
      } catch (e) {
        if (this.getDev()) console.error(e);
        await this.$helper.showAlert("danger", "danger", this.$t("Duplicate failed"));
      }
    },

    async del(id: string | number) {
      const result = await this.$helper.showAlert(
        "danger",
        "danger",
        this.$t("Delete Campaign"),
        this.$t("Are you sure you want to delete this campaign?", { name: this.campaign.name }),
        [
          { text: this.$t("Cancel"), action: "close", class: "w-full", variant: "cancel" },
          { text: this.$t("Delete"), action: "del", class: "w-full", variant: "danger" },
        ]
      );

      if (result === "del") {
        try {
          const token = localStorage.getItem("token");
          const res = await this.sendRequest({
            method: "DELETE",
            url: `/api/v1/wa-campaign/newsletter/${id}`,
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.status) {
            await this.$helper.showAlert("success", "success", this.$t(res.message || "Campaign deleted successfully"));
            this.$emit("del", id);
          } else {
            await this.$helper.showAlert("danger", "danger", this.$t("Failed to delete the campaign"));
          }
        } catch (e) {
          if (this.getDev()) console.error(e);
          await this.$helper.showAlert("danger", "danger", this.$t("Delete failed"));
        }
      }
    },

    async edit(_id: string | number) {
      // TODO
    },
  },
});
</script>
