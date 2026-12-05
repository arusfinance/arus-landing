import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import Demo from "./demo/Demo";
import { isDemoPath } from "./demo/logic";

const isDemo = isDemoPath(window.location.pathname);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isDemo ? <Demo /> : <App />}
  </StrictMode>,
);
