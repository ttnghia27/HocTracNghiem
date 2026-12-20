<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import {
  SelectContent as RekaSelectContent,
  type SelectContentEmits,
  type SelectContentProps,
  SelectPortal,
  SelectViewport,
  useForwardPropsEmits,
} from 'reka-ui'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<SelectContentProps & { class?: HTMLAttributes['class'] }>(),
  { position: 'popper', sideOffset: 4 },
)
const emits = defineEmits<SelectContentEmits>()
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <SelectPortal>
    <RekaSelectContent
      data-slot="select-content"
      v-bind="forwarded"
      :class="cn(
        'bg-popover text-popover-foreground relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-xl border shadow-lg',
        position === 'popper' && 'w-[var(--reka-select-trigger-width)]',
        props.class,
      )"
    >
      <SelectViewport class="p-1">
        <slot />
      </SelectViewport>
    </RekaSelectContent>
  </SelectPortal>
</template>
