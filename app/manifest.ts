import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SISPro & Ochloo AI Туслах",
    short_name: "SIS Chatbot",
    description: "SISPro, SISOne болон USG Ochloo Express-ийн албан ёсны AI туслах",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1120",
    theme_color: "#0b1120",
    icons: [
      {
        src: "/usg-mascot.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}