import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5E2DC] rounded-xl p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-[#A62C38] mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-[#181C18] mb-2">
              د سیسټم تېروتنه — Something went wrong
            </h1>
            <p className="text-sm text-[#5C645C] mb-6 break-words">
              {this.state.message || 'An unexpected error occurred while loading the market.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#165A3E] text-white text-sm font-medium rounded-lg hover:bg-[#124831] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              بیا پیل کړئ / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
