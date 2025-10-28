<template>
  <div class="w-96 bg-white rounded-lg shadow-lg p-4">
    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-2">
        {{ $t("Comment Count") }}
      </label>
      <div class="flex gap-2">
        <select
          v-model="countOperator"
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
        >
          <option value="equals">{{ $t("Equals") }}</option>
          <option value="gt">{{ $t("Greater than") }}</option>
          <option value="lt">{{ $t("Less than") }}</option>
          <option value="gte">{{ $t("Greater or equal") }}</option>
          <option value="lte">{{ $t("Less or equal") }}</option>
          <option value="between">{{ $t("Between") }}</option>
        </select>

        <input
          v-if="countOperator !== 'between'"
          type="number"
          v-model.number="commentCount"
          min="0"
          :placeholder="$t('0')"
          class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
        />

        <template v-else>
          <input
            type="number"
            v-model.number="commentCountMin"
            min="0"
            :placeholder="$t('Min')"
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
          />
          <input
            type="number"
            v-model.number="commentCountMax"
            min="0"
            :placeholder="$t('Max')"
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
          />
        </template>
      </div>
    </div>

    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-2">
        {{ $t("Search Text (Optional)") }}
      </label>
      <input
        type="text"
        v-model="commentText"
        :placeholder="$t('Search in comments...')"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
      />
    </div>

    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-3">
        {{ $t("Comment Status") }}
      </label>
      <div class="space-y-2">
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="commentStatus"
            type="radio"
            value="all"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("All Comments") }}</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="commentStatus"
            type="radio"
            value="approved"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("Approved Only") }}</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="commentStatus"
            type="radio"
            value="pending"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("Pending Only") }}</span>
        </label>
      </div>
    </div>

    <div class="flex justify-end gap-2">
      <button
        @click="applyFilter"
        class="bg-pink-100 text-[#AD5160] px-4 py-2 rounded-lg font-semibold hover:bg-pink-200"
      >
        {{ $t("Apply") }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "CommentFilter",
  props: {
    initialCountOperator: {
      type: String,
      default: "gte",
    },
    initialCount: {
      type: Number,
      default: 0,
    },
    initialText: {
      type: String,
      default: "",
    },
    initialStatus: {
      type: String,
      default: "all",
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      countOperator: this.initialCountOperator,
      commentCount: this.initialCount,
      commentCountMin: 0,
      commentCountMax: 0,
      commentText: this.initialText,
      commentStatus: this.initialStatus,
    };
  },
  watch: {
    initialCountOperator(newVal) {
      this.countOperator = newVal;
    },
    initialCount(newVal) {
      this.commentCount = newVal;
    },
    initialText(newVal) {
      this.commentText = newVal;
    },
    initialStatus(newVal) {
      this.commentStatus = newVal;
    },
  },
  methods: {
    applyFilter() {
      const result = {
        countOperator: this.countOperator,
        count: this.countOperator === "between"
          ? { min: this.commentCountMin, max: this.commentCountMax }
          : this.commentCount,
        status: this.commentStatus,
      } as any;

      if (this.commentText) {
        result.text = this.commentText;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
