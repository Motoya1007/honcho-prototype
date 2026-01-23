import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">面</span>
            </div>
            <span className="text-xl font-bold">面接練習アプリ（仮）</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-black transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-gray-600 hover:text-black transition-colors">
              How it works
            </a>
            <Link
              href="/es-input"
              className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition-colors font-medium"
            >
              Start
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <Link
            href="/es-input"
            className="md:hidden bg-black text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            Start
          </Link>
        </div>
      </div>
    </header>
  );
}
