<script setup>
import { computed } from 'vue';
import { ChevronDown, ChevronUp, Clock, MapPin, Star, UserRound } from 'lucide-vue-next';
import { TASK_STATUS } from '../domain/constants';

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  reviewSummary: {
    type: Object,
    required: true,
  },
  isExpanded: {
    type: Boolean,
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
});

const emit = defineEmits(['toggle-review', 'select']);

const isCompleted = computed(() => props.item.status === 'completed');
const otherParty = computed(() => {
  if (props.item.publisher === props.currentUser) {
    return props.item.acceptedBy || '待接单';
  }
  return props.item.publisher;
});
</script>

<template>
  <article
    class="task-card"
    tabindex="0"
    @click="$emit('select', item)"
    @keydown.enter="$emit('select', item)"
  >
    <header>
      <span class="type-chip">{{ item.type }}</span>
      <span class="status-chip" :class="item.status">
        {{ TASK_STATUS[item.status] }}
      </span>
    </header>

    <h3>{{ item.description }}</h3>

    <div class="meta-list">
      <span>
        <MapPin :size="15" />
        {{ item.area }}
      </span>
      <span>
        <Clock :size="15" />
        {{ item.expectedTime }}
      </span>
      <span>
        <UserRound :size="15" />
        {{ otherParty }}
      </span>
    </div>

    <footer>
      <span class="exchange">{{ item.exchange }}</span>
      <span v-if="!isCompleted" class="rating">
        <Star :size="15" />
        待完成
      </span>
      <span v-else class="rating">
        <Star :size="15" />
        {{ reviewSummary.averageRating ? reviewSummary.averageRating.toFixed(1) : '待评价' }}
      </span>
    </footer>

    <div v-if="isCompleted" class="review-summary-section">
      <button
        class="review-toggle"
        type="button"
        @click.stop="$emit('toggle-review', item.id)"
      >
        <span v-if="reviewSummary.bothReviewed">
          双方已评价 · 平均 {{ reviewSummary.averageRating.toFixed(1) }} 星
        </span>
        <span v-else-if="reviewSummary.hasPublisherReview || reviewSummary.hasHelperReview">
          部分评价
        </span>
        <span v-else>
          暂无评价
        </span>
        <ChevronDown v-if="!isExpanded" :size="16" />
        <ChevronUp v-else :size="16" />
      </button>

      <div v-if="isExpanded" class="review-details">
        <div v-if="reviewSummary.hasPublisherReview" class="review-detail-item">
          <div class="review-detail-header">
            <strong>对发布人评价</strong>
            <span class="review-rating">
              <Star :size="14" />
              {{ reviewSummary.publisherRating }} 星
            </span>
          </div>
          <p class="review-content">{{ reviewSummary.publisherReviewContent }}</p>
          <span class="review-from">评价人：{{ reviewSummary.publisherReviewFrom }}</span>
        </div>
        <div v-else class="review-detail-item empty">
          <p>暂无对发布人的评价</p>
        </div>

        <div v-if="reviewSummary.hasHelperReview" class="review-detail-item">
          <div class="review-detail-header">
            <strong>对接单人评价</strong>
            <span class="review-rating">
              <Star :size="14" />
              {{ reviewSummary.helperRating }} 星
            </span>
          </div>
          <p class="review-content">{{ reviewSummary.helperReviewContent }}</p>
          <span class="review-from">评价人：{{ reviewSummary.helperReviewFrom }}</span>
        </div>
        <div v-else-if="item.acceptedBy" class="review-detail-item empty">
          <p>暂无对接单人的评价</p>
        </div>
      </div>
    </div>
  </article>
</template>
