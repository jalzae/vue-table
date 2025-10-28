<template>
  <div :class="class">
    <div class="overflow-hidden border divide-y rounded-md">
      <div v-if="isTitle" class="flex items-center justify-between p-4">
        <h2>{{ $t(title) }}</h2>
        <NuxtLink
          to="/dashboard/whatsapp-newsletters-campaigns"
          class="text-[#AD5160] text-sm font-medium hover:underline"
          >{{ $t(subTitle) }}</NuxtLink
        >
      </div>

      <div v-if="campaigns.length > 0" class="overflow-hidden border divide-y">
        <WidgetRecentRow
          v-for="(campaign, index) in campaigns" v-if="!isEmail"
          :key="index"
          :campaign="campaign"
          @edit="$emit('edit', campaign.id)"
          @delete="$emit('del', campaign)"
          @duplicate="$emit('duplicate', campaign)"
          @archive="$emit('archive', campaign)"
          @newpage="$emit('newpage', campaign)"
        />
        <WidgetRecentRowEmail
          v-for="(campaign, index) in campaigns" v-if="isEmail"
          :key="index"
          :campaign="campaign"
          @edit="$emit('edit', campaign.id)"
          @delete="$emit('del', campaign)"
          @duplicate="$emit('duplicate', campaign)"
          @archive="$emit('archive', campaign)"
          @newpage="$emit('newpage', campaign)"
          @tobrevo="$emit('tobrevo', campaign)"
        />
      </div>
      <div v-else>
        <WidgetEmpty
          :title="emptyPage[empty]?.title || ''"
          :text="emptyPage[empty]?.text || ''"
          :img="emptyPage[empty]?.img || ''"
          :Button="emptyPage[empty].Button"
          :action="emptyPage[empty].action"
          :Class="emptyPage[empty].class"
        />
      </div>

      <div v-if="isPaging && campaigns.length > 0" class="p-6">
        <WidgetPagination
          :Items="startTextPagination"
          :total="tableStore.totalPage"
          :initialPage="tableStore.currentPage"
          :initialItemsPerPage="tableStore.perPage"
          @pageChange="fetch"
          :ItensEnd="endTextPagination"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from "vue";
import { useTable } from "~/store";

// Define a type for a single campaign object
interface Campaign {
  id?: string;
  name: string;
  status: string;
  sentDate?: string;
  sendingDate?: string;
  startDate?: string;
  sentTo?: number;
  delivered?: number;
  clicks?: number;
  unsubscribed?: number;
  sentToPercentage?: string;
  deliveredPercentage?: string;
  clicksPercentage?: string;
  unsubscribedPercentage?: string;
  recipients?: number;
  recipientPercentage?: number;
  opened?: number;
  openedPercentage?: number;
  clicked?: number;
  clickedPercentage?: number;
  bounces?: number;
  bouncesPercentage?: number;
  complaints?: number;
  complaintsPercentage?: number;
}

export default defineComponent({
  name: "CampaignsRecentTable",
  props: {
    isTitle: {
      type: Boolean,
      default: true,
    },
    isPaging: {
      type: Boolean,
      default: false,
    },
    campaigns: {
      type: Array as PropType<Campaign[]>,
      default: () => [],
    },
    class: {
      type: String,
      default: "py-6",
    },
    title: {
      type: String,
      default: "5 Most Recent Campaigns",
    },
    subTitle: {
      type: String,
      default: "See All Campaigns",
    },
    empty: {
      type: String,
      default: "emailCampaign",
    },
    startTextPagination: {
      type: String,
      default: "",
    },
    endTextPagination: {
      type: String,
      default: "",
    },
    isEmail: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const tableStore = useTable();

    return {
      tableStore,
    };
  },
  emits: ['edit', 'del', 'duplicate', 'archive', 'fetch', 'newpage', 'tobrevo'],
  data() {
    return {
      emptyPage: {
        emailCampaign: {
          img: "/empty/no-campaign.png",
          Button: false,
          title: this.$t("No Campaigns to show"),
          // text: "Adjust your filters and try again.",
          class: "text-lg text-gray-500",
        },
      },
    };
  },
  methods: {
    async fetch(data) {
      await this.$emit("fetch", data);
    },
  },
});
</script>
