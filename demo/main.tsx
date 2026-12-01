import { createRoot } from "react-dom/client";
import { App } from "./App";
import { ulanish } from "./store";

createRoot(document.getElementById("ilova")!).render(<App />);
void ulanish();
