import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// When VITE_ADSENSE_CLIENT is set (e.g. ca-pub-123...), put the AdSense script + verification meta
// into index.html and publish /ads.txt, which AdSense needs before it serves ads.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const client = (env.VITE_ADSENSE_CLIENT || "").trim();
  return {
    plugins: [
      react(),
      {
        name: "blanc-adsense",
        transformIndexHtml(html: string) {
          if (!client) return html;
          const tags =
            `<meta name="google-adsense-account" content="${client}">\n` +
            `    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>\n  `;
          return html.replace("</head>", tags + "</head>");
        },
        generateBundle() {
          if (!client) return;
          this.emitFile({
            type: "asset",
            fileName: "ads.txt",
            source: `google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`,
          });
        },
      },
    ],
  };
});
