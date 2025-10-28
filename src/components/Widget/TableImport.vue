<template>
  <div class="rounded-xl shadow">
    <table class="min-w-full">
      <thead class="h-12 text-sm text-white bg-primary">
        <tr>
          <th
            v-for="(col, i) in format.header"
            :key="col.name"
            class="px-4 py-2 font-semibold text-left cursor-pointer text-md whitespace-nowrap"
          >
            <div class="flex items-center justify-between w-full gap-2">
              <div>
                <span>{{
                  $t(col.name == "Number" ? `table_${col.name}` : col.name)
                }}</span>
                <p
                  v-if="col.sub"
                  :class="col.subClass ? col.subClass : 'text-gray-400'"
                >
                  {{ $t(col.sub) }}
                </p>
              </div>
            </div>
          </th>
        </tr>
      </thead>
      <tbody
        tbody
        class="bg-white border border-t border-gray-200 divide-y divide-gray-200"
      >
        <tr v-if="list.length == 0">
          <td
            class="px-4 py-3 text-sm text-center text-gray-800"
            colspan="100%"
          >
            {{ $t("No data") }}
          </td>
        </tr>
        <tr
          v-for="(item, index) in list"
          :key="index"
          class="hover:bg-gray-100"
        >
          <td
            v-for="col in format.body"
            :key="col.model"
            class="px-4 py-3 text-sm text-gray-800"
            :class="col.class"
          >
            <div v-if="col.type == 'html'">
              <div
                v-html="
                  item.prefix
                    ? withPrefixBlock(item.forms.lang, ' ' + item[col.model])
                    : item[col.model]
                "
                :class="col.class"
              ></div>
              <!-- Prefix Selector for Phone Numbers -->
            </div>
            <div v-else-if="col.type == 'custom'" :class="col.class">
              <div v-if="item.isForm" class="flex items-start gap-3">
                <div class="flex-1 space-y-3">
                  <!-- Type Selection Dropdown -->

                  <div class="relative">
                    <WidgetSelectListForm
                      v-model="item.forms.value"
                      :list="col.option"
                      display="label"
                      value="value"
                      :empty-label="$t('Choose')"
                      :class="{
                        'ring-1 ring-red-500':
                          !item.forms.value && item.forms.showError,
                      }"
                    />
                    <p
                      v-if="!item.forms.value && item.forms.showError"
                      class="text-red-500 text-xs mt-1"
                    >
                      {{ $t("This field is required") }}
                    </p>
                  </div>

                  <!-- Label Input -->
                  <div class="relative">
                    <input
                      v-model="item.forms.label"
                      type="text"
                      :placeholder="$t('Type Label')"
                      @input="
                        item.forms.columnExistsError = false;
                        item.forms.createError = false;
                      "
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      :class="{
                        'border-red-500':
                          (!item.forms.label && item.forms.showError) ||
                          item.forms.columnExistsError ||
                          item.forms.createError,
                      }"
                    />
                    <p
                      v-if="!item.forms.label && item.forms.showError"
                      class="text-red-500 text-xs mt-1"
                    >
                      {{ $t("This field is required") }}
                    </p>
                    <p
                      v-if="item.forms.columnExistsError"
                      class="text-red-500 text-xs mt-1"
                    >
                      {{
                        $t(
                          "This custom field already exists. Please choose a different name."
                        )
                      }}
                    </p>
                    <p
                      v-if="item.forms.createError"
                      class="text-red-500 text-xs mt-1"
                    >
                      {{
                        $t("Failed to create custom field. Please try again.")
                      }}
                    </p>
                  </div>

                  <!-- Country Code Prefix Selector for Phone Number -->
                  <div
                    v-if="
                      item.forms.value === 'phone number' ||
                      item.forms.value === 'Phone Number'
                    "
                    class="relative"
                  >
                    <button
                      type="button"
                      @click="toggleFormPrefixDropdown(item)"
                      class="inline-flex items-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 outline-none w-full justify-between"
                    >
                      <span v-if="item.forms.lang">
                        <span
                          >{{
                            lang.find((l) => l.code === item.forms.lang)?.country
                          }}:
                        </span>
                        <span class="text-gray-500">{{ item.forms.lang }}</span>
                      </span>
                      <span v-else class="text-gray-400">{{
                        $t("Select Country")
                      }}</span>

                      <WidgetIcon
                        :icon="
                          item.forms.prefixOpen ? 'chevronup' : 'chevrondown'
                        "
                      />
                    </button>

                    <div
                      v-if="item.forms.prefixOpen"
                      :ref="
                        (el) => {
                          if (el)
                            formPrefixDropdownRefs[list.indexOf(item)] =
                              el as HTMLElement;
                        }
                      "
                      class="absolute z-10 w-full mt-1 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg max-h-60"
                    >
                      <div class="relative w-full p-2">
                        <input
                          type="text"
                          v-model="formSearchQuery"
                          :placeholder="$t('Search')"
                          class="w-full px-3 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div
                        v-for="langItem in filteredFormLang"
                        :key="langItem.code"
                        @click="selectFormPrefixAndClose(item, langItem.code)"
                        class="px-4 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        :class="
                          item.forms.lang === langItem.code
                            ? 'bg-accent text-accent-foreground'
                            : ''
                        "
                      >
                        {{ langItem.country }} ({{ langItem.code }})
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-col gap-2 pt-1">
                  <button
                    @click="handleCreate(item, index)"
                    type="button"
                    class="px-4 py-2 text-sm font-medium text-white bg-[#AD5160] rounded-md hover:bg-[#8d4150] transition-colors whitespace-nowrap"
                  >
                    {{ $t("Create") }}
                  </button>
                  <button
                    @click="$emit('changeType', { index })"
                    type="button"
                    class="px-4 py-2 text-sm font-medium text-[#AD5160] hover:text-[#8d4150] transition-colors whitespace-nowrap"
                  >
                    {{ $t("Cancel") }}
                  </button>
                </div>
              </div>
              <div v-else class="relative overflow-visible">
                <button
                  @click="toggleCustomDropdown(item, col)"
                  class="inline-flex items-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 outline-none w-full justify-between"
                  :class="{
                    'ring-1 ring-red-500': item.isDuplicate,
                  }"
                  type="button"
                >
                  <span
                    v-if="item[col.model] && item[col.model].includes(' - ')"
                  >
                    {{
                      item[$t(col.model)].substring(
                        0,
                        item[$t(col.model)].lastIndexOf(" - ")
                      )
                    }}
                    <span class="text-gray-500">
                      -
                      {{
                        item[$t(col.model)].substring(
                          item[$t(col.model)].lastIndexOf(" - ") + 3
                        )
                      }}
                    </span>
                  </span>
                  <span v-else>
                    {{ $t(item[col.model]) }}
                  </span>
                  <WidgetIcon
                    :icon="item[col.open] ? 'chevronup' : 'chevrondown'"
                  />
                </button>
                <div
                  v-if="
                    item.forms.type == 'phone number' ||
                    item.forms.type == 'Phone Number'
                  "
                  class="relative inline-block w-full mt-2"
                >
                  <!-- Trigger button -->
                  <button
                    type="button"
                    @click="togglePrefixDropdown(item)"
                    class="inline-flex items-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 outline-none w-full justify-between"
                  >
                    <!-- Selected value -->
                    <span v-if="item.forms.lang">
                      <span
                        >{{
                          lang.find((l) => l.code === item.forms.lang)?.country
                        }}:
                      </span>
                      <span class="text-gray-500">{{ item.forms.lang }}</span>
                    </span>
                    <span v-else class="text-gray-400">{{
                      $t("Select Country")
                    }}</span>

                    <WidgetIcon
                      :icon="item.forms.open ? 'chevronup' : 'chevrondown'"
                    />
                  </button>

                  <!-- Dropdown menu -->
                  <div
                    v-if="item.forms.open"
                    :ref="
                      (el) => {
                        if (el)
                          prefixDropdownRefs[list.indexOf(item)] =
                            el as HTMLElement;
                      }
                    "
                    class="absolute z-10 w-full mt-1 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg max-h-60"
                  >
                    <div class="relative w-full p-2">
                      <input
                        type="text"
                        v-model="searchQuery"
                        :placeholder="$t('Search')"
                        class="w-full px-3 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div
                      v-for="langItem in filteredLang"
                      :key="langItem.code"
                      @click="selectPrefixAndClose(item, langItem.code)"
                      class="px-4 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
                      :class="
                        item.forms.lang === langItem.code
                          ? 'bg-accent text-accent-foreground'
                          : ''
                      "
                    >
                      {{ langItem.country }} ({{ langItem.code }})
                    </div>
                  </div>
                </div>

                <div
                  v-if="item[col.open]"
                  :ref="
                    (el) => {
                      if (el)
                        customDropdownRefs[getIndex(item, col)] =
                          el as HTMLElement;
                    }
                  "
                  class="absolute left-0 z-10 p-2 mt-2 bg-white border border-gray-200 rounded-md shadow-lg top-full w-max"
                >
                  <WidgetFilterCustom
                    @apply="handleApply(index, col, $event, item)"
                    :isSearch="true"
                    :searchPlacholder="$t('Search')"
                    :list="col.list"
                    @changeType="handleChangeType(index, item, col)"
                  />
                </div>
              </div>
            </div>
            <span :class="col.rowclass" v-else>
              {{ item[col.model] ?? "-" }}</span
            >
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import api from "~/api";

