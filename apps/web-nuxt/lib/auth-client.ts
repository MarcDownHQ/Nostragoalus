import { createAuthClient } from 'better-auth/vue'
import { ssoClient } from '@better-auth/sso/client'
import { passkeyClient } from '@better-auth/passkey/client'
import { apiKeyClient } from '@better-auth/api-key/client'
import { adminClient, twoFactorClient } from 'better-auth/client/plugins'

export const authClient = createAuthClient({
  plugins: [
    ssoClient(),
    adminClient(),
    passkeyClient(),
    apiKeyClient(),
    twoFactorClient({
      // A sign-in that requires the second factor lands on the verification page.
      onTwoFactorRedirect() {
        const next = new URLSearchParams(window.location.search).get('next')
        window.location.href = next ? `/two-factor?next=${encodeURIComponent(next)}` : '/two-factor'
      },
    }),
  ],
})
export const { signIn, signUp, signOut, useSession } = authClient
