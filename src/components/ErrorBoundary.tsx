import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * 렌더 중 발생한 에러를 흰 화면 대신 사용자용 안내 화면으로 보여줘요.
 * 상세 에러는 콘솔로만 남기고, 화면에는 노출하지 않아요.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        css={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100dvh",
          padding: 24,
          gap: 8,
          textAlign: "center",
          color: "#191F28",
        }}
      >
        <div css={{ fontSize: 17, fontWeight: 700 }}>일시적인 오류가 발생했어요</div>
        <div css={{ fontSize: 14, color: "#8B95A1" }}>앱을 다시 실행해 주세요.</div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          css={{
            marginTop: 16,
            padding: "12px 20px",
            border: "none",
            borderRadius: 12,
            backgroundColor: "#3182F6",
            color: "#FFFFFF",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          다시 시도하기
        </button>
      </div>
    );
  }
}
