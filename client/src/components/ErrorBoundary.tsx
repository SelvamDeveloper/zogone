import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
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
          {this.state.message ? (
            <p style={{ marginTop: 12, color: 'var(--zg-stone)', fontSize: 13 }}>{this.state.message}</p>
          ) : null}
          <a href="/">Go home</a>
        </div>
      );
    }
    return this.props.children;
  }
}
