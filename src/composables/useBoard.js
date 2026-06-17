import { computed, reactive, ref, watch } from 'vue';
import { EMPTY_FILTERS, MY_MUTUAL_AID_TABS, TASK_STATUS, VIEW_MODES } from '../domain/constants';
import {
  buildLeaderboard,
  buildUserProfiles,
  calculateItemReviewSummary,
  createHelper,
  createRequest,
  createReview,
  filterByTypeAndArea,
  updateRequestStatus,
} from '../services/boardService';
import { loadBoardState, saveBoardState } from '../services/storage';

const CURRENT_USER_KEY = 'neighbor-help-board:currentUser';

function loadCurrentUser() {
  try {
    return localStorage.getItem(CURRENT_USER_KEY) || '';
  } catch {
    return '';
  }
}

function saveCurrentUser(name) {
  try {
    localStorage.setItem(CURRENT_USER_KEY, name);
  } catch {
    // ignore
  }
}

export function useBoard() {
  const state = reactive(loadBoardState());
  const currentUser = ref(loadCurrentUser());
  const myMutualAidTab = ref(MY_MUTUAL_AID_TABS.published);
  const expandedReviewCards = reactive(new Set());
  const ui = reactive({
    mode: VIEW_MODES.requests,
    filters: { ...EMPTY_FILTERS },
    selectedItem: null,
  });

  watch(
    currentUser,
    (newUser) => {
      saveCurrentUser(newUser);
    },
    { immediate: true },
  );

  watch(
    state,
    () => {
      saveBoardState(state);
    },
    { deep: true },
  );

  const filteredRequests = computed(() => filterByTypeAndArea(state.requests, ui.filters));
  const filteredHelpers = computed(() => filterByTypeAndArea(state.helpers, ui.filters));
  const profiles = computed(() => buildUserProfiles(state));
  const leaderboard = computed(() => buildLeaderboard(profiles.value));

  const myPublishedRequests = computed(() =>
    state.requests.filter((r) => r.publisher === currentUser.value),
  );

  const myAcceptedRequests = computed(() =>
    state.requests.filter((r) => r.acceptedBy === currentUser.value),
  );

  const myPublishedByStatus = computed(() => ({
    open: myPublishedRequests.value.filter((r) => r.status === 'open'),
    accepted: myPublishedRequests.value.filter((r) => r.status === 'accepted'),
    completed: myPublishedRequests.value.filter((r) => r.status === 'completed'),
  }));

  const myAcceptedByStatus = computed(() => ({
    open: myAcceptedRequests.value.filter((r) => r.status === 'open'),
    accepted: myAcceptedRequests.value.filter((r) => r.status === 'accepted'),
    completed: myAcceptedRequests.value.filter((r) => r.status === 'completed'),
  }));

  const myMutualAidStats = computed(() => {
    const publishedCount = myPublishedRequests.value.length;
    const acceptedCount = myAcceptedRequests.value.length;
    const totalCompleted =
      myPublishedRequests.value.filter((r) => r.status === 'completed').length +
      myAcceptedRequests.value.filter((r) => r.status === 'completed').length;
    const totalTasks = publishedCount + acceptedCount;
    const completionRate = totalTasks > 0 ? (totalCompleted / totalTasks) * 100 : 0;

    const myReviews = state.reviews.filter(
      (r) => r.targetName === currentUser.value,
    );
    const averageRating =
      myReviews.length > 0
        ? myReviews.reduce((sum, r) => sum + r.rating, 0) / myReviews.length
        : 0;

    return {
      publishedCount,
      acceptedCount,
      completionRate,
      averageRating,
      completedCount: totalCompleted,
      reviewCount: myReviews.length,
    };
  });

  function getItemReviewSummary(item) {
    return calculateItemReviewSummary(
      state.reviews,
      item.id,
      item.publisher,
      item.acceptedBy,
    );
  }

  function toggleReviewCard(itemId) {
    if (expandedReviewCards.has(itemId)) {
      expandedReviewCards.delete(itemId);
    } else {
      expandedReviewCards.add(itemId);
    }
  }

  function isReviewCardExpanded(itemId) {
    return expandedReviewCards.has(itemId);
  }

  function setCurrentUser(name) {
    currentUser.value = name.trim();
  }

  function acceptRequest(requestId, helperName) {
    const index = state.requests.findIndex((r) => r.id === requestId);
    if (index === -1) return;
    state.requests[index] = updateRequestStatus(
      state.requests[index],
      'accepted',
      helperName,
    );
    if (ui.selectedItem?.id === requestId) {
      ui.selectedItem = state.requests[index];
    }
  }

  function addRequest(form) {
    const request = createRequest(form);
    state.requests.unshift(request);
    ui.selectedItem = request;
  }

  function addHelper(form) {
    const helper = createHelper(form);
    state.helpers.unshift(helper);
    ui.selectedItem = helper;
  }

  function setRequestStatus(requestId, status) {
    const index = state.requests.findIndex((request) => request.id === requestId);
    if (index === -1) {
      return;
    }

    state.requests[index] = updateRequestStatus(state.requests[index], status);
    if (ui.selectedItem?.id === requestId) {
      ui.selectedItem = state.requests[index];
    }
  }

  function addReview(form) {
    state.reviews.unshift(createReview(form));

    const relatedRequest = state.requests.find((r) => r.id === form.relatedItemId);
    if (relatedRequest && relatedRequest.status === 'accepted') {
      const reviewSummary = calculateItemReviewSummary(
        state.reviews,
        relatedRequest.id,
        relatedRequest.publisher,
        relatedRequest.acceptedBy,
      );
      if (reviewSummary.bothReviewed) {
        const index = state.requests.findIndex((r) => r.id === relatedRequest.id);
        if (index !== -1) {
          state.requests[index] = updateRequestStatus(relatedRequest, 'completed');
          if (ui.selectedItem?.id === relatedRequest.id) {
            ui.selectedItem = state.requests[index];
          }
        }
      }
    }
  }

  function getProfile(name) {
    return profiles.value.find((profile) => profile.name === name) ?? {
      name,
      completedCount: 0,
      averageRating: 0,
      reviewCount: 0,
      reputation: 0,
      goodReviewRate: 0,
    };
  }

  function getReviewsFor(name) {
    return state.reviews.filter((review) => review.targetName === name);
  }

  function resetFilters() {
    ui.filters = { ...EMPTY_FILTERS };
  }

  return {
    state,
    ui,
    currentUser,
    myMutualAidTab,
    filteredRequests,
    filteredHelpers,
    profiles,
    leaderboard,
    myPublishedRequests,
    myAcceptedRequests,
    myPublishedByStatus,
    myAcceptedByStatus,
    myMutualAidStats,
    addRequest,
    addHelper,
    setRequestStatus,
    addReview,
    getProfile,
    getReviewsFor,
    resetFilters,
    getItemReviewSummary,
    toggleReviewCard,
    isReviewCardExpanded,
    setCurrentUser,
    acceptRequest,
  };
}
