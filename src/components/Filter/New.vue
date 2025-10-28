<template>
  <div>
    <div class="w-full">
      <h3 class="text-lg font-semibold text-center text-gray-900">{{$t('Save this Filter')}}</h3>
      <p class="text-center text-gray-500 mb-4">{{$t('Save this Filter to use again later.')}}</p>
      <WidgetForm :selected="forms" :form="[
        {
          model: 'name',
          label: $t('Filter Name'),
          type: 'text',
          required: true,
          place: $t('Enter Filter Name')
        }
      ]" :hiden="true" />
    </div>
    <div class="flex flex-col md:flex-row justify-end mt-6 space-y-2 md:space-y-0 md:space-x-4">
      <Button @click="$emit('close')" variant="cancel" class="w-full">
        {{ $t('Cancel') }}
      </Button>
      <Button @click="$emit('actions', { action: 'submit', data: forms })" class="w-full">
        {{ $t('Save') }}
      </Button>
    </div>
  </div>
</template>
<script lang='ts'>
import { defineComponent } from 'vue'
export default defineComponent({
  data() {
    return {
      forms: {
        name: ''
      }
    }
  },
})
</script>