import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * 렌더 중 발생한 에러를 흰 화면 대신 화면에 그대로 보여주는 진단용 경계예요.
 * (토스앱 WebView는 콘솔을 보기 어려워, 원인 파악을 위해 메시지를 노출해요.)
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (error == null) return this.props.children;

    return (
      <div
        css={{
          padding: 20,
          fontSize: 13,
          lineHeight: 1.5,
          color: "#191F28",
          fontFamily: "monospace",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        <div css={{ fontWeight: 700, marginBottom: 8 }}>앱 실행 중 오류가 발생했어요</div>
        <div css={{ color: "#E2231A" }}>{error.message}</div>
        {error.stack != null && <div css={{ marginTop: 12, fontSize: 11, color: "#8B95A1" }}>{error.stack}</div>}
      </div>
    );
  }
}
