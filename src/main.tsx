import { createRoot } from "react-dom/client";
import { connectDirect } from "@/lib/hass/direct";
import "@/styles/index.css";
import { App } from "./app";
import { router } from "./router";

const { VITE_HASS_URL: hassUrl, VITE_HASS_TOKEN: token } = import.meta.env;
const container = document.getElementById("root");

if (!hassUrl || !token) {
  throw new Error(
    "Set VITE_HASS_URL and VITE_HASS_TOKEN in .env.development.local (see .env.example)",
  );
}
if (!container) {
  throw new Error("index.html is missing #root");
}

const store = await connectDirect(hassUrl, token);

createRoot(container).render(<App store={store} router={router} />);
