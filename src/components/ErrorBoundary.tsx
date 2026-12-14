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
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F1E9D8] text-[#101010] flex items-center justify-center p-6">
          <div className="bg-[#FFFFFF] border border-[#291713]/25 rounded-2xl p-8 max-w-lg w-full">
            <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A] mb-2">
              Workspace Notice
            </p>
            <h1 className="font-display text-3xl uppercase mb-3">SOMETHING INTERRUPTED THIS VIEW</h1>
            <p className="text-sm text-[#252525] mb-6 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
            >
              Reload EVENTBRIDGE
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
