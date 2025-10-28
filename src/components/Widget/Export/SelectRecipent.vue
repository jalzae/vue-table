<template>
  <div>
    <h2 class="text-xl font-semibold">{{ $t("Select Recipient") }}</h2>
    <p class="text-sm text-gray-500 mb-4">
      {{ $t("Choose your audience by selecting a recipient.") }}
    </p>

    <div class="flex gap-16">
      <div
        v-for="(group, groupKey) in recipientOptions"
        :key="groupKey"
        v-show="shouldShowGroup(groupKey)"
      >
        <h3 class="text-md font-medium mb-2">{{ groupKey }}</h3>
        <div class="space-y-2">
          <label
            v-for="option in group"
            :key="option.value"
            :class="[
              'flex items-center gap-2',
              isOptionDisabled(option)
                ? 'cursor-not-allowed opacity-50'
                : 'cursor-pointer',
            ]"
          >
            <input
              type="radio"
              class="accent-rose-600"
              :value="option"
              v-model="selectedRecipient"
              name="recipient"
              :disabled="isOptionDisabled(option)"
            />
            <span class="flex items-center gap-1">
              <WidgetIcon :icon="option.icon" />
              <span class="text-sm">{{ $t(option.label) }}</span>
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="mt-8 text-right">
      <Button
        @click="submit()"
        :disabled="
          !selectedRecipient || Object.keys(selectedRecipient).length === 0
        "
      >
        {{ $t("Continue") }}
      </Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import api from "~/api";

interface RecipientOption {
  value: string;
  label: string;
  icon: string;
  title: string;
  route: string;
  filter: string;
  key: string;
  history: string;
  contact_type_id: number;
  type: "b2c" | "b2b";
  search: string;
  searchWidth: string;
}

interface RecipientsOptions {
  B2B: RecipientOption[];
  B2C: RecipientOption[];
}

