/**
 * 네이버 지도 v3(NCP) JS SDK 로더.
 * 스크립트를 한 번만 주입하고, window.naver.maps 준비가 끝나면 resolve 해요.
 *
 * Client ID 발급처에 따라 스크립트 파라미터가 달라요.
 * - 신규(Application Services > Maps): `ncpKeyId`
 * - 구(AI·NAVER API, 종료 예정): `ncpClientId`
 * 어느 쪽 키든 동작하도록 순서대로 시도하고, 인증 실패는 authFailure 콜백으로 감지해요.
 */
const PARAM_KEYS = ["ncpKeyId", "ncpClientId"] as const;

let loaderPromise: Promise<typeof naver.maps> | null = null;

export function loadNaverMaps(clientId: string): Promise<typeof naver.maps> {
  if (typeof window !== "undefined" && window.naver?.maps) {
    return Promise.resolve(window.naver.maps);
  }
  if (loaderPromise != null) return loaderPromise;

  loaderPromise = attempt(clientId, 0).catch((error) => {
    loaderPromise = null;
    throw error;
  });
  return loaderPromise;
}

function attempt(clientId: string, index: number): Promise<typeof naver.maps> {
  return new Promise((resolve, reject) => {
    const paramKey = PARAM_KEYS[index];
    const script = document.createElement("script");
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?${paramKey}=${encodeURIComponent(clientId)}`;
    script.async = true;

    let settled = false;
    const finish = () => {
      window.navermap_authFailure = undefined;
      script.remove();
    };

    const fallbackOrReject = (message: string) => {
      if (settled) return;
      settled = true;
      finish();
      if (index + 1 < PARAM_KEYS.length) {
        resolve(attempt(clientId, index + 1));
      } else {
        reject(new Error(message));
      }
    };

    // 스크립트는 로드되지만 키 인증이 실패하면 이 콜백이 호출돼요.
    window.navermap_authFailure = () =>
      fallbackOrReject("네이버 지도 인증 실패: Client ID와 등록 도메인을 확인해주세요.");

    script.onload = () => {
      // authFailure가 먼저 불릴 수 있으니 다음 틱에 성공 여부를 확정해요.
      setTimeout(() => {
        if (settled) return;
        if (window.naver?.maps) {
          settled = true;
          window.navermap_authFailure = undefined;
          resolve(window.naver.maps);
        } else {
          fallbackOrReject("네이버 지도 SDK가 로드되지 않았어요.");
        }
      }, 0);
    };

    script.onerror = () =>
      fallbackOrReject("네이버 지도 스크립트를 불러오지 못했어요. Client ID와 등록 도메인을 확인해주세요.");

    document.head.appendChild(script);
  });
}
