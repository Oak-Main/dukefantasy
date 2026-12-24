import { AeoStructuredData } from "@/components/AeoStructuredData";
import { EditionStructuredData } from "@/components/edition-structured-data";
import { homepageFeature } from "@/components/feature/homepage-feature";
import { HubApp } from "@/components/HubApp";
import { HOME_AEO_GUIDE } from "@/lib/aeo-content";
import { indexablePage, routeSearchCopy } from "@/lib/route-metadata";
import { brand } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata = {
  ...routeSearchCopy["/"],
  robots: indexablePage,
  alternates: { canonical: brand.siteUrl },
  openGraph: { ...routeSearchCopy["/"], url: brand.siteUrl },
  twitter: routeSearchCopy["/"],
};

export default function Home() {
  return (
    <>
      <EditionStructuredData path="/" />
      <AeoStructuredData guide={HOME_AEO_GUIDE} />
      <HubApp path="/" homepageLead={homepageFeature(process.env.DUKEFANTASY_HOMEPAGE_FEATURE)} />
    </>
  );
}
