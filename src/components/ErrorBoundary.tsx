import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E4E4E0] rounded-xl p-8">
            <h1 className="font-display text-3xl font-semibold text-[#14171A]">
              Unable to load this view
            </h1>
            <p className="mt-3 text-sm text-[#525860] leading-relaxed">
              We encountered an error while loading property data or permissions. Please reload or
              return to the homepage.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.hash = '#/';
                }}
                className="px-4 py-2 text-sm font-medium bg-[#0F5132] text-white rounded-lg hover:bg-[#0B3D25] transition-colors whitespace-nowrap shrink-0"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-sm font-medium border border-[#E4E4E0] text-[#14171A] rounded-lg hover:bg-[#EFEFED] transition-colors whitespace-nowrap shrink-0"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
