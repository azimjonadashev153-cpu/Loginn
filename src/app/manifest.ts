import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Navigator AI — Intelligent Navigation",
    short_name: "Navigator AI",
    description: "AI-powered navigation, local discovery, live weather, traffic, prayer times, currency and safety.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#061016",
    theme_color: "#061016",
    categories: ["navigation", "travel", "utilities"],
    lang: "en",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Plan a route", short_name: "Route", description: "Open the AI route planner", url: "/#live-map", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] },
      { name: "Nearby places", short_name: "Nearby", description: "Explore nearby essentials", url: "/#nearby", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] },
    ],
  };
}
