<template>
  <div class="email-campaign-filter">
    <div class="mode-info">
      <p class="mode-label">Mode: <strong>{{ mode === 'email_campaign' ? 'Email Campaign' : 'WhatsApp Campaign' }}</strong></p>
    </div>

    <div class="input-group">
      <label class="input-label">Select Campaign</label>
      <select v-model="selectedCampaign" class="campaign-select">
        <option value="">-- Choose Campaign --</option>
        <option value="campaign1">Campaign 1</option>
        <option value="campaign2">Campaign 2</option>
        <!-- Replace with dynamic data -->
      </select>
    </div>

    <!-- TODO: Replace with actual campaign data from API -->
    <div class="campaign-details" v-if="selectedCampaign">
      <p>Campaign selected: {{ selectedCampaign }}</p>
    </div>

    <div class="actions">
      <button class="btn-apply" @click="applySelection">Apply</button>
      <button class="btn-next" @click="showChildComponent">Next Step</button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'EmailCampaign',
  props: {
    mode: {
      type: String as () => 'email_campaign' | 'wa_campaign',
      default: 'email_campaign',
    },
    selectedKey: {
      type: String,
      default: '',
    },
    savedData: {
      type: [Object, Array],
      default: null,
    },
  },
  emits: ['showChild', 'apply'],
  data() {
    return {
      selectedCampaign: '',
    };
  },
  methods: {
    applySelection() {
      this.$emit('apply', {
        campaignName: this.selectedCampaign,
      });
    },
    showChildComponent() {
      this.$emit('showChild', 'campaigns');
    },
  },
});
</script>

<style scoped>
.email-campaign-filter {
  padding: var(--spacing-md);
  min-width: 300px;
}

.mode-info {
  margin-bottom: var(--spacing-lg);
  padding: var(--spacing-md);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}

.mode-label {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.input-group {
  margin-bottom: var(--spacing-lg);
}

.input-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-secondary);
}

.campaign-select {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-family: inherit;
  color: var(--color-text);
  background-color: var(--color-bg);
}

.campaign-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(173, 81, 96, 0.1);
}

.campaign-details {
  padding: var(--spacing-md);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-lg);
}

.campaign-details p {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text);
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-apply,
.btn-next {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-sm);
  transition: all var(--transition-fast);
}

.btn-apply {
  background-color: var(--color-primary);
  color: white;
}

.btn-apply:hover {
  background-color: var(--color-primary-dark);
}

.btn-next {
  background-color: var(--color-bg-secondary);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-next:hover {
  background-color: var(--color-bg-tertiary);
}
</style>
