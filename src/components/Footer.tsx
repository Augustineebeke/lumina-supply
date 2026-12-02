import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                L
              </div>
              <span className="font-bold tracking-wider text-slate-900 text-base">
                LUMINA SUPPLY
              </span>
            </Link>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Precision-engineered audio, ambient smart home hardware, and minimalist everyday carry essentials crafted for modern workspaces and living spaces.
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              Engineered with Next.js 16, TypeScript, Tailwind CSS &amp; Supabase.
            </p>
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Collections
            </h3>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link
                  href="/?category=audio#featured"
                  className="hover:text-slate-900 transition-colors"
                >
                  Reference Audio
                </Link>
              </li>
              <li>
                <Link
                  href="/?category=smart-home#featured"
                  className="hover:text-slate-900 transition-colors"
                >
                  Smart Home &amp; Lighting
                </Link>
              </li>
              <li>
                <Link
                  href="/?category=edc#featured"
                  className="hover:text-slate-900 transition-colors"
                >
                  Everyday Carry (EDC)
                </Link>
              </li>
              <li>
                <Link
                  href="/?category=accessories#featured"
                  className="hover:text-slate-900 transition-colors"
                >
                  Workspace Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer & Operations */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Account &amp; Support
            </h3>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link
                  href="/orders"
                  className="hover:text-slate-900 transition-colors"
                >
                  Order History &amp; Receipts
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="hover:text-slate-900 transition-colors"
                >
                  Checkout
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-slate-900 transition-colors"
                >
                  Sign In / Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 Lumina Supply. JetLink Studio Portfolio Showcase.</p>
          <div className="flex items-center gap-6">
            <span>2-Year Hardware Warranty</span>
            <span>30-Day Returns</span>
            <span>SSL Encrypted Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
}