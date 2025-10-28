<template>
  <div>
    <h2 class="text-xl font-semibold">{{ $t("Select Filter") }}</h2>
    <p class="text-sm text-gray-500 mb-4">
      {{
        $t("Content.ExportHistory.SelectFilter.2", { category: selected.label })
      }}
    </p>

    <div>
      <WidgetTabs
        v-model:activeTab="activeTab"
        :tabs="[
          {
            name: 'filter',
            label: $t('Filter'),
          },
          {
            name: 'saved',
            label: $t('Saved Filters'),
          },
        ]"
      />

      <div v-if="activeTab == 'filter'">
        <div>
          <FilterForm
            :selected="selected"
            :defaultForm="defaultForm"
            @applyFilter="applyFilter"
            :custom="
              customAttribute && customAttribute.filter
                ? customAttribute.filter
                : []
            "
          />
        </div>
      </div>
      <div v-else-if="activeTab == 'saved'">
        <p class="text-gray-700 text-[14px] py-2">
          {{ $t("Select saved Filter") }}
        </p>
        <WidgetSelectListTooltips
          v-model="selectedFilter"
          :list="list"
          empty-label="No Selected Filter"
          :selectAll="false"
          :isSearch="true"
          @fetch="fetchFilter"
          actionApply="submitFilter"
          @actionApply="($event) => $emit('submitFilter', $event)"
        />

        <div
          v-if="selectedFilter && selectedFilter.value"
          class="mt-6 p-5 border rounded-lg shadow-sm bg-gray-50 text-gray-800"
        >
          <div class="flex justify-between items-center">
            <div>
              <p class="font-semibold">{{ $t("Filter Name") }}:</p>
              <p class="mb-2">{{ selectedFilter.label }}</p>
            </div>
            <div>
              <Button variant="soft" @click="editSelectedFilter">
                <WidgetIcon icon="edit" class="mr-2" /> {{ $t("Edit") }}
              </Button>
            </div>
          </div>

          <div
            v-if="
              selectedFilter.applied_filters &&
              selectedFilter.applied_filters.length > 0
            "
          >
            <p class="font-semibold">{{ $t("Filter Details") }}:</p>
            <ul
              class="list-disc list-inside text-sm space-y-1"
              v-html="
                selectedFilter && selectedFilter.applied_filters
                  ? $helper.renderFiltersHtml(selectedFilter.applied_filters)
                  : '-'
              "
            ></ul>
          </div>

          <div class="mt-3" v-if="selectedFilter.newsletter_channel">
            <p class="font-semibold">{{ $t("Newsletter Channel :") }}</p>
            <p v-html="selectedFilter.newsletter_channel"></p>
          </div>

          <div v-if="selectedFilter.is_frequence" class="mt-3 text-sm">
            <span class="font-semibold text-[16px]">{{
              $t("Frequency Cap:")
            }}</span>
            <p
              v-if="selectedFilter.is_frequence && selectedFilter.frequency_cap"
            >
              {{ $t("Exclude contacts contacted more than") }}
              {{ selectedFilter.frequency_cap.maxTimes }}
              {{ $t("times in the past") }}
              {{ selectedFilter.frequency_cap.timeWindow }}
              {{ selectedFilter.frequency_cap.unit }}
              {{ $t("via the selected channel via the selected channel") }}
            </p>
            <p
              v-if="selectedFilter.is_frequence && selectedFilter.is_apply_freq"
            >
              {{
                $t(
                  "Apply Frequency Cap for all campaigns regardless of channel"
                )
              }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <WidgetLine class="my-8" />
    <div v-if="activeTab == 'filter'">
      <h3 class="text-md font-semibold mb-2">{{ $t("Newsletter Channel") }}</h3>
      <p class="text-sm text-gray-500 mb-4">
        {{ $t("Do you want to send your Newsletter via Email or WhatsApp?") }}
      </p>

      <div class="grid grid-cols-2 gap-4">
        <div
          v-if="shouldShowEmailOption()"
          @click="selectedTarget = 'Email'"
          class="cursor-pointer rounded-md p-4 flex items-center gap-4"
          :class="
            selectedTarget == 'Email'
              ? 'bg-gray-50  border border-green-500 justify-between'
              : 'border'
          "
        >
          <div>
            <div class="flex items-center">
              <WidgetIcon icon="email" />
              <span class="ml-2 text-sm font-medium">Email</span>
            </div>

            <span class="text-xs text-gray-500">{{
              $t("Will open the Newsletter creation with Brevo in a new tab.")
            }}</span>
          </div>
          <WidgetIcon
            v-if="selectedTarget == 'Email'"
            icon="mdiCheckCircle"
            class="text-green-500"
          />
        </div>

        <div
          v-if="shouldShowWhatsAppOption()"
          @click="selectedTarget = 'Whatsapp'"
          class="cursor-pointer rounded-md p-4 flex justify-between items-center gap-4"
          :class="
            selectedTarget == 'Whatsapp'
              ? 'bg-gray-50  border border-green-500 justify-between'
              : 'border'
          "
        >
          <div>
            <div class="flex items-center">
              <WidgetIcon icon="whatsappSvg" />
              <span class="text-sm font-medium ml-2">WhatsApp</span>
            </div>

            <span class="text-xs text-gray-500">{{
              $t("Send your Newsletter directly via the Data Hub.")
            }}</span>
          </div>
          <WidgetIcon
            v-if="selectedTarget == 'Whatsapp'"
            icon="mdiCheckCircle"
            class="text-green-500"
          />
        </div>
      </div>

      <WidgetLine class="my-8" />
      <FrequencyCap
        :enabled="cap.enabled"
        :maxTimes="cap.maxTimes"
        :timeWindow="cap.timeWindow"
        :unit="cap.unit"
        @applyCap="handleCapChange"
      />
      <WidgetInputCheck
        v-model="isCap"
        :disabled="!isFreq"
        :value="true"
        Class=" text-sm flex items-center  text-gray-700 cursor-pointer"
        title="Apply Frequency cap for all campaigns regardless of channel"
        subtitle="Tick this if you want to limit the number of times any campaigns can be sent to a user, regardless of the channel (non-channel-specific)"
      />
    </div>

    <div class="flex flex-row justify-between text-right mt-4">
      <Button variant="cancel" @click="$emit('decrement')">
        {{ $t("Back") }}
      </Button>
      <div class="flex gap-2">
        <Button @click="saveFilter" variant="primaryCancelNoBorder">
          {{ $t("Save Filter") }}
        </Button>
        <Button @click="next"> {{ $t("Continue") }} </Button>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import FrequencyCap from "./FrequencyCap.vue";
import FilterForm from "./FilterForm.vue";
import api from "~/api/index";
export default defineComponent({
  mixins: [api],
  components: { FrequencyCap, FilterForm },
  props: {
    selected: {
      type: Object,
    },
    title: {
      type: String,
    },
    customAttribute: {
      type: Object,
      default: {
        header: [],
        body: [],
        filter: [],
      },
    },
    appliedFilters: {
      type: Array,
      default: () => [],
    },
    filterNameProp: {
      type: String,
      default: "",
    },
    selectedTargetProp: {
      type: String,
      default: "Email",
    },
    isFreqProp: {
      type: Boolean,
      default: false,
    },
    isCapProp: {
      type: Boolean,
      default: false,
    },
    capProp: {
      type: Object,
      default: () => ({
        enabled: false,
        maxTimes: 4,
        timeWindow: 4,
        unit: "days",
      }),
    },
    selectedFilterId: {
      type: String,
      default: "",
    },
    selectedfilterProps: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      activeTab: "filter",
      forms: { selected: "" as string | number },
      list: [],
      isFreq: false,
      isCap: false,
      selectedTarget: "Email",
      cap: {
        enabled: false,
        maxTimes: 4,
        timeWindow: 4,
        unit: "days" as "days" | "weeks" | "months",
      },
      selectedFilter: {
        value: "",
        label: "",
        filter_name: "",
        id: "",
        contact_type_id: "",
        applied_filters: [],
        is_frequence: false,
        is_apply_freq: false,
        frequency_cap: {
          enabled: false,
          maxTimes: 4,
          timeWindow: 4,
          unit: "days" as "days" | "weeks" | "months",
        },
        newsletter_channel: "" as string,
      },
      applied_filters: [],
      defaultForm: [] as any[],
    };
  },
  methods: {
    unwrapReactiveValues(items: any): any {
      if (!items) return items;

      // Handle arrays
      if (Array.isArray(items)) {
        return items.map((item) => this.unwrapReactiveValues(item));
      }

      // Handle primitive types
      if (typeof items !== "object") {
        return items;
      }

      // Check if it's a reactive wrapper with _custom property
      if (items._custom && items._custom.value !== undefined) {
        return this.unwrapReactiveValues(items._custom.value);
      }

      // Handle regular objects - deep clone and unwrap recursively
      const unwrapped: any = {};
      for (const key in items) {
        unwrapped[key] = this.unwrapReactiveValues(items[key]);
      }

      return unwrapped;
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
    shouldShowEmailOption(): boolean {
      const permissions = this.getUserPermissions();
      return this.hasPermission(permissions["campaigns.email_campaign"]);
    },
    shouldShowWhatsAppOption(): boolean {
      const permissions = this.getUserPermissions();
      return this.hasPermission(permissions["campaigns.whatsapp_campaign"]);
    },
    setDefaultTarget() {
      // If current selectedTarget is not available due to permissions, select the first available option
      if (this.selectedTarget === "Email" && !this.shouldShowEmailOption()) {
        if (this.shouldShowWhatsAppOption()) {
          this.selectedTarget = "Whatsapp";
        }
      } else if (
        this.selectedTarget === "Whatsapp" &&
        !this.shouldShowWhatsAppOption()
      ) {
        if (this.shouldShowEmailOption()) {
          this.selectedTarget = "Email";
        }
      }
    },
    async fetch() {
      try {
        this.set();
        const res = await this.sendRequest({
          method: "GET",
          url:
            this.$route.query.selected == "b2b"
              ? this.route.filter.read
              : this.route.b2cfilter.read,
          params: { id: this.$route.query.id },
        });
        if (res.status) {
          this.activeTab = "saved";
          this.selectedFilter = {
            ...res.data,
            value: res.data.id,
            label: res.data.filter_name,
            is_frequence: !!res.data.is_frequence,
            is_apply_freq: !!res.data.is_apply_freq,
          };
          this.isFreq = !!res.data.is_frequence;
          this.isCap = !!res.data.is_apply_freq;

        }
      } catch (error) {
        if (this.getDev()) console.log(error);
      } finally {
        this.unset();
      }
    },
    handleCapChange(newFreq) {
      this.isFreq = newFreq.enabled ? true : false;
      // Emit the updated cap data to parent

      if (!this.isFreq) {
        this.isCap = false;
      }
      this.$emit("applyFilter", {
        filter: this.selectedFilter.label
          ? this.selectedFilter.applied_filters
          : this.applied_filters,
        filter_name: this.selectedFilter.label,
        newsletter_channel: this.selectedTarget,
        is_frequence: this.isFreq,
        is_apply_freq: this.isCap,
        frequency_cap: this.cap,
      });
    },
    applyFilter(data: any) {
      this.applied_filters = this.unwrapReactiveValues(data);
      this.$emit("applyFilter", {
        filter: this.unwrapReactiveValues(data),
        filter_name: this.selectedFilter.label,
        newsletter_channel: this.selectedTarget,
        is_frequence: this.isFreq,
        is_apply_freq: this.isCap,
        frequency_cap: this.cap,
      });
    },
    editSelectedFilter() {
      const sel: any = this.selectedFilter || {};

      // Store the applied filters - transfer to local state for editing
      if (
        Array.isArray(sel.applied_filters) &&
        sel.applied_filters.length > 0
      ) {
        this.applied_filters = this.unwrapReactiveValues(sel.applied_filters);
        this.defaultForm = this.unwrapReactiveValues(sel.applied_filters);
        this.table.savedFilter = this.unwrapReactiveValues(sel.applied_filters);
      }

      // Hydrate newsletter channel if present
      if (sel.newsletter_channel) {
        this.selectedTarget = sel.newsletter_channel;
      }

      // Hydrate frequency cap settings properly
      if (sel.frequency_cap) {
        this.cap = {
          enabled: !!sel.frequency_cap.enabled,
          maxTimes: sel.frequency_cap.maxTimes ?? this.cap.maxTimes,
          timeWindow: sel.frequency_cap.timeWindow ?? this.cap.timeWindow,
          unit: sel.frequency_cap.unit ?? this.cap.unit,
        };
      }

      // Hydrate frequency toggles - CORRECT MAPPING:
      // is_frequence -> isCap (frequency cap enabled)
      // is_apply_freq -> isFreq (apply freq for all campaigns regardless of channel)
      if (typeof sel.is_frequence !== "undefined") {
        this.isFreq = !!sel.is_frequence;
      }

      if (typeof sel.is_apply_freq !== "undefined") {
        this.isCap = !!sel.is_apply_freq;
      }

      // Clear the selected filter in parent when editing
      this.$emit("clearSelectedFilter");

      // Emit the checked state to parent
      this.$emit("checked", {
        isFreq: this.isFreq,
        isCap: this.isCap,
      });

      // Emit the filter data to parent including frequency settings
      this.$emit("applyFilter", {
        filter: this.applied_filters,
        filter_name: "",
        newsletter_channel: this.selectedTarget,
        is_frequence: this.isFreq,
        is_apply_freq: this.isCap,
        frequency_cap: this.cap,
      });

      // Emit selected target
      this.$emit("selectedTarget", this.selectedTarget);

      // Clear the local selected filter object
      this.selectedFilter = {
        value: "",
        label: "",
        filter_name: "",
        id: "",
        contact_type_id: "",
        applied_filters: [],
        is_frequence: false,
        is_apply_freq: false,
        frequency_cap: {
          enabled: false,
          maxTimes: 4,
          timeWindow: 4,
          unit: "days" as "days" | "weeks" | "months",
        },
        newsletter_channel: "" as string,
      };

      // Switch to Filter tab for editing
      this.activeTab = "filter";
    },
    async next() {
      try {
        this.set();
        this.$emit("checked", {
          isFreq: this.isFreq,
          isCap: this.isCap,
        });
        this.$emit("selectedTarget", this.selectedTarget);

        if (this.applied_filters.length == 0) {
          if (this.selectedFilter.applied_filters.length >= 1) {
            this.applied_filters = this.selectedFilter.applied_filters;
          }
        }

        this.table.savedFilter = this.unwrapReactiveValues(
          this.applied_filters
        );

        this.$emit("phase");
      } catch (e) {
        if (this.getDev()) {
          console.error(e);
        }
      } finally {
        this.unset();
      }
    },
    async saveFilter() {
      const result = await this.$helper.showModal("SaveNewFilter");

      if (result.action == "submit") {
        try {
          this.set();
          const res = await this.sendRequest({
            method: "POST",
            url: this.route.filter.save,
            body: {
              contact_type: this.selected.key,
              filter_name: result.data.name,
              applied_filters: this.applied_filters,
              amount_of_contacts: 0,
              newsletter_channel: this.selectedTarget,
              is_frequence: this.isFreq,
              is_apply_freq: this.isCap,
              frequency_cap: this.cap,
            },
          });
          if (res.status) {
            await this.fetchFilter();
          }
        } catch (e) {
          if (this.getDev()) {
            console.log(e);
          }
        } finally {
          this.unset();
        }
      }
    },
    renderFiltersHtml(applied_filters: any[]): string {
      let listFiltersHtml = "";

      for (const item of applied_filters) {
        const includeText = item.include ? "Include" : "Exclude";
        const itemsText = Array.isArray(item.items)
          ? item.items.map((i: any) => this.$t(i)).join(", ")
          : "";
        const line = `<li>${this.$t(includeText)}: ${this.$t(item.text)}: ${itemsText}</li>`;

        if (item.type === "list") {
          listFiltersHtml += line;
        }
      }

      return listFiltersHtml;
    },
    async fetchFilter(query: string = "") {
      try {
        const res = await this.sendRequest({
          method: "GET",
          url: this.selected.filter + "&search=" + query,
        });
        if (res.status) {
          this.list = [];
          for (const item of res.data.data) {
            this.list.push({
              value: item.id,
              label: item.filter_name,
              filter_name: item.filter_name,
              id: item.id,
              contact_type_id: item.contact_type_id,
              applied_filters: item.applied_filters,
              ...item,
            });
          }
        }
      } catch (e) {
        if (this.getDev()) {
          console.log(e);
        }
      }
    },
  },
  async created() {
    // Check if selectedfilterProps is provided and handle contact_type_id matching
    if (
      this.selectedfilterProps &&
      (this.selectedfilterProps.id || this.selectedfilterProps.filter_name)
    ) {
      const filterContactTypeId = this.selectedfilterProps.contact_type_id;
      const currentContactTypeId = this.selected?.contact_type_id;

      // If contact_type_id matches, use the saved filter
      if (
        filterContactTypeId &&
        currentContactTypeId &&
        filterContactTypeId === currentContactTypeId
      ) {
        // Fetch the filter list first
        await this.fetchFilter();

        // Set active tab to 'saved'
        this.activeTab = "saved";

        // Populate selectedFilter with the prop data
        this.selectedFilter = {
          value:
            this.selectedfilterProps.id || this.selectedfilterProps.value || "",
          label:
            this.selectedfilterProps.filter_name ||
            this.selectedfilterProps.label ||
            "",
          filter_name: this.selectedfilterProps.filter_name || "",
          id: this.selectedfilterProps.id || "",
          contact_type_id: this.selectedfilterProps.contact_type_id || "",
          applied_filters: this.selectedfilterProps.applied_filters || [],
          is_frequence: this.selectedfilterProps.is_frequence || false,
          is_apply_freq: this.selectedfilterProps.is_apply_freq || false,
          frequency_cap: this.selectedfilterProps.frequency_cap || {
            enabled: false,
            maxTimes: 4,
            timeWindow: 4,
            unit: "days",
          },
          newsletter_channel: this.selectedfilterProps.newsletter_channel || "",
        };

        // Also restore other settings from the filter
        if (
          this.selectedfilterProps.applied_filters &&
          this.selectedfilterProps.applied_filters.length > 0
        ) {
          this.applied_filters = [...this.selectedfilterProps.applied_filters];
          this.defaultForm = [...this.selectedfilterProps.applied_filters];
        }

        if (this.selectedfilterProps.newsletter_channel) {
          this.selectedTarget = this.selectedfilterProps.newsletter_channel;
        }

        if (typeof this.selectedfilterProps.is_frequence !== "undefined") {
          this.isFreq = !!this.selectedfilterProps.is_frequence;
        }

        if (typeof this.selectedfilterProps.is_apply_freq !== "undefined") {
          this.isCap = !!this.selectedfilterProps.is_apply_freq;
        }

        if (this.selectedfilterProps.frequency_cap) {
          this.cap = {
            enabled: !!this.selectedfilterProps.frequency_cap.enabled,
            maxTimes: this.selectedfilterProps.frequency_cap.maxTimes ?? 4,
            timeWindow: this.selectedfilterProps.frequency_cap.timeWindow ?? 4,
            unit: this.selectedfilterProps.frequency_cap.unit ?? "days",
          };
        }

        // Skip the rest of restoration since we've handled it above
        if (this.$route.query.channel && this.$route.query.channel != "") {
          this.selectedTarget = this.$route.query.channel as string;
        }
        this.setDefaultTarget();
        return;
      } else if (
        filterContactTypeId &&
        currentContactTypeId &&
        filterContactTypeId !== currentContactTypeId
      ) {
        // Contact type doesn't match, stay on 'filter' tab and don't use saved filter
        this.activeTab = "filter";
      }
    }

    // Restore state from parent props when navigating back
    if (this.appliedFilters && this.appliedFilters.length > 0) {
      this.applied_filters = [...this.appliedFilters];
      this.defaultForm = [...this.appliedFilters];
    }
    if (this.filterNameProp) {
      this.selectedFilter.label = this.filterNameProp;
      this.selectedFilter.filter_name = this.filterNameProp;
    }
    if (this.selectedTargetProp) {
      this.selectedTarget = this.selectedTargetProp;
    }
    if (typeof this.isFreqProp !== "undefined") {
      this.isFreq = this.isFreqProp;
    }
    if (typeof this.isCapProp !== "undefined") {
      this.isCap = this.isCapProp;
    }
    if (this.capProp) {
      this.cap = {
        enabled: this.capProp.enabled ?? this.cap.enabled,
        maxTimes: this.capProp.maxTimes ?? this.cap.maxTimes,
        timeWindow: this.capProp.timeWindow ?? this.cap.timeWindow,
        unit: this.capProp.unit ?? this.cap.unit,
      };
    }

    await this.fetchFilter();

    // Set active tab to 'saved' if selectedFilterId exists
    if (this.selectedFilterId) {
      this.activeTab = "saved";
      const matchingFilter = this.list.find(
        (filter: any) => filter.id === this.selectedFilterId
      );
      if (matchingFilter) {
        this.selectedFilter = { ...matchingFilter };
      }
    }

    if (
      this.selectedFilter &&
      this.selectedFilter.contact_type_id &&
      this.selected &&
      this.selected.contact_type_id &&
      this.selectedFilter.contact_type_id !== this.selected.contact_type_id
    ) {
      // Clear selected filter
      this.selectedFilter = {
        value: "",
        label: "",
        filter_name: "",
        id: "",
        contact_type_id: "",
        applied_filters: [],
        is_frequence: false,
        is_apply_freq: false,
        frequency_cap: {
          enabled: false,
          maxTimes: 4,
          timeWindow: 4,
          unit: "days",
        },
        newsletter_channel: "",
      };

      // Reset forms
      this.applied_filters = [];
      this.defaultForm = [];

      // Switch to "filter" tab
      this.activeTab = "filter";
    }

    if (this.$route.query.id) {
      await this.fetch();
    }

    if (this.$route.query.channel && this.$route.query.channel != "") {
      this.selectedTarget = this.$route.query.channel as string;
    }

    // Set default target based on available permissions
    this.setDefaultTarget();
  },
  watch: {
    activeTab(newVal) {
      // When switching to filter tab, populate it with selected filter data if exists
      if (
        newVal === "filter" &&
        this.selectedFilter &&
        this.selectedFilter.id
      ) {
        if (
          Array.isArray(this.selectedFilter.applied_filters) &&
          this.selectedFilter.applied_filters.length > 0
        ) {
          this.defaultForm = this.selectedFilter.applied_filters;
          this.applied_filters = this.selectedFilter.applied_filters;
        }

        if (this.selectedFilter.newsletter_channel) {
          this.selectedTarget = this.selectedFilter.newsletter_channel;
        }

        if (typeof this.selectedFilter.is_frequence !== "undefined") {
          this.isFreq = !!this.selectedFilter.is_frequence;
        }
        if (typeof this.selectedFilter.is_apply_freq !== "undefined") {
          this.isCap = !!this.selectedFilter.is_apply_freq;
        }

        if (this.selectedFilter.frequency_cap) {
          this.cap = {
            enabled: !!this.selectedFilter.frequency_cap.enabled,
            maxTimes:
              this.selectedFilter.frequency_cap.maxTimes ?? this.cap.maxTimes,
            timeWindow:
              this.selectedFilter.frequency_cap.timeWindow ??
              this.cap.timeWindow,
            unit: this.selectedFilter.frequency_cap.unit ?? this.cap.unit,
          };
          this.isFreq = !!this.selectedFilter.frequency_cap.enabled;
        }
      }
    },
    selectedFilter: {
      deep: true,
      handler(newVal) {
        if (
          newVal &&
          Array.isArray(newVal.applied_filters) &&
          newVal.applied_filters.length > 0
        ) {
          this.applied_filters = [...newVal.applied_filters];
          this.defaultForm = [...newVal.applied_filters];
          if (newVal.newsletter_channel) {
            this.selectedTarget = newVal.newsletter_channel;
            this.$emit("selectedTarget", this.selectedTarget); // notify parent
          }

          // ✅ Emit the filter data upward
          this.$emit("applyFilter", {
            filter: this.unwrapReactiveValues(newVal.applied_filters),
            filter_name: newVal.label || newVal.filter_name,
            newsletter_channel:
              newVal.newsletter_channel || this.selectedTarget,
            is_frequence: newVal.is_frequence || this.isFreq,
            is_apply_freq: newVal.is_apply_freq || this.isCap,
            frequency_cap: newVal.frequency_cap || this.cap,
          });
        }
      },
    },
  },
});
</script>
