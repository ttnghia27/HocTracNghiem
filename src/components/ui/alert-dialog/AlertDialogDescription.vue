<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import {
  AlertDialogDescription as RekaAlertDialogDescription,
  type AlertDialogDescriptionProps,
} from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<AlertDialogDescriptionProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaAlertDialogDescription
    data-slot="alert-dialog-description"
    v-bind="props"
    :class="cn('text-muted-foreground text-sm leading-relaxed', props.class)"
  >
    <slot />
  </RekaAlertDialogDescription>
</template>
