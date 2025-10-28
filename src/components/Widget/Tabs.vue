<template>
  <div class="border-b border-gray-200" :class="class">
    <nav class="flex justify-between items-center" aria-label="Tabs">
      <div class="-mb-px flex space-x-8">
        <button v-for="tab in tabs" :key="tab.name" @click="setActiveTab(tab.name)" :class="[
          activeTab === tab.name
            ? 'border-primary text-primary'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
          'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm'
        ]">
          {{ tab.label }} <span class="btn danger text-white text-sm ml-2" v-if="tab.count & tab.count">
            {{ tab.count }}
          </span>
        </button>
      </div>
      <div class="flex gap-2 my-2">
        <WidgetButton v-for="item in action" :title="item.text" :trailing="item.trailing" :action="item.action"
          @action="setAction(item.action)" :variant="item.variant" :loop="true" />
      </div>
    </nav>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { type IconName } from '../../lib/iconmap';
import type { ButtonVariants } from '../ui/button';

export default defineComponent({
  props: {
    tabs: {
      type: Object,
      default: [] as { name: string; label: string, count?: number }[]
    },
    action: {
      type: Object,
      default: [] as {
        text: string,
        variant: ButtonVariants['variant'],
        trailing?: IconName,
        action?: string
      }[]
    },
    activeTab: String,
    class: String,
  },
  methods: {
    setActiveTab(name: string) {
      this.$emit('update:activeTab', name)
    },
    setAction(name: string) {
      console.log('here', name)
      this.$emit(name)
    }
  }
})
</script>