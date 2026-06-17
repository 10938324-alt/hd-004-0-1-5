<script setup>
import { computed, ref } from 'vue';
import { HandHeart, MessageCircle, Phone, Star, UserRound, X } from 'lucide-vue-next';
import { TASK_STATUS } from '../domain/constants';
import { statusOptions } from '../services/boardService';
import ReviewForm from './ReviewForm.vue';

const props = defineProps({
  item: {
    type: Object,
    default: null,
  },
  profile: {
    type: Object,
    default: null,
  },
  reviews: {
    type: Array,
    required: true,
  },
  currentUser: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close', 'status-change', 'review', 'accept']);

const helperName = ref('');
const showAcceptInput = ref(false);

const isRequest = computed(() => props.item?.status !== undefined);
const canAccept = computed(() => isRequest.value && props.item.status === 'open');
const isAcceptedByMe = computed(() => props.item?.acceptedBy === props.currentUser);
const acceptedByProfile = computed(() => {
  if (!props.item?.acceptedBy || !props.getProfile) return null;
  return props.getProfile(props.item.acceptedBy);
});

const reviewTargetName = computed(() => {
  if (!props.item?.publisher || !props.item?.acceptedBy) {
    return props.item?.publisher || '';
  }
  if (props.currentUser === props.item.publisher) {
    return props.item.acceptedBy;
  }
  return props.item.publisher;
});

const detailRows = computed(() => {
  if (!props.item) {
    return [];
  }

  if (isRequest.value) {
    const rows = [
      ['任务类型', props.item.type],
      ['所在区域', props.item.area],
      ['期望完成时间', props.item.expectedTime],
      ['互助方式', props.item.exchange],
      ['联系方式', props.item.contact],
    ];
    if (props.item.acceptedBy) {
      rows.push(['接单人', props.item.acceptedBy]);
    }
    return rows;
  }

  return [
    ['帮助类型', props.item.type],
    ['覆盖区域', props.item.area],
    ['可服务时段', props.item.availableTime],
    ['联系方式', props.item.contact],
  ];
});

function acceptTask() {
  if (props.currentUser) {
    emit('accept', props.item.id, props.currentUser);
    showAcceptInput.value = false;
    helperName.value = '';
  } else if (helperName.value.trim()) {
    emit('accept', props.item.id, helperName.value.trim());
    showAcceptInput.value = false;
    helperName.value = '';
  }
}
</script>

<template>
  <aside class="detail-panel" :class="{ open: item }" aria-label="详情">
    <template v-if="item">
      <header class="detail-header">
        <div>
          <span class="type-chip">{{ item.type }}</span>
          <h2>{{ item.publisher }}</h2>
        </div>
        <button class="icon-button" type="button" title="关闭详情" @click="$emit('close')">
          <X :size="19" />
        </button>
      </header>

      <section class="profile-strip">
        <div>
          <UserRound :size="18" />
          <strong>{{ profile?.reputation ?? 0 }}</strong>
          <span>信誉积分</span>
        </div>
        <div>
          <MessageCircle :size="18" />
          <strong>{{ profile?.completedCount ?? 0 }}</strong>
          <span>互助次数</span>
        </div>
        <div>
          <Star :size="18" />
          <strong>{{ profile?.averageRating ? profile.averageRating.toFixed(1) : '暂无' }}</strong>
          <span>平均评分</span>
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-title">
          <h3>{{ isRequest ? '求助详情' : '能力详情' }}</h3>
          <span v-if="isRequest" class="status-chip" :class="item.status">{{ TASK_STATUS[item.status] }}</span>
        </div>

        <p class="detail-description">{{ isRequest ? item.description : item.note || '发布者未填写补充说明。' }}</p>

        <dl class="detail-list">
          <template v-for="[label, value] in detailRows" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </template>
        </dl>
      </section>

      <section v-if="isRequest" class="detail-section">
        <div class="detail-title">
          <h3>任务状态</h3>
          <span v-if="isAcceptedByMe" class="status-chip accepted">我已接单</span>
        </div>

        <div v-if="canAccept" class="accept-section">
          <div v-if="!showAcceptInput && !currentUser" class="accept-prompt">
            <button
              class="secondary-button compact-button"
              type="button"
              @click="showAcceptInput = true"
            >
              <HandHeart :size="16" />
              我要接单
            </button>
          </div>
          <div v-else-if="!showAcceptInput && currentUser" class="accept-prompt">
            <button
              class="secondary-button compact-button"
              type="button"
              @click="acceptTask"
            >
              <HandHeart :size="16" />
              以「{{ currentUser }}」身份接单
            </button>
          </div>
          <div v-else class="accept-form">
            <input
              v-model="helperName"
              placeholder="输入你的称呼"
              @keyup.enter="acceptTask"
            />
            <div class="accept-actions">
              <button class="primary-button compact-button" type="button" @click="acceptTask">
                确认接单
              </button>
              <button
                class="compact-button"
                type="button"
                style="background: var(--surface-soft); color: var(--muted);"
                @click="showAcceptInput = false"
              >
                取消
              </button>
            </div>
          </div>
        </div>

        <div v-else-if="item.acceptedBy" class="accepted-info">
          <span class="muted">接单人：</span>
          <strong>{{ item.acceptedBy }}</strong>
        </div>

        <div class="status-actions">
          <button
            v-for="option in statusOptions()"
            :key="option.value"
            class="status-button"
            :class="{ active: item.status === option.value }"
            type="button"
            @click="$emit('status-change', item.id, option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </section>

      <section class="contact-box">
        <Phone :size="18" />
        <div>
          <span>联系对方</span>
          <strong>{{ item.contact }}</strong>
        </div>
      </section>

      <section class="detail-section">
        <h3>互评记录</h3>
        <div v-if="reviews.length" class="review-list">
          <article v-for="review in reviews" :key="review.id" class="review-item">
            <div>
              <strong>{{ review.fromName }}</strong>
              <span>{{ review.rating }} 星</span>
            </div>
            <p>{{ review.content }}</p>
          </article>
        </div>
        <p v-else class="muted">暂无评价。</p>

        <ReviewForm :target-name="reviewTargetName" :related-item-id="item.id" @submit="$emit('review', $event)" />
      </section>
    </template>
  </aside>
</template>
