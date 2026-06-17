<script setup>
import { computed } from 'vue';
import { ClipboardList, HandHeart, UsersRound } from 'lucide-vue-next';
import DetailPanel from './components/DetailPanel.vue';
import FilterBar from './components/FilterBar.vue';
import HelperForm from './components/HelperForm.vue';
import InfoList from './components/InfoList.vue';
import Leaderboard from './components/Leaderboard.vue';
import ModeTabs from './components/ModeTabs.vue';
import MyMutualAid from './components/MyMutualAid.vue';
import RequestForm from './components/RequestForm.vue';
import { VIEW_MODES } from './domain/constants';
import { useBoard } from './composables/useBoard';

const board = useBoard();

const activeItems = computed(() =>
  board.ui.mode === VIEW_MODES.requests ? board.filteredRequests.value : board.filteredHelpers.value,
);
const activeKind = computed(() => (board.ui.mode === VIEW_MODES.requests ? 'request' : 'helper'));
const selectedProfile = computed(() =>
  board.ui.selectedItem ? board.getProfile(board.ui.selectedItem.publisher) : null,
);
const selectedReviews = computed(() =>
  board.ui.selectedItem ? board.getReviewsFor(board.ui.selectedItem.publisher) : [],
);

const isMyMutualAidView = computed(() => board.ui.mode === VIEW_MODES.myMutualAid);

function selectItem(item) {
  board.ui.selectedItem = item;
}

function handleSelectMyAidItem(item) {
  board.ui.selectedItem = item;
  board.ui.mode = VIEW_MODES.requests;
}
</script>

<template>
  <main class="app-shell">
    <section class="hero-band">
      <div class="hero-copy">
        <div class="hero-icon">
          <UsersRound :size="24" />
        </div>
        <h1>邻里互助任务信息板</h1>
        <p>发布求助、登记能力、联系附近居民，并记录每一次靠谱的互助。</p>
      </div>
      <div class="hero-actions">
        <div class="view-switcher" role="tablist" aria-label="页面导航">
          <button
            class="view-switch-tab"
            :class="{ active: !isMyMutualAidView }"
            type="button"
            @click="board.ui.mode = VIEW_MODES.requests"
          >
            <ClipboardList :size="18" />
            信息板
          </button>
          <button
            class="view-switch-tab"
            :class="{ active: isMyMutualAidView }"
            type="button"
            @click="board.ui.mode = VIEW_MODES.myMutualAid"
          >
            <HandHeart :size="18" />
            我的互助
          </button>
        </div>
        <div class="hero-stats" aria-label="互助概览">
          <div>
            <strong>{{ board.state.requests.length }}</strong>
            <span>求助任务</span>
          </div>
          <div>
            <strong>{{ board.state.helpers.length }}</strong>
            <span>可帮忙信息</span>
          </div>
          <div>
            <strong>{{ board.state.reviews.length }}</strong>
            <span>互评记录</span>
          </div>
        </div>
      </div>
    </section>

    <section v-if="isMyMutualAidView" class="my-aid-workspace">
      <MyMutualAid
        :current-user="board.currentUser.value"
        :active-tab="board.myMutualAidTab.value"
        :stats="board.myMutualAidStats.value"
        :published-by-status="board.myPublishedByStatus.value"
        :accepted-by-status="board.myAcceptedByStatus.value"
        :get-profile="board.getProfile"
        :get-item-review-summary="board.getItemReviewSummary"
        :is-review-card-expanded="board.isReviewCardExpanded"
        @update:active-tab="board.myMutualAidTab.value = $event"
        @set-current-user="board.setCurrentUser($event)"
        @toggle-review="board.toggleReviewCard($event)"
        @select-item="handleSelectMyAidItem"
      />
    </section>

    <section v-else class="workspace">
      <aside class="left-column">
        <RequestForm @submit="board.addRequest" />
        <HelperForm @submit="board.addHelper" />
      </aside>

      <section class="center-column">
        <div class="board-header">
          <div>
            <span class="eyebrow">
              <ClipboardList :size="16" />
              信息板
            </span>
            <h2>社区互助信息</h2>
          </div>
          <ModeTabs
            v-model="board.ui.mode"
            :request-count="board.filteredRequests.value.length"
            :helper-count="board.filteredHelpers.value.length"
          />
        </div>

        <FilterBar :filters="board.ui.filters" @reset="board.resetFilters" />
        <InfoList
          :items="activeItems"
          :kind="activeKind"
          :get-profile="board.getProfile"
          @select="selectItem"
        />
      </section>

      <aside class="right-column">
        <Leaderboard :profiles="board.leaderboard.value" />
      </aside>
    </section>

    <DetailPanel
      :item="board.ui.selectedItem"
      :profile="selectedProfile"
      :reviews="selectedReviews"
      :current-user="board.currentUser.value"
      :get-profile="board.getProfile"
      @close="board.ui.selectedItem = null"
      @status-change="board.setRequestStatus"
      @review="board.addReview"
      @accept="board.acceptRequest"
    />
  </main>
</template>
