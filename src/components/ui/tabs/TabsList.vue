<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TabsList as RekaTabsList, type TabsListProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaTabsList
    data-slot="tabs-list"
    v-bind="props"
    :class="cn(
      'bg-muted text-muted-foreground inline-flex h-11 w-full sm:w-fit items-center justify-center rounded-xl p-1 gap-1',
      props.class,
    )"
  >
    <slot />
  </RekaTabsList>
</template>
