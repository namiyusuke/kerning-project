"use client";

import { Power, Type, AlignVerticalSpaceAround } from "lucide-react";

interface KerningToolbarProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
  mode: "letter-spacing" | "line-height";
  onModeChange: (mode: "letter-spacing" | "line-height") => void;
  currentSpacing: number;
}

export function KerningToolbar({ isActive, onToggle, mode, onModeChange, currentSpacing }: KerningToolbarProps) {
  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-2">
      <div className="flex items-center gap-4">
        {/* ツールON/OFF */}
        <button
          onClick={() => onToggle(!isActive)}
          className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
            isActive ? "bg-green-600 text-white hover:bg-green-700" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          <Power className="w-4 h-4" />
          {isActive ? "ツールON" : "ツールOFF"}
        </button>

        {isActive && (
          <>
            {/* モード切替 */}
            <div className="flex gap-2 bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => onModeChange("letter-spacing")}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition flex items-center gap-2 ${
                  mode === "letter-spacing" ? "bg-blue-600 text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                <Type className="w-4 h-4" />
                文字間
              </button>
              <button
                onClick={() => onModeChange("line-height")}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition flex items-center gap-2 ${
                  mode === "line-height" ? "bg-blue-600 text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                <AlignVerticalSpaceAround className="w-4 h-4" />
                行間
              </button>
            </div>

            {/* 現在の値 */}
            <div className="bg-gray-700 px-4 py-2 rounded-lg">
              <span className="text-gray-400 text-sm mr-2">
                {mode === "letter-spacing" ? "Letter Spacing:" : "Line Height:"}
              </span>
              <span className="text-white font-mono font-semibold">
                {currentSpacing.toFixed(3)}
                {mode === "letter-spacing" ? "em" : ""}
              </span>
            </div>

            {/* ショートカットヒント */}
            <div className="ml-auto text-gray-400 text-sm">
              <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">Tab</kbd>
              <span className="mx-2">モード切替</span>
              <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">Alt + ←/→</kbd>
              <span className="mx-2">調整</span>
              <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">Esc</kbd>
              <span className="mx-2">選択解除</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
