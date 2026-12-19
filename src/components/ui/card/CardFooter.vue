<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div data-slot="card-footer" :class="cn('flex items-center gap-2 px-5 sm:px-6 pb-5 sm:pb-6 pt-3', props.class)">
    <slot />
  </div>
</template>
