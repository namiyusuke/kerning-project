"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Download, X, Copy, FileJson, FileCode, FileText } from "lucide-react";

interface ExportDialogProps {
  pageUrl: string;
  projectName: string;
}

export function ExportDialog({ pageUrl, projectName }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormat] = useState<"css" | "json" | "readable">("readable");
  const [copied, setCopied] = useState(false);

  const kerningData = useQuery(api.kerning.getKerningData, { pageUrl });

  const generateCSS = () => {
    if (!kerningData || kerningData.length === 0) {
      return "/* 調整なし */";
    }

    let css = `/*\n * 文字詰め調整指示書\n`;
    css += ` * プロジェクト: ${projectName}\n`;
    css += ` * URL: ${pageUrl}\n`;
    css += ` * 作成日時: ${new Date().toLocaleString("ja-JP")}\n`;
    css += ` * 調整箇所: ${kerningData.length}件\n */\n\n`;

    kerningData.forEach((adj, i) => {
      css += `/* [${i + 1}] ${adj.type === "char" ? "文字" : "テキスト"}: "${adj.text}" */\n`;
      css += `/* letter-spacing: ${adj.letterSpacing}em ${adj.letterSpacing < 0 ? "(詰める)" : "(開ける)"} */\n`;
      css += `.kerning-adjustment-${i + 1} {\n`;
      css += `  letter-spacing: ${adj.letterSpacing}em;\n`;
      if (adj.lineHeight) {
        css += `  line-height: ${adj.lineHeight};\n`;
      }
      css += `}\n\n`;
    });

    return css;
  };

  const generateJSON = () => {
    return JSON.stringify(
      {
        projectName,
        pageUrl,
        exportedAt: new Date().toISOString(),
        adjustments: kerningData?.map((adj) => ({
          text: adj.text,
          elementPath: adj.elementPath,
          letterSpacing: adj.letterSpacing,
          lineHeight: adj.lineHeight,
          type: adj.type,
        })),
      },
      null,
      2
    );
  };

  const generateReadable = () => {
    if (!kerningData || kerningData.length === 0) {
      return "調整なし";
    }

    let readable = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    readable += "       文字詰め調整指示書\n";
    readable += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
    readable += `📄 プロジェクト: ${projectName}\n`;
    readable += `🌐 URL: ${pageUrl}\n`;
    readable += `📅 作成日時: ${new Date().toLocaleString("ja-JP")}\n`;
    readable += `📊 調整箇所: ${kerningData.length}件\n\n`;
    readable += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";

    kerningData.forEach((adj, i) => {
      readable += `【${i + 1}】${adj.type === "char" ? "一文字" : "テキスト"}\n`;
      readable += `┣ 対象: "${adj.text}"\n`;
      readable += `┣ 場所: ${adj.elementPath}\n`;
      readable += `┣ 調整: letter-spacing: ${adj.letterSpacing}em\n`;
      readable += `┗ 指示: ${adj.letterSpacing < 0 ? "詰める" : "開ける"} (${Math.abs(adj.letterSpacing)}em)\n\n`;
    });

    readable += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    readable += "\n💡 実装方法:\n";
    readable += "各要素に .kerning-adjustment-N のクラスを追加して\n";
    readable += "CSSで letter-spacing を指定してください。\n";

    return readable;
  };

  const getContent = () => {
    switch (format) {
      case "css":
        return generateCSS();
      case "json":
        return generateJSON();
      case "readable":
        return generateReadable();
    }
  };

  const handleCopy = async () => {
    const content = getContent();
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = getContent();
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${projectName}-kerning.${format === "json" ? "json" : format === "css" ? "css" : "txt"}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
      >
        <Download className="w-4 h-4" />
        エクスポート
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">エクスポート</h2>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 border-b border-gray-700">
              <div className="flex gap-2">
                <button
                  onClick={() => setFormat("readable")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                    format === "readable" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  指示書
                </button>
                <button
                  onClick={() => setFormat("css")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                    format === "css" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  <FileCode className="w-4 h-4" />
                  CSS
                </button>
                <button
                  onClick={() => setFormat("json")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                    format === "json" ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  <FileJson className="w-4 h-4" />
                  JSON
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <textarea
                readOnly
                value={getContent()}
                className="w-full h-full min-h-[400px] bg-gray-900 text-gray-100 font-mono text-sm p-4 rounded-lg border border-gray-700 resize-none"
                onClick={(e) => e.currentTarget.select()}
              />
            </div>

            <div className="p-6 border-t border-gray-700 flex gap-3">
              <button
                onClick={handleCopy}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium"
              >
                <Copy className="w-4 h-4" />
                {copied ? "コピーしました！" : "コピー"}
              </button>
              <button
                onClick={handleDownload}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 font-medium"
              >
                <Download className="w-4 h-4" />
                ダウンロード
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition font-medium"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
