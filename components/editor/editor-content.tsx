"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { KerningIframe } from "./kerning-iframe";
import { KerningToolbar } from "./kerning-toolbar";
import { ActiveUsers } from "./active-users";
import { ExportDialog } from "./export-dialog";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { generateUserColor } from "@/lib/utils";

interface EditorContentProps {
  projectId: string;
}

export function EditorContent({ projectId }: EditorContentProps) {
  const project = useQuery(api.kerning.getProject, {
    id: projectId as Id<"projects">,
  });
  const kerningData = useQuery(api.kerning.getKerningData, {
    pageUrl: project?.pageUrl || "",
  });
  const updateSession = useMutation(api.kerning.updateActiveSession);

  const [isToolActive, setIsToolActive] = useState(false);
  const [adjustmentMode, setAdjustmentMode] = useState<"letter-spacing" | "line-height">("letter-spacing");
  const [currentSpacing, setCurrentSpacing] = useState(0);
  const [userColor] = useState(() => generateUserColor());

  // Tabキーでモード切替
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isToolActive) return;

      if (e.key === "Tab") {
        e.preventDefault();
        setAdjustmentMode((prev) => (prev === "letter-spacing" ? "line-height" : "letter-spacing"));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isToolActive]);

  // セッションを定期的に更新
  useEffect(() => {
    if (!project) return;

    const interval = setInterval(() => {
      updateSession({
        pageUrl: project.pageUrl,
        color: userColor,
      });
    }, 10000); // 10秒ごと

    // 初回実行
    updateSession({
      pageUrl: project.pageUrl,
      color: userColor,
    });

    return () => clearInterval(interval);
  }, [project, updateSession, userColor]);

  if (project === undefined || kerningData === undefined) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <p className="text-white text-xl mb-4">プロジェクトが見つかりません</p>
          <Link href="/dashboard" className="text-blue-400 hover:text-blue-300">
            ダッシュボードに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col">
      {/* ヘッダー */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-gray-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-white font-semibold">{project.name}</h1>
            <p className="text-gray-400 text-sm">{project.pageUrl}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ActiveUsers pageUrl={project.pageUrl} />
          <ExportDialog pageUrl={project.pageUrl} projectName={project.name} />
        </div>
      </header>

      {/* ツールバー */}
      <KerningToolbar
        isActive={isToolActive}
        onToggle={setIsToolActive}
        mode={adjustmentMode}
        onModeChange={setAdjustmentMode}
        currentSpacing={currentSpacing}
      />

      {/* iframe */}
      <div className="flex-1 relative">
        <KerningIframe
          url={project.pageUrl}
          kerningData={kerningData || []}
          isToolActive={isToolActive}
          mode={adjustmentMode}
          onSpacingChange={setCurrentSpacing}
        />
      </div>
    </div>
  );
}
