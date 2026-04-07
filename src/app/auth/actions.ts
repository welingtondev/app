'use server'

import { createClient } from '@/utils/supabase/server'
import { buildAppRedirectUrl } from '@/lib/auth-redirect'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export async function signInWithGoogle() {
  const supabase = await createClient()
  const requestHeaders = await headers()
  const redirectTo = buildAppRedirectUrl({
    origin: requestHeaders.get('origin'),
    host: requestHeaders.get('host'),
    forwardedHost: requestHeaders.get('x-forwarded-host'),
    forwardedProto: requestHeaders.get('x-forwarded-proto'),
    path: '/auth/callback',
  })

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
    },
  })

  if (error) {
    console.error('Error signing in with Google:', error.message)
    return redirect('/auth/login?error=' + error.message)
  }

  if (data.url) {
    return redirect(data.url)
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  return redirect('/')
}
