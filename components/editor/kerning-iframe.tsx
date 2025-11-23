"use client";

import { useRef, useEffect, useState } from "react";
import { Doc } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

interface KerningIframeProps {
  url: string;
  kerningData: Doc<"kerningAdjustments">[];
  isToolActive: boolean;
  mode: "letter-spacing" | "line-height";
  onSpacingChange: (value: number) => void;
}

export function KerningIframe({ url, kerningData, isToolActive, mode, onSpacingChange }: KerningIframeProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const upsertKerning = useMutation(api.kerning.upsertKerning);
  const [selectedElement, setSelectedElement] = useState<{
    path: string;
    text: string;
    currentSpacing: number;
  } | null>(null);

  // プロキシURLを生成
  const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;

  // iframe読み込み完了時に既存の文字詰めを適用
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      const iframeWindow = iframe.contentWindow;
      if (!iframeWindow) return;

      // 既存の文字詰めデータを送信
      kerningData.forEach((adjustment) => {
        iframeWindow.postMessage(
          {
            type: "KERNING_APPLY",
            elementPath: adjustment.elementPath,
            letterSpacing: adjustment.letterSpacing,
            lineHeight: adjustment.lineHeight,
          },
          "*"
        );
      });

      // ツールの状態を送信
      iframeWindow.postMessage(
        {
          type: "KERNING_TOOL_STATE",
          isActive: isToolActive,
          mode: mode,
        },
        "*"
      );
    };

    iframe.addEventListener("load", handleLoad);
    return () => iframe.removeEventListener("load", handleLoad);
  }, [kerningData, isToolActive, mode]);

  // ツール状態変更時にiframeに通知
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;

    iframe.contentWindow.postMessage(
      {
        type: "KERNING_TOOL_STATE",
        isActive: isToolActive,
        mode: mode,
      },
      "*"
    );
  }, [isToolActive, mode]);

  // iframe内からのメッセージを受信
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      // セキュリティ: 自分のiframeからのメッセージのみ受信
      if (event.source !== iframeRef.current?.contentWindow) return;

      const { type, elementPath, text, currentSpacing, adjustment } = event.data || {};

      if (!type) return;

      switch (type) {
        case "KERNING_SELECTION":
          // テキストが選択された
          if (!elementPath) return;
          console.log("KERNING_SELECTION received:", { elementPath, text, currentSpacing });
          setSelectedElement({
            path: elementPath,
            text: text,
            currentSpacing: currentSpacing,
          });
          onSpacingChange(currentSpacing);
          break;

        case "KERNING_ADJUST":
          // 文字詰めが調整された
          if (!elementPath) return;
          const newSpacing = currentSpacing;

          // iframe内のDOMを更新
          iframeRef.current?.contentWindow?.postMessage(
            {
              type: "KERNING_APPLY",
              elementPath: elementPath,
              letterSpacing: newSpacing,
            },
            "*"
          );

          // Convexに保存
          await upsertKerning({
            pageUrl: url,
            elementPath: elementPath,
            text: text,
            letterSpacing: newSpacing,
            type: text && text.length === 1 ? "char" : "group",
          });

          onSpacingChange(newSpacing);
          break;

        case "KERNING_MODE_TOGGLE":
          // モード切替（親コンポーネントで処理）
          break;
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [url, upsertKerning, onSpacingChange]);

  // キーボードショートカット（親ウィンドウで処理）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log("KeyDown:", e.key, "isToolActive:", isToolActive, "selectedElement:", selectedElement);
      if (!isToolActive || !selectedElement) return;

      const isAltLeft = e.altKey && e.key === "ArrowLeft";
      const isAltRight = e.altKey && e.key === "ArrowRight";

      if (isAltLeft || isAltRight) {
        e.preventDefault();

        const multiplier = e.shiftKey ? 5 : 1;
        const step = mode === "letter-spacing" ? 0.05 : 0.1;
        const adjustment = isAltLeft ? -step * multiplier : step * multiplier;

        // iframe内に調整を通知
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: "KERNING_ADJUST_REQUEST",
            elementPath: selectedElement.path,
            adjustment: adjustment,
          },
          "*"
        );
      }

      if (e.key === "Escape") {
        e.preventDefault();
        setSelectedElement(null);
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: "KERNING_CLEAR_SELECTION",
          },
          "*"
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isToolActive, selectedElement, mode]);

  return (
    <div className="relative w-full h-full">
      <iframe
        ref={iframeRef}
        src={proxyUrl}
        className="w-full h-full border-0"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
        allow="cross-origin-isolated"
      />

      {!isToolActive && (
        <div className="absolute inset-0 bg-black/5 pointer-events-none flex items-center justify-center">
          <div className="bg-gray-900/80 text-white px-6 py-3 rounded-lg text-sm">
            ツールをONにして文字詰め調整を開始
          </div>
        </div>
      )}
    </div>
  );
}
