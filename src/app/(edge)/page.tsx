import { localeFromAcceptLanguage } from "@/lib/i18n/accept-language";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Fallback se o proxy não correr (ex. alguns ambientes de teste).
 * A home canónica é `/{locale}` — o redirect 308 principal está em `src/proxy.ts`.
 */
export default async function Home() {
  const accept = (await headers()).get("accept-language");
  redirect(`/${localeFromAcceptLanguage(accept)}`);
}
