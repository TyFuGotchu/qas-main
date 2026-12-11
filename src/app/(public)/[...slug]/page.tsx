import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomBotInquiryForm } from "@/components/marketing/CustomBotInquiryForm";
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

  return (
    <>
      <ArticleView page={page} />
      {page.path === "/custom-bots" ? (
        <div id="inquiry" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-semibold text-[#F3F5F7]">Describe the bot</h2>
          <p className="mt-3 text-base leading-relaxed text-[#C9C2D6]">
            This form is the inquiry. It is not a checkout. Include the symbol, the session,
            the stop, and the daily loss.
          </p>
          <div className="mt-6">
            <CustomBotInquiryForm />
          </div>
        </div>
      ) : null}
    </>
  );
}
