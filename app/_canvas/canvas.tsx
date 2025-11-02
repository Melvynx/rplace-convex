/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { CanvasCell } from "./canvas-cell";

const CELL_SIZE = 8; // 5x5 pixels per cell

// Couleurs Tailwind CSS pour le canevas (en hex)
export const CANVAS_COLORS = [
  "#FFFFFF", // white
  "#000000", // black
  "#EF4444", // red-500
  "#3B82F6", // blue-500
  "#10B981", // emerald-500
  "#F59E0B", // amber-500
  "#8B5CF6", // violet-500
  "#EC4899", // pink-500
  "#06B6D4", // cyan-500
  "#F97316", // orange-500
  "#84CC16", // lime-500
] as const;

export const useUserId = () => {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    if (userId) return;

    const localStorageUserId = localStorage.getItem("userId");
    if (localStorageUserId) {
      setUserId(localStorageUserId);
    } else {
      const newUserId = crypto.randomUUID();
      localStorage.setItem("userId", newUserId);
      setUserId(newUserId);
    }
  }, [userId]);

  return userId;
};

export function Canvas() {
  const canvas = useQuery(api.canvas.getCanvas);
  const ensureCanvas = useMutation(api.canvas.ensureCanvas);
  const placePixel = useMutation(api.canvas.placePixel);
  const userId = useUserId();
  const [selectedColor, setSelectedColor] = useState<string>(CANVAS_COLORS[0]);

  useEffect(() => {
    if (canvas === null) {
      void ensureCanvas();
    }
  }, [ensureCanvas, canvas]);

  const runPlacePixel = async (index: number) => {
    const result = await placePixel({
      index,
      color: selectedColor,
      userId: userId ?? "default",
    });

    if (result?.error) {
      alert(result.error);
    }
  };

  if (!canvas) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-gray-600">Loading canvas...</div>
      </div>
    );
  }

  const CANVAS_SIZE = Math.sqrt(canvas.pixels.length); // Assuming square canvas

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 pb-24 bg-gray-50">
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          r/place Canvas
        </h1>
        <p className="text-gray-600 text-sm">
          {CANVAS_SIZE} × {CANVAS_SIZE} pixels
        </p>
      </div>

      <div className="overflow-hidden rounded-lg shadow-xl border-2 border-gray-300 bg-white">
        <div
          className="grid gap-0"
          style={{
            gridTemplateColumns: `repeat(${CANVAS_SIZE}, ${CELL_SIZE}px)`,
            width: `${CANVAS_SIZE * CELL_SIZE}px`,
            cursor: "crosshair",
          }}
        >
          {canvas.pixels.map((color: string, index: number) => (
            <CanvasCell
              onClick={() => runPlacePixel(index)}
              key={index}
              color={color}
              index={index}
              cellSize={CELL_SIZE}
            />
          ))}
        </div>
      </div>

      {/* Toolbar fixe en bas */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 shadow-lg py-3 px-4">
        <div className="flex gap-2 justify-center items-center">
          {CANVAS_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              className={`w-6 h-6 rounded border-2 transition-all hover:scale-110 ${
                selectedColor === color
                  ? "border-gray-900 ring-1 ring-offset-1 ring-gray-400"
                  : "border-gray-300"
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Sélectionner la couleur ${color}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
