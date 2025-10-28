<template>
  <div class="flex flex-col gap-4 p-4 md:flex-row md:justify-between">
    <div class="basis-[30%] shrink-0 cursor-pointer" @click="$emit('newpage', campaign)">
      <h3 class="font-semibold text-gray-800">{{ campaign.name }}</h3> 
      <!-- <p class="text-sm text-gray-600">{{ $t("Sending") }}  {{ formatDateTime(campaign.sent_date) }}</p> -->
      <p class="text-sm text-gray-600">{{ $t(displayDateLabel) }}: {{ displayDateValue }}</p>
      <span :class="[
        'inline-block mt-1 px-3 py-1 text-xs font-medium rounded-full',
        statusClass,
      ]">
        {{ $t(campaignStatus(campaign)) }}
      </span>
    </div>
    <div class="grid flex-1 grid-cols-2 gap-2 text-sm text-gray-700 sm:grid-cols-4">
      <div>
        <p class="font-semibold">{{ $t("Widget.RecentRow.1") }}</p>
        <p>{{ displayMetric("sentTo") }}</p>
        <p class="text-xs text-gray-500">
        {{ showPercentage("sentTo") }}
         </p>
      </div>
      <div>
        <p class="font-semibold">{{ $t("Delivered") }}</p>
        <p>{{ displayMetric("delivered") }}</p>
        <p class="text-xs text-gray-500">
        {{ showPercentage("delivered") }}
        </p>

      </div>
      <div>
        <p class="font-semibold">{{ $t("Clicks") }}</p>
        <p>{{ displayMetric("clicks") }}</p>

        <p class="text-xs text-gray-500">
        {{ showPercentage("clicks") }}
       </p>
      </div>
      <div>
        <p class="font-semibold">{{ $t("Unsubscribed") }}</p>
        <p>{{ displayMetric("unsubscribed") }}</p>
        <p class="text-xs text-gray-500">
        {{ showPercentage("unsubscribed") }}
        </p>
     </div>
    </div>
      <div class="flex items-start justify-end gap-2 text-gray-500">
      <!-- Edit -->
      <WidgetIcon
        @click="canEdit ? $emit('edit', campaign.id) : null"
        :icon="'write'"
        :class="['text-gray-400', canEdit ? 'cursor-pointer hover:text-gray-600' : 'opacity-50 pointer-events-none']"
      />

      <!-- Delete -->
      <WidgetIcon
        @click="$emit('delete', campaign)"
        :icon="'trash'"
        :class="['text-gray-400', canDelete ? 'cursor-pointer hover:text-gray-600' : 'opacity-50 pointer-events-none']"
      />

      <!-- Menu -->
      <div class="relative" ref="menuRef">
      <WidgetIcon
        @click="toggleMenu"
        :icon="'menu'"
        :class="['text-gray-400 cursor-pointer hover:text-gray-600']"
      />

  <div
    v-if="showMenu"
    class="absolute right-0 z-10 mt-2 bg-white border rounded-lg shadow-lg w-60"
  >
   <button
  class="flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100"
  @click="$emit('duplicate', campaign)"
>
  <!-- Icon SVG sebagai prefix -->
  <svg 
    width="19" 
    height="18" 
    viewBox="0 0 19 18" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    class="flex-shrink-0 mr-2"
    aria-hidden="true"
  >
    <path 
      d="M6.83478 2.01917C4.96674 2.44507 3.33242 3.56953 2.26698 5.16196C1.20154 6.75439 0.78572 8.6941 1.10479 10.5833M6.83478 2.01917L4.33478 1M6.83478 2.01917L6.00145 4.33333M15.2215 12.6667C15.7361 11.631 16.0031 10.4899 16.0015 9.33333C16.0015 5.61667 13.299 2.5325 9.75145 1.93667M15.2215 12.6667L17.6681 11M15.2215 12.6667L13.9181 10.1667M2.26479 13.5C2.94953 14.5262 3.87708 15.3673 4.96507 15.9488C6.05306 16.5303 7.26781 16.8342 8.50145 16.8333C10.3467 16.8356 12.1277 16.1553 13.5015 14.9233M2.26479 13.5H5.16812M2.26479 13.5V16.4167" 
      stroke="#666666" 
      stroke-width="1.2" 
      stroke-linecap="round" 
      stroke-linejoin="round"
    />
  </svg>
  
  <!-- Teks button -->
  {{ $t("Duplicate Campaign") }}
</button>

   <button
  class="flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100"
  @click="$emit('archive', campaign)"
  :class="['flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100', canArchive ? '' : 'opacity-50 pointer-events-none']"
