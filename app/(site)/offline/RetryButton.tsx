"use client";
export default function RetryButton() {
  return <button type="button" className="off-retry" onClick={() => location.reload()}>Try again ↻</button>;
}
