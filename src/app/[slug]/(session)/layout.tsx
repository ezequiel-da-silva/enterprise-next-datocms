import { ThemeBootScript } from "@/components/atoms/theme-boot-script";
import { getNonce } from "@/lib/nonce";

/**
 * Cart / account / wishlist / order — proxy emits nonce + `strict-dynamic`.
 * `getNonce()` here is fine: these segments are already dynamic.
 */
export default async function SessionSegmentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = await getNonce();
  return (
    <>
      <ThemeBootScript nonce={nonce} />
      {children}
    </>
  );
}
