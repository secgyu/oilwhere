import "./App.css";

import { Loader } from "@toss/tds-mobile";
import { lazy, Suspense, useState } from "react";

import { BottomTabBar, type TabKey } from "./components/BottomTabBar";
import { useNavigation } from "./hooks/useNavigation";
import { HomeScreen } from "./screens/home/HomeScreen";

const PriceTrendScreen = lazy(() =>
  import("./screens/priceTrend/PriceTrendScreen").then((m) => ({ default: m.PriceTrendScreen })),
);
const FavoritesScreen = lazy(() => import("./screens/FavoritesScreen").then((m) => ({ default: m.FavoritesScreen })));
const CarScreen = lazy(() => import("./screens/car/CarScreen").then((m) => ({ default: m.CarScreen })));
const MoreScreen = lazy(() => import("./screens/MoreScreen").then((m) => ({ default: m.MoreScreen })));
const StationDetailScreen = lazy(() =>
  import("./screens/stationDetail/StationDetailScreen").then((m) => ({ default: m.StationDetailScreen })),
);

function ScreenFallback() {
  return (
    <div css={{ display: "flex", minHeight: "100dvh", alignItems: "center", justifyContent: "center" }}>
      <Loader size="medium" />
    </div>
  );
}

function App() {
  const { route, push, back } = useNavigation();
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  if (route.name === "detail") {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <StationDetailScreen stationId={route.stationId} onBack={back} />
      </Suspense>
    );
  }

  const selectStation = (stationId: string) => push({ name: "detail", stationId });

  return (
    <>
      <Suspense fallback={<ScreenFallback />}>
        {activeTab === "home" && <HomeScreen onSelectStation={selectStation} />}
        {activeTab === "priceTrend" && <PriceTrendScreen onSelectStation={selectStation} />}
        {activeTab === "favorites" && <FavoritesScreen onSelectStation={selectStation} />}
        {activeTab === "car" && <CarScreen />}
        {activeTab === "more" && <MoreScreen />}
      </Suspense>
      <BottomTabBar active={activeTab} onChange={setActiveTab} />
    </>
  );
}

export default App;
