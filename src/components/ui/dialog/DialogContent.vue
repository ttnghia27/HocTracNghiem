<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import {
  DialogClose,
  DialogContent as RekaDialogContent,
  type DialogContentEmits,
  type DialogContentProps,
  DialogOverlay,
  DialogPortal,
  useForwardPropsEmits,
} from 'reka-ui'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<
  DialogContentProps & { class?: HTMLAttributes['class']; showCloseButton?: boolean }
>()
const emits = defineEmits<DialogContentEmits>()
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <DialogPortal>
    <DialogOverlay
      data-slot="dialog-overlay"
      class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]"
    />
    <RekaDialogContent
      data-slot="dialog-content"
      v-bind="forwarded"
      :class="cn(
        'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-1.5rem)] max-w-lg max-h-[90dvh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl border p-5 sm:p-6 shadow-xl duration-200',
        props.class,
      )"
    >
      <slot />
      <DialogClose
        v-if="props.showCloseButton !== false"
        class="ring-offset-background focus:ring-ring hover:bg-accent absolute top-4 right-4 rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100 focus:ring-2 focus:outline-none"
      >
        <X class="size-4" />
        <span class="sr-only">Đóng</span>
      </DialogClose>
    </RekaDialogContent>
  </DialogPortal>
</template>
