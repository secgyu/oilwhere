import type { SortKey } from "../../api/opinet";
import { DraggableSheet } from "../../components/DraggableSheet";
import { Dropdown } from "../../ui/Dropdown";

const TAB_BAR_OFFSET = "calc(58px + env(safe-area-inset-bottom))";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "price", label: "가격순" },
  { value: "distance", label: "거리순" },
];

interface BottomSheetProps {
  title: string;
  sort: SortKey;
  onChangeSort: (sort: SortKey) => void;
  children: React.ReactNode;
}

/** 주유소 목록을 담는 홈 바텀시트. 정렬 드롭다운을 머리말 오른쪽에 붙여요. */
export function BottomSheet({ title, sort, onChangeSort, children }: BottomSheetProps) {
  return (
    <DraggableSheet
      title={title}
      bottomOffset={TAB_BAR_OFFSET}
      headerRight={
        <Dropdown
          value={sort}
          options={SORT_OPTIONS}
          onSelect={onChangeSort}
          variant="plain"
          align="right"
          minWidth={110}
        />
      }
    >
      {children}
    </DraggableSheet>
  );
}
