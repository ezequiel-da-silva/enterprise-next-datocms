import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import { contactPagePath, getContactPage } from "@/infra/datocms/get-contact-page";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import { permanentRedirect } from "next/navigation";

/** Compat: `/contato` aponta para a Page configurada em Global setting. */
export default async function ContatoRedirectPage() {
  const page = await getContactPage(DEFAULT_APP_LOCALE, INCLUDE_DRAFTS_PUBLIC);
  permanentRedirect(contactPagePath(DEFAULT_APP_LOCALE, page));
}
