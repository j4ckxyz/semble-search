import Logo from './Logo'
import { loginAction } from '@/app/actions'

const errorMessages: Record<string, string> = {
  invalid_key: 'Invalid API key — please check and try again.',
  missing_key: 'Please enter your API key.',
}

export default function LoginForm({ error }: { error?: string }) {
  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-[480px]">
      <Logo size="lg" />

      <div className="w-full flex flex-col gap-1">
        <p className="text-sm text-[var(--color-muted)] text-center">
          Connect your Semble account to search the web you trust.
        </p>
      </div>

      <form action={loginAction} className="flex flex-col gap-4 w-full">
        <input
          name="apiKey"
          type="password"
          placeholder="Paste your API key"
          aria-label="Semble API key"
          autoFocus
          autoComplete="off"
          required
          className="search-input"
        />
        {error && (
          <p className="text-sm text-center" style={{ color: 'var(--color-danger)' }}>
            {errorMessages[error] ?? 'Something went wrong.'}
          </p>
        )}
        <div className="flex justify-center">
          <button type="submit" className="btn-primary">
            Connect to Semble
          </button>
        </div>
      </form>

      <p className="text-xs text-[var(--color-muted)] text-center">
        Get your key at{' '}
        <a
          href="https://semble.so/settings/api-keys"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-[var(--color-text)] transition-colors"
        >
          semble.so/settings/api-keys
        </a>
      </p>
    </div>
  )
}
