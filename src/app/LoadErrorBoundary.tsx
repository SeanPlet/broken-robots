import { Component, type ReactNode } from "react";
import { studio } from "../studio/studio.ts";

interface State {
  failed: boolean;
}

/**
 * Catches a page that could not load (usually a dropped connection while its
 * code was downloading) and offers to try again, instead of a blank screen.
 */
export class LoadErrorBoundary extends Component<
  { children: ReactNode },
  State
> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("A page could not be shown", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" className="load-failed" role="alert">
        <h1>This page is taking a moment</h1>
        <p>
          Part of the page could not be downloaded. Check your connection, then
          try again.
        </p>
        <button
          type="button"
          className="site-button site-button-primary"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
        <p className="load-failed-contact">
          Still stuck? Write to{" "}
          <a href={`mailto:${studio.email}`}>{studio.email}</a>.
        </p>
      </main>
    );
  }
}
