# oilwhere 오피넷 프록시 (Cloudflare Workers)

오피넷(Opinet) Open API는 (1) CORS 헤더를 내려주지 않아 브라우저/WebView에서 직접 호출할 수 없고, (2) API 키가 클라이언트 번들에 노출되는 문제가 있어요. 이 프록시는 그 두 가지를 해결합니다.

- API 키는 Cloudflare 시크릿(`OPINET_KEY`)으로만 보관해요. 클라이언트에는 절대 노출되지 않아요.
- 응답에 CORS 헤더를 붙여 미니앱에서 호출할 수 있게 해요.
- 위경도(WGS84)를 받아 오피넷이 쓰는 KATEC 좌표로 변환해 전달해요.

## 엔드포인트

- `GET /api/around?lat={위도}&lng={경도}&radius={m, 최대 5000}&sort={price|distance}&prodcd={유종코드}`
- `GET /api/detail?id={UNI_ID}`

유종코드: 휘발유 `B027`, 경유 `D047`, 고급휘발유 `B034`, 실내등유 `C004`, 자동차용 LPG `K015`

## 배포 방법

```bash
cd proxy
npm install

# 오피넷 API 키 등록 (opinet.co.kr 개발자센터에서 발급)
npx wrangler secret put OPINET_KEY

# (선택) 특정 Origin만 허용하려면 wrangler.toml의 ALLOWED_ORIGINS 주석을 해제

# 배포
npm run deploy
```

배포가 끝나면 `https://oilwhere-opinet-proxy.<계정>.workers.dev` 형태의 URL이 나와요.
이 URL을 미니앱 루트의 `.env`에 아래처럼 넣어주세요.

```
VITE_OPINET_PROXY_URL=https://oilwhere-opinet-proxy.<계정>.workers.dev
```

## 로컬 개발

```bash
npx wrangler dev
```

로컬에서 키를 쓰려면 `.dev.vars` 파일에 `OPINET_KEY=발급받은키`를 넣으세요. (이 파일은 커밋하지 마세요)
