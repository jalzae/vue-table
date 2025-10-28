<template>
  <div class="flex flex-col items-center justify-center text-center py-16 space-y-4">
    <div class="p-3 rounded-lg w-20">
      <img :src="img ?? '/empty/contact.png'" :alt="$t('Widget.Empty.2')" class="w-[300px]" />
    </div>
    <p :class="Class ? Class : 'text-lg font-semibold text-gray-800'">
      {{ $t(title) ?? $t("No contacts found") }}
    </p>
    <p class="text-gray-500">
      {{ $t(text) ?? $t("You haven’t added or imported any contacts yet") }}
    </p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  props: {
    img: String,
    title: String,
    text: String,
    action: String,
    Button: {
      type: Boolean,
      default: false,
    },
    Class: {
      type: String,
      default: "",
    },
  },
});
</script>
