import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "@/features/landing/landing-page";
import { getDictionary } from "@/lib/i18n";

// No og:image here: hosting supplies the project's social preview.
export const Route = createFileRoute("/")({
  head: () => {
    const { meta } = getDictionary();
    return {
      meta: [
        { title: meta.title },
        { name: "description", content: meta.description },
        { property: "og:title", content: meta.title },
        { property: "og:description", content: meta.description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: LandingPage,
});
