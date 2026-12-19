<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogTitle as RekaAlertDialogTitle, type AlertDialogTitleProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<AlertDialogTitleProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaAlertDialogTitle
    data-slot="alert-dialog-title"
    v-bind="props"
    :class="cn('text-lg font-semibold leading-snug', props.class)"
  >
    <slot />
  </RekaAlertDialogTitle>
</template>
