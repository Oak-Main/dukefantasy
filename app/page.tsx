import { EditionStructuredData } from "@/components/edition-structured-data";
import { homepageFeature } from "@/components/feature/homepage-feature";
import { HubApp } from "@/components/HubApp";
import { routeSearchCopy } from "@/lib/route-metadata";
import { brand } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata = {
  ...routeSearchCopy["/"],
  alternates: { canonical: brand.siteUrl },
  openGraph: { ...routeSearchCopy["/"], url: brand.siteUrl },
  twitter: routeSearchCopy["/"],
};

export default function Home() {
  return (
    <>
      <EditionStructuredData path="/" />
      <HubApp path="/" homepageLead={homepageFeature(process.env.DUKEFANTASY_HOMEPAGE_FEATURE)} />
    </>
  );
}
