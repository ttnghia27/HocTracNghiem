<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TabsTrigger as RekaTabsTrigger, type TabsTriggerProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaTabsTrigger
    data-slot="tabs-trigger"
    v-bind="props"
    :class="cn(
      'data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 inline-flex h-9 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
      props.class,
    )"
  >
    <slot />
  </RekaTabsTrigger>
</template>
