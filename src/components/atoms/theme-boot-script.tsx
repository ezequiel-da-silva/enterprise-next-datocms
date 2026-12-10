type ThemeBootScriptProps = {
  /** Required on session/draft CSP (`nonce` + `strict-dynamic`); omit on public ISR routes. */
  nonce?: string;
};

/**
 * Sync theme-cookie boot before paint. Public CSP allows `/theme-boot.js` via `'self'`;
 * session CSP needs a matching `nonce` because `strict-dynamic` ignores host allowlists.
 */
export function ThemeBootScript({ nonce }: ThemeBootScriptProps) {
  return (
    // eslint-disable-next-line @next/next/no-sync-scripts -- FOUC-critical theme cookie before paint
    <script src="/theme-boot.js" nonce={nonce} />
  );
}
