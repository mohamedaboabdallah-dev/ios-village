import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/marcellus/400.css";
import "@fontsource-variable/jost";
import "./globals.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
