/**
 * 네이버 지도 v3(NCP) JS SDK 로더.
 * 스크립트를 한 번만 주입하고, window.naver.maps 준비가 끝나면 resolve 해요.
 * Client ID(ncpKeyId)는 공개 키이며 등록 도메인으로 사용이 제한돼요.
 */
let loaderPromise: Promise<typeof naver.maps> | null = null;

export function loadNaverMaps(clientId: string): Promise<typeof naver.maps> {
  if (typeof window !== "undefined" && window.naver?.maps) {
    return Promise.resolve(window.naver.maps);
  }
  if (loaderPromise != null) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(clientId)}`;
    script.async = true;
    script.onload = () => {
      if (window.naver?.maps) {
        resolve(window.naver.maps);
      } else {
        reject(new Error("네이버 지도 SDK가 로드되지 않았어요."));
      }
    };
    script.onerror = () => {
      loaderPromise = null;
      reject(new Error("네이버 지도 스크립트를 불러오지 못했어요. Client ID와 등록 도메인을 확인해주세요."));
    };
    document.head.appendChild(script);
  });

  return loaderPromise;
}
