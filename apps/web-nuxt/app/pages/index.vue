<script setup lang="ts">
import { authClient } from '../../lib/auth-client'

definePageMeta({ layout: false })

async function hasSession() {
  if (import.meta.server) {
    const session = await $fetch('/api/auth/get-session', { headers: useRequestHeaders(['cookie']) })
    return !!session
  }
  const { data, error } = await authClient.getSession()
  return !!data || !!error
}

const last = useLastCompetition()
const meta = useCompetitionMeta()
const home = meta.value?.slugs.length === 0 ? '/leagues' : `/${encodeURIComponent(last.value)}/matches`
await navigateTo((await hasSession()) ? home : '/login', { replace: true })
</script>

<template>
  <div />
</template>
