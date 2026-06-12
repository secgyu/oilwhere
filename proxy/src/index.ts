/**
 * 오피넷(Opinet) Open API 프록시 - Cloudflare Workers
 *
 * 역할
 * - 오피넷 API 키(OPINET_KEY)를 서버 시크릿으로 숨겨, 클라이언트 번들에 노출되지 않게 함
 * - 오피넷이 내려주지 않는 CORS 헤더를 붙여 WebView/브라우저에서 호출 가능하게 함
 *
 * 엔드포인트
 * - GET /api/around?lng={경도}&lat={위도}&radius={m}&sort={price|distance}&prodcd={유종코드}
 * - GET /api/detail?id={UNI_ID}
 *
 * 좌표 변환(WGS84 -> KATEC)은 클라이언트에서 수행하고, 여기서는 변환된 x,y를 받지 않고
 * 위경도를 받아 KATEC으로 변환 후 전달한다. 변환 로직은 client와 동일한 proj4 정의를 사용한다.
 */

import proj4 from "proj4";

export interface Env {
  /** 오피넷 Open API 키. `wrangler secret put OPINET_KEY`로 설정 */
  OPINET_KEY: string;
  /** 공공데이터포털 자동차 표시연비 API 키(Decoding). `wrangler secret put CAREFF_KEY`로 설정 */
  CAREFF_KEY?: string;
  /** 허용할 Origin 목록(쉼표 구분). 미설정 시 모든 Origin 허용 */
  ALLOWED_ORIGINS?: string;
}

const OPINET_BASE = "https://www.opinet.co.kr/api";
const CAREFF_URL = "https://apis.data.go.kr/B553530/CAREFF/CAREFF_LIST";

const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";
const KATEC =
  "+proj=tmerc +lat_0=38 +lon_0=128 +ellps=bessel +units=m +x_0=400000 +y_0=600000 +k=0.9999 +towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43 +no_defs";

const SORT_MAP: Record<string, string> = { price: "1", distance: "2" };
const VALID_PRODCD = new Set(["B027", "D047", "B034", "C004", "K015"]);

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const allowList = (env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const allowOrigin =
    allowList.length === 0 || (origin != null && allowList.includes(origin)) ? (origin ?? "*") : allowList[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

async function forwardToOpinet(
  path: string,
  params: Record<string, string>,
  env: Env,
  cors: Record<string, string>,
): Promise<Response> {
  const url = new URL(`${OPINET_BASE}/${path}`);
  url.searchParams.set("code", env.OPINET_KEY);
  url.searchParams.set("out", "json");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const upstream = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
  });

  const text = await upstream.text();

  // 오피넷은 응답 본문에 공백/개행이 섞여 내려오는 경우가 있어 trim 후 파싱한다.
  let data: unknown;
  try {
    data = JSON.parse(text.trim());
  } catch {
    return json({ error: "오피넷 응답을 해석하지 못했어요.", raw: text.slice(0, 200) }, 502, cors);
  }

  return json(data, 200, cors);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== "GET") {
      return json({ error: "GET만 지원해요." }, 405, cors);
    }

    const { pathname, searchParams } = new URL(request.url);

    try {
      // 자동차 표시연비(공공데이터포털) - 오피넷 키와 무관하게 동작해요.
      if (pathname === "/api/car-efficiency") {
        if (!env.CAREFF_KEY) {
          return json({ error: "서버에 CAREFF_KEY가 설정되지 않았어요." }, 500, cors);
        }
        const maker = (searchParams.get("maker") ?? "").trim();
        const model = (searchParams.get("model") ?? "").trim();
        if (!maker && !model) {
          return json({ error: "maker 또는 model이 필요해요." }, 400, cors);
        }

        const url = new URL(CAREFF_URL);
        url.searchParams.set("serviceKey", env.CAREFF_KEY);
        url.searchParams.set("apiType", "json");
        url.searchParams.set("pageNo", "1");
        url.searchParams.set("numOfRows", "80");
        if (maker) url.searchParams.set("q1", maker);
        if (model) url.searchParams.set("q2", model);

        const upstream = await fetch(url.toString(), { headers: { Accept: "application/json" } });
        const text = await upstream.text();
        let data: unknown;
        try {
          data = JSON.parse(text.trim());
        } catch {
          return json({ error: "연비 API 응답을 해석하지 못했어요.", raw: text.slice(0, 300) }, 502, cors);
        }
        return json(data, 200, cors);
      }

      if (!env.OPINET_KEY) {
        return json({ error: "서버에 OPINET_KEY가 설정되지 않았어요." }, 500, cors);
      }

      if (pathname === "/api/around") {
        const lat = Number(searchParams.get("lat"));
        const lng = Number(searchParams.get("lng"));
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return json({ error: "lat, lng가 필요해요." }, 400, cors);
        }

        const radius = Math.min(Math.max(Number(searchParams.get("radius")) || 5000, 0), 5000);
        const sort = SORT_MAP[searchParams.get("sort") ?? "price"] ?? "1";
        const prodcd = searchParams.get("prodcd") ?? "B027";
        if (!VALID_PRODCD.has(prodcd)) {
          return json({ error: "지원하지 않는 유종코드예요." }, 400, cors);
        }

        const [x, y] = proj4(WGS84, KATEC, [lng, lat]);

        return await forwardToOpinet(
          "aroundAll.do",
          {
            x: String(Math.round(x)),
            y: String(Math.round(y)),
            radius: String(Math.round(radius)),
            sort,
            prodcd,
          },
          env,
          cors,
        );
      }

      if (pathname === "/api/detail") {
        const id = searchParams.get("id");
        if (!id) {
          return json({ error: "id가 필요해요." }, 400, cors);
        }
        return await forwardToOpinet("detailById.do", { id }, env, cors);
      }

      // 최근 7일 일별 전국 평균가 (유가추이 그래프용)
      if (pathname === "/api/price-recent") {
        const prodcd = searchParams.get("prodcd") ?? "B027";
        if (!VALID_PRODCD.has(prodcd)) {
          return json({ error: "지원하지 않는 유종코드예요." }, 400, cors);
        }
        return await forwardToOpinet("avgRecentPrice.do", { prodcd }, env, cors);
      }

      // 시도별 평균가 (지역별 평균 가격 목록용)
      if (pathname === "/api/price-sido") {
        const prodcd = searchParams.get("prodcd") ?? "B027";
        if (!VALID_PRODCD.has(prodcd)) {
          return json({ error: "지원하지 않는 유종코드예요." }, 400, cors);
        }
        return await forwardToOpinet("avgSidoPrice.do", { prodcd }, env, cors);
      }

      return json({ error: "알 수 없는 경로예요." }, 404, cors);
    } catch (error) {
      return json({ error: "프록시 처리 중 오류가 발생했어요.", detail: String(error) }, 500, cors);
    }
  },
};
