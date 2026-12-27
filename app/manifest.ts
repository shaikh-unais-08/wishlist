import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wishwell — wishlist & savings planner",
    short_name: "Wishwell",
    description: "A calm place to plan for the things you want.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8f5",
    theme_color: "#f7f8f5",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
