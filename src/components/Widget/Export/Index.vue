<template>
  <div class="w-full">
    <WidgetSubtitle
      :title="$t('Widget.Export.Index.2')"
      action="back"
      @back="backMenu"
    />
    <WidgetLine class="mt-2 w-full h-px" />

    <div class="p-6">
      <WidgetAppbar
        action="back"
        @back="phase = 0"
        :title="title"
        @setTitle="setTitle"
        :selectedTarget="selectedTarget"
        @setDuplicate="(val) => (duplicate = val)"
      />
      <p class="text-sm text-black my-4">
        {{ $t("Widget.Export.Index.1") }}
      </p>
      <WidgetStep :phase="phase" @setPhase="setPhase" />

      <div :class="phase != 3 ? 'card' : ''" class="">
        <SelectRecipent
          v-if="phase == 0"
          @phase="increment"
          @next="select"
          :duplicate="duplicate"
          :title="title"
          :selected="selected"
        />
        <SelectFilter
          :customAttribute="customAttribute"
          :selected="selected"
          :appliedFilters="filters"
          :filterNameProp="filterName"
          :selectedTargetProp="selectedTarget"
          :isFreqProp="isFreq"
          :isCapProp="isCap"
          :capProp="cap"
          :selectedFilterId="selectedFilterId"
          v-else-if="phase == 1"
          @phase="increment"
          @decrement="decrement"
          @applyFilter="applyFilter"
          @checked="checked"
          @selectedTarget="selectTarget"
          :title="title"
          @submitFilter="($event) => submitFilter($event)"
          :selectedfilterProps="selectedFilter"
          @clearSelectedFilter="clearSelectedFilter"
        />
        <ReviewRecipent
          :customAttribute="customAttribute"
          v-else-if="phase == 2"
          @phase="increment"
          @decrement="decrement"
          :selected="selected"
          :filters="filters"
          :isFreq="isFreq"
          :isCap="isCap"
          :cap="cap"
          @applyContact="applyContact"
          :selectedTarget="selectedTarget"
          :title="title"
        />
        <Summary
          v-else-if="phase == 3"
          :filters="filters"
          :filterName="filterName"
          @decrement="decrement"
          :selectedData="selected"
          @back="back"
          :selectedTarget="selectedTarget"
          :isFreq="isFreq"
          :title="title"
          :isCap="isCap"
          :cap="cap"
          :contacts="contacts"
          :duplicate="duplicate"
          @checkDuplicate="checkDuplicate"
          @setDuplicate="setDuplicate"
        />
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import SelectRecipent from "./SelectRecipent.vue";
import SelectFilter from "./SelectFilter.vue";
import ReviewRecipent from "./ReviewRecipent.vue";
import Summary from "./Summary.vue";
import api from "~/api";
export default defineComponent({
  name: "WidgetExport",
  mixins: [api],
  components: { SelectRecipent, SelectFilter, ReviewRecipent, Summary },
  data() {
    return {
      title: this.$t("ExportName"),
      phase: 0,
      selected: {
        contact_type_id: "" as number | string,
      },
      selectedTarget: "" as "Email" | "Whatsapp",
      isFreq: false,
      isCap: false,
      filters: [],
      filterName: "",
      selectedFilterId: "",
      cap: {
        enabled: false,
        maxTimes: 4,
        timeWindow: 4,
        unit: "days" as "days" | "weeks" | "months",
      },
      contacts: [],
      duplicate: false,
      recipient: [],
      customAttribute: {
        header: [],
        body: [],
        filter: [],
      },
      selectedPharmacyDbId: "" as string,
      selectedPharmacyDbName: "" as string,
      selectedFilter: {} as any,
    };
  },
  methods: {
    submitFilter(option: any) {
      this.selectedFilter = option;
      this.filterName = option.filter_name;
      this.selectedFilterId = option.id;

      // Also update frequency settings if provided
      if (typeof option.is_frequence !== "undefined") {
        this.isCap = option.is_frequence;
      }
      if (typeof option.is_apply_freq !== "undefined") {
        this.isFreq = option.is_apply_freq;
      }
      if (option.frequency_cap) {
        this.cap = { ...option.frequency_cap };
      }
    },
    clearSelectedFilter() {
      this.filterName = "";
      this.selectedFilterId = "";
      this.selectedFilter = {};
      // Note: We keep isCap, isFreq, and cap values as they may have been manually set in the filter tab
    },
    async setPhase(index: number) {
      // If going to phase 1 with Pharmacy Database (contact_type_id === 5), show modal first
      if (
        index === 1 &&
        this.selected.contact_type_id === 5 &&
        !this.selectedPharmacyDbId
      ) {
        // If pharmacy database is already selected in table, skip modal
        if (this.table.selectedPharmacyDb) {
          this.selectedPharmacyDbId = this.table.selectedPharmacyDb;
          // Continue with phase change
        } else {
          // Show modal to select pharmacy database
          try {
            const result = await this.$helper.showModal(
              "SelectPharmacyDatabase"
            );
            if (result && result.action === "submit" && result.data) {
              this.selectedPharmacyDbId = result.data.pharmacyId;
              this.selectedPharmacyDbName = result.data.pharmacyName;
              this.table.selectedPharmacyDb = result.data.pharmacyId;
              // Continue with the phase change after pharmacy is selected
            } else {
              // User cancelled, don't change phase
              return;
            }
          } catch (error) {
            // Modal was closed without selection
            return;
          }
        }
      }

      // If going back to phase 0 (SelectRecipient) when editing, preserve campaignId
      if (index === 0) {
        // Clear pharmacy database selection when going back to phase 0
        this.selectedPharmacyDbId = "";
        this.selectedPharmacyDbName = "";
        this.table.selectedPharmacyDb = null;

        const currentQuery = { ...this.$route.query };
        const newQuery: any = {};

        // Preserve necessary query params when editing
        if (currentQuery.exportId) {
          newQuery.exportId = currentQuery.exportId;
        }
        if (currentQuery.campaignId) {
          newQuery.campaignId = currentQuery.campaignId;
        }
        if (currentQuery.back) {
          newQuery.back = currentQuery.back;
        }
        if (currentQuery.id) {
          newQuery.id = currentQuery.id;
        }
        if (currentQuery.selected) {
          newQuery.selected = currentQuery.selected;
        }
        if (currentQuery.type) {
          newQuery.type = currentQuery.type;
        }

        this.$router.replace({ query: newQuery });

        // Only clear selected if we're not in editing mode
        if (!currentQuery.exportId) {
          this.selected = { contact_type_id: "" };
        }
      }
      // If going back to phase 1 (SelectFilter), fetch custom attributes again if needed
      if (
        index === 1 &&
        this.selected.contact_type_id &&
        !this.customAttribute.filter.length
      ) {
        const res = await this.fetchColumn(
          this.selected.contact_type_id as number
        );
        this.customAttribute = res;
      }
      this.phase = index;
    },
    checked(data = { isFreq: false, isCap: false }) {
      this.isFreq = data.isFreq;
      this.isCap = data.isCap;
    },
    applyContact(data) {
      this.contacts = data;
    },
    setDuplicate(val: boolean) {
      this.duplicate = val;
    },
    applyFilter(data) {
      if (data.filter) {
        this.filters = data.filter;
      }

      if (data.filter_name) {
        this.filterName = data.filter_name;
      }

      if (data.id) {
        this.selectedFilterId = data.id;
      }

      if (data.newsletter_channel) {
        this.selectedTarget = data.newsletter_channel;
      }

      if (typeof data.is_frequence !== "undefined") {
        this.isCap = data.is_frequence;
      }
      if (typeof data.is_apply_freq !== "undefined") {
        this.isFreq = data.is_apply_freq;
      }

      if (data.frequency_cap) {
        this.cap = data.frequency_cap;
      }
    },
    selectTarget(data: "Email" | "Whatsapp") {
      this.selectedTarget = data;
    },
    setTitle(title: string) {
      this.title = title;
    },
    async checkDuplicate() {
      const res = await this.sendRequest({
        method: "POST",
        url: this.route.email.check,
        body: {
          campaign_name: this.title,
          channel: this.selectedTarget == "Email" ? "email" : "whatsapp",
        },
      });

      if (res.status) {
        this.duplicate = false;
      } else {
        this.duplicate = true;
      }
    },
    async select(data: any) {
      if (this.duplicate) {
        return;
      }

      this.table.clearFilterIfNotPage(data?.value);

      const query: any = {};

      // Preserve existing back parameter or add new one

      query.back = data.value;

      //from wa campaign
      if (this.$route.query.wacamp) {
        query.wacamp = this.$route.query.wacamp;
      }

      // Preserve campaignId parameter if it exists
      if (this.$route.query.campaignId) {
        query.campaignId = this.$route.query.campaignId;
      }

      if (this.$route.query.exportId) {
        query.exportId = this.$route.query.exportId;
      }

      // Preserve id parameter if it exists
      if (this.$route.query.id) {
        query.id = this.$route.query.id;
      }

      // Preserve selected parameter if it exists
      if (this.$route.query.selected) {
        query.selected = this.$route.query.selected;
      }

      // Preserve type parameter if it exists
      if (this.$route.query.type) {
        query.type = this.$route.query.type;
      }

      this.$router.push({ query });

     

      this.selected = data;
      const res = await this.fetchColumn(
        this.selected.contact_type_id as number
      );

      this.table.selectedContactType = this.selected.contact_type_id as number;

      this.customAttribute = res;

      // If selecting Pharmacy Database (contact_type_id === 5), show modal before proceeding to phase 1
      if (this.selected.contact_type_id === 5) {
        // If pharmacy database is already selected in table, skip modal
        if (this.table.selectedPharmacyDb) {
          this.selectedPharmacyDbId = this.table.selectedPharmacyDb;
          this.phase++;
        } else {
          // Show modal to select pharmacy database
          try {
            const result = await this.$helper.showModal(
              "SelectPharmacyDatabase"
            );
            if (result && result.action === "submit" && result.data) {
              this.selectedPharmacyDbId = result.data.pharmacyId;
              this.selectedPharmacyDbName = result.data.pharmacyName;
              this.table.selectedPharmacyDb = result.data.pharmacyId;
              this.phase++;
            }
            // If cancelled, stay on phase 0
          } catch (error) {
            // Modal was closed without selection, stay on phase 0
            if (this.getDev()) {
              console.log("Pharmacy database selection cancelled");
            }
          }
        }
      } else {
        this.phase++;
      }
    },
    increment() {
      this.phase++;
    },
    decrement() {
      this.phase--;
    },
    back(step: number) {
      this.phase = step;
    },

    backMenu() {
      this.table.savedFilter = this.filters ?? [];
      const router = useRouter();
      router.back();
    },
    async fetchCampaignData(campaignId: string) {
      try {
        this.set();

        let res;
        if (this.$route.query.type == "b2b") {
          res = await this.sendRequest({
            method: "GET",
            url: this.route.history.get,
            params: { id: campaignId },
          });
        } else {
          res = await this.sendRequest({
            method: "GET",
            url: this.route.b2chistory.get,
            params: { id: campaignId },
          });
        }

        if (res.status && res.data) {
          const campaignData = res.data;

          // Parse and set the title
          this.title = campaignData.export_name || campaignData.name;

          // Parse and set selected recipient based on contact_type
          const recipient = this.recipient.find(
            (r) => r.key === campaignData.contact_type
          );
          if (recipient) {
            this.selected = recipient;
          }

          // Parse and set filters from applied_filters JSON string
          if (campaignData.applied_filters) {
            try {
              const parsedFilters = campaignData.applied_filters;
              // Unwrap reactive objects if they exist
              this.filters = parsedFilters.map((filter) => {
                if (filter._custom && filter._custom.value) {
                  return filter._custom.value;
                }
                return filter;
              });
            } catch (e) {
              if (this.getDev()) {
                console.log("Error parsing applied_filters:", e);
              }
            }
          }

          // Set filter name if exists
          if (campaignData.saved_filter_name) {
            this.filterName = campaignData.saved_filter_name;
          }

          // Parse export_to and set selectedTarget
          if (campaignData.export_to) {
            this.selectedTarget =
              campaignData.export_to === "WhatsApp" ? "Whatsapp" : "Email";
          }

          // Parse frequency settings
          if (typeof campaignData.is_frequence !== "undefined") {
            this.isCap = !!campaignData.is_frequence;
          }

          if (typeof campaignData.is_apply_freq !== "undefined") {
            this.isFreq = !!campaignData.is_apply_freq;
          }

          if (campaignData.frequency_cap) {
            this.cap = {
              enabled: !!campaignData.frequency_cap.enabled,
              maxTimes: campaignData.frequency_cap.maxTimes ?? 4,
              timeWindow: campaignData.frequency_cap.timeWindow ?? 4,
              unit: campaignData.frequency_cap.unit ?? "days",
            };
          }

          // Fetch custom attributes for the selected contact type
          if (this.selected.contact_type_id) {
            const customAttrRes = await this.fetchColumn(
              this.selected.contact_type_id as number
            );
            this.customAttribute = customAttrRes;
          }
        }
      } catch (e) {
        if (this.getDev()) {
          console.log("Error fetching campaign data:", e);
        }
      } finally {
        this.unset();
      }
    },
  },
  computed: {
    id() {
      return this.$route.query.id ?? "";
    },
  },
  async created() {
    this.recipient = [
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
      },
      {
        key: "community",
        value: "community",
        label: this.$t("Community"),
        icon: "b2b2",
        title: this.$t("export_B2C: Community"),
        route: this.route.community.contact.all,
        filter: this.route.b2cfilter.all + "?contact_type=community",
        history: this.route.b2chistory.save,
        contact_type_id: 4,
        type: "b2c",
      },
      {
        key: "pharmacy-database",
        value: "pharmacy_db",
        label: this.$t("Pharmacy Databases"),
        icon: "b2c",
        title: this.$t("export_B2C: Pharmacy"),
        route: this.route.pharmacyContact.contact.all,
        filter: this.route.b2cfilter.all,
        history: this.route.b2chistory.save,
        contact_type_id: 5,
        type: "b2c",
      },
    ];

    // Fetch campaign data if campaignId exists
    if (this.$route.query.exportId) {
      await this.fetchCampaignData(this.$route.query.exportId as string);
    }

    const filters = this.table.savedFilter.length > 0;
    if (filters && this.$route.query.back) {
      this.select(
        this.recipient.find((e) => e.value == this.$route.query.back)
      );
    }
  },
});
</script>
