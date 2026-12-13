import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  isAr?: boolean;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * React error boundary isolating runtime failures per dashboard tab and providing
 * a localized FR/AR recovery button without crashing the entire admin shell.
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected render error',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[TroclyAdmin ErrorBoundary]', error, info?.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  override render() {
    if (this.state.hasError) {
      const isAr = Boolean(this.props.isAr);
      return (
        <div className="p-8 rounded-2xl border border-rose-500/30 bg-rose-500/5 text-center space-y-3">
          <div className="text-base font-bold text-rose-500">
            {isAr
              ? 'حدث خطأ أثناء عرض هذا القسم'
              : 'Une erreur est survenue dans cet onglet'}
          </div>
          <p className="text-xs opacity-70 break-all max-w-xl mx-auto">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-4 py-2 rounded-xl bg-[#EB764E] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {isAr ? 'إعادة المحاولة' : 'Réessayer'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
