import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function EditorPage({ searchParams }: { searchParams: Promise<{ projectId?: string }> }) {
  const { userId } = await auth();
  const { projectId } = await searchParams;

  if (!userId) {
    redirect("/");
  }

  if (!projectId) {
    redirect("/dashboard");
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-900">
      {/* エディターのメインコンテンツはクライアントコンポーネントで実装 */}
      <EditorContent projectId={projectId} />
    </div>
  );
}

// クライアントコンポーネントをインポート
import { EditorContent } from "@/components/editor/editor-content";
