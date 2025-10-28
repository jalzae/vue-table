<template>
  <div
    class="bg-slate-900 text-white px-4 py-3 flex items-center justify-between rounded-t-md"
  >
    <div class="flex items-center gap-3">
      <WidgetIcon
        @click="$router.back()"
        :icon="'arrowleft'"
        class="text-white cursor-pointer"
      />
      <div @click="toggleEdit">
        <div v-if="isEditing">
          <input
            v-model="editableTitle"
            @keyup.enter="saveTitle"
            @blur="saveTitle"
            class="bg-slate-800 text-white text-xl font-medium px-2 py-1 rounded border border-slate-600 focus:outline-none"
          />
        </div>
        <h1 v-else class="text-xl font-medium text-white">
          {{ $t(editableTitle) }}
        </h1>
      </div>

      <button @click="toggleEdit" class="focus:outline-none">
        <WidgetIcon icon="pencilline" class="text-[#AD5160]" />
      </button>
      <span
        class="text-sm text-black px-1 pt-0.5 h-6 rounded-full bg-gray-200"
        >{{ $t("Draft") }}</span
      >
    </div>
    <div v-if="title == $t('Campaign')" class="text-[#EF92A1]">
      {{ $t(error) }}
    </div>
    <div v-else-if="duplicate" class="text-[#EF92A1]">
      {{ $t("Widget.Appbar.1") }}
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import api from "~/api";
export default defineComponent({
  name: "WidgetAppbar",
  props: {
    title: {
      type: String,
      default: "Campaign Name",
    },
    action: {
      type: String,
      default: "",
    },
    selectedTarget: {
      type: String,
      default: "",
    },
  },
  mixins: [api],
  data() {
    return {
      isEditing: false,
      editableTitle: this.title,
      error: "Please enter an Export name",
      duplicate: false,
    };
  },
  watch: {
    title: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.editableTitle = newVal;
        }
      },
    },
  },
  methods: {
    toggleEdit() {
      this.isEditing = true;
      this.$nextTick(() => {
        const input = this.$el.querySelector("input");
        input?.focus();
      });
    },
    async saveTitle() {
      this.isEditing = false;
      this.$emit("setTitle", this.editableTitle);

      const res = await this.sendRequest({
        method: "POST",
        url: this.route.email.check,
        body: {
          campaign_name: this.editableTitle,
          channel: this.selectedTarget == "Email" ? "email" : "whatsapp",
        },
      });

      if (res.status) {
        this.duplicate = false;
      } else {
        this.duplicate = true;
      }

      this.$emit("setDuplicate", this.duplicate);
    },
  },
});
</script>
