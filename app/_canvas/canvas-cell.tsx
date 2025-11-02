"use client";

interface CanvasCellProps {
  color: string;
  index: number;
  cellSize: number;
  onClick: () => void;
}

export function CanvasCell({
  color,
  index,
  cellSize,
  onClick,
}: CanvasCellProps) {
  return (
    <div
      className="duration-150 hover:ring-1 hover:ring-offset-4 hover:ring-indigo-500 hover:z-10 relative"
      onClick={onClick}
      style={{
        width: `${cellSize}px`,
        height: `${cellSize}px`,
        backgroundColor: color,
      }}
      data-index={index}
    />
  );
}