export default defineComponent({
  mixins: [api],
  name: "SelectRecipient",
  props: { title: String, duplicate: Boolean, selected: Object },
  data() {
    return {
      selectedRecipient: {} as RecipientOption,
      recipientOptions: {} as RecipientsOptions,
    };
  },
  watch: {
    selected: {
      immediate: true,
      handler(newVal) {
        if (newVal && Object.keys(newVal).length > 0 && newVal.key) {
          this.matchSelectedRecipient();
        }
      },
    },
  },
  methods: {
    async submit() {
      const previousKey = this.$route.query.back as string;
      const newKey = this.selectedRecipient?.value;
      await this.$router.replace({
        query: {
          ...this.$route.query,
          back: this.selectedRecipient?.value,
        },
      });

      if (previousKey !== newKey) {
        this.table.savedFilter = [];
      }

      this.$emit("next", this.selectedRecipient);
    },
    getAllRecipients(recipientOptions: { B2B: any[]; B2C: any[] }): any[] {
      return [...(recipientOptions.B2B || []), ...(recipientOptions.B2C || [])];
    },
    matchSelectedRecipient() {
      if (
        this.selected &&
        Object.keys(this.selected).length > 0 &&
        this.selected.key
      ) {
        const allRecipients = this.getAllRecipients(this.recipientOptions);
        const matchedRecipient = allRecipients.find(
          (r) => r.key === this.selected.key
        );
        if (matchedRecipient) {
          this.selectedRecipient = matchedRecipient;
        }
      }
    },
    isOptionDisabled(option: RecipientOption): boolean {
      // If campaignId exists (edit mode), disable all options except the selected one
      if (
        this.exportId &&
        this.selectedRecipient &&
        Object.keys(this.selectedRecipient).length > 0
      ) {
        return option.key !== this.selectedRecipient?.key;
      }
      return false;
    },
    getUserPermissions(): Record<string, boolean> {
      try {
        const permissionsStr = localStorage.getItem("permissions");
        if (!permissionsStr) return {};
        return JSON.parse(permissionsStr);
      } catch (error) {
        console.error("Error parsing permissions from localStorage:", error);
        return {};
      }
    },
    hasPermission(permissionValue: any): boolean {
      // Handle various permission value formats: true, "1", 1, "true", etc.
      return (
        permissionValue === true ||
        permissionValue === "1" ||
        permissionValue === 1 ||
        permissionValue === "true"
      );
    },
    shouldShowB2BRecipients(): boolean {
      const permissions = this.getUserPermissions();
      return this.hasPermission(permissions["contacts.b2b"]);
    },
    shouldShowB2CRecipients(): boolean {
      const permissions = this.getUserPermissions();
      return this.hasPermission(permissions["contacts.b2c"]);
    },
    shouldShowGroup(groupKey: string): boolean {
      if (groupKey === "B2B") {
        return this.shouldShowB2BRecipients();
      } else if (groupKey === "B2C") {
        return this.shouldShowB2CRecipients();
      }
      return true; // Show other groups by default
    },
  },

  computed: {
    back() {
      return this.$route.query.back;
    },
    exportId() {
      return this.$route.query.exportId;
    },
  },
  mounted() {
    this.recipientOptions = {
      B2B: [
        {
          value: "pharmacies",
          label: this.$t("Pharmacies"),
          icon: "b2bpharmacy",
          title: this.$t("export_B2B: Pharmacy"),
          route: this.route.pharmacy.contact.all,
          filter: this.route.filter.all + "?contact_type=pharmacy",
          history: this.route.history.save,
          key: "pharmacy",
          contact_type_id: 1,
          type: "b2b",
          search: "Search by Pharmacy Name, Pharmacy Number or Email",
          searchWidth: "2xl",
        },
        {
          key: "supplier",
          value: "supplier",
          label: this.$t("Suppliers"),
          icon: "b2bdistributor",
          title: this.$t("export_B2B: Supplier"),
          route: this.route.supplier.contact.all,
          filter: this.route.filter.all + "?contact_type=supplier",
          history: this.route.history.save,
          contact_type_id: 2,
          type: "b2b",
          search: "Search by Company Name, Contact Person or Email",
          searchWidth: "xl",
        },
        {
          key: "general-newsletter",
          value: "general",
          label: this.$t("General Newsletter"),
          icon: "generalnewsletter",
          title: this.$t("export_B2B: General Newsletter"),
          route: this.route.general.contact.all,
          filter: this.route.filter.all + "?contact_type=general_newsletter",
          history: this.route.history.save,
          contact_type_id: 3,
          type: "b2b",
          search: "Search by Name, Email or Phone Number",
          searchWidth: "2lg",
        },
      ],
      B2C: [
        {
          key: "community",
          value: "community",
          label: this.$t("Community User"),
          icon: "b2b2",
          title: this.$t("export_B2C: Community"),
          route: this.route.community.contact.all,
          filter: this.route.b2cfilter.all + "?contact_type=community",
          history: this.route.b2chistory.save,
          contact_type_id: 4,
          type: "b2c",
          search: "Search by Name, Email or Phone Number",
          searchWidth: "2lg",
        },
        {
          key: "pharmacy-database",
          value: "pharmacy_db",
          label: this.$t("Pharmacy Databases"),
          icon: "b2c",
          title: this.$t("export_B2C: Pharmacy"),
          route: this.route.pharmacyDb.contact.all,
          filter: this.route.b2cfilter.all + "?contact_type=pharmacy-database",
          history: this.route.b2chistory.save,
          contact_type_id: 5,
          type: "b2c",
          search: "Search by Name, Email or Phone Number",
          searchWidth: "2lg",
        },
      ],
    };

    // Match selected recipient from props after options are loaded
    this.matchSelectedRecipient();

    if (this.back) {
      const allData = this.getAllRecipients({
        B2B: this.recipientOptions.B2B,
        B2C: this.recipientOptions.B2C,
      });

      this.selectedRecipient = allData.find((e) => e.value == this.back);

      if (
        this.selectedRecipient &&
        this.$route.query.selected &&
        this.$route.query.id
      ) {
      }
    }
  },
});
</script>
