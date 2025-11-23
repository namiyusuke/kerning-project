import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* ヘッダー */}
      <header className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Text Kerning Tool</h2>
        <SignedIn>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </header>

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">Text Kerning Tool</h1>
          <p className="text-xl text-gray-600 mb-8">リアルタイム文字詰めツール - チームで共同作業</p>

          <SignedOut>
            <div className="flex gap-4 justify-center">
              <SignInButton mode="modal">
                <button className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                  ログイン
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition">
                  新規登録
                </button>
              </SignUpButton>
            </div>
          </SignedOut>

          <SignedIn>
            <Link
              href="/dashboard"
              className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              ダッシュボードへ →
            </Link>
          </SignedIn>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold mb-2">リアルタイム同期</h3>
            <p className="text-gray-600">チームメンバーの変更が即座に反映。複数人で同時作業が可能。</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold mb-2">直感的な操作</h3>
            <p className="text-gray-600">Adobe Illustrator風のショートカットで素早く調整。</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-xl font-semibold mb-2">簡単エクスポート</h3>
            <p className="text-gray-600">CSS/JSON形式で出力。コーダーへの指示書も自動生成。</p>
          </div>
        </div>

        <div className="mt-16 max-w-3xl mx-auto bg-white rounded-xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold mb-4">使い方</h2>
          <ol className="space-y-3 text-gray-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">
                1
              </span>
              <span>プロジェクトを作成して、対象URLを設定</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">
                2
              </span>
              <span>エディターでテキストを選択して Option + ←/→ で調整</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">
                3
              </span>
              <span>チームメンバーを招待してリアルタイムで共同作業</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm">
                4
              </span>
              <span>CSSをエクスポートしてコードに反映</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
