import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import ProductPurchaseControls from "@/components/ProductPurchaseControls";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, ShieldCheck, Truck, RefreshCw } from "lucide-react";

export const revalidate = 0;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function getProductBySlug(slug: string) {
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      title,
      slug,
      description,
      price,
      stock,
      image_url,
      categories (
        name,
        slug
      )
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

// Dynamic SEO Metadata per product
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found | Lumina Supply" };
  }

  return {
    title: `${product.title} | Lumina Supply`,
    description: product.description,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const category = Array.isArray(product.categories)
    ? product.categories[0]
    : product.categories;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <CartDrawer />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
          </Link>
          {category && (
            <>
              <span>/</span>
              <span className="font-medium text-slate-500">{category.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-slate-900 font-semibold truncate">
            {product.title}
          </span>
        </div>

        {/* Two-Column Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left: High-Resolution Product Image */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden aspect-square shadow-xs">
            <img
              src={product.image_url}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Product Info & Purchase Controls */}
          <div className="flex flex-col space-y-6">
            {category && (
              <span className="inline-block w-fit bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                {category.name}
              </span>
            )}

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {product.title}
            </h1>

            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-slate-900">
                ${Number(product.price).toFixed(2)}
              </span>

              {/* Dynamic Stock Badge */}
              {product.stock > 5 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  In Stock ({product.stock} available)
                </span>
              ) : product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Low Stock — Only {product.stock} left
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-full">
                  Out of Stock
                </span>
              )}
            </div>

            <p className="text-slate-600 text-base leading-relaxed border-t border-slate-200 pt-6">
              {product.description}
            </p>

            {/* Interactive Quantity & Add to Cart */}
            <div className="pt-2">
              <ProductPurchaseControls
                product={{
                  id: product.id,
                  title: product.title,
                  price: Number(product.price),
                  image_url: product.image_url,
                  stock: product.stock,
                }}
              />
            </div>

            {/* Trust & Fulfillment Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Free Express Shipping over $100</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>2-Year Lumina Warranty</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>30-Day Hassle-Free Returns</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p>© 2026 Lumina Supply. Built for Portfolio Showcase.</p>
      </footer>
    </div>
  );
}