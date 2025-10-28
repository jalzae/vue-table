<template>
  <div>
    <div class="flex items-center mb-2 p-2 cursor-pointer gap-2">
      <WidgetIcon icon="arrowleft" @click.stop="$emit('goBack')" />
      <p class="font-semibold">WhatsApp</p>
    </div>

    <div v-for="group in whatsappGroups" :key="group.title" class="mb-1 border-t p-2">
      <!-- Subtitle -->
      <h3 class="text-sm font-bold">
        {{ $t(group.title) }}
      </h3>

      <!-- Items -->
      <ul>
        <li v-for="item in group.items" :key="item.key"
          class="p-2 rounded hover:bg-bgprimary hover:text-primary cursor-pointer" @click="$emit('selectFilter', item)">
          <p class="text-sm font-medium">
            {{ $t(item.text) }}
          </p>
          <p v-if="item.description" class="text-xs text-gray-400">
            {{ $t(item.description) }}
          </p>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const whatsappGroups = ref([
  {
    title: "Interest",
    items: [
      {
        text: "WhatsApp campaign subscription",
        type: "list",
        key: "whatsapp_subscription",
        description: "Subscribed or Not subscribed",
        list: ['Subscribed', 'Not subscribed'],
        value: 'Subscribed'
      },
    ],
  },
  {
    title: "Done",
    items: [
      {
        text: "WhatsApp campaign sent",
        type: "wa_campaign",
        key: "whatsapp_sent",
      },
      {
        text: "WhatsApp campaign received",
        type: "wa_campaign",
        key: "whatsapp_received",
      },
      {
        text: "WhatsApp campaign opened",
        type: "wa_campaign",
        key: "whatsapp_opened",
      },
      {
        text: "Unsubscribed from a campaign",
        type: "wa_campaign",
        key: "whatsapp_unsubscribed",
      },
    ],
  },
  {
    title: "Not done",
    items: [
      {
        text: "WhatsApp campaign not sent",
        type: "wa_campaign",
        key: "whatsapp_not_sent",
      },
      {
        text: "WhatsApp campaign not received",
        type: "wa_campaign",
        key: "whatsapp_not_received",
      },
      {
        text: "WhatsApp campaign not opened",
        type: "wa_campaign",
        key: "whatsapp_not_opened",
      },
    ],
  },
]);

</script>

<style scoped>
/* optional custom styling */
</style>
