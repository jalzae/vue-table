<template>
  <div class="mb-4">
    <label v-if="label" class="ml-1 text-gray-500 text-sm">{{
      $t(label)
    }}</label>
    <div class="relative mt-2">
      <button
        type="button"
        ref="selectButton"
        class="flex items-center justify-between w-full px-2 py-2 bg-white border rounded-md shadow-sm focus:outline-none"
        :class="[
          isOpen ? 'ring-1 ring-primary' : '',
          selectedOption ? ' border-black' : '',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ]"
        @click="toggleDropdown"
        :disabled="disabled"
      >
        <div class="flex items-center">
          <WidgetIcon
            :icon="selectedOption?.icon"
            v-if="selectedOption?.icon"
            class=" mr-2 text-gray-500"
          />
          <span>{{ selectedOption?.label || $t(placeholder) }}</span>
        </div>
        <div class="flex items-center">
          <span
            v-if="selectedOption?.badge"
            class="mr-2 px-2 py-0.5 text-xs font-medium text-white rounded-md"
            :class="getBadgeClass(selectedOption.badge)"
          >
            {{ selectedOption.badge }}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 text-gray-400"
            :class="{ 'transform rotate-180': isOpen }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </button>

      <div
        v-if="isOpen"
        class="absolute w-full z-50 bg-white border rounded-md shadow-lg"
      >
        <ul class="py-1 max-h-60 overflow-auto">
          <li
            v-for="(option, index) in options"
            :key="index"
            class="px-4 py-3 hover:bg-rose-50 cursor-pointer"
            :class="{ 'bg-rose-50': option.id == Number(value) }"
            @click="selectOption(option)"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <WidgetIcon
                  :icon="option.icon"
                  v-if="option.icon"
                  class="mr-2 text-gray-500"
                />
                <span>{{ option.label }}</span>
              </div>
              <span
                v-if="option.badge"
                class="px-2 py-0.5 text-xs font-medium text-white rounded-md"
                :class="getBadgeClass(option.badge)"
              >
                {{ option.badge }}
              </span>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- Teleport the dropdown to body to avoid containment issues -->
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";
import { Building2, Users, Mail, Building } from "lucide-vue-next";

export default defineComponent({
  name: "SelectList",
  props: {
    label: String,
    value: String,
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isOpen: false,
      placeholder: "Select an option",
      dropdownStyle: {
        top: "0px",
        left: "0px",
        width: "0px",
      },
      options: [
        {
          id: 1,
          value: "pharmacy",
          label: this.$t("Pharmacy"),
          icon: "b2cpharmacy",
          badge: "B2B",
        },
        {
          id: 2,
          value: "distributors",
          label: this.$t("Suppliers"),
          icon: "b2bdistributor",
          badge: "B2B",
        },
        {
          id: 3,
          value: "newsletter",
          label: this.$t("General Newsletter"),
          icon: "generalnewsletter",
          badge: "B2B",
        },
        {
          id: 4,
          value: "community",
          label: this.$t("Community User"),
          icon: "b2b2",
          badge: "B2C",
        },
        {
          id: 5,
          value: "pharmacy-contacts",
          label: this.$t("Pharmacy Database"),
          icon: "b2c",
          badge: "B2C",
        },
      ],
    };
  },
  computed: {
    selectedOption() {
      // Convert value to number for comparison since IDs are numbers
      const numericValue = Number(this.value);
      return this.options.find((o) => o.id === numericValue) || null;
    },
  },
  methods: {
    toggleDropdown() {
      if (this.disabled) return;
      this.isOpen = !this.isOpen;
    },

    selectOption(option: any) {
      this.$emit("update:value", option.id);
      this.$emit("change", option);
      this.isOpen = false;
    },
    getIcon(iconName: string) {
      const icons = {
        building: Building,
        building2: Building2,
        users: Users,
        mail: Mail,
      };
      return icons[iconName] || null;
    },
    getBadgeClass(badge: string) {
      if (badge === "B2B") return "bg-primary";
      if (badge === "B2C") return "bg-gray-900";
      return "bg-gray-500";
    },
    handleClickOutside(event: Event) {
      if (
        this.$refs.selectButton &&
        (this.$refs.selectButton as HTMLElement).contains(event.target as Node)
      )
        return;

      const dropdown = document.querySelector(".fixed.z-50.bg-white");
      if (dropdown && dropdown.contains(event.target as Node)) return;

      this.isOpen = false;
    },
    setOptions(newOptions: any[]) {
      this.options = newOptions;
    },
    handleResize() {},
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("scroll", this.handleResize);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("scroll", this.handleResize);
  },
});
</script>
