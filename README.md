# oilwhere - 내 주변 최저가 주유소

현재 위치 기준으로 주변 주유소를 가격순/거리순으로 보여주는 앱인토스(WebView) 미니앱이에요. 오피넷(한국석유공사 Opinet) Open API의 실데이터를 사용해요.

## 기능

- 현재 위치 기반 반경 5km 주변 주유소 조회 (`@apps-in-toss/web-framework`의 위치 API)
- 유종 선택(휘발유/경유/고급휘발유/LPG/실내등유), 가격순·거리순 정렬
- 주유소 상세(유종별 가격, 주소, 전화, 편의시설) + 지도(Leaflet + OpenStreetMap)
- TDS(`@toss/tds-mobile`)로 구성한 토스 스타일 UI

## 구조

```
src/
  api/opinet.ts         오피넷 프록시 호출 클라이언트
  lib/coords.ts         KATEC <-> 위경도(WGS84) 좌표 변환 (proj4)
  lib/format.ts         가격/거리 포맷
  config/fuels.ts       유종/브랜드 메타데이터
  hooks/                위치, 목록, 상세, 내비게이션 훅
  components/           StationListItem, StationMap
  screens/              목록/상세 화면
proxy/                  오피넷 프록시 (Cloudflare Workers) — 별도 배포
```

## 사전 준비: 오피넷 프록시 배포 (필수)

오피넷 API는 CORS 헤더를 내려주지 않아 WebView에서 직접 호출할 수 없고, API 키가 클라이언트에 노출되는 문제가 있어요. 그래서 `proxy/`에 들어있는 얇은 프록시를 먼저 배포해야 해요.

1. [opinet.co.kr 개발자센터](https://www.opinet.co.kr)에서 Open API 키 발급
2. 프록시 배포 (자세한 내용은 [proxy/README.md](proxy/README.md))
   ```bash
   cd proxy
   npm install
   npx wrangler secret put OPINET_KEY   # 발급받은 키 입력
   npm run deploy
   ```
3. 발급된 워커 주소를 프로젝트 루트 `.env`에 설정
   ```bash
   cp .env.example .env
   # .env 파일의 VITE_OPINET_PROXY_URL 값을 배포된 주소로 변경
   ```

## 개발

```bash
npm install
npm run dev
```

## 배포

비게임 미니앱은 앱인토스 콘솔에서 '앱 내 기능'을 최소 1개 등록해야 출시 검수를 통과할 수 있어요.

```bash
npm run build
npm run deploy
```

## 유용한 링크

- [앱인토스 콘솔](https://apps-in-toss.toss.im/)
- [앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/)
