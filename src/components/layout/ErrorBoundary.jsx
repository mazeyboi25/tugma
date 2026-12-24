import { Component } from "react";

import "./ErrorBoundary.css";

// Without this, one error while drawing a page leaves the whole screen blank.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <section className="error-boundary" role="alert">
        <h1>Something went wrong</h1>
        <p>This is a problem in Tugma, not something you did. Reloading usually fixes it.</p>
        <button type="button" onClick={() => window.location.reload()}>Reload</button>
      </section>
    );
  }
}

export default ErrorBoundary;
