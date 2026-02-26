import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto text-center px-4">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          習慣トラッカー
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          毎日の習慣を記録して、継続をサポートします
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/demo"
            className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
          >
            🎮 デモを試す
          </Link>
          <Link
            href="/signup"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            無料で始める
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 transition"
          >
            ログイン
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          ※ デモモードではログイン不要で全機能を試せます
        </p>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-bold text-lg mb-2">習慣管理</h3>
            <p className="text-gray-600 text-sm">
              日々の習慣を登録して、チェックするだけ
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-bold text-lg mb-2">可視化</h3>
            <p className="text-gray-600 text-sm">
              達成率と連続記録で進捗を確認
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-bold text-lg mb-2">リマインド</h3>
            <p className="text-gray-600 text-sm">
              毎日メールで習慣をリマインド
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
