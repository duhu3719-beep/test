import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, AlertTriangle, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReturnLobby?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Erreur interface JEUX1THEODORE:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleLobby = () => {
    this.setState({ hasError: false });
    this.props.onReturnLobby?.();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60dvh] bg-[#0E101E] text-[#F1F3FA] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl border border-[#2C3354] bg-[#171B30] p-7 text-center space-y-5 shadow-2xl">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FB7185]/15 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-[#FB7185]" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-extrabold text-white">
                Oups, un petit imprévu !
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cette vue a rencontré un souci momentané. Tu peux revenir au salon ou recharger la page.
              </p>
            </div>
            <div className="space-y-2.5">
              {this.props.onReturnLobby && (
                <button
                  type="button"
                  onClick={this.handleLobby}
                  className="w-full min-h-[48px] rounded-xl bg-[#FF6B57] hover:bg-[#FF8270] text-[#0E101E] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Home className="w-4 h-4" />
                  Retourner au salon
                </button>
              )}
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full min-h-[46px] rounded-xl bg-[#202540] hover:bg-[#2A3154] border border-white/[0.1] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Recharger la page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
