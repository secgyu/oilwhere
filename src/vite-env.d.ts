/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 오피넷 프록시(Cloudflare Workers) 주소. 없으면 목업 데이터로 동작해요. */
  readonly VITE_OPINET_PROXY_URL?: string;
  /** "true"면 프록시 주소가 있어도 강제로 목업 데이터를 사용해요. */
  readonly VITE_USE_MOCK_DATA?: string;
  /** (선택) 키 기반 지도 SDK를 쓸 때의 공개 키. 현재 목업은 OpenStreetMap 타일을 사용해요. */
  readonly VITE_MAP_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}
