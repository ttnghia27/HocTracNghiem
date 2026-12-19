<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import {
  RadioGroupIndicator,
  RadioGroupItem as RekaRadioGroupItem,
  type RadioGroupItemProps,
} from 'reka-ui'
import { Circle } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<RadioGroupItemProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaRadioGroupItem
    data-slot="radio-group-item"
    v-bind="props"
    :class="cn(
      'border-input text-primary focus-visible:border-ring focus-visible:ring-ring/50 aspect-square size-4.5 shrink-0 rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary',
      props.class,
    )"
  >
    <RadioGroupIndicator data-slot="radio-group-indicator" class="relative flex items-center justify-center">
      <Circle class="fill-primary absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2" />
    </RadioGroupIndicator>
  </RekaRadioGroupItem>
</template>
