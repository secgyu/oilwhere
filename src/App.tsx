import "./App.css";

import { useState } from "react";

import { BottomTabBar, type TabKey } from "./components/BottomTabBar";
import { useNavigation } from "./hooks/useNavigation";
import { FavoritesScreen } from "./screens/FavoritesScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { PlaceholderScreen } from "./screens/PlaceholderScreen";
import { PriceTrendScreen } from "./screens/PriceTrendScreen";
import { StationDetailScreen } from "./screens/StationDetailScreen";

function App() {
  const { route, push, back } = useNavigation();
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  if (route.name === "detail") {
    return <StationDetailScreen stationId={route.stationId} onBack={back} />;
  }

  const selectStation = (stationId: string) => push({ name: "detail", stationId });

  return (
    <>
      {activeTab === "home" && <HomeScreen onSelectStation={selectStation} />}
      {activeTab === "priceTrend" && <PriceTrendScreen />}
      {activeTab === "favorites" && <FavoritesScreen onSelectStation={selectStation} />}
      {activeTab === "car" && (
        <PlaceholderScreen title="내차" description="내 차량 정보와 주유 기록을 준비하고 있어요." />
      )}
      {activeTab === "more" && <PlaceholderScreen title="더보기" description="설정과 다양한 기능을 준비하고 있어요." />}
      <BottomTabBar active={activeTab} onChange={setActiveTab} />
    </>
  );
}

export default App;
