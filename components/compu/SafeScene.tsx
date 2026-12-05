"use client";
import { Component } from "react";

/* si el 3D falla (WebGL negado, un efecto que truena, un archivo que no bajó), la página sigue viva */
export default class SafeScene extends Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error("Escena 3D:", error); this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}
