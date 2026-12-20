<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeft, GraduationCap, Moon, Sun } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
import { useQuizStore } from "@/stores/quizStore";

const route = useRoute();
const router = useRouter();
const store = useQuizStore();

const isHome = computed(() => route.name === "dashboard");
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md"
  >
    <div
      class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <Button
          v-if="!isHome"
          variant="ghost"
          size="icon-sm"
          class="shrink-0"
          aria-label="Quay về trang chủ"
          @click="router.push('/')"
        >
          <ArrowLeft class="size-4.5" />
        </Button>

        <RouterLink to="/" class="flex min-w-0 items-center gap-2.5 group">
          <div
            class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105"
          >
            <GraduationCap class="size-5" />
          </div>
          <div class="min-w-0 leading-tight">
            <h1 class="text-lg font-bold leading-none">Quizlab</h1>
            <p
              class="hidden truncate text-[11px] text-muted-foreground sm:block"
            >
              Ngân hàng câu hỏi trắc nghiệm
            </p>
          </div>
        </RouterLink>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <Button
          v-if="!isHome"
          variant="outline"
          size="sm"
          class="hidden sm:inline-flex"
          @click="router.push('/')"
        >
          Trang chủ
        </Button>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="
            store.theme === 'dark'
              ? 'Chuyển sang giao diện sáng'
              : 'Chuyển sang giao diện tối'
          "
          @click="store.toggleTheme()"
        >
          <Sun v-if="store.theme === 'dark'" class="size-4.5 text-amber-400" />
          <Moon v-else class="size-4.5 text-slate-600" />
        </Button>
      </div>
    </div>
  </header>
</template>
