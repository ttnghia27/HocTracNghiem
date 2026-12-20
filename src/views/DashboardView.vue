<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  BookOpen,
  History,
  Layers,
  Play,
  Plus,
  Search,
  Settings2,
  Trash2,
  Trophy,
} from "lucide-vue-next";
import { toast } from "vue-sonner";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog.vue";
import TopicFormDialog from "@/components/TopicFormDialog.vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useQuizStore } from "@/stores/quizStore";
import type { Topic } from "@/types/quiz";

const router = useRouter();
const store = useQuizStore();

const searchQuery = ref("");
const topicDialogOpen = ref(false);
const editingTopic = ref<Topic | null>(null);
const deleteDialogOpen = ref(false);
const topicToDelete = ref<Topic | null>(null);

const filteredTopics = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return store.topics;
  return store.topics.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q),
  );
});

function openCreateTopic() {
  editingTopic.value = null;
  topicDialogOpen.value = true;
}

function handleSaveTopic(payload: { title: string; description: string }) {
  if (editingTopic.value) {
    store.updateTopic(editingTopic.value.id, payload);
    toast.success("Đã cập nhật thông tin bộ đề.");
  } else {
    const created = store.createTopic(payload);
    toast.success(`Đã tạo bộ đề "${created.title}".`);
  }
}

function askDeleteTopic(topic: Topic) {
  topicToDelete.value = topic;
  deleteDialogOpen.value = true;
}

function confirmDeleteTopic() {
  if (!topicToDelete.value) return;
  const title = topicToDelete.value.title;
  store.deleteTopic(topicToDelete.value.id);
  toast.success(`Đã xóa bộ đề "${title}".`);
  topicToDelete.value = null;
}

function startQuiz(topic: Topic) {
  if (topic.questions.length === 0) {
    toast.info("Bộ đề chưa có câu hỏi. Hãy thêm câu hỏi trước khi làm bài.");
    router.push({ name: "manage-topic", params: { id: topic.id } });
    return;
  }
  router.push({ name: "quiz", params: { id: topic.id } });
}

function openHistory(topic: Topic) {
  router.push({ name: "result", params: { id: topic.id } });
}

function formatScore(
  correct: number,
  total: number,
  percentage: number,
): string {
  return `${correct}/${total} - ${percentage}%`;
}
</script>

