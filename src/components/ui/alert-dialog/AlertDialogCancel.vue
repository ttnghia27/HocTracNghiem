<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogCancel as RekaAlertDialogCancel, type AlertDialogCancelProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

const props = defineProps<AlertDialogCancelProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <RekaAlertDialogCancel
    data-slot="alert-dialog-cancel"
    :as-child="props.asChild"
    :class="cn(buttonVariants({ variant: 'outline' }), props.class)"
  >
    <slot />
  </RekaAlertDialogCancel>
</template>
