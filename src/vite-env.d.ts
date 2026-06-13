/// <reference types="vite/client" />
/// <reference types="navermaps" />

interface ImportMetaEnv {
  /** 오피넷 프록시(Cloudflare Workers) 주소. */
  readonly VITE_OPINET_PROXY_URL?: string;
  /** 네이버 지도 v3(NCP) Client ID(ncpKeyId). 공개 키이며 등록 도메인으로 제한돼요. */
  readonly VITE_NAVER_MAP_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  naver: typeof naver;
  /** 네이버 지도 Open API 인증 실패 시 호출되는 전역 콜백. */
  navermap_authFailure?: () => void;
}

declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}
