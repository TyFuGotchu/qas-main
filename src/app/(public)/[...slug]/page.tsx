import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/seo/ArticleView";
import { routedSeoPages, seoPageByPath } from "@/lib/seo/articles";
import { pageMetadata } from "@/lib/seo/metadata";

type Params = { slug: string[] };

export function generateStaticParams() {
  return routedSeoPages.map((page) => ({
    slug: page.path.split("/").filter(Boolean),
  }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const page = seoPageByPath(`/${params.slug.join("/")}`);
  if (!page) return {};
  const metadata = pageMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    keywords: [page.keyword],
  });
  if (!page.noindex) return metadata;
  return {
    ...metadata,
    robots: { index: false, follow: true },
  };
}

export default function SeoArticlePage({ params }: { params: Params }) {
  const page = seoPageByPath(`/${params.slug.join("/")}`);
  if (!page) notFound();

  return <ArticleView page={page} />;
}
