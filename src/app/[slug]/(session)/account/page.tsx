import { AccountView } from "@/components/sections/account-view";
import { DEFAULT_APP_LOCALE, isAppLocale } from "@/constants/i18n";
import { customerAccountRedirectUri, getCustomerOverview } from "@/infra/shopify/customer-account";
import { accountOAuthLocalNotice } from "@/lib/shopify/account-oauth-setup-hint";
import { getAccountCopy } from "@/infra/datocms/get-ui-strings";
import { isAccountErrorCode } from "@/lib/i18n/account-copy";
import { buildMetadata } from "@/lib/seo";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import {
  accountPath,
  CUSTOMER_COOKIE,
  isCustomerAccountEnabled,
  isSessionExpiring,
  readCustomerSession,
} from "@/lib/shopify/customer-session";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

type AccountPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string | string[] }>;
};

export async function generateMetadata({ params }: AccountPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isCustomerAccountEnabled() || !isAppLocale(slug)) {
    return buildUnavailableMetadata(
      unavailableFallbackTitle("account", isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE),
    );
  }
  const copy = await getAccountCopy(slug);
  return buildMetadata({
    title: copy.title,
    description: copy.description,
    path: accountPath(slug),
    locale: slug,
    noIndex: true,
  });
}

export default async function AccountPage({ params, searchParams }: AccountPageProps) {
  const { slug } = await params;
  if (!isCustomerAccountEnabled() || !isAppLocale(slug)) notFound();
  const rawError = (await searchParams).error;
  const error = typeof rawError === "string" && isAccountErrorCode(rawError) ? rawError : null;

  const session = readCustomerSession((await cookies()).get(CUSTOMER_COOKIE)?.value);
  if (session && isSessionExpiring(session)) {
    if (session.refreshToken) redirect(`/api/account/refresh?next=${encodeURIComponent(accountPath(slug))}`);
    const oauthLocalNotice = accountOAuthLocalNotice(slug, customerAccountRedirectUri());
    return (
      <AccountView
        locale={slug}
        copy={await getAccountCopy(slug)}
        customer={null}
        error={error}
        oauthLocalNotice={oauthLocalNotice}
      />
    );
  }

  const oauthCallbackUrl = customerAccountRedirectUri();
  const oauthLocalNotice = accountOAuthLocalNotice(slug, oauthCallbackUrl);

  const [copy, customer] = await Promise.all([
    getAccountCopy(slug),
    session ? getCustomerOverview(session.accessToken).then((overview) => overview ?? "error") : null,
  ]);
  return (
    <AccountView
      locale={slug}
      copy={copy}
      customer={customer}
      error={error}
      oauthLocalNotice={customer ? null : oauthLocalNotice}
    />
  );
}
