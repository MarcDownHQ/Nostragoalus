<script setup lang="ts">
import { matchIsInPlay } from '#shared/types/match'
import type { MatchListItem } from '../composables/useMatches'
import { flagUrl } from '../utils/format'
import { pickNextMatch } from '../utils/landing'

const props = defineProps<{ matches: MatchListItem[] }>()
const emit = defineEmits<{ showLive: [id: string]; showNext: [id: string] }>()
const { t } = useI18n()
const slug = useSelectedCompetition()
const now = useTimestamp({ interval: 30_000 })
const next = computed(() => pickNextMatch(props.matches, now.value))
const liveMatches = computed(() => props.matches.filter((match) => matchIsInPlay(match.status)))
const liveCount = computed(() => liveMatches.value.length)
const live = computed(() => liveCount.value === 1 ? liveMatches.value[0] : null)
</script>

<template>
  <div v-if="liveCount || next" class="flex flex-wrap justify-center gap-2 mb-4">
    <div
      v-if="liveCount"
      class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border px-4 py-2.5 text-sm"
      style="background: var(--p-content-background); border-color: var(--p-content-border-color)"
      role="complementary"
      :aria-label="t('home.nextCta.live')"
    >
      <span class="flex items-center gap-1.5 font-medium" style="color: var(--ng-danger)">
        <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background: var(--ng-danger)" />
        {{ t('home.nextCta.live') }}
      </span>
      <span v-if="live" class="flex flex-wrap items-center justify-center gap-x-1.5 font-semibold text-center">
        <span class="flex items-center gap-1.5">
          <img v-if="flagUrl(live.homeTeamCode)" :src="flagUrl(live.homeTeamCode) || ''" class="w-5 h-3.5 rounded-sm object-cover shrink-0" alt="" >
          {{ live.homeTeam }}
        </span>
        <span class="tabular-nums">{{ live.fullTimeHome ?? 0 }} - {{ live.fullTimeAway ?? 0 }}</span>
        <span class="flex items-center gap-1.5">
          <img v-if="flagUrl(live.awayTeamCode)" :src="flagUrl(live.awayTeamCode) || ''" class="w-5 h-3.5 rounded-sm object-cover shrink-0" alt="" >
          {{ live.awayTeam }}
        </span>
      </span>
      <span v-else class="font-semibold">{{ t('home.nextCta.liveMany', { n: liveCount }) }}</span>
      <NuxtLink v-if="live" :to="`/${slug}/matches/${live.id}`" class="font-semibold hover:underline" style="color: var(--ng-danger)">
        {{ t('home.nextCta.watch') }} <i class="pi pi-bolt" />
      </NuxtLink>
      <Button v-else :label="t('home.nextCta.watch')" size="small" severity="danger" icon="pi pi-bolt" icon-pos="right" @click="emit('showLive', liveMatches[0]!.id)" />
    </div>
    <div
      v-if="next"
      class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border px-4 py-2.5 text-sm"
      style="background: var(--p-content-background); border-color: var(--p-content-border-color)"
      role="complementary"
      :aria-label="t('home.nextCta.title')"
    >
      <span class="flex items-center gap-2">
        <span class="font-medium" style="color: var(--p-text-muted-color)">{{ t('home.nextCta.title') }}</span>
        <Countdown :to="next.kickoffTime" />
      </span>
      <span class="flex flex-wrap items-center justify-center gap-x-1.5 font-semibold text-center">
        <span class="flex items-center gap-1.5">
          <img v-if="flagUrl(next.homeTeamCode)" :src="flagUrl(next.homeTeamCode) || ''" class="w-5 h-3.5 rounded-sm object-cover shrink-0" alt="" >
          {{ next.homeTeam }}
        </span>
        <span style="color: var(--p-text-muted-color)">-</span>
        <span class="flex items-center gap-1.5">
          <img v-if="flagUrl(next.awayTeamCode)" :src="flagUrl(next.awayTeamCode) || ''" class="w-5 h-3.5 rounded-sm object-cover shrink-0" alt="" >
          {{ next.awayTeam }}
        </span>
      </span>
      <Button :label="t('home.nextCta.pick')" size="small" icon="pi pi-arrow-right" icon-pos="right" @click="emit('showNext', next.id)" />
    </div>
  </div>
</template>
