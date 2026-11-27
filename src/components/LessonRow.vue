<template>
  <div class="lesson-row">
    <div class="date-tile" :class="{ past: isPast }">
      <strong class="tabular">{{ date.day }}</strong>
      <span>{{ date.month }}</span>
    </div>

    <div class="lesson-info">
      <p class="lesson-topic">{{ lesson.topic }}</p>
      <p class="lesson-meta">
        <span><AppIcon name="clock" :size="14" /> {{ when }}</span>
        <span v-if="lesson.teacher"><AppIcon name="user" :size="14" /> {{ lesson.teacher.name }}</span>
        <span v-if="lesson.group_class"><AppIcon name="users" :size="14" /> {{ lesson.group_class.name }}</span>
      </p>
      <p v-if="showObservation && lesson.observation" class="lesson-note">{{ lesson.observation }}</p>
    </div>

    <StatusBadge class="lesson-status" v-bind="status" />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { dayAndMonth, formatTime, lessonStatus, parseDate, relativeDay } from "@/lib/format";
import type { Lesson } from "@/lib/types";

const props = defineProps<{
  lesson: Lesson;
  showObservation?: boolean;
}>();

const date = computed(() => dayAndMonth(props.lesson.class_datetime));
const status = computed(() => lessonStatus(props.lesson.status));
const isPast = computed(() => (parseDate(props.lesson.class_datetime)?.getTime() ?? 0) < Date.now());
const when = computed(() => {
  const day = relativeDay(props.lesson.class_datetime);
  const time = formatTime(props.lesson.class_datetime);
  return time ? `${day} · ${time}` : day;
});
</script>

<style scoped>
.lesson-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 14px;
  padding: 14px 18px;
  align-items: start;
}

@media (min-width: 640px) {
  .lesson-row {
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
  }
}

.date-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 56px;
  border-radius: 14px;
  background: var(--brand-soft);
  color: var(--brand);
  line-height: 1.1;
}

.date-tile.past {
  background: var(--neutral-soft);
  color: var(--text-muted);
}

.date-tile strong {
  font-size: 1.25rem;
  font-weight: 800;
}

.date-tile span {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.lesson-topic {
  font-weight: 700;
  overflow-wrap: anywhere;
}

.lesson-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 4px;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.lesson-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lesson-note {
  margin-top: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  font-size: 0.85rem;
  color: var(--text-muted);
  white-space: pre-line;
}

.lesson-status {
  grid-column: 2;
  justify-self: start;
}

@media (min-width: 640px) {
  .lesson-status {
    grid-column: auto;
    justify-self: end;
  }
}
</style>
