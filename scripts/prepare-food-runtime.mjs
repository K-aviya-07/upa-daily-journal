import { cpSync, mkdirSync } from "node:fs";
const publicRuntime = new URL("../public/food-runtime/", import.meta.url);
mkdirSync(publicRuntime, { recursive: true });
cpSync(
  new URL("../node_modules/@mediapipe/tasks-vision/wasm/", import.meta.url),
  publicRuntime,
  { recursive: true },
);
