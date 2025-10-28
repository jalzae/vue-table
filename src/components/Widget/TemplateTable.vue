<template>
  <div class="space-y-4 bg-white rounded-lg shadow-md ">
    <!-- Dashboard Header Section -->
    <!-- Campaigns Section -->
    <div class="overflow-hidden border divide-y rounded-md">
      <div v-if="campaigns.length > 0" class="overflow-hidden border divide-y">
        <WidgetTemplateRow
          v-for="(campaign, index) in campaigns"
          :key="index"
          :campaign="{ ...campaign, name: truncate(campaign.name,35) }"
          @edit="$emit('edit', campaign)"
          @delete="$emit('del', campaign)"
          @copy="$emit('copy', campaign)"
          @archive="$emit('archive', campaign)"
          @preview="$emit('preview', campaign)"
        />
      </div>
      <div v-else>
        <WidgetEmpty :title="emptyPage[empty]?.title || ''" :text="emptyPage[empty]?.text || ''"
          :img="emptyPage[empty]?.img || ''" :Button="emptyPage[empty].Button" :action="emptyPage[empty].action"
          :Class="emptyPage[empty].class" />
      </div>
    </div>
  </div>

  <div v-if="campaigns.length > 0" class="p-6">
    <WidgetPagination Items="Templates Start" ItensEnd="Templates End" :total="tableStore.totalPage" 
      :initialPage="tableStore.currentPage" :initialItemsPerPage="tableStore.perPage" @pageChange="fetch" />
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import type { TemplateModel } from '~/model/template';
import { useTable } from '~/store';

export default defineComponent({
  name: 'CampaignsRecentTable',
  setup() {
    const table = useTable();
    return {
      tableStore: table,
    };

  },
  props: {
    campaigns: {
      type: Array as PropType<TemplateModel[]>,
      default: () => [],
    },
    empty: {
      type: String,
      default: "emailCampaign",
    }
  },
  emits: ['edit', 'del', 'copy', 'archive', 'fetch', 'preview'],
  data() {
    return {
      emptyPage: {
        'emailCampaign': {
          img: "/empty/no-campaign.png",
          Button: false,
          title: this.$t("No Campaigns to show"),
          class: 'text-lg text-gray-500'
        },
      },
    }
  },
  methods: {
    async fetch(data) {
      await this.$emit('fetch', data)
    },
     truncate(str: string, maxLength = 35): string {
      return str.length > maxLength ? str.slice(0, maxLength) + "..." : str;
    }
  }
});
</script>
