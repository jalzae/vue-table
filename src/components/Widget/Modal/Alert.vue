<template>
  <div
    class="flex flex-col items-center p-6 bg-white rounded-lg w-full max-w-md border-none"
  >
    <!-- Icon -->
    <div
      :class="
        type == 'danger'
          ? 'bg-circle-danger text-red-500 '
          : type == 'warning'
            ? 'bg-yellow-100 text-yellow-500'
            : type == 'success'
              ? 'bg-green-100 text-green-500'
              : type == 'info'
                ? 'bg-blue-100 text-blue-500'
                : icon == 'archive'
                  ? 'bg-gray-100 text-gray-500'
                  : ''
      "
      class="rounded-full p-3 mb-4"
    >
      <WidgetIcon
        :icon="
          icon == 'success'
            ? 'circlecheckbig'
            : icon == 'warning'
              ? 'trianglealert'
              : icon == 'danger'
                ? 'circlealert'
                : icon == 'archive'
                  ? 'archive'
                  : 'clock'
        "
      />
    </div>

    <!-- Title -->
    <h2
      class="text-lg font-semibold text-gray-900 text-center text-wrap break-words"
    >
      {{ $t(title) }}
    </h2>

    <!-- Message -->
    <p
      v-html="text ? $t(text) : ''"
      class="text-center text-gray-600 mt-2 text-wrap break-words"
    ></p>

    <!-- Buttons -->
    <div class="flex justify-center gap-4 mt-6 w-full">
      <Button
        v-for="item in action"
        :key="item.action"
        @click="
          item.action == 'close'
            ? $emit('close')
            : $emit('actions', item.action)
        "
        :class="item.class"
        :variant="item.variant"
      >
        {{ $t(item.text) }}
      </Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import type { ButtonVariants } from "~/components/ui/button";
//store
export default defineComponent({
  props: {
    type: { type: String, default: "" },
    icon: { type: String, default: "" },
    text: { type: String, default: "" },
    title: { type: String, default: "" },
    action: {
      type: Array as PropType<
        {
          text: string;
          action: string;
          class?: string;
          variant?: ButtonVariants["variant"];
        }[]
      >,
      default: () => [
        { text: "Okay", action: "close", class: "", variant: "" },
      ],
    },
  },
});
</script>

<style>
.bg-circle-danger {
  background: url("/assets/images/circle-alert-danger.svg") no-repeat center
    center;
}
</style>
