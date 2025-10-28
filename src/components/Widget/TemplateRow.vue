<template>
  <div class="flex flex-col gap-4 p-4 md:flex-row md:justify-between">
    <!-- Left Section -->
    <div class="basis-[30%] shrink-0">
      <h3 class="font-semibold text-gray-800 text-[16px]">
        {{ campaign.name }}
      </h3>
      <p class="text-gray-600 text-[14px]">
        {{ displayDate(campaign.updated_at) }}
      </p>
      <span :class="[
        'inline-block mt-1 px-3 py-1 text-xs font-medium rounded-full',
        statusClass,
      ]">
        {{ $t(campaignStatus(campaign.status)) }}
      </span>
    </div>

    <!-- Grid Section -->
    <div class="grid items-center flex-1 grid-cols-2 gap-2 text-sm text-gray-700 sm:grid-cols-4">
      <div>
        <p>{{ $t("Type") }}</p>
        <p class="font-bold">
          {{
            $t(
              $helper.capitalizeFirstLetter(campaign.category.toLowerCase())
            ) ?? "-"
          }}
        </p>
      </div>
      <div>
        <p>{{ $t("Language") }}</p>
        <p class="font-bold">{{ $t(getLang(campaign.language)) ?? "-" }}</p>
      </div>
      <div @click="$emit('preview', campaign)" class="flex flex-col items-center justify-center text-center">
        <p class="font-semibold text-red-600">
          <a href="#" class="text-red-600">{{ $t("Preview") }}</a>
        </p>
      </div>

      <!-- Icon Section, take 2 columns on sm+ screens -->
      <div class="flex justify-center col-span-1 mr-4 space-x-6 text-gray-500">
      <WidgetIcon
        v-if="
          campaignStatus(campaign.status) == 'Draft' ||
          campaignStatus(campaign.status) == 'Disapproved'
        "
        @click="$emit('edit', campaign)"
        :icon="'edit'"
        class="text-gray-500 cursor-pointer"
      />
      <WidgetIcon
        v-if="
          campaignStatus(campaign.status) == 'Draft' ||
          campaignStatus(campaign.status) == 'Disapproved'
        "
        @click="$emit('delete', campaign)"
        :icon="'trash'"
        class="text-gray-500 cursor-pointer"
      />
      <WidgetIcon
        v-if="
          campaignStatus(campaign.status) == 'Approved' ||
          campaignStatus(campaign.status) == 'In Review' ||
          campaignStatus(campaign.status) == 'Archived'
        "
        @click="$emit('copy', campaign)"
        :icon="'copy'"
        class="text-gray-500 cursor-pointer"
      />
      <WidgetIcon
        v-if="
          campaignStatus(campaign.status) == 'Approved' ||
          campaignStatus(campaign.status) == 'In Review'
        "
        @click="$emit('archive', campaign)"
        :icon="'archive'"
        class="text-gray-500 cursor-pointer"
      />
    </div>

    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from "vue";
import type { TemplateModel } from "~/model/template";

export default defineComponent({
  name: "CampaignRow",
  props: {
    campaign: {
      type: Object as PropType<TemplateModel>,
      required: true,
    },
  },
  emits: ["edit", "delete", "archive", "copy", "preview"],
  computed: {
    statusClass() {
      switch (this.campaign.status.toLowerCase()) {
        case "complete":
          return "bg-green-100 text-green-700";
        case "approved":
          return "bg-green-50 text-green-600";
        case "in review":
          return "bg-blue-100 text-blue-700";
        case "archived":
          return "bg-gray-100 text-gray-700";
        case "archive":
          return "bg-gray-100 text-gray-700";
        case "draft":
          return "bg-gray-100 text-gray-700";
        case "disapproved":
          return "bg-red-100 text-red-700";
        default:
          return "";
      }
    },
  },
  methods: {
    campaignStatus(campaign: string) {
      const toLowerCase = campaign.toLowerCase();
      switch (toLowerCase) {
        case "approved":
          return "Approved";
        case "in review":
          return "In Review";
        case "draft":
          return "Draft";
        case "scheduled":
          return "Scheduled";
        case "archived":
          return "Archived";
        case "archive":
          return "Archived";
        case "disapproved":
          return "Disapproved";
        default:
          return "";
      }
    },
    getLang(lang: string) {
  switch (lang) {
    case "en":
      return this.$t("English");
    case "de":
      return this.$t("German");
    case "fr":
      return this.$t("French");
    case "es":
      return this.$t("Spanish");
    case "it":
      return this.$t("Italian");
    case "pt":
      return this.$t("Portuguese");
    case "nl":
      return this.$t("Dutch");
    case "sv":
      return this.$t("Swedish");
    case "da":
      return this.$t("Danish");
    case "no":
      return this.$t("Norwegian");
    case "fi":
      return this.$t("Finnish");
    case "pl":
      return this.$t("Polish");
    case "cs":
      return this.$t("Czech");
    case "hu":
      return this.$t("Hungarian");
    case "ro":
      return this.$t("Romanian");
    case "el":
      return this.$t("Greek");
    case "ru":
      return this.$t("Russian");
    case "uk":
      return this.$t("Ukrainian");
    case "bg":
      return this.$t("Bulgarian");
    case "hr":
      return this.$t("Croatian");
    case "sr":
      return this.$t("Serbian");
    case "sl":
      return this.$t("Slovenian");
    case "zh":
      return this.$t("Chinese");
    case "ja":
      return this.$t("Japanese");
    case "ko":
      return this.$t("Korean");
    case "hi":
      return this.$t("Hindi");
    case "bn":
      return this.$t("Bengali");
    case "ta":
      return this.$t("Tamil");
    case "te":
      return this.$t("Telugu");
    case "id":
      return this.$t("Indonesian");
    case "ms":
      return this.$t("Malay");
    case "th":
      return this.$t("Thai");
    case "vi":
      return this.$t("Vietnamese");
    case "tl":
      return this.$t("Filipino");
    case "ar":
      return this.$t("Arabic");
    case "he":
      return this.$t("Hebrew");
    case "fa":
      return this.$t("Persian");
    case "tr":
      return this.$t("Turkish");
    case "ur":
      return this.$t("Urdu");
    case "af":
      return this.$t("Afrikaans");
    case "sw":
      return this.$t("Swahili");
    case "zu":
      return this.$t("Zulu");
    case "pt-BR":
      return this.$t("Brazilian Portuguese");
    case "es-MX":
      return this.$t("Mexican Spanish");
    case "ca":
      return this.$t("Catalan");
    case "eu":
      return this.$t("Basque");
    case "ga":
      return this.$t("Irish");
    case "cy":
      return this.$t("Welsh");
    case "is":
      return this.$t("Icelandic");
    case "lv":
      return this.$t("Latvian");
    case "lt":
      return this.$t("Lithuanian");
    case "sk":
      return this.$t("Slovak");
    case "et":
      return this.$t("Estonian");
    default:
      return "";
  }
},
    displayDate(date: string) {
      const d = new Date(date);

      const pad = (n: number): string => n.toString().padStart(2, "0");

      const day = pad(d.getDate());
      const month = pad(d.getMonth() + 1);
      const year = d.getFullYear();

      const hours = pad(d.getHours());
      const minutes = pad(d.getMinutes());

      return `${this.$t(
        "Last Edited"
      )}:${day}.${month}.${year} ${hours}:${minutes}`;
    },
  },
});
</script>
