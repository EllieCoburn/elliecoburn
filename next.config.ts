import type { NextConfig } from "next";

// Old Squarespace URLs, so existing links, bookmarks and search results keep working.
const legacy: Record<string, string> = {
  "/about": "/about",
  "/meet-ellie": "/about",
  "/investment": "/collections",
  "/portfolio": "/stories",
  "/work-with-ellie": "/book",
  "/book-your-session-copy": "/book",
  "/birthphotography": "/births",
  "/birth-stories": "/stories/birth",
  "/family-stories": "/stories/family",
  "/love-stories": "/stories/love",
  "/studio-stories": "/stories/studio",
  "/brandingstories": "/stories/branding",
  "/new-life-stories": "/stories/new-life",
};

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920],
    qualities: [70, 78],
  },
  async redirects() {
    return Object.entries(legacy)
      .filter(([from, to]) => from !== to)
      .map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default config;
