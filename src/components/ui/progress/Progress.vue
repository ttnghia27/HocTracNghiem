<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { ProgressIndicator, ProgressRoot, type ProgressRootProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<ProgressRootProps & { class?: HTMLAttributes['class'] }>(),
  { modelValue: 0 },
)
</script>

<template>
  <ProgressRoot
    data-slot="progress"
    :model-value="props.modelValue"
    :max="props.max"
    :class="cn('bg-primary/15 relative h-2.5 w-full overflow-hidden rounded-full', props.class)"
  >
    <ProgressIndicator
      data-slot="progress-indicator"
      class="bg-primary h-full w-full flex-1 rounded-full transition-transform duration-300 ease-out"
      :style="`transform: translateX(-${100 - Math.min(100, Math.max(0, props.modelValue ?? 0))}%);`"
    />
  </ProgressRoot>
</template>
