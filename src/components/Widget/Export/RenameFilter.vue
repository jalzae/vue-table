<template>
  <div>
    <div class="text-center mb-4">
      <h2 class="text-xl font-bold">{{ $t("Rename") }}</h2>
    </div>
    <div class="w-full">
      <WidgetForm
        :selected="forms"
        :form="[
          {
            model: 'export_name',
            label: $t('Export Name'),
            type: 'text',
            required: true,
            place: $t('Enter Export Name'),
          },
        ]"
        :hiden="true"
      />
    </div>
    <div
      class="flex flex-col md:flex-row justify-end mt-6 space-y-2 md:space-y-0 md:space-x-4"
    >
      <Button
        @click="$emit('close')"
        variant="cancel"
        class="w-full md:w-32 px-6 py-2"
      >
        {{ $t("Cancel") }}
      </Button>
      <Button
        @click="$emit('actions', { action: 'submit', data: forms })"
        class="w-full md:w-32 px-6 py-2"
      >
        {{ $t("Save") }}
      </Button>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  data() {
    return {
      forms: {
        export_name: "",
      },
    };
  },
});
</script>
