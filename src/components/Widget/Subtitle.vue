<template>
  <div :class="Class" class="flex items-center text-center md:text-left md:flex-1 cursor-pointer p-[12.5px] gap-4">
    <WidgetIcon @click="checkBack()" icon="arrowleft" class="text-gray-700" />

    <!-- Editable Title -->
    <div class="flex items-center gap-2">
      <template v-if="isEditing">
        <input v-model="editableTitle" @blur="submitEdit" @keyup.enter="submitEdit"
          class="text-2xl font-semibold text-gray-700 bg-transparent border-b border-gray-300 focus:outline-none" />
      </template>
      <template v-else>
        <h2 class="text-2xl font-semibold text-gray-700">
          {{ title }}
        </h2>
        <button v-if="isEdit" @click="toggleEdit" class="focus:outline-none">
          <WidgetIcon icon="pencilline" class="text-[#AD5160]" />
        </button>
      </template>
    </div>

    <span v-if="desc" class="text-sm text-gray-500 ml-2">{{ $t(desc) }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "WidgetSubtitle",
  props: {
    title: String,
    action: String,
    Class: String,
    desc: {
      type: String,
      required: false,
    },
    isEdit: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isEditing: false,
      editableTitle: this.title || "",
    };
  },
  watch: {
    title(newVal) {
      this.editableTitle = newVal;
    },
  },
  methods: {
    checkBack() {
      if (this.action == '') {
        this.$router.back();
      } else {
        this.$emit(this.action);
      }
    },
    toggleEdit() {
      this.isEditing = true;
      this.$nextTick(() => {
        const input = this.$el.querySelector("input");
        input?.focus();
      });
    },
    submitEdit() {
      this.isEditing = false;
      this.$emit("submitTitle", this.editableTitle);
    },
  },
});
</script>
