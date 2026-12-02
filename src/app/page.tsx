import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import AddToCartButton from "@/components/AddToCartButton";
import CatalogControls from "@/components/CatalogControls";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Lock,
  Sparkles,
} from "lucide-react";

export const revalidate = 0;

interface HomeProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
  }>;
}

interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  categories:
    | {
        name: string;
        slug: string;
      }
    | { name: string; slug: string }[]
    | null;
}

async function getCategories() {
  const { data } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  return data || [];
}

async function getFilteredProducts(filters: {
  category?: string;
  q?: string;
  sort?: string;
}) {
  let query = supabase.from("products").select(`
      id,
      title,
      slug,
      description,
      price,
      stock,
      image_url,
      categories!inner (
        name,
        slug
      )
    `);

  if (filters.category && filters.category !== "all") {
    query = query.eq("categories.slug", filters.category);
  }

  if (filters.q) {
    query = query.or(
      `title.ilike.%${filters.q}%,description.ilike.%${filters.q}%`
    );
  }

  if (filters.sort === "price-asc") {
    query = query.order("price", { ascending: true });
  } else if (filters.sort === "price-desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query.order("is_featured", { ascending: false });
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching filtered products:", error.message);
    return [];
  }

  return (data || []) as Product[];
}

export default async function Home({ searchParams }: HomeProps) {
  const resolvedParams = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(),
    getFilteredProducts(resolvedParams),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <CartDrawer />

      {/* Architectural Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        {/* Subtle Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full bg-indigo-600/25 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-300 text-xs font-semibold tracking-wide mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2026 Flagship Hardware &amp; Workspace Collection</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl leading-[1.1]">
            Curated Technology &amp; Everyday Essentials
          </h1>

          <p className="mt-5 text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Engineered for focus and modern living spaces. Discover reference-grade audio, ambient smart lighting, and CNC-machined EDC tools.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
            <a
              href="#featured"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/30"
            >
              Explore Collection <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/?category=audio#featured"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/15 font-semibold px-7 py-3.5 rounded-xl text-sm transition-all"
            >
              Shop Audio Gear
            </Link>
          </div>
        </div>
      </section>

      {/* Value & Guarantee Strip */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">Free Express Shipping over $100</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">2-Year Lumina Hardware Warranty</span>
          </div>
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">30-Day Hassle-Free Returns</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">Atomic Inventory &amp; Secure Checkout</span>
          </div>
        </div>
      </section>

      {/* Live Supabase Products Grid */}
      <main
        id="featured"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Catalog
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Showing {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
              {resolvedParams.category ? ` in ${resolvedParams.category}` : ""}
              {resolvedParams.q ? ` matching "${resolvedParams.q}"` : ""}
            </p>
          </div>
        </div>

        {/* Category Pills, Search & Sort Controls */}
        <Suspense fallback={<div className="h-12 mb-8" />}>
          <CatalogControls categories={categories} />
        </Suspense>

        {products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 space-y-3">
            <p className="text-slate-900 font-semibold text-base">
              No matching products found
            </p>
            <p className="text-slate-500 text-sm">
              Try clearing your search term or switching back to all categories.
            </p>
            <Link
              href="/#featured"
              className="inline-block mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Reset all filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const categoryName = Array.isArray(product.categories)
                ? product.categories[0]?.name
                : product.categories?.name;

              const isLowStock = product.stock > 0 && product.stock <= 5;
              const isOutOfStock = product.stock <= 0;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col group"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="relative aspect-square overflow-hidden bg-slate-100 block"
                  >
                    <img
                      src={product.image_url}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      {categoryName && (
                        <span className="bg-white/95 backdrop-blur-md text-slate-800 text-[11px] font-semibold px-2.5 py-1 rounded-md border border-slate-200/80 shadow-2xs">
                          {categoryName}
                        </span>
                      )}

                      {isOutOfStock ? (
                        <span className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md">
                          Sold Out
                        </span>
                      ) : isLowStock ? (
                        <span className="bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md">
                          Only {product.stock} left
                        </span>
                      ) : null}
                    </div>
                  </Link>

                  <div className="p-5 flex flex-col flex-1">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {product.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                      <span className="text-lg font-extrabold text-slate-900">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      {isOutOfStock ? (
                        <span className="text-xs font-semibold text-slate-400 px-3 py-1.5 bg-slate-100 rounded-lg">
                          Unavailable
                        </span>
                      ) : (
                        <AddToCartButton
                          product={{
                            id: product.id,
                            title: product.title,
                            price: Number(product.price),
                            image_url: product.image_url,
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}