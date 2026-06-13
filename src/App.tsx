import "./App.css";

import { useState } from "react";

import { BottomTabBar, type TabKey } from "./components/BottomTabBar";
import { useNavigation } from "./hooks/useNavigation";
import { CarScreen } from "./screens/car/CarScreen";
import { FavoritesScreen } from "./screens/FavoritesScreen";
import { HomeScreen } from "./screens/home/HomeScreen";
import { MoreScreen } from "./screens/MoreScreen";
import { PriceTrendScreen } from "./screens/priceTrend/PriceTrendScreen";
import { StationDetailScreen } from "./screens/stationDetail/StationDetailScreen";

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
      {activeTab === "priceTrend" && <PriceTrendScreen onSelectStation={selectStation} />}
      {activeTab === "favorites" && <FavoritesScreen onSelectStation={selectStation} />}
      {activeTab === "car" && <CarScreen />}
      {activeTab === "more" && <MoreScreen />}
      <BottomTabBar active={activeTab} onChange={setActiveTab} />
    </>
  );
}

export default App;
