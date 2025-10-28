<template>
  <svg
    :class="iconClass"
    :width="size"
    :height="size"
    :viewBox="viewBox"
    :stroke="color"
    fill="none"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <g v-html="getIconSVG(icon)" />
  </svg>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

// SVG Icon definitions - Self-contained, no external dependencies
const ICON_PATHS: Record<string, string> = {
  search: `<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path>`,
  filter: `<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>`,
  chevrondown: `<polyline points="6 9 12 15 18 9"></polyline>`,
  chevronup: `<polyline points="18 15 12 9 6 15"></polyline>`,
  chevronright: `<polyline points="9 18 15 12 9 6"></polyline>`,
  chevronleft: `<polyline points="15 18 9 12 15 6"></polyline>`,
  x: `<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>`,
  plus: `<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>`,
  trash: `<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>`,
  pencil: `<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>`,
  eye: `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`,
  download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>`,
  upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 4 12 9 7 4"></polyline><line x1="12" y1="9" x2="12" y2="21"></line>`,
  arrowupdown: `<line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline><polyline points="19 12 12 5 5 12"></polyline>`,
  arrowup: `<line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline>`,
  arrowdown: `<line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline>`,
  save: `<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline>`,
  elipsisvertical: `<circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle>`,
  listfilter: `<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>`,
};

export default defineComponent({
  name: 'Icon',
  props: {
    icon: {
      type: String,
      required: true,
    },
    size: {
      type: [String, Number],
      default: 16,
    },
    color: {
      type: String,
      default: 'currentColor',
    },
    class: {
      type: String,
      default: '',
    },
  },
  computed: {
    viewBox(): string {
      return '0 0 24 24';
    },
    iconClass(): string {
      return `icon icon-${this.icon} ${this.class}`;
    },
  },
  methods: {
    getIconSVG(name: string): string {
      return ICON_PATHS[name.toLowerCase()] || '';
    },
  },
});
</script>

<style scoped>
svg {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

.icon {
  width: var(--spacing-md);
  height: var(--spacing-md);
}
</style>
