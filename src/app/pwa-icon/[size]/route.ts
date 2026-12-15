import { isPwaIconSize, pwaBrandIconResponse, type PwaIconSize } from "@/lib/seo/pwa-brand-icon";
import { notFound } from "next/navigation";

type RouteProps = {
  params: Promise<{ size: string }>;
};

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

export async function GET(_request: Request, { params }: RouteProps) {
  const { size } = await params;
  if (!isPwaIconSize(size)) notFound();
  return pwaBrandIconResponse(Number(size) as PwaIconSize);
}