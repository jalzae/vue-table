<template>
  <div class="relative pt-4">
    <!-- Icon -->
    <div class="absolute -left-5 w-8 h-8 flex items-center justify-center rounded-full bg-[#FAEEF0] z-10">
      <WidgetIcon v-if="item.log_type == 'email_campaign'" icon="email" class="text-[#AD5160]" />
      <WidgetIcon v-else-if="item.log_type == 'wa_campaign'" icon="mdiWhatsapp" class="text-[#AD5160]" />
      <WidgetIcon v-else :icon="item.icon || 'user'" class="text-[#AD5160]" />
    </div>

    <div class="pl-6">
      <!-- Title -->
      <p v-html="parsedTitle"></p>
      <p class="text-xs text-gray-500">
        {{ formattedDate }} • {{ item.creator_email || item.user }}
      </p>

      <!-- Details Card -->
      <div v-if="(details && item.log_type == 'wa_campaign') || item.log_type == 'email_campaign'" class="mt-2 card">
        <div v-if="item.log_type == 'email_campaign' || item.log_type == 'wa_campaign'"
          class="text-sm font-semibold text-gray-900">
          {{ $t(details.detail.title) }}
        </div>
        <div v-else class="text-sm font-semibold text-gray-900">
          {{ $t(details.title) }}
        </div>

        <button v-if="item.log_type == 'wa_campaign' || item.log_type == 'email_campaign'"
          class="text-[#AD5160] underline font-bold mt-2 flex items-center" @click="isExpanded = !isExpanded">
          {{ isExpanded ? $t("Hide details") : $t("Show details") }}
          <WidgetIcon :icon="isExpanded ? 'chevronup' : 'chevrondown'" class="w-4 h-4 ml-1 transition-transform"
            :class="isExpanded ? 'rotate-180' : ''" />
        </button>

        <!-- Expanded section -->
        <div v-if="isExpanded && details" class="flex items-start gap-4 mt-4">
          <!-- Image -->
          <div class="overflow-hidden shadow-sm w-[180px]">
            <a v-if="item.log_type == 'email_campaign'" :href="`https://my.brevo.com/camp/preview/id/${item.description.brevo_campaign_id}`" target="__blank">
              <img :src="details.detail.image_url ? details.detail.image_url : '/email-placeholder.jpeg'" alt="Preview" class="w-full h-auto object-cover" />
            </a>
            <img v-else :src="details.detail.image_url ? details.detail.image_url : '/email-placeholder.jpeg'" alt="Preview" class="w-full h-auto object-cover" />
          </div>

          <!-- Template Info -->
          <div class="mt-1 space-y-2 text-sm text-gray-700">
            <div v-if="details.detail">
              <span class="text-gray-500">{{ $t('Template used') }}:</span><br />
              {{ cleanTemplateName }}
            </div>
            <div v-if="details.detail.from">
              <span class="text-gray-500">{{ $t('from_history') }}:</span><br />
              {{ details.detail.from }}
            </div>
          </div>
        </div>

        <!-- Action links -->
        <div v-if="isExpanded && item.id" class="text-sm mt-4 text-[#AD5160] flex gap-4 border-t pt-3">
          <a v-if="item.log_type == 'email_campaign'" :href="`https://app.brevo.com/marketing-reports/email/${item.description.brevo_campaign_id}/overview`" target="__blank" class="cursor-pointer hover:underline">
            {{ $t('View report') }}
          </a>
          <NuxtLink
            v-else
            :to="$localePath(`/dashboard/contact_report?type=${item.log_type == 'email_campaign' ? 'email' : 'wa'}&id=${item.log_type == 'email_campaign' ? item.id : item.campaign_id}`)"
            class="cursor-pointer hover:underline">
            {{ $t('View report') }}
          </NuxtLink>
          <a v-if="item.log_type == 'email_campaign'" :href="`https://my.brevo.com/camp/preview/id/${item.description.brevo_campaign_id}`" target="__blank">
            <button class="cursor-pointer hover:underline">
              {{ $t("Preview Email") }}
            </button>
          </a>
          <button v-else class="cursor-pointer hover:underline" @click="previewCampaign(item.type, item.id)">
            {{ $t("WhatsApp Message") }}
          </button>
        </div>
      </div>

      <!-- hide bottom part of line for last element -->
      <span v-if="isLast" class="absolute left-3 -bottom-0.5 w-px h-0.5 bg-white"></span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import dayjs from "dayjs";
import { useImage } from "~/store";

export default defineComponent({
  props: {
    item: {
      type: Object,
      default: () => ({
        type: "email",
        id: "",
      }),
    },
    isLast: Boolean,
  },
  data() {
    return { isExpanded: false };
  },
  computed: {
    formattedDate() {
      // Use created_date if available, otherwise fallback to date
      const dateStr = this.item.created_date || this.item.date;
      if (!dateStr) return "";

      const date = dayjs(dateStr);

      // Get raw values and build manually to avoid spacing issues
      const day = String(date.date()).padStart(2, '0');
      const month = String(date.month() + 1).padStart(2, '0');
      const year = date.year();
      const hour = String(date.hour()).padStart(2, '0');
      const minute = String(date.minute()).padStart(2, '0');

      // Build without spaces, then add single space between date and time
      return day + '.' + month + '.' + year + ' ' + hour + ':' + minute;
    },
    parsedTitle() {
      // If description has title, use it, otherwise fallback to title field
      let title = this.details?.title ?? this.item.title ?? "";
      let parsed = this.$helper.parseLogThenTranslate(title) || "";

      // Replace ISO date format (2025-10-08T15:08:00.000Z) with formatted date (08.10.2025)
      const isoDateRegex = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?/g;
      parsed = parsed.replace(isoDateRegex, (match: string) => {
        const date = dayjs(match);
        if (!date.isValid()) return match;

        const day = String(date.date()).padStart(2, '0');
        const month = String(date.month() + 1).padStart(2, '0');
        const year = date.year();

        return day + '.' + month + '.' + year;
      });

      return parsed;
    },
    details() {
      // Priority: item.details (old format) → parsed description JSON (new format)
      if (this.item.details) return this.item.details;

      if (typeof this.item.description === "string") {
        try {
          const parsed = JSON.parse(this.item.description);
          return parsed;
        } catch (e) {
          return null;
        }
      }
      return typeof this.item.description === "object"
        ? this.item.description
        : null;
    },
    cleanTemplateName() {
      // Remove "Template used: " prefix from template name
      const template = this.details?.detail?.template || "";
      return template.replace(/^Template used:\s*/i, "").trim();
    },
  },
  methods: {
    previewCampaign(type: 'wa' | 'email', id: string) {
      // submit image 
      const image = useImage()
      // image.set(type, id)
      image.set(this.details.detail.image_url)
      this.$helper.showModal("ImagePreview");
    }
  },
});
</script>
