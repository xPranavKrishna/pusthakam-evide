"use client";
import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; onError: () => void };

// If the 3D view crashes, show a message and switch the page to List view
export default class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    return this.state.failed
      ? <p role="alert" className="rounded-card border border-line p-4 text-muted">The 3D view could not start. The list below still works.</p>
      : this.props.children;
  }
}
