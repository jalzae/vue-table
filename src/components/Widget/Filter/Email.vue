<template>
  <div>
    <div class="flex items-center mb-2 p-2 cursor-pointer gap-2">
      <WidgetIcon icon="arrowleft" @click.stop="$emit('goBack')" />
      <p class="font-semibold">Email</p>
    </div>

    <div
      v-for="group in filterGroups"
      :key="group.title"
      class="p-4 border border-t"
    >
      <!-- Subtitle -->
      <h3 class="text-sm font-bold whitespace-nowrap">
        {{ $t(group.title) }}
      </h3>

      <!-- List item filter -->
      <ul>
        <li
          v-for="item in group.items"
          :key="item.key"
          class="p-2 rounded hover:bg-bgprimary hover:text-primary cursor-pointer"
          @click="$emit('selectFilter', item)"
        >
          <p class="text-sm font-medium">{{ $t(item.text) }}</p>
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

// Grouped filter data
const filterGroups = ref([
  {
    title: "Interest",
    items: [
      {
        text: "Email campaigns subscriptions",
        type: "list",
        key: "email_subscription",
        description: "Subscribed or Not subscribed",
        list: ["Subscribed", "Not subscribed"],
        value: "Subscribed",
        isSearch: false,
      },
    ],
  },
  {
    title: "Done",
    items: [
      {
        text: "Email campaign sent",
        type: "email_campaign",
        key: "email_sent",
        description: "By your team",
      },
      {
        text: "Email campaign received",
        type: "email_campaign",
        key: "email_received",
      },
      {
        text: "Email campaign opened",
        type: "email_campaign",
        key: "email_opened",
      },
      {
        text: "Button clicked in an email",
        type: "email_campaign",
        key: "email_button_clicked",
      },
      {
        text: "Unsubscribed from emails",
        type: "email_campaign",
        key: "email_unsubscribed",
      },
      {
        text: "Email classes as “soft bounce”",
        type: "email_campaign",
        key: "email_soft_bounce",
        description:
          "This address has not received one or more emails, but may receive some in future.",
      },
      {
        text: "Email classes as “hard bounce”",
        type: "email_campaign",
        key: "email_hard_bounce",
        description: "This address will no longer receive emails.",
      },
    ],
  },
  {
    title: "Not done",
    items: [
      {
        text: "Email not sent",
        type: "email_campaign",
        key: "email_not_sent",
        description: "By your team",
      },
      {
        text: "Email not received",
        type: "email_campaign",
        key: "email_not_received",
      },
      {
        text: "Email not opened",
        type: "email_campaign",
        key: "email_not_opened",
      },
      {
        text: "Button not clicked in an email",
        type: "email_campaign",
        key: "email_button_not_clicked",
        description:
          "Your contact opened the email, but did not click a link in it.",
      },
    ],
  },
]);
</script>

<style scoped>
/* Optional styling */
</style>
