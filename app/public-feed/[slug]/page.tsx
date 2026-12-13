import { redirect } from "next/navigation";

export default async function PublicFeedRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/feed/${slug}`);
}
