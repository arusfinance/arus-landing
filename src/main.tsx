import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import Demo from "./demo/Demo";
import { isDemoPath } from "./demo/logic";
import Demo2 from "./demo2/Demo2";
import { isDemo2Path } from "./demo2/logic2";

const path = window.location.pathname;
const isDemo = isDemoPath(path);
const isDemo2 = isDemo2Path(path);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isDemo2 ? <Demo2 /> : isDemo ? <Demo /> : <App />}
  </StrictMode>,
);
