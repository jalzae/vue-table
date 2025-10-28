<template>
  <div class="w-96 bg-white rounded-lg shadow-lg p-4">
    <div class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-3">
        {{ $t("Like Status") }}
      </label>
      <div class="space-y-2">
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="status"
            type="radio"
            value="any"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("Any") }}</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="status"
            type="radio"
            value="liked"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("Liked") }}</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            v-model="status"
            type="radio"
            value="notLiked"
            class="w-4 h-4 text-primary"
          />
          <span class="text-sm text-gray-700">{{ $t("Not Liked") }}</span>
        </label>
      </div>
    </div>

    <div v-if="status !== 'any'" class="mb-4">
      <label class="block text-sm font-semibold text-gray-700 mb-2">
        {{ $t("Minimum Likes") }}
      </label>
      <input
        type="number"
        v-model.number="minLikes"
        min="0"
        :placeholder="$t('0')"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-700"
      />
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
  name: "LikeFilter",
  props: {
    initialStatus: {
      type: String,
      default: "any",
    },
    initialMinLikes: {
      type: Number,
      default: 0,
    },
  },
  emits: ["apply", "fetch"],
  data() {
    return {
      status: this.initialStatus,
      minLikes: this.initialMinLikes,
    };
  },
  watch: {
    initialStatus(newVal) {
      this.status = newVal;
    },
    initialMinLikes(newVal) {
      this.minLikes = newVal;
    },
  },
  methods: {
    applyFilter() {
      const result = {
        status: this.status,
      } as any;

      if (this.status !== "any") {
        result.minLikes = this.minLikes;
      }

      this.$emit("apply", result);
    },
  },
});
</script>
