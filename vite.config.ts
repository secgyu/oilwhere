import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * 생성된 index.html의 에셋 태그에서 `crossorigin` 속성을 제거해요.
 * 토스 WebView CDN은 에셋 요청에 서명 쿠키를 요구하는데, crossorigin이 붙으면
 * 같은 출처여도 CORS(쿠키 미전송) 모드로 요청해 에셋이 거부되고 흰 화면이 날 수 있어요.
 */
function stripCrossorigin(): Plugin {
  return {
    name: "strip-crossorigin",
    transformIndexHtml: {
      order: "post",
      handler: (html) => html.replace(/\s+crossorigin\b/g, ""),
    },
  };
}

export default defineConfig({
  // 토스 WebView가 번들을 루트가 아닌 경로로 서빙해도 에셋(JS/CSS)이 풀리도록 상대경로로 참조해요.
  // (절대경로 "/assets/…"면 마운트 위치에 따라 스크립트 404 → 흰 화면이 날 수 있어요.)
  base: "./",
  plugins: [
    react({
      jsxImportSource: "@emotion/react",
      babel: { plugins: ["@emotion/babel-plugin"] },
    }),
    stripCrossorigin(),
  ],
  build: {
    // 수동 청크 분리(manualChunks)는 벤더 간 순환 의존성의 초기화 순서를 깨서
    // iOS WebView에서 "Cannot access 'X' before initialization"(TDZ) 흰 화면을 유발했어요.
    // Rollup이 안전한 순서로 묶도록 두고, 코드 분할은 화면별 React.lazy로만 합니다.
    chunkSizeWarningLimit: 1000,
  },
});
