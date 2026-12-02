import { useCallback, useEffect, useState, type FormEvent } from 'react'

import type { AppState } from '../../../core/types'
import ordexaIcon from '../assets/ordexa-icon.svg'
import { ordexa, type AccessRequest } from '../bridge'

const SAVED = 'ordexa.accessRequest' // the request this PC sent, so the waiting screen survives a restart
type Mode = 'signin' | 'request' | 'waiting'

export function Activation({ onDone }: { onDone: (s: AppState) => void }) {
  const [form, setForm] = useState({
    serverUrl: (import.meta.env.VITE_ORDEXA_SERVER_URL as string | undefined) ?? 'http://127.0.0.1:8000',
    // Laptop edition builds pre-fill the demo business (VITE_ORDEXA_BUSINESS_CODE / VITE_ORDEXA_DEMO_PASSWORD).
    tenantCode: (import.meta.env.VITE_ORDEXA_BUSINESS_CODE as string | undefined) ?? '',
    username: 'admin',
    password: (import.meta.env.VITE_ORDEXA_DEMO_PASSWORD as string | undefined) ?? '',
    deviceName: 'Counter PC',
  })
  const [saved, setSaved] = useState<AccessRequest | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED) ?? 'null')
    } catch {
      return null
    }
  })
  const [mode, setMode] = useState<Mode>(saved?.status === 'pending' ? 'waiting' : 'signin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  function remember(r: AccessRequest | null) {
    setSaved(r)
    if (r) localStorage.setItem(SAVED, JSON.stringify(r))
    else localStorage.removeItem(SAVED)
  }

  /** Approved: the sign-in form now points at Ordexa's server with their business code. */
  function useApproved(r: AccessRequest) {
    setForm((f) => ({ ...f, serverUrl: r.server_url, tenantCode: r.business_code, username: r.admin_username, password: '' }))
    setMode('signin')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const s = await ordexa().activate(form)
      if (saved) remember(null)
      onDone(s)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="center-page">
      <div className="card auth-card">
        <div className="brand-mark"><img src={ordexaIcon} alt="" />Ordexa ERP</div>
        {mode !== 'waiting' && (
          <div className="seg" role="tablist" aria-label="Sign in or ask for an account">
            <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => setMode('signin')}>
              Sign in
            </button>
            <button type="button" role="tab" aria-selected={mode === 'request'} className={mode === 'request' ? 'active' : ''} onClick={() => setMode('request')}>
              New business
            </button>
          </div>
        )}

        {mode === 'signin' && (
          <form className="auth-form" onSubmit={submit}>
            <h1>Activate this PC</h1>
            <p className="muted">An administrator signs in once. This PC then gets its own bill series and works offline.</p>
            {import.meta.env.VITE_ORDEXA_DEMO_PASSWORD && form.tenantCode === import.meta.env.VITE_ORDEXA_BUSINESS_CODE && (
              <p className="muted">Laptop edition: the server and the demo business run on this PC. Just press Activate.</p>
            )}
            {saved?.status === 'approved' && form.tenantCode === saved.business_code && (
              <div className="alert ok">Approved by Ordexa. Sign in with the password you chose when you asked.</div>
            )}
            <label>
              Server address
              <input value={form.serverUrl} onChange={set('serverUrl')} required />
            </label>
            <label>
              Business code
              <input value={form.tenantCode} onChange={set('tenantCode')} placeholder="e.g. ali-chemist" autoFocus required />
            </label>
            <div className="row-2">
              <label>
                Administrator
                <input value={form.username} onChange={set('username')} required />
              </label>
              <label>
                Password
                <input type="password" value={form.password} onChange={set('password')} required />
              </label>
            </div>
            <label>
              Name for this PC
              <input value={form.deviceName} onChange={set('deviceName')} required />
            </label>
            {error && <div className="alert error">{error}</div>}
            <button className="btn primary block" disabled={busy}>
              {busy ? 'Activating…' : 'Activate'}
            </button>
            <p className="muted small">
              No account yet?{' '}
              <button type="button" className="linklike" onClick={() => setMode('request')}>
                Ask Ordexa for one
              </button>
            </p>
          </form>
        )}

        {mode === 'request' && (
          <RequestForm
            onSent={(r) => {
              remember(r)
              setMode('waiting')
            }}
          />
        )}

        {mode === 'waiting' && saved && (
          <Waiting
            request={saved}
            onUpdate={remember}
            onApproved={useApproved}
            onNew={() => {
              remember(null)
              setMode('request')
            }}
          />
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ asking for an account */

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

function RequestForm({ onSent }: { onSent: (r: AccessRequest) => void }) {
  const [f, setF] = useState({ business_name: '', business_code: '', owner_name: '', phone: '', city: '', email: '', password: '', confirm: '', message: '' })
  const [codeEdited, setCodeEdited] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => {
    const v = e.target.value
    setF((x) => ({ ...x, [k]: v, ...(k === 'business_name' && !codeEdited ? { business_code: slug(v) } : {}) }))
    if (k === 'business_code') setCodeEdited(true)
  }

  async function send(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (f.password !== f.confirm) return setError('The two passwords are not the same.')
    setBusy(true)
    try {
      const { confirm: _c, ...body } = f
      onSent(await ordexa().requestAccess({ ...body, business_code: slug(f.business_code) }))
    } catch (err) {
      setError((err as Error).message.replace(/^server unreachable.*/, 'Could not reach Ordexa. Check the internet connection and try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={send}>
      <h1>Ask for an Ordexa account</h1>
      <p className="muted">
        Ordexa checks every business before it can use the app. Send your details; once we approve them, you sign in here with
        your business code and the password you choose below.
      </p>
      <label>
        Business name
        <input value={f.business_name} onChange={set('business_name')} placeholder="e.g. Rehman Pharma Distributors" required minLength={2} autoFocus />
      </label>
      <label>
        Business code <span className="muted small">(you type this to sign in)</span>
        <input value={f.business_code} onChange={set('business_code')} placeholder="e.g. rehman-pharma" required minLength={3} pattern="[a-z0-9][a-z0-9-]{1,38}[a-z0-9]" title="lowercase letters, digits and -" />
      </label>
      <div className="row-2">
        <label>
          Your name
          <input value={f.owner_name} onChange={set('owner_name')} required minLength={2} />
        </label>
        <label>
          Phone (WhatsApp)
          <input value={f.phone} onChange={set('phone')} placeholder="+92 300 1234567" required inputMode="tel" />
        </label>
      </div>
      <div className="row-2">
        <label>
          City
          <input value={f.city} onChange={set('city')} placeholder="e.g. Lahore" />
        </label>
        <label>
          Email <span className="muted small">(optional)</span>
          <input type="email" value={f.email} onChange={set('email')} />
        </label>
      </div>
      <div className="row-2">
        <label>
          Administrator password
          <input type="password" value={f.password} onChange={set('password')} required minLength={8} autoComplete="new-password" />
        </label>
        <label>
          Type it again
          <input type="password" value={f.confirm} onChange={set('confirm')} required minLength={8} autoComplete="new-password" />
        </label>
      </div>
      <label>
        Anything we should know? <span className="muted small">(optional)</span>
        <textarea rows={2} value={f.message} onChange={set('message')} placeholder="How many counters, which software you use today…" />
      </label>
      {error && <div className="alert error">{error}</div>}
      <button className="btn primary block" disabled={busy}>
        {busy ? 'Sending…' : 'Send request to Ordexa'}
      </button>
    </form>
  )
}

/* ------------------------------------------------------------------ waiting for the owner */

function Waiting({
  request,
  onUpdate,
  onApproved,
  onNew,
}: {
  request: AccessRequest
  onUpdate: (r: AccessRequest) => void
  onApproved: (r: AccessRequest) => void
  onNew: () => void
}) {
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const check = useCallback(async () => {
    setChecking(true)
    try {
      const r = await ordexa().accessStatus(request.id)
      setError(null)
      onUpdate(r)
    } catch (err) {
      setError((err as Error).message.startsWith('server unreachable') ? 'Could not reach Ordexa; will try again.' : (err as Error).message)
    } finally {
      setChecking(false)
    }
  }, [request.id, onUpdate])

  useEffect(() => {
    if (request.status !== 'pending') return
    const t = setInterval(check, 20_000)
    return () => clearInterval(t)
  }, [request.status, check])

  return (
    <div className="auth-form">
      {request.status === 'pending' && (
        <>
          <h1>Waiting for approval</h1>
          <p className="muted">
            <b>{request.business_name}</b> ({request.business_code}) has asked for an Ordexa account. The Ordexa team checks
            every business before it can sign in; this page updates by itself as soon as yours is approved.
          </p>
          <div className="pending-pulse" aria-live="polite">
            <span className="dot" /> {checking ? 'Checking…' : 'Pending review'}
          </div>
          {error && <div className="alert error">{error}</div>}
          <button type="button" className="btn block" onClick={check} disabled={checking}>
            Check now
          </button>
          <p className="muted small">
            Sent the wrong details?{' '}
            <button type="button" className="linklike" onClick={onNew}>
              Send a new request
            </button>
          </p>
        </>
      )}
      {request.status === 'approved' && (
        <>
          <h1>You're approved</h1>
          <p className="muted">
            <b>{request.business_name}</b> can now use Ordexa. Sign in with business code <b>{request.business_code}</b>,
            administrator <b>{request.admin_username}</b> and the password you chose.
          </p>
          <button type="button" className="btn primary block" onClick={() => onApproved(request)}>
            Continue to sign in
          </button>
        </>
      )}
      {request.status === 'rejected' && (
        <>
          <h1>Not approved</h1>
          <p className="muted">
            Ordexa could not approve <b>{request.business_name}</b>.{request.decision_note ? ` Reason: ${request.decision_note}` : ''}
          </p>
          <button type="button" className="btn block" onClick={onNew}>
            Send a new request
          </button>
        </>
      )}
    </div>
  )
}
