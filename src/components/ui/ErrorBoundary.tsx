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
          <div className="flex min-h-[240px] items-center justify-center border border-[rgba(200,191,168,0.22)] bg-[#4A1620] p-8 text-center">
            <div>
              <p className="font-mono-tech text-[11px] text-[#D9552B]">3D Viewport Unavailable</p>
              <p className="mt-2 text-sm text-[#9C8A82]">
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
