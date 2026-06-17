<script setup>
import { ref } from 'vue';
import {
  ClipboardCheck,
  ClipboardList,
  HandHeart,
  ListChecks,
  Star,
  Target,
  TrendingUp,
  User,
} from 'lucide-vue-next';
import { MY_MUTUAL_AID_TABS } from '../domain/constants';
import TaskColumn from './TaskColumn.vue';

const props = defineProps({
  currentUser: {
    type: String,
    required: true,
  },
  activeTab: {
    type: String,
    required: true,
  },
  stats: {
    type: Object,
    required: true,
  },
  publishedByStatus: {
    type: Object,
    required: true,
  },
  acceptedByStatus: {
    type: Object,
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

const emit = defineEmits([
  'update:activeTab',
  'set-current-user',
  'toggle-review',
  'select-item',
]);

const userNameInput = ref('');
const showUserInput = ref(!props.currentUser);

function setUser() {
  if (userNameInput.value.trim()) {
    emit('set-current-user', userNameInput.value.trim());
    showUserInput.value = false;
    userNameInput.value = '';
  }
}

function switchUser() {
  showUserInput.value = true;
}

const columns = [
  { key: 'open', title: '待帮助', status: 'open' },
  { key: 'accepted', title: '进行中', status: 'accepted' },
  { key: 'completed', title: '已完成', status: 'completed' },
];
</script>

<template>
  <section class="my-mutual-aid">
    <div v-if="showUserInput" class="user-setup-panel">
      <div class="user-setup-content">
        <User :size="32" />
        <h2>设置你的身份</h2>
        <p>请输入你在社区的称呼，以便查看你的互助记录</p>
        <div class="user-input-row">
          <input
            v-model="userNameInput"
            placeholder="如：王阿姨 / 7栋小李"
            @keyup.enter="setUser"
          />
          <button class="primary-button compact-button" type="button" @click="setUser">
            确定
          </button>
        </div>
      </div>
    </div>

    <template v-else>
      <header class="my-aid-header">
        <div class="my-aid-title">
          <span class="eyebrow">
            <HandHeart :size="16" />
            我的互助
          </span>
          <div class="title-row">
            <h2>{{ currentUser }}的互助记录</h2>
            <button class="compact-button secondary-button" type="button" @click="switchUser">
              切换身份
            </button>
          </div>
        </div>
      </header>

      <section class="stats-section">
        <div class="stat-card">
          <div class="stat-icon published">
            <ClipboardList :size="24" />
          </div>
          <div class="stat-content">
            <span class="stat-label">发布总数</span>
            <strong class="stat-value">{{ stats.publishedCount }}</strong>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon accepted">
            <ClipboardCheck :size="24" />
          </div>
          <div class="stat-content">
            <span class="stat-label">接单总数</span>
            <strong class="stat-value">{{ stats.acceptedCount }}</strong>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon rate">
            <TrendingUp :size="24" />
          </div>
          <div class="stat-content">
            <span class="stat-label">完成率</span>
            <strong class="stat-value">{{ stats.completionRate.toFixed(1) }}%</strong>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon rating">
            <Star :size="24" />
          </div>
          <div class="stat-content">
            <span class="stat-label">平均评价</span>
            <strong class="stat-value">
              {{ stats.averageRating ? stats.averageRating.toFixed(1) : '暂无' }}
            </strong>
          </div>
        </div>
      </section>

      <div class="tabs-section">
        <div class="mode-tabs" role="tablist">
          <button
            class="mode-tab"
            :class="{ active: activeTab === MY_MUTUAL_AID_TABS.published }"
            type="button"
            @click="emit('update:activeTab', MY_MUTUAL_AID_TABS.published)"
          >
            <ListChecks :size="18" />
            我发布的求助
            <span>{{ publishedByStatus.open.length + publishedByStatus.accepted.length + publishedByStatus.completed.length }}</span>
          </button>
          <button
            class="mode-tab"
            :class="{ active: activeTab === MY_MUTUAL_AID_TABS.accepted }"
            type="button"
            @click="emit('update:activeTab', MY_MUTUAL_AID_TABS.accepted)"
          >
            <Target :size="18" />
            我接单的任务
            <span>{{ acceptedByStatus.open.length + acceptedByStatus.accepted.length + acceptedByStatus.completed.length }}</span>
          </button>
        </div>
      </div>

      <section class="columns-section">
        <TaskColumn
          v-for="column in columns"
          :key="column.key"
          :title="column.title"
          :status="column.status"
          :items="
            activeTab === MY_MUTUAL_AID_TABS.published
              ? publishedByStatus[column.key]
              : acceptedByStatus[column.key]
          "
          :current-user="currentUser"
          :get-profile="getProfile"
          :get-item-review-summary="getItemReviewSummary"
          :is-review-card-expanded="isReviewCardExpanded"
          @toggle-review="emit('toggle-review', $event)"
          @select-item="emit('select-item', $event)"
        />
      </section>
    </template>
  </section>
</template>
