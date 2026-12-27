<template>
  <div class="lesson-row" :class="{ past: isPast }">
    <DateLeaf :value="lesson.class_datetime" :tone="isPast ? 'muted' : 'brand'" />

    <div class="lesson-info">
      <p class="lesson-when">
        <span class="lesson-day">{{ day }}</span>
        <span v-if="time" class="lesson-time tabular">{{ time }}</span>
      </p>
      <p class="lesson-topic">{{ lesson.topic }}</p>
      <p class="lesson-meta">
        <span v-if="lesson.teacher"><AppIcon name="user" :size="14" /> {{ lesson.teacher.name }}</span>
        <span v-if="lesson.group_class"><AppIcon name="users" :size="14" /> {{ lesson.group_class.name }}</span>
      </p>
      <p v-if="showObservation && lesson.observation" class="lesson-note">{{ lesson.observation }}</p>
    </div>

    <StatusBadge class="lesson-status" v-bind="status" tilt />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import DateLeaf from "@/components/DateLeaf.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { formatTime, formatWeekday, lessonStatus, parseDate, relativeDay } from "@/lib/format";
import type { Lesson } from "@/lib/types";

const props = defineProps<{
  lesson: Lesson;
  showObservation?: boolean;
}>();

const status = computed(() => lessonStatus(props.lesson.status));
const isPast = computed(() => (parseDate(props.lesson.class_datetime)?.getTime() ?? 0) < Date.now());
const time = computed(() => formatTime(props.lesson.class_datetime));
const day = computed(() => {
  const when = relativeDay(props.lesson.class_datetime);
  // datas distantes: mostra o dia da semana em vez de repetir a data da folha
  return /^\d{2}\//.test(when) ? formatWeekday(props.lesson.class_datetime) : when;
});
</script>

<style scoped>
.lesson-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 14px;
  padding: 16px 18px;
  align-items: start;
}

.lesson-row.past .lesson-topic {
  color: var(--text-muted);
}

.lesson-when {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand);
}

.lesson-row.past .lesson-when {
  color: var(--text-soft);
}

.lesson-time {
  padding: 1px 8px;
  border-radius: 7px;
  background: var(--butter);
  color: #1b1220;
  letter-spacing: 0.02em;
}

.lesson-topic {
  margin-top: 3px;
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
}

.lesson-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 5px;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.lesson-meta:empty {
  display: none;
}

.lesson-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lesson-note {
  margin-top: 10px;
  padding: 10px 14px;
  border-radius: 6px 14px 14px 14px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  font-size: 0.85rem;
  color: var(--text-muted);
  white-space: pre-line;
}

.lesson-status {
  align-self: start;
}

@media (max-width: 479px) {
  .lesson-row {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .lesson-status {
    grid-column: 2;
    justify-self: start;
  }
}
</style>
