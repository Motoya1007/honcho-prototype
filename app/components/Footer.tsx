import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">面</span>
              </div>
              <span className="text-xl font-bold">面接練習アプリ（仮）</span>
            </div>
            <p className="text-sm text-gray-600">
              海外大生のための日本就活面接リハーサルAI
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold mb-4">Quick Links</h3>
            <div className="space-y-2">
              <Link href="/es-input" className="block text-sm text-gray-600 hover:text-black">
                ガクチカ入力
              </Link>
              <Link href="/history" className="block text-sm text-gray-600 hover:text-black">
                練習履歴
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold mb-4">Contact</h3>
            <div className="space-y-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-gray-600 hover:text-black"
              >
                GitHub
              </a>
              <a
                href="mailto:contact@honcho.example"
                className="block text-sm text-gray-600 hover:text-black"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-600">
            © 2026 面接練習アプリ（仮）. Built for Japanese students abroad.
          </p>
        </div>
      </div>
    </footer>
  );
}
