<template>
  <div>
    <h2 class="text-xl font-semibold mb-4">{{ $t("Review Recipient") }}</h2>

    <div class="card p-0">
      <div class="flex pl-3 pt-3 items-center">
        <span class="text-sm font-bold mr-4"
          >{{ totalContact }} {{ $t("contacts") }}</span
        >
        <WidgetSearchBar
          :searchPlaceholder="
            selected.search ? $t(selected.search) : $t('Search')
          "
          class="w-[600px]"
          v-model="search"
        />
      </div>
      <WidgetTable
        :list="list"
        :format="getTable"
        :isPaging="true"
        empty="search"
        :title_table="'Contacts'"
        :endId="'Contacts Pagination'"
        :isSearch="false"
        @fetch="fetch"
        @update:format="handleSortUpdate"
      />
    </div>

    <div class="flex flex-row justify-between text-right mt-4">
      <Button variant="cancel" @click="$emit('decrement')">
        {{ $t("Back") }}
      </Button>
      <Button :disabled="totalContact == 0" @click="next">
        <!-- <Button @click="next"> -->
        {{ $t("Continue") }}
      </Button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import { useTable } from "~/store";
import api from "~/api/index";
import type { body } from "~/model/body";
export default defineComponent({
  mixins: [api],
  props: {
    selected: {
      type: Object,
    },
    selectedTarget: {
      type: String as PropType<"Email" | "Whatsapp">,
    },
    title: {
      type: String,
    },
    filters: {
      type: Array,
    },
    isFreq: {
      type: Boolean,
    },
    isCap: {
      type: Boolean,
    },
    cap: { type: Object, default: {} },
    customAttribute: {
      type: Object,
      default: {
        header: [],
        body: [],
      },
    },
  },
  setup() {
    const tableData = useTable();
    return { tableData };
  },
  data() {
    return {
      list: [],
      search: "",
      debounceCounter: 0 as number,
      allContact: [],
      totalContact: 0,
      pagination: {
        total: 1,
        per_page: 10,
        current_page: 1,
        last_page: 1,
        from: 1,
        to: 1,
      },
    };
  },
  watch: {
    search() {
      this.debounceCounter++;
      const current = this.debounceCounter;

      setTimeout(() => {
        if (this.debounceCounter === current) {
          this.fetch();
        }
      }, 1000);
    },
  },
  computed: {
    campaignId() {
      return this.$route.query.campaignId;
    },
    getTable() {
      const selectedValue = this.selected?.value || this.$route.query.back;
      let format;
      if (selectedValue == "pharmacy_db") {
        format = this.tableData.formatLib["pharmacyContact"];
      } else {
        format = this.tableData.formatLib[selectedValue];
      }

      // Merge customAttribute if provided
      if (format && this.customAttribute) {
        return {
          ...format,
          header: [
            ...(format.header || []),
            ...(this.customAttribute.header || []),
          ],
          body: [...(format.body || []), ...(this.customAttribute.body || [])],
        };
      }

      return format;
    },
  },
  methods: {
    async next() {
      try {
        this.$emit("phase");
        this.$emit("applyContact", this.allContact);
      } catch (e) {
        if (this.getDev()) {
          console.log(e);
        }
      }
    },
    handleSortUpdate({ i, model, sort }) {
      this.getTable.header = this.getTable.header.map((col, idx) => {
        if (idx === i) {
          return { ...col, sort };
        }
        return { ...col, sort: "all" };
      });
    },
    async fetch(data = { page: 1, per_page: 10 }) {
      try {
        const { page, per_page } = data;
        const payload = {
          method: "GET",
          url: this.selected.route,
          query: {
            applied_filters: this.filters,
          },
        } as any;
        const header = this.$helper.getSortedHeaders(this.getTable.header, ".");

        if (header.length > 0) {
          payload.query.sort = header;
        }

        payload.query.start = per_page * (page - 1);
        payload.query.length = per_page;

        if (this.search != "") {
          payload.query.search = this.search;
        }

        if (this.isCap) {
          payload.query.is_frequence = true;
          payload.query.frequency_cap = this.cap;
        }

        if (this.isFreq) {
          payload.query.is_apply_freq = true;
        }

        if (this.selectedTarget) {
          payload.query.newsletter_channel = this.selectedTarget;
        }

        if (
          this.table.selectedPharmacyDb &&
          this.selected.contact_type_id == 5
        ) {
          payload.query.contact_parent_id = this.table.selectedPharmacyDb;
        }

        const res = await this.sendRequest(payload as body);
        if (res.status) {
          this.list = res.data.data.map((e) => {
            return {
              ...e,
              phone_no: this.$helper.formatPhone(e),
            };
          });
          this.tableData.totalPage = res.data.recordsFiltered;
          this.tableData.currentPage = page;
          this.tableData.perPage = per_page;

          const query = {
            per_page: res.data.recordsFiltered,
            applied_filters: this.filters,
          } as any;

          if (this.isCap) query.is_frequence = this.isCap;
          if (this.isFreq) query.is_apply_freq = this.isFreq;
          if (this.selectedTarget) query.newsletter_channel = this.selectedTarget;
          if (this.cap && this.isCap) query.frequency_cap = this.cap;
          if (
            this.table.selectedPharmacyDb &&
            this.selected.contact_type_id == 5
          ) {
            query.contact_parent_id = this.table.selectedPharmacyDb;
          }

          const resContact = await this.sendRequest({
            method: "GET",
            url: this.selected.route,
            query,
          });
          this.allContact = resContact.data.data;
          this.totalContact = res.data.recordsFiltered ?? 0;
        }
      } catch (e) {
        if (this.getDev()) {
          console.log(e);
        }
      }
    },
  },
  async created() {
    await this.fetch();
  },
});
</script>
