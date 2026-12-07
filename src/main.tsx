import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";
import "./website.css";
import "./reference-website.css";
import "./pages/mobile-card.css";
if (window.location.pathname.replace(/\/$/, "") === "/card") {
  const viewport = document.querySelector<HTMLMetaElement>(
    'meta[name="viewport"]',
  );
  if (viewport)
    viewport.content =
      "width=device-width, initial-scale=1.0, viewport-fit=cover";
  if (!document.querySelector('link[rel="manifest"]')) {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "/card.webmanifest";
    document.head.append(manifest);
  }
  if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
    const standalone = document.createElement("meta");
    standalone.name = "apple-mobile-web-app-capable";
    standalone.content = "yes";
    document.head.append(standalone);
  }
  if (!document.querySelector('link[rel="apple-touch-icon"]')) {
    const icon = document.createElement("link");
    icon.rel = "apple-touch-icon";
    icon.href = "/card-icon-192.png";
    document.head.append(icon);
  }
}
const node = document.getElementById("root")!;
const app = <App path={window.location.pathname.replace(/\/$/, "") || "/"} />;
if (node.hasChildNodes()) hydrateRoot(node, app);
else createRoot(node).render(app);
