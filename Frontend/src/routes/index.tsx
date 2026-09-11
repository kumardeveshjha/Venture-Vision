import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/venture-vision/app-shell";
import { PortfolioPage } from "@/components/venture-vision/portfolio-page";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Portfolio Health Intelligence — Venture Vision" }, { name: "description", content: "Monitor early warning signals and risk across your venture capital portfolio." }, { property: "og:title", content: "Portfolio Health Intelligence — Venture Vision" }, { property: "og:description", content: "Monitor early warning signals and risk across your venture capital portfolio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => <AppShell><PortfolioPage /></AppShell>,
});
