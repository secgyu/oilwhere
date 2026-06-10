/**
 * src/assets/brands/ 폴더에 있는 브랜드 로고 이미지를 자동으로 수집해요.
 * 파일 이름을 오피넷 브랜드코드(POLL_DIV_CD)와 같게 두면 자동 매핑돼요.
 *   예) SKE.png, GSC.png, HDO.png, SOL.png, RTO.png, RTX.png, NHO.png, E1.png, SKG.png, ETC.png
 * 파일이 없으면 BrandLogo 가 파비콘/색상 폴백으로 알아서 대체해요.
 */
const modules = import.meta.glob("../assets/brands/*.{png,svg,webp,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export const brandAssets: Record<string, string> = {};

for (const [path, url] of Object.entries(modules)) {
  const fileName = path.split("/").pop();
  if (fileName == null) continue;
  const code = fileName.replace(/\.[^.]+$/, "").toUpperCase();
  brandAssets[code] = url as string;
}

/**
 * 같은 로고를 공유하는 브랜드 별칭이에요.
 * 알뜰주유소(자영 RTO / 고속도로 RTX / 농협 NHO)는 모두 RTO 로고를 사용해요.
 */
const ALIASES: Record<string, string> = {
  RTX: "RTO",
  NHO: "RTO",
};

for (const [alias, target] of Object.entries(ALIASES)) {
  if (brandAssets[alias] == null && brandAssets[target] != null) {
    brandAssets[alias] = brandAssets[target];
  }
}
