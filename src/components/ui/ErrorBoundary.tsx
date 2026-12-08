import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex min-h-[240px] items-center justify-center border border-[rgba(212,162,127,0.24)] bg-[#0E1B3D] p-8 text-center">
            <div>
              <p className="font-mono-tech text-[11px] text-[#D4A27F]">3D Viewport Unavailable</p>
              <p className="mt-2 text-sm text-[#8A93A6]">
                Your browser could not initialize WebGL. Editorial specifications remain accessible below.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
