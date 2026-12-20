"use client";

import { Component, type ReactNode } from "react";

// Keeps the page alive if WebGL or a texture fails; the hero copy still shows.
export class SafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
