<template>
  <div class="relative" :id="wrapperId" ref="wrapperRef">
    <div class="cursor-pointer flex justify-between p-2 border rounded-lg" 
      :class="class"
      @click="toggleTextSelectDropdown"
      @keydown.esc="closeTextSelectDropdown"
      @keydown.enter="toggleTextSelectDropdown"
      @keydown.space.prevent="toggleTextSelectDropdown"
      >
      <slot name="selectedItem" :item="modelValue">
        <span class="text-gray-900 font-medium" :class="{'!text-gray-400' : !modelValue?.length}">
          {{ modelValue?.length ? modelValue : placeHolder }}
        </span>
      </slot>
      <div class="flex gap-1 items-center" @click.stop="toggleTextSelectDropdown">
        <WidgetIcon :icon="showDropdown ? 'chevronup' : 'chevrondown'" />
      </div>
    </div>
    <div v-if="showDropdown" tabindex="-1"
      :class="[
        'absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden flex flex-col',
        dropdownPosition === 'top' ? 'bottom-full mb-1' : 'top-full mt-1'
      ]">
      <div class="relative px-3 py-2 bg-white border-b border-gray-200 flex-shrink-0">
        <span class="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
          <WidgetIcon icon="search" />
        </span>
        <input type="text" v-model="dropdownSearchQuery" :placeholder="$t('Search')" ref="dropdownSearchInput"
          class="w-full border border-gray-300 rounded-md pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#AD5160] focus:border-transparent"
          @mousedown.stop @keydown.esc="showDropdown = false" />
      </div>
      <div class="overflow-y-auto thin-scrollbar flex-1">
        <div v-for="itemList in filteredList" :key="itemList[0]" @click.prevent="selectData(itemList, value)"
          class="px-3 py-2 hover:bg-[#FAEEF0] cursor-pointer flex justify-between items-center">
          <slot name="item" :item="itemList" :display="display" :withTranslate="withTranslate">
            <span class="text-gray-700" v-if="withTranslate">{{ itemList[display] ? $t(itemList[display]) : '' }}</span>
            <span class="text-gray-700" v-if="!withTranslate">{{ itemList[display] }}</span>
          </slot>
        </div>
        <div v-if="filteredList.length === 0" class="px-3 py-2 text-gray-500">{{ NotFound ? $t(NotFound) : $t('No Items Found') }}
        </div>
      </div>
    </div>
  </div>
</template>
<script lang='ts'>
import { defineComponent } from 'vue'
export default defineComponent({
  props: {
    wrapperId:{
      type: String,
      required: false,
      default: 'text-select-dropdown-wrapper'
    },
    modelValue: {
      type: Object as any,
      required: true,
    },
    withTranslate:{
      type: Boolean,
      default: true
    },
    placeHolder: {
      type: String,
      required: false
    },
    itemLists: {
      type: Array,
      default: []
    },
    NotFound: {
      type: String,
    },
    value: String,
    display: String,
    class: String,
  },
  data() {
    return {
      dropdownSearchQuery: '',
      showDropdown: false,
      filtered: [],
      dropdownPosition: 'bottom' as 'top' | 'bottom'
    }
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
    document.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('scroll', this.calculateDropdownPosition);
    window.removeEventListener('resize', this.calculateDropdownPosition);
  },
  mounted() {
    document.addEventListener('click', this.handleClickOutside);
    document.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('scroll', this.calculateDropdownPosition, true);
    window.addEventListener('resize', this.calculateDropdownPosition);
  },
  computed:{
    
    filteredList() {
      return this.itemLists.filter(li => {
        if (!li || !this.dropdownSearchQuery) return true
        const query = this.dropdownSearchQuery.toLowerCase()
        return Object.values(li).some(val =>
          String(val).toLowerCase().includes(query)
        )
      })

    }
  },
  methods: {
    calculateDropdownPosition() {
      if (!this.$refs.wrapperRef || !this.showDropdown) return;
      
      const wrapper = this.$refs.wrapperRef as HTMLElement;
      const rect = wrapper.getBoundingClientRect();
      const dropdownHeight = 240; // max-h-60 = 240px
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      // Jika ruang di bawah kurang dari tinggi dropdown dan ruang di atas lebih besar
      if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
        this.dropdownPosition = 'top';
      } else {
        this.dropdownPosition = 'bottom';
      }
    },
    
    handleClickOutside(event) {
      if (!event.target.closest(`#${this.wrapperId}`) && this.showDropdown) {
        this.closeTextSelectDropdown();
      }
    },
    
    handleKeyDown(event) {
      if (event.key === 'Escape' && this.showDropdown) {
        this.closeTextSelectDropdown();
      }
    },
    
    toggleTextSelectDropdown() {
      this.showDropdown = !this.showDropdown;
      if (this.showDropdown) {
        // Hitung posisi dropdown
        this.$nextTick(() => {
          this.calculateDropdownPosition();
          if (this.$refs.dropdownSearchInput) {
            this.$refs.dropdownSearchInput?.focus();
          }
        });
      }
    },
    
    closeTextSelectDropdown() {
      this.showDropdown = false;
      this.dropdownSearchQuery = '';
      this.dropdownPosition = 'bottom'; // Reset ke posisi default
    },
    
    selectData(item: any, value: string) {
      this.$emit('update:modelValue', item[value])
      this.closeTextSelectDropdown()
    }
  }
})
</script>