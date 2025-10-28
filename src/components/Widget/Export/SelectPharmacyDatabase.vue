<template>
  <div class="bg-gray-50">
    <!-- Header -->
    <div class="flex items-center justify-between pb-4 bg-white">
      <h3 class="text-xl font-semibold text-gray-900">
        {{ $t("Select pharmacy database") }}
      </h3>
      <button
        @click="$emit('close')"
        class="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <WidgetIcon icon="x" />
      </button>
    </div>

    <WidgetLine class="-mx-4" />

    <!-- Content -->
    <div class="p-2">
      <p class="text-sm text-gray-600 mb-2">
        {{ $t("Select which Pharmacy Database you would like to use for the Export.") }}
      </p>

      <div class="mb-2 border rounded-lg p-4 bg-white">
        <label class="block text-sm font-semibold text-gray-900 mb-2">
          {{ $t("Select pharmacy database") }}
        </label>
        <WidgetSelectList
          v-model="selectedPharmacy"
          :list="pharmacyList"
          :emptyLabel="$t('Select Pharmacy Name')"
          :isSearch="true"
          :searchPlacholder="$t('Search pharmacy name')"
          @fetch="(evt) => fetchPharmacyDatabases(evt)"
        />
      </div>

      <!-- Buttons -->
      <div class="flex justify-end gap-4 mt-2">
        <Button @click="$emit('close')" variant="cancel" class="px-8">
          {{ $t("Cancel") }}
        </Button>
        <Button
          @click="submit"
          :disabled="!selectedPharmacy.value"
          class="px-8"
        >
          {{ $t("Next") }}
        </Button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import api from "~/api";

export default defineComponent({
  name: "SelectPharmacyDatabase",
  mixins: [api],
  data() {
    return {
      selectedPharmacy: {
        value: "",
        label: "",
      },
      pharmacyList: [] as any[],
    };
  },
  methods: {
    async fetchPharmacyDatabases(evt) {
      try {
        const res = await this.sendRequest({
          method: "GET",
          url: this.route.pharmacy.contact.all,
          query: {
            start: 0,
            length: 10,
            search: evt,
          },
        });

        if (res.status && res.data?.data) {
          this.pharmacyList = res.data.data.map((pharmacy: any) => ({
            value: pharmacy.id,
            label:
              pharmacy.contact_name ||
              pharmacy.name ||
              `Pharmacy ${pharmacy.id}`,
          }));
        }
      } catch (error) {
        if (this.getDev()) {
          console.error("Error fetching pharmacy databases:", error);
        }
      }
    },
    submit() {
      if (!this.selectedPharmacy.value) {
        return;
      }

      this.$emit("actions", {
        action: "submit",
        data: {
          pharmacyId: this.selectedPharmacy.value,
          pharmacyName: this.selectedPharmacy.label,
        },
      });
    },
  },
  async created() {
    await this.fetchPharmacyDatabases("");
  },
});
</script>