export default defineComponent({
  name: "WidgetTableImport",
  mixins: [api],
  setup() {
    // Create refs for dropdown elements
    const customDropdownRefs = ref<(HTMLElement | null)[]>([]);
    const prefixDropdownRefs = ref<(HTMLElement | null)[]>([]);
    const formPrefixDropdownRefs = ref<(HTMLElement | null)[]>([]);

    return {
      customDropdownRefs,
      prefixDropdownRefs,
      formPrefixDropdownRefs,
    };
  },
  props: {
    format: {
      type: Object,
      required: true,
    },
    list: {
      type: Array as () => any[],
      default: () => [],
    },
    contactType: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      searchQuery: "",
      formSearchQuery: "",
      lang: [],
      isValid: false,
    };
  },
  async mounted() {
    try {
      const response = await fetch("/countries.json");
      const countries = await response.json();
      this.lang = countries.map((country: any) => ({
        country: this.$i18n.locale === "de" ? country.label_de : country.label,
        code: `+${country.value}`,
      }));
    } catch (error) {
      console.error("Failed to load country data:", error);
      this.lang = [
        {
          country: "German",
          code: "+49",
        },
        {
          country: "French",
          code: "+33",
        },
        {
          country: "UK",
          code: "+44",
        },
      ];
    }
  },
  computed: {
    filteredLang() {
      if (!this.searchQuery) {
        return this.lang;
      }
      const query = this.searchQuery.toLowerCase();
      return this.lang.filter(
        (item) =>
          item.country.toLowerCase().includes(query) ||
          item.code.includes(query)
      );
    },
    filteredFormLang() {
      if (!this.formSearchQuery) {
        return this.lang;
      }
      const query = this.formSearchQuery.toLowerCase();
      return this.lang.filter(
        (item) =>
          item.country.toLowerCase().includes(query) ||
          item.code.includes(query)
      );
    },
  },
  methods: {
    handleApply(index: number, col: any, event: any, item: any) {
      this.$emit(col.action, {
        index,
        model: col.model,
        val: event,
        item,
      });
      item[col.open] = false;
    },
    handleChangeType(index: number, item: any, col: any) {
      this.$emit("changeType", { index });
      item[col.open] = false;
    },
    selectPrefixAndClose(item: any, code: string) {
      item.forms.lang = code;
      item.forms.open = false;
      this.searchQuery = ""; // Clear search when closing
    },
    selectFormPrefixAndClose(item: any, code: string) {
      item.forms.lang = code;
      item.forms.prefixOpen = false;
      this.formSearchQuery = ""; // Clear search when closing
    },
    togglePrefixDropdown(item: any) {
      // Toggle the dropdown
      item.forms.open = !item.forms.open;

      if (item.forms.open) {
        // Clear search query when opening
        this.searchQuery = "";

        // Add click outside listener for this specific dropdown
        this.$nextTick(() => {
          const index = this.list.indexOf(item);
          const dropdownElement = this.prefixDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              const target = event.target as Node;
              // Check if click is outside the dropdown
              if (!dropdownElement.contains(target)) {
                item.forms.open = false;
                this.searchQuery = ""; // Clear search when closing
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      } else {
        // Clear search query when closing
        this.searchQuery = "";
      }
    },
    toggleFormPrefixDropdown(item: any) {
      // Toggle the dropdown
      item.forms.prefixOpen = !item.forms.prefixOpen;

      if (item.forms.prefixOpen) {
        // Clear search query when opening
        this.formSearchQuery = "";

        // Add click outside listener for this specific dropdown
        this.$nextTick(() => {
          const index = this.list.indexOf(item);
          const dropdownElement = this.formPrefixDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              const target = event.target as Node;
              // Check if click is outside the dropdown
              if (!dropdownElement.contains(target)) {
                item.forms.prefixOpen = false;
                this.formSearchQuery = ""; // Clear search when closing
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      } else {
        // Clear search query when closing
        this.formSearchQuery = "";
      }
    },
    async handleCreate(item: any, index: number) {
      // Validate form fields
      if (!item.forms.value || !item.forms.label) {
        item.forms.showError = true;
        this.$forceUpdate();
        return;
      }

      // Reset all error states
      item.forms.showError = false;
      item.forms.columnExistsError = false;
      item.forms.createError = false;

      const newType = item.forms.value;
      const newLabel = item.forms.label;

      console.log("newType", newType);
      console.log("newLabel", newLabel);

      try {
        this.set();

        // Check if column already exists
        const checkRes = await this.sendRequest({
          method: "GET",
          url: this.route.import.checkColumn
            .replace(":type", this.contactType.toString())
            .replace(":column", encodeURIComponent(newLabel)),
        });

        if (checkRes.status) {
          // Column already exists - show error below input
          item.forms.columnExistsError = true;
          this.$forceUpdate();
          this.unset();
          return;
        }

        // Create custom field
        const fieldName = newLabel
          .trim()
          .replace(/[^a-zA-Z0-9_]/g, "_")
          .replace(/^[0-9]/, "_$&");
        const createRes = await this.sendRequest({
          method: "POST",
          url: this.route.import.addCustom.replace(":type", this.contactType),
          body: {
            field_name: fieldName,
            display_name: newLabel,
            field_type: newType,
          },
        });

        if (!createRes.status) {
          // Failed to create - show error below input
          item.forms.createError = true;
          this.$forceUpdate();
          this.unset();
          return;
        }

        // Success - show success toast and emit the submitType event
        this.$helper.showToast(
          this.$t("Custom field created successfully!"),
          "success"
        );

        this.$emit("submitType", {
          index,
          value: item.forms,
          field_name: fieldName,
          display_name: newLabel,
          field_type: newType,
        });
      } catch (err) {
        if (this.getDev()) console.log(err);
        // Show generic error below input
        item.forms.createError = true;
        this.$forceUpdate();
      } finally {
        this.unset();
      }
    },
    withPrefixBlock(code: string, html: string) {
      // original
      const original = html;

      // prefixed (+49 added, with space after code)
      const prefixed = html.replaceAll("<p>", "<p>" + (code ?? "") + " ");

      // return combined block
      return `
      <div class="flex flex-row items-center gap-4">
        <div>${original}</div>
        <div style="text-align:center; font-weight:bold;">→</div>
        <div class="text-gray-500">${prefixed}</div>
      </div>
  `;
    },
    toggleCustomDropdown(item: any, col: any) {
      // Toggle the dropdown
      item[col.open] = !item[col.open];

      if (item[col.open]) {
        // Add click outside listener for this specific dropdown
        this.$nextTick(() => {
          const index = this.getIndex(item, col);
          const dropdownElement = this.customDropdownRefs[index];
          if (dropdownElement) {
            const handler = (event: MouseEvent) => {
              if (!dropdownElement.contains(event.target as Node)) {
                item[col.open] = false;
                document.removeEventListener("mousedown", handler);
              }
            };
            document.addEventListener("mousedown", handler);
          }
        });
      }
    },
    getIndex(item: any, col: any) {
      // Create a unique index based on item and column
      const itemIndex = this.list.indexOf(item);
      const colIndex = this.format.body.indexOf(col);
      return itemIndex * this.format.body.length + colIndex;
    },
  },
});
</script>
