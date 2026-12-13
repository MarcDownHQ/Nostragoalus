import { afterEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { MatchListItem } from '../composables/useMatches'
import NextMatchCta from './NextMatchCta.vue'

const next = { id: 'm-next', status: 'SCHEDULED', kickoffTime: new Date(Date.now() + 7200000).toISOString(), homeTeam: 'France', awayTeam: 'Brazil' } as MatchListItem
const live = { ...next, id: 'm-live', status: 'LIVE', homeTeam: 'Spain', awayTeam: 'Germany', fullTimeHome: 2, fullTimeAway: 1 } as MatchListItem
const mounted: Array<{ unmount: () => void }> = []

async function setup(matches: MatchListItem[]) {
  const wrapper = await mountSuspended(NextMatchCta, { props: { matches } })
  mounted.push(wrapper)
  return wrapper
}

afterEach(() => mounted.splice(0).forEach(w => w.unmount()))

describe('match shortcuts', () => {
  it('hides both actions when all matches are over', async () => {
    const c = await setup([{ ...next, status: 'FINISHED' }])
    expect(c.text()).toBe('')
  })

  it('links to a single live fixture and jumps to the next kickoff', async () => {
    const c = await setup([next, live])
    expect(c.text()).toContain('France')
    expect(c.text()).toContain('Spain')
    expect(c.text()).toContain('2 - 1')
    expect(c.get('a').attributes('href')).toMatch(/\/matches\/m-live$/)
    await c.get('button').trigger('click')
    expect(c.emitted('showNext')).toEqual([['m-next']])
  })

  it('groups simultaneous games, including paused games, and reacts to a final whistle', async () => {
    const c = await setup([live, { ...live, id: 'm-other', status: 'PAUSED' }])
    expect(c.text()).toContain('2 matches in play')
    await c.get('button').trigger('click')
    expect(c.emitted('showLive')).toEqual([['m-live']])
    await c.setProps({ matches: [live] })
    expect(c.get('a').attributes('href')).toMatch(/\/matches\/m-live$/)
  })
})
