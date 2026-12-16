import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || "Unexpected application error.";
    try {
      const parsed = JSON.parse(readable) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        readable = `Firestore ${parsed.operationType || "operation"} failed${parsed.path ? ` (${parsed.path})` : ""}: ${parsed.error}`;
      }
    } catch {
      // keep standard error message
    }
    return { hasError: true, message: readable };
  }

  override componentDidCatch(error: Error) {
    console.error("Application ErrorBoundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EFEAE0] dark:bg-[#191817] text-[#26211D] dark:text-[#ECE6DA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/20 dark:border-[#3A3632] p-6 space-y-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#C75D42]/20 text-[#9E3E26] dark:text-[#F09A84] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg">vidyut Session Recovery</h1>
                <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">
                  A runtime or database permission check interrupted this view.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#E6DFD0]/60 dark:bg-[#191817] border border-[#26211D]/15 dark:border-[#3A3632] p-3 text-xs font-mono break-words">
              {this.state.message}
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-[#D49B2A] hover:bg-[#BE871E] text-[#191817] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
