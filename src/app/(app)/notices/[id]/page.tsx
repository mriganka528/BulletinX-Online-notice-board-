import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeArticle } from "@/components/board/notice-article";
import { getPublicNotice } from "@/lib/public-notices";
import { summaryFor } from "@/lib/notice-presentation";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const notice = await getPublicNotice(id);
  if (!notice) return { title: "Notice unavailable", robots: { index: false, follow: false } };
  const path = "/notices/" + encodeURIComponent(id);
  const description = summaryFor(notice.content);
  return {
    title: notice.title, description, alternates: { canonical: path, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { type: "article", title: notice.title, description, siteName: "BulletinX", url: path, publishedTime: (notice.publishAt ?? notice.dateCreated).toISOString(), modifiedTime: notice.dateUpdated.toISOString(), images: ["/assets/board-library.webp"] },
    twitter: { card: "summary_large_image", title: notice.title, description, images: ["/assets/board-library.webp"] },
  };
}

export default async function NoticePage({ params }: Props) {
  const { id } = await params;
  const notice = await getPublicNotice(id);
  if (!notice) notFound();
  const structuredData = {
    "@context": "https://schema.org", "@type": "Article",
    headline: notice.title, description: summaryFor(notice.content),
    datePublished: (notice.publishAt ?? notice.dateCreated).toISOString(), dateModified: notice.dateUpdated.toISOString(),
    mainEntityOfPage: getSiteUrl() + "/notices/" + encodeURIComponent(id),
    author: { "@type": "Organization", name: "BulletinX" },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\u003c") }} />
    <NoticeArticle notice={notice} />
  </>;
}
