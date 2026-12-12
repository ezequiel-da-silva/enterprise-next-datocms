import {
  DocumentShell,
  documentShellMetadata,
  documentShellViewport,
} from "@/app/document-shell";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = documentShellMetadata;
export const viewport: Viewport = documentShellViewport;

/**
 * Root layout for routes outside `[slug]` (`/`, legacy redirects, root 404/error).
 * Static `lang="en"` — these paths do not carry a locale segment.
 */
export default function EdgeRootLayout({ children }: { children: React.ReactNode }) {
  return <DocumentShell lang="en">{children}</DocumentShell>;
}
