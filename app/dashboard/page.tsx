import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ProjectList } from "@/components/dashboard/project-list";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">マイプロジェクト</h1>
          <p className="text-gray-600">文字詰めプロジェクトを管理</p>
        </div>

        <ProjectList />
      </div>
    </div>
  );
}
