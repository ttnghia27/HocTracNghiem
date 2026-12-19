<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { DialogDescription as RekaDialogDescription, type DialogDescriptionProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<DialogDescriptionProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaDialogDescription
    data-slot="dialog-description"
    v-bind="props"
    :class="cn('text-muted-foreground text-sm leading-relaxed', props.class)"
  >
    <slot />
  </RekaDialogDescription>
</template>
