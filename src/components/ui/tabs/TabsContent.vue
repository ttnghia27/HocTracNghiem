<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TabsContent as RekaTabsContent, type TabsContentProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaTabsContent data-slot="tabs-content" v-bind="props" :class="cn('flex-1 outline-none', props.class)">
    <slot />
  </RekaTabsContent>
</template>
