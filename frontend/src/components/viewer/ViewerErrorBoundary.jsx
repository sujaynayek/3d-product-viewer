import { Component } from 'react';

export default class ViewerErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { children, fallback } = this.props;
    return this.state.error ? fallback(this.state.error) : children;
  }
}
