/**
 * Serialize JSON for embedding inside a HTML <script> tag body
 * (`dangerouslySetInnerHTML` / inline bootstrap). Escapes `<` so a value like
 * `</script><script>…` cannot close the tag early (reflected XSS).
 */
export function serializeJsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}