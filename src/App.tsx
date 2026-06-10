import "./App.css";

import { useState } from "react";

import { BottomTabBar, type TabKey } from "./components/BottomTabBar";
import { useNavigation } from "./hooks/useNavigation";
import { HomeScreen } from "./screens/HomeScreen";
import { PlaceholderScreen } from "./screens/PlaceholderScreen";
import { StationDetailScreen } from "./screens/StationDetailScreen";

const PLACEHOLDERS: Record<Exclude<TabKey, "home">, { title: string; description: string }> = {
  compare: { title: "비교", description: "주유소 가격을 비교하는 기능을 준비하고 있어요." },
  directions: { title: "길찾기", description: "최저가 주유소까지 길안내를 준비하고 있어요." },
  car: { title: "내차", description: "내 차량 정보와 주유 기록을 준비하고 있어요." },
  more: { title: "더보기", description: "설정과 다양한 기능을 준비하고 있어요." },
};

function App() {
  const { route, push, back } = useNavigation();
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  if (route.name === "detail") {
    return <StationDetailScreen stationId={route.stationId} onBack={back} />;
  }

  return (
    <>
      {activeTab === "home" ? (
        <HomeScreen onSelectStation={(stationId) => push({ name: "detail", stationId })} />
      ) : (
        <PlaceholderScreen title={PLACEHOLDERS[activeTab].title} description={PLACEHOLDERS[activeTab].description} />
      )}
      <BottomTabBar active={activeTab} onChange={setActiveTab} />
    </>
  );
}

export default App;
