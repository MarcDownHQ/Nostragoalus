import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import BannerArt from './BannerArt.vue'

const skin = ref<string | null>(null)
mockNuxtImport('useSkin', () => () => ({ skin }))

beforeEach(() => {
  skin.value = null
})
afterEach(() => {
  skin.value = null
})

describe('BannerArt planet', () => {
  it('renders the football planet when no skin is active', async () => {
    const wrapper = await mountSuspended(BannerArt)
    expect(wrapper.html()).toContain('url(#ball)')
  })

  it('swaps in the active pony head, dropping the football planet', async () => {
    skin.value = 'pinkie'
    const wrapper = await mountSuspended(BannerArt)
    const html = wrapper.html()
    expect(html).toContain('/skins/pinkie.png') // Pinkie's head image
    expect(html).not.toContain('url(#ball)')
  })
})
