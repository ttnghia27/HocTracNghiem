<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { DialogTitle as RekaDialogTitle, type DialogTitleProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<DialogTitleProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaDialogTitle
    data-slot="dialog-title"
    v-bind="props"
    :class="cn('text-lg leading-none font-semibold tracking-tight', props.class)"
  >
    <slot />
  </RekaDialogTitle>
</template>
