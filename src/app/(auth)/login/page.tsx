'use client'

import { useState, useEffect, Suspense } from 'react'
import Image from 'next/image'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PORTAL_CONFIG, type Portal } from '@/types'
import { Button } from '@/components/ui/Button'
import { FormGroup, Input } from '@/components/ui/FormElements'

const DEMO_CREDS: Record<Portal, { email: string; password: string }> = {
  admin: { email: 'admin@avms.gov.ng', password: 'Admin@2026' },
  hotel: { email: 'manager@grandhotel.com', password: 'Hotel@2026' },
  insurer: { email: 'agent@aiico.com', password: 'Insure@2026' },
  ntdc: { email: 'inspector@ntda.gov.ng', password: 'NTDC@2026' },
  law: { email: 'intel@dss.gov.ng', password: 'DSS@2026' },
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const portalParam = searchParams.get('portal') as Portal | null
  const portal = portalParam && PORTAL_CONFIG[portalParam] ? portalParam : 'admin'
  const config = PORTAL_CONFIG[portal]
  const demo = DEMO_CREDS[portal]

  const [email, setEmail] = useState(demo.email)
  const [password, setPassword] = useState(demo.password)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setEmail(demo.email)
    setPassword(demo.password)
    setError('')
  }, [portal, demo.email, demo.password])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await signIn('credentials', { email, password, redirect: false })
    if (result?.error) {
      setError('Invalid email or password. Please try again.')
      setLoading(false)
      return
    }
    router.push(`/${portal}/dashboard`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #004d2a 0%, #008751 60%, #00704a 100%)' }}>
      {/* Pattern overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />

      <div className="relative z-10 bg-white rounded-lg w-full max-w-[460px] p-8 shadow-lg"
        style={{ borderTop: '4px solid #008751' }}>
        <div className="flex items-center gap-3.5 mb-5">
          <Image src="/logos/ntda-logo.png" alt="NTDA" width={44} height={40} className="shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{config.icon}</span>
              <h2 className="text-xl font-bold text-ink">{config.label}</h2>
            </div>
            <p className="text-[13px] text-muted">AVMS VisitGuard &middot; NTDA</p>
          </div>
        </div>

        <p className="text-[15px] text-muted mb-6">Sign in to access {config.label.toLowerCase()}</p>

        <div className="bg-bg border border-border rounded-md px-4 py-3 mb-6">
          <div className="text-[12px] font-bold uppercase tracking-wider text-muted mb-1">Demo Credentials</div>
          <code className="text-[13px] text-ink2 font-mono leading-relaxed">
            Email: {demo.email}<br />
            Pass: {demo.password}
          </code>
        </div>

        {error && (
          <div className="bg-danger-light border border-danger-border rounded-md px-4 py-3 text-[14px] text-danger mb-4">{error}</div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <FormGroup label="Email Address" required>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" />
          </FormGroup>
          <FormGroup label="Password" required>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          </FormGroup>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/')}>&larr; Back</Button>
            <Button type="submit" loading={loading}>{loading ? 'Signing in...' : 'Sign In'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(160deg, #004d2a 0%, #008751 60%, #00704a 100%)' }}>
        <div className="text-white/50 text-sm">Loading...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
