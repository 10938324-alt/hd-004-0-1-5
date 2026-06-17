<script setup>
import { Inbox } from 'lucide-vue-next';
import TaskCard from './TaskCard.vue';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  items: {
    type: Array,
    required: true,
  },
  currentUser: {
    type: String,
    required: true,
  },
  getProfile: {
    type: Function,
    required: true,
  },
  getItemReviewSummary: {
    type: Function,
    required: true,
  },
  isReviewCardExpanded: {
    type: Function,
    required: true,
  },
});

const emit = defineEmits(['toggle-review', 'select-item']);
</script>

<template>
  <div class="task-column" :data-status="status">
    <header class="column-header">
      <h3>{{ title }}</h3>
      <span class="column-count">{{ items.length }}</span>
    </header>

    <div class="column-content">
      <div v-if="!items.length" class="empty-column">
        <Inbox :size="28" />
        <p>暂无{{ title }}的任务</p>
      </div>

      <div v-else class="task-list">
        <TaskCard
          v-for="item in items"
          :key="item.id"
          :item="item"
          :current-user="currentUser"
          :review-summary="getItemReviewSummary(item)"
          :is-expanded="isReviewCardExpanded(item.id)"
          :get-profile="getProfile"
          @toggle-review="emit('toggle-review', $event)"
          @select="emit('select-item', $event)"
        />
      </div>
    </div>
  </div>
</template>
