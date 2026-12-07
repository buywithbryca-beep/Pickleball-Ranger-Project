import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";
const node = document.getElementById("root")!;
const app = <App path={window.location.pathname.replace(/\/$/, "") || "/"} />;
if (node.hasChildNodes()) hydrateRoot(node, app);
else createRoot(node).render(app);
