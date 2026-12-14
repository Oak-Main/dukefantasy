import { buildFaqStructuredData, type AeoPageGuide } from "@/lib/aeo-content";

export function AeoStructuredData({ guide }: { guide: AeoPageGuide }) {
  if (!guide.faqs.length) return null;
  const faq = buildFaqStructuredData(guide);
  return (
    <script type="application/ld+json">
      {JSON.stringify(faq).replaceAll("<", "\\u003c")}
    </script>
  );
}
