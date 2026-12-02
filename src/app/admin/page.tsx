import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import AdminDashboardClient from "@/components/AdminDashboardClient";
import { getServerSupabaseClient } from "@/lib/supabase/server";
import { ArrowLeft, Shield } from "lucide-react";

export const revalidate = 0;

export default async function AdminPage() {
  const supabase = await getServerSupabaseClient();

  // 1. Verify authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 2. Enforce Admin Role-Based Access Control (RBAC)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  // 3. Fetch categories, all products, and all orders in parallel
  const [categoriesRes, productsRes, ordersRes] = await Promise.all([
    supabase.from("categories").select("id, name, slug").order("name"),
    supabase
      .from("products")
      .select(`
        id,
        title,
        slug,
        description,
        price,
        stock,
        image_url,
        is_featured,
        categories ( name )
      `)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select(`
        id,
        order_number,
        status,
        total_amount,
        created_at,
        shipping_address,
        order_items (
          id,
          product_title,
          quantity
        )
      `)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <CartDrawer />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <Shield className="w-3.5 h-3.5" /> Admin Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Store Operations & Inventory
            </h1>
          </div>
        </div>

        <AdminDashboardClient
          categories={categoriesRes.data || []}
          products={productsRes.data || []}
          orders={ordersRes.data || []}
        />
      </main>
    </div>
  );
}