<script setup lang="ts">
import { AlertDialogTrigger as RekaAlertDialogTrigger, type AlertDialogTriggerProps } from 'reka-ui'

const props = defineProps<AlertDialogTriggerProps>()
</script>

<template>
  <RekaAlertDialogTrigger data-slot="alert-dialog-trigger" v-bind="props">
    <slot />
  </RekaAlertDialogTrigger>
</template>
