import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI Exception caught by ErrorBoundary:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0E1420] px-6 py-12 text-white">
          <div className="card-in max-w-[500px] rounded-2xl border border-white/10 bg-[#161D2A] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D92D20]/10 text-[#D92D20]">
              <AlertTriangle className="h-8 w-8" />
            </div>

            <p className="micro-label mt-6 text-white/50">Error 500 · System Exception</p>
            <h1 className="font-display mt-2 text-2xl font-semibold text-white md:text-3xl">
              Something went wrong on our end
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              We encountered an unexpected issue while loading this view. Technical details have been safely logged for our team.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={this.handleReload}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#2B54E5] px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1F42C4]"
              >
                <RefreshCw className="h-4 w-4" /> Try again
              </button>
              <button
                onClick={this.handleGoHome}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-5 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-white/10"
              >
                <Home className="h-4 w-4" /> Return home
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