>
  <!-- Icon SVG sebagai prefix -->
  <svg 
    width="20" 
    height="20" 
    viewBox="0 0 20 20" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    class="flex-shrink-0 mr-2"
    aria-hidden="true"
  >
    <path 
      d="M10 16.49L14.135 12.3563L13.25 11.4713L10.625 14.0963V8.22125H9.375V14.0963L6.75 11.4713L5.865 12.3563L10 16.49ZM1.25 4.76V17.9813C1.25 18.2054 1.32208 18.3896 1.46625 18.5337C1.61042 18.6779 1.795 18.75 2.02 18.75H17.9813C18.2054 18.75 18.3896 18.6779 18.5337 18.5337C18.6779 18.3896 18.75 18.2054 18.75 17.9813V4.76H1.25ZM2.2125 20C1.6525 20 1.14375 19.7712 0.68625 19.3138C0.22875 18.8563 0 18.3479 0 17.7888V4.3575C0 4.11417 0.0387499 3.885 0.11625 3.67C0.19375 3.455 0.310417 3.25708 0.46625 3.07625L2.41375 0.73875C2.59458 0.494583 2.82083 0.310417 3.0925 0.18625C3.36417 0.0620835 3.65542 0 3.96625 0H15.9862C16.2962 0 16.5912 0.0620835 16.8713 0.18625C17.1512 0.310417 17.3817 0.494167 17.5625 0.7375L19.5338 3.125C19.6896 3.30583 19.8062 3.50792 19.8837 3.73125C19.9613 3.95375 20 4.18708 20 4.43125V17.7875C20 18.3467 19.7712 18.855 19.3138 19.3125C18.8563 19.77 18.3479 19.9988 17.7888 19.9988L2.2125 20ZM1.725 3.51H18.25L16.5875 1.5125C16.5067 1.4325 16.4142 1.36875 16.31 1.32125C16.2058 1.27375 16.0975 1.25 15.985 1.25H3.99C3.87833 1.25 3.77 1.27417 3.665 1.3225C3.56 1.37083 3.46833 1.435 3.39 1.515L1.725 3.51Z" 
      fill="#666666"
    />
  </svg>
  
  <!-- Teks button -->
  {{ $t("To Archive") }}
</button>


  </div>
</div>
    </div>
  </div>
</template>


<script lang="ts">
import { defineComponent, ref, type PropType } from "vue";
import { useClickOutside } from '~/controller/composable/useClickOutside';
import api from "~/api";

interface Campaign {
  sent_date: string | null;
  schedule_date: string | null;
  last_edited_date: string | null;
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
  statusCampaign?: string;
}

export default defineComponent({
  name: "CampaignRow",
  props: {
    campaign: {
      type: Object as PropType<Campaign>,
      required: true,
    },
  },
  setup() {
    const showMenu = ref(false);    
    const menuRef = ref<HTMLElement | null>(null);

    const closeMenu = () => {
      showMenu.value = false;
    };

    useClickOutside(menuRef, closeMenu);
    
    const toggleMenu = () => {
      showMenu.value = !showMenu.value;
    };

    return {
      showMenu,
      menuRef,
      toggleMenu,
    };
  },

  mixins: [api],
  emits: ["edit", "delete", "menu", "archive", "duplicate"],
  data() {
    return {
      //showMenu: false,
    };
  },
  computed: {
    statusClass() {
      const status = (this.campaign?.status || "").toLocaleLowerCase();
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
        case "archived":
        case "archive":
          return "bg-gray-300 text-gray-700";
        case "draft - disapproved by meta":
          return "bg-yellow-100 text-yellow-700";
        default:
          return "";
      }
    },
    canEdit() {
      const status = (this.campaign?.status || "").toLowerCase();
      if (status.includes("sending") || status.includes("in_progress")) {
        return false;
      }
      return true;
    },
    canDelete() {
      const status = (this.campaign?.status || "").toLowerCase();
      if (status.includes("sending") || status.includes("in_progress")) {
        return false;
      }
      return true;
    },
    canArchive() {
      const status = (this.campaign?.status || "").toLowerCase();
      return !status.includes("archive");
    },
    canMenu() {
      const status = (this.campaign?.status || "").toLowerCase();
      return !(status.includes("sending") || status.includes("in_progress"));
    },
    displayDateLabel() {
      let result = 'Last edited';
      if (this.campaign.status === "Sending complete" && this.campaign.sentDate) {
        result = "Sent";
      } else if (
        this.campaign.status === "Sending in progress" &&
        this.campaign.last_edited_date
      ) {
        result = "Sent";
      } else if (
        this.campaign.status === "Scheduled" &&
        this.campaign.startDate
      ) {
        result = "Sending starts";
      }
      return result;
    },
    displayDateValue() {
      let result = this.formatDateTime(this.campaign.last_edited_date);
      if (this.campaign.status === "Sending complete" && this.campaign.sent_date) {
        result = this.formatDateTime(this.campaign.sent_date);
      } else if (
        this.campaign.status === "Sending in progress" &&
        this.campaign.last_edited_date
      ) {
        result = this.formatDateTime(this.campaign.last_edited_date);
      } else if (
        this.campaign.status === "Scheduled" &&
        this.campaign.schedule_date
      ) {
        result = this.formatDateTime(this.campaign.schedule_date);
      }
      else{
        result = this.formatDateTime(this.campaign.last_edited_date);
      }
      return result;
    },
  },
  methods: {
    formatDateTime(dateStr: string) {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      const formatter = new Intl.DateTimeFormat("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      return formatter.format(date).replace(",","");
    },
    // toggleMenu() {
    //   if (!this.canMenu) return;
    //   this.showMenu = !this.showMenu;
    // },
    campaignStatus(campaign: Campaign) {
      return this.$t(campaign.status);
    },
    displayMetric(field: keyof Campaign) {
      const status = this.campaign.status || "";
      if (status.includes("Draft") || status.includes("Schedule")) {
        return "-";
      }
      return this.campaign[field] ?? "-";
    },
    showPercentage(field: keyof Campaign) {
      const status = this.campaign.status || "";
      if (status.includes("Draft") || status.includes("Schedule")) {
        return "-";
      }
      const percentage =
        this.campaign[`${field}Percentage` as keyof Campaign];
      return percentage ?? "-";
    },

    async edit(id: string) {
      try {
        // TODO: implement edit
      } catch (e) {
        if (this.getDev()) console.log(e);
      }
    },
  },
});
</script>
