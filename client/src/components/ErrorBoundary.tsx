import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Zogone UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="zg-container" style={{ padding: '80px 16px', textAlign: 'center' }}>
          <h1 style={{ color: 'var(--zg-ink)' }}>Something went wrong</h1>
          <p>Refresh the page or return home to continue.</p>
          <a href="/">Go home</a>
        </div>
      );
    }
    return this.props.children;
  }
}
