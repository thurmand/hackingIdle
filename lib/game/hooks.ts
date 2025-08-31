import React from "react";
export function useTicker(intervalMs: number, onTick?: () => void) {
  React.useEffect(() => {
    if (!onTick) return;
    const id = setInterval(onTick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, onTick]);
}
