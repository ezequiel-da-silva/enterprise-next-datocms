/**
 * Public/ISR routes always read published CDA content.
 * Draft preview still flips the chrome banner via `/api/draft/status`; unpublished
 * records are not mixed into the Full Route Cache (keeps `Cache-Control` cacheable).
 * Session routes (`cart` / `account`) may call `draftMode()` locally when needed.
 */
export const INCLUDE_DRAFTS_PUBLIC = false;
