<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogAction as RekaAlertDialogAction, type AlertDialogActionProps } from 'reka-ui'
import { cn } from '@/lib/utils'
import { buttonVariants, type ButtonVariants } from '@/components/ui/button'

const props = defineProps<
  AlertDialogActionProps & { class?: HTMLAttributes['class']; variant?: ButtonVariants['variant'] }
>()
</script>

<template>
  <RekaAlertDialogAction
    data-slot="alert-dialog-action"
    :as-child="props.asChild"
    :class="cn(buttonVariants({ variant: props.variant ?? 'default' }), props.class)"
  >
    <slot />
  </RekaAlertDialogAction>
</template>
