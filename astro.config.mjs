import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    starlight({
      title: "FasterChat Documentation",
      description: "FasterChat Documentation Site",
      sidebar: [
        {
          label: "Getting Started",
          autogenerate: { directory: "getting-started" },
        },
        {
          label: "Providers",
          autogenerate: { directory: "providers" },
        },
        {
          label: "Features",
          autogenerate: { directory: "features" },
        },
        {
          label: "Deployment",
          autogenerate: { directory: "deployment" },
        },
        {
          label: "API Reference",
          autogenerate: { directory: "api-reference" },
        },
        {
          label: "Troubleshooting",
          autogenerate: { directory: "troubleshooting" },
        },
        {
          label: "Advanced",
          autogenerate: { directory: "advanced" },
        },
        {
          label: "Contributing",
          autogenerate: { directory: "contributing" },
        },
        {
          label: "Project",
          items: [
            "faq",
            "security",
            "architecture",
            "roadmap",
          ],
        },
      ],
      lastUpdated: true,
      pagination: true,
    }),
  ],
});
