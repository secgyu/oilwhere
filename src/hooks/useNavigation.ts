import { useEffect, useState } from "react";

/** 앱 화면 상태. 상세 화면일 때만 stationId를 가져요. */
export type Route = { name: "list" } | { name: "detail"; stationId: string };

const LIST_ROUTE: Route = { name: "list" };

/**
 * 외부 의존성 없이 브라우저 history로 화면을 전환해요.
 * 뒤로가기(하드웨어/스와이프 제스처)도 popstate로 자연스럽게 처리돼요.
 */
export function useNavigation() {
  const [route, setRoute] = useState<Route>((window.history.state?.route as Route) ?? LIST_ROUTE);

  useEffect(() => {
    if (window.history.state?.route == null) {
      window.history.replaceState({ route: LIST_ROUTE }, "");
    }
    const onPopState = (event: PopStateEvent) => {
      setRoute((event.state?.route as Route) ?? LIST_ROUTE);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const push = (next: Route) => {
    window.history.pushState({ route: next }, "");
    setRoute(next);
  };

  const back = () => {
    window.history.back();
  };

  return { route, push, back };
}