<template>
  <div class="space-y-6 sm:space-y-8">
    <!-- Header section -->
    <section
      class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div class="space-y-1.5">
        <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">
          Thư viện bộ đề trắc nghiệm
        </h1>
        <p class="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Độc quyền Trần Hữu Nghị (Anh ba gà con)
        </p>
      </div>

      <Button
        size="default"
        class="w-full shrink-0 sm:w-auto"
        @click="openCreateTopic"
      >
        <Plus class="size-4.5" />
        Tạo bộ đề mới
      </Button>
    </section>

    <!-- Summary Metrics -->
    <section class="grid grid-cols-3 gap-3 sm:gap-4">
      <div class="rounded-2xl border bg-card p-3.5 shadow-xs sm:p-5">
        <div
          class="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <Layers class="size-4 text-primary shrink-0" />
          <span class="truncate">Chủ đề</span>
        </div>
        <p class="mt-1.5 text-xl font-bold tabular-nums sm:text-2xl">
          {{ store.topics.length }}
        </p>
      </div>

      <div class="rounded-2xl border bg-card p-3.5 shadow-xs sm:p-5">
        <div
          class="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <BookOpen class="size-4 text-success shrink-0" />
          <span class="truncate">Câu hỏi</span>
        </div>
        <p class="mt-1.5 text-xl font-bold tabular-nums sm:text-2xl">
          {{ store.totalQuestionsCount }}
        </p>
      </div>

      <div class="rounded-2xl border bg-card p-3.5 shadow-xs sm:p-5">
        <div
          class="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <History class="size-4 text-foreground shrink-0" />
          <span class="truncate">Lượt làm</span>
        </div>
        <p class="mt-1.5 text-xl font-bold tabular-nums sm:text-2xl">
          {{ store.totalAttemptsCount }}
        </p>
      </div>
    </section>

    <!-- Search bar -->
    <section
      v-if="store.topics.length > 0"
      class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="relative w-full sm:max-w-md">
        <Search
          class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          v-model="searchQuery"
          placeholder="Tìm kiếm chủ đề hoặc mô tả..."
          class="pl-9"
        />
      </div>
      <p class="text-xs text-muted-foreground">
        Hiển thị
        <strong class="text-foreground">{{ filteredTopics.length }}</strong> bộ
        đề
      </p>
    </section>

    <!-- Empty State -->
    <section
      v-if="store.topics.length === 0"
      class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-card/50 px-6 py-16 text-center"
    >
      <div
        class="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"
      >
        <BookOpen class="size-7" />
      </div>
      <div class="space-y-1">
        <h2 class="text-lg font-semibold">Bạn chưa có bộ đề nào</h2>
        <p class="max-w-sm text-sm text-muted-foreground">
          Tạo bộ đề đầu tiên của bạn để bắt đầu.
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2 pt-2">
        <Button @click="openCreateTopic">
          <Plus class="size-4" />
          Tạo bộ đề mới
        </Button>
      </div>
    </section>

    <section
      v-else-if="filteredTopics.length === 0"
      class="rounded-2xl border border-dashed bg-card/40 px-6 py-12 text-center text-sm text-muted-foreground"
    >
      Không tìm thấy bộ đề nào phù hợp với từ khóa "{{ searchQuery }}".
    </section>

    <!-- Topics Grid -->
    <section
      v-else
      class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5"
    >
      <Card
        v-for="topic in filteredTopics"
        :key="topic.id"
        class="group flex h-full flex-col"
      >
        <CardHeader class="flex-1">
          <div class="flex items-start justify-between gap-2">
            <Badge variant="secondary" class="tabular-nums">
              {{ topic.questions.length }} câu hỏi
            </Badge>
            <Button
              variant="ghost"
              size="icon-sm"
              class="-mt-1 -mr-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Xóa bộ đề"
              title="Xóa bộ đề"
              @click="askDeleteTopic(topic)"
            >
              <Trash2 class="size-4" />
            </Button>
          </div>
          <CardTitle class="mt-2 line-clamp-2">{{ topic.title }}</CardTitle>
          <CardDescription class="line-clamp-2 min-h-[2.5rem]">
            {{ topic.description || "Chưa có mô tả cho bộ đề này." }}
          </CardDescription>
        </CardHeader>

        <CardContent class="pt-0">
          <div class="grid grid-cols-2 gap-2.5 rounded-xl bg-muted/55 p-3">
            <div class="space-y-0.5">
              <p
                class="flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
              >
                <History class="size-3" />
                Số lần làm
              </p>
              <p class="text-sm font-bold tabular-nums">
                {{ topic.stats.totalAttempts }} lần
              </p>
            </div>
            <div class="space-y-0.5 border-l border-border/70 pl-2.5">
              <p
                class="flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
              >
                <Trophy class="size-3 text-foreground" />
                Điểm cao nhất
              </p>
              <p
                v-if="topic.stats.highestScore"
                class="text-sm font-bold tabular-nums"
                :class="
                  topic.stats.highestScore.percentage >= 80
                    ? 'text-success'
                    : topic.stats.highestScore.percentage >= 50
                      ? 'text-primary'
                      : 'text-destructive'
                "
              >
                {{
                  formatScore(
                    topic.stats.highestScore.correct,
                    topic.stats.highestScore.total,
                    topic.stats.highestScore.percentage,
                  )
                }}
              </p>
              <p v-else class="text-xs text-muted-foreground">Chưa làm</p>
            </div>
          </div>
        </CardContent>

        <CardFooter class="grid grid-cols-2 gap-2 pt-2">
          <Button class="col-span-2 w-full" @click="startQuiz(topic)">
            <Play class="size-4" />
            Bắt đầu làm bài
          </Button>
          <Button
            v-if="store.quizHistory.some((attempt) => attempt.topicId === topic.id)"
            variant="outline"
            class="w-full"
            @click="openHistory(topic)"
          >
            <History class="size-4" />
            Lịch sử
          </Button>
          <Button
            variant="outline"
            class="w-full"
            :class="
              store.quizHistory.some((attempt) => attempt.topicId === topic.id)
                ? ''
                : 'col-span-2'
            "
            @click="
              router.push({ name: 'manage-topic', params: { id: topic.id } })
            "
          >
            <Settings2 class="size-4" />
            Quản lý/Sửa
          </Button>
        </CardFooter>
      </Card>
    </section>

    <TopicFormDialog
      v-model:open="topicDialogOpen"
      :editing-topic="editingTopic"
      @save="handleSaveTopic"
    />

    <DeleteConfirmDialog
      v-model:open="deleteDialogOpen"
      title="Xóa bộ đề này?"
      :description="`Toàn bộ ${topicToDelete?.questions.length ?? 0} câu hỏi và lịch sử điểm của bộ đề &quot;${topicToDelete?.title ?? ''}&quot; sẽ bị xóa vĩnh viễn khỏi trình duyệt.`"
      confirm-text="Xóa bộ đề"
      @confirm="confirmDeleteTopic"
    />
  </div>
</template>
