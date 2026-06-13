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

/**
 * (진단용) 에셋 로드 실패·모듈 로드 단계의 조기 에러를 화면에 강제로 노출해요.
 * React/핸들러가 뜨기 전에 죽는 흰 화면 원인을 잡기 위한 임시 코드예요.
 */
function injectEarlyDiag(): Plugin {
  const script = `(function(){function show(m){var r=document.getElementById('root')||document.body;var d=document.createElement('pre');d.style.cssText='margin:0;padding:16px;font:12px/1.4 monospace;color:#E2231A;white-space:pre-wrap;word-break:break-word';d.textContent='[조기오류] '+m;r.appendChild(d);}function fmt(err){if(!err)return String(err);return (err.name||'Error')+': '+(err.message||'')+'\\n'+(err.stack||'');}window.addEventListener('error',function(e){var t=e.target;if(t&&(t.tagName==='SCRIPT'||t.tagName==='LINK')){show('리소스 로드 실패: '+(t.src||t.href));}else if(e.error){show(fmt(e.error));}else if(e.message){show(e.message);}},true);window.addEventListener('unhandledrejection',function(e){show('reject: '+fmt(e.reason));});})();`;
  return {
    name: "inject-early-diag",
    transformIndexHtml: {
      order: "post",
      handler: (html) => ({
        html,
        tags: [{ tag: "script", children: script, injectTo: "head-prepend" }],
      }),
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
    injectEarlyDiag(),
  ],
  build: {
    // 수동 청크 분리(manualChunks)는 벤더 간 순환 의존성의 초기화 순서를 깨서
    // iOS WebView에서 "Cannot access 'X' before initialization"(TDZ) 흰 화면을 유발했어요.
    // Rollup이 안전한 순서로 묶도록 두고, 코드 분할은 화면별 React.lazy로만 합니다.
    chunkSizeWarningLimit: 1000,
  },
});
