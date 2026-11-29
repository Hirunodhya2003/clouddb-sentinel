// Owner: Member 10 — Production Error Boundary for S.P. Apparel CloudDB Sentinel
import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected interface error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("CloudDB Sentinel ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-content" style={{ maxWidth: 640, margin: "48px auto" }}>
          <div className="card" style={{ display: "grid", gap: "14px" }}>
            <span className="m10-badge m10-badge-danger" style={{ width: "fit-content" }}>
              Runtime Recovery Guard
            </span>
            <h1 style={{ margin: 0, color: "#0b1f4b" }}>Something went wrong on this view</h1>
            <p className="card-sub" style={{ margin: 0 }}>{this.state.errorMessage}</p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="btn-primary"
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: "" });
                  window.location.href = "/dashboard";
                }}
              >
                Return to Dashboard
              </button>
              <button
                className="btn-secondary"
                type="button"
                onClick={() => window.location.reload()}
              >
                Reload Workspace
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
