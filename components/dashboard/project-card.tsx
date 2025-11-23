"use client";

import { Doc } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { ExternalLink, Trash2, Calendar, Users } from "lucide-react";
import { useState } from "react";

interface ProjectCardProps {
  project: Doc<"projects">;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const deleteProject = useMutation(api.kerning.deleteProject);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("このプロジェクトを削除しますか？")) return;

    setIsDeleting(true);
    try {
      await deleteProject({ id: project._id });
    } catch (error) {
      console.error("Failed to delete project:", error);
      alert("削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  const createdDate = new Date(project.createdAt).toLocaleDateString("ja-JP");
  const collaboratorCount = project.collaborators.length + 1; // +1 for owner

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{project.name}</h3>
        <a
          href={project.pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline flex items-center gap-1"
        >
          <ExternalLink className="w-3 h-3" />
          {new URL(project.pageUrl).hostname}
        </a>
      </div>

      {project.description && <p className="text-gray-600 text-sm mb-4">{project.description}</p>}

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          {createdDate}
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          {collaboratorCount}人
        </div>
      </div>

      <div className="flex gap-2">
        <Link
          href={`/editor?projectId=${project._id}`}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-center text-sm font-medium"
        >
          開く
        </Link>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
