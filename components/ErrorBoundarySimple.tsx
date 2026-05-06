import React from 'react';

interface State { hasError: boolean; error: string }
interface Props { children: React.ReactNode }

export class ErrorBoundarySimple extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    // @ts-ignore — React 19 class component type quirk
    this.state = { hasError: false, error: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('[Archeos] Caught by ErrorBoundary:', error);
  }

  render() {
    // @ts-ignore — React 19 class component type quirk
    if (this.state.hasError) {
      return (
        <div style={{
          background: '#0d0d0f', color: '#f5a623', minHeight: '100vh',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', fontFamily: 'Inter, sans-serif', padding: '2rem'
        }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠ Archeos AI</h1>
          <p style={{ color: '#b8b0a0', marginBottom: '2rem' }}>Something went wrong. Click below to recover.</p>
          <p style={{ color: '#ef4444', fontSize: '0.8rem', marginBottom: '2rem', maxWidth: '600px', textAlign: 'center' }}>
            {/* @ts-ignore */}
            {this.state.error}
          </p>
          <button
            onClick={() => {
              // @ts-ignore — React 19 class component type quirk
              this.setState({ hasError: false, error: '' });
              window.location.reload();
            }}
            style={{
              background: '#f5a623', color: '#0d0d0f', border: 'none',
              padding: '0.75rem 2rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '1rem', fontWeight: 700
            }}
          >
            Reload App
          </button>
        </div>
      );
    }
    // @ts-ignore — React 19 class component type quirk
    return this.props.children;
  }
}
