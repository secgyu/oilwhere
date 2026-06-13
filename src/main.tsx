import { TDSMobileAITProvider } from "@toss/tds-mobile-ait";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import config from "../granite.config.ts";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./lib/theme";
import "./index.css";

// 렌더 밖(이펙트·프로미스·모듈 로드)에서 발생한 에러도 흰 화면 대신 화면에 노출해요. (WebView 진단용)
function showFatal(message: string): void {
  const el = document.getElementById("root");
  if (el == null) return;
  el.innerHTML = `<div style="padding:20px;font:13px/1.5 monospace;color:#E2231A;white-space:pre-wrap;word-break:break-word">전역 오류\n${message}</div>`;
}
window.addEventListener("error", (e) => {
  // 이미지/스크립트 로드 실패(리소스 에러)는 정상 화면을 지우지 않도록 무시하고, 진짜 JS 예외만 노출해요.
  if (e.error instanceof Error) showFatal(e.error.message + "\n" + (e.error.stack ?? ""));
});
window.addEventListener("unhandledrejection", (e) => {
  const reason = e.reason as { stack?: string } | undefined;
  showFatal(String(reason?.stack ?? e.reason));
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <TDSMobileAITProvider brandPrimaryColor={config.brand.primaryColor}>
        <App />
      </TDSMobileAITProvider>
    </ErrorBoundary>
  </StrictMode>,
);
