"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  DollarSign,
  Package,
  ShoppingBag,
  AlertTriangle,
  Plus,
  Upload,
  Trash2,
  Loader2,
  CheckCircle2,
  Minus,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  is_featured: boolean;
  categories: { name: string } | { name: string }[] | null;
}

interface AdminOrder {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  shipping_address: {
    full_name?: string;
    city?: string;
    country?: string;
  };
  order_items: {
    id: string;
    product_title: string;
    quantity: number;
  }[];
}

interface AdminDashboardClientProps {
  categories: Category[];
  products: AdminProduct[];
  orders: AdminOrder[];
}

const ORDER_STATUSES = [
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminDashboardClient({
  categories,
  products,
  orders,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const supabase = getBrowserSupabaseClient();

  const [activeTab, setActiveTab] = useState<"inventory" | "orders">("inventory");
  const [showNewForm, setShowNewForm] = useState(false);

  // New Product Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("15");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrlFallback, setImageUrlFallback] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Executive KPIs
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount), 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const generateSlug = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      let finalImageUrl = imageUrlFallback.trim();

      // Upload file to Supabase Storage if selected
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${generateSlug(title)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(fileName, imageFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);

        finalImageUrl = publicUrlData.publicUrl;
      }

      if (
        !imageFile &&
        finalImageUrl.includes("unsplash.com/photos/")
      ) {
        throw new Error(
          "That is an Unsplash webpage link, not a direct image file. Right-click the photo on Unsplash and choose 'Copy Image Address' (starts with https://images.unsplash.com/...)."
        );
      }

      if (!finalImageUrl) {
        throw new Error("Please upload a product image or provide an image URL.");
      }
      if (!finalImageUrl) {
        throw new Error("Please upload a product image or provide an image URL.");
      }

      const slug = `${generateSlug(title)}-${Math.floor(100 + Math.random() * 900)}`;

      const { error: insertError } = await supabase.from("products").insert({
        title: title.trim(),
        slug,
        description: description.trim(),
        price: Number(price),
        stock: Number(stock),
        category_id: categoryId,
        image_url: finalImageUrl,
        is_featured: isFeatured,
      });

      if (insertError) throw insertError;

      // Reset form and refresh server data
      setTitle("");
      setDescription("");
      setPrice("");
      setStock("15");
      setIsFeatured(false);
      setImageFile(null);
      setImageUrlFallback("");
      setShowNewForm(false);
      setFeedback({
        type: "success",
        message: "Product published live to the storefront!",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to create product.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustStock = async (productId: string, newStock: number) => {
    if (newStock < 0) return;
    setUpdatingId(productId);
    setFeedback(null);

    const { error } = await supabase
      .from("products")
      .update({ stock: newStock })
      .eq("id", productId);

    setUpdatingId(null);
    if (error) {
      setFeedback({ type: "error", message: error.message });
    } else {
      router.refresh();
    }
  };

  const handleDeleteProduct = async (productId: string, productTitle: string) => {
    const confirmed = window.confirm(
      `Delete "${productTitle}" from the catalog?`
    );
    if (!confirmed) return;

    setUpdatingId(productId);
    setFeedback(null);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    setUpdatingId(null);
    if (error) {
      setFeedback({
        type: "error",
        message:
          "Cannot delete products that already appear in customer order history.",
      });
    } else {
      setFeedback({
        type: "success",
        message: `"${productTitle}" removed from catalog.`,
      });
      router.refresh();
    }
  };

  const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    setFeedback(null);

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    setUpdatingId(null);
    if (error) {
      setFeedback({ type: "error", message: error.message });
    } else {
      setFeedback({
        type: "success",
        message: `Order status updated to "${newStatus.toUpperCase()}".`,
      });
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      {/* Executive KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Gross Revenue</p>
            <p className="text-xl font-extrabold text-slate-900">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Orders</p>
            <p className="text-xl font-extrabold text-slate-900">
              {orders.length}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Active SKUs</p>
            <p className="text-xl font-extrabold text-slate-900">
              {products.length}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Low Stock (≤ 5)
            </p>
            <p className="text-xl font-extrabold text-slate-900">
              {lowStockCount}
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Navigation Tabs + Add Product CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("inventory")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "inventory"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
            }`}
          >
            Product Catalog ({products.length})
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "orders"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
            }`}
          >
            Customer Orders ({orders.length})
          </button>
        </div>

        {activeTab === "inventory" && (
          <button
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showNewForm ? "Close Form" : "Add New Product"}
          </button>
        )}
      </div>

      {/* Add New Product Drawer/Form */}
      {activeTab === "inventory" && showNewForm && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs"
        >
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Publish New Catalog Item
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Lumina Pro Mechanical Keyboard"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="189.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Initial Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Description
              </label>
              <textarea
                rows={3}
                required
                placeholder="Highlight materials, engineering specs, and everyday benefits..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload Product Image (Supabase Storage)
              </label>
              <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 border border-dashed border-slate-300 rounded-xl text-xs font-medium text-slate-600 hover:border-indigo-500 hover:text-indigo-600 cursor-pointer transition-colors bg-slate-50/50">
                <Upload className="w-4 h-4" />
                <span className="truncate">
                  {imageFile ? imageFile.name : "Choose JPG, PNG, or WebP file"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Or Paste External Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={imageUrlFallback}
                onChange={(e) => setImageUrlFallback(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Mark as Featured on Storefront
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Publish Product
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: INVENTORY TABLE */}
      {activeTab === "inventory" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Live Stock</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.map((product) => {
                  const categoryName = Array.isArray(product.categories)
                    ? product.categories[0]?.name
                    : product.categories?.name;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image_url}
                            alt={product.title}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[240px]">
                              {product.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[240px]">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {categoryName || "Uncategorized"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-2 border border-slate-200 rounded-lg bg-white px-1.5 py-1">
                          <button
                            onClick={() =>
                              handleAdjustStock(product.id, product.stock - 1)
                            }
                            disabled={
                              updatingId === product.id || product.stock <= 0
                            }
                            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                            aria-label="Decrease stock"
                          >
                            <Minus className="w-3 h-3" />
                          </button>

                          <span
                            className={`min-w-[28px] text-center font-bold ${
                              product.stock <= 5
                                ? "text-amber-600"
                                : "text-slate-900"
                            }`}
                          >
                            {product.stock}
                          </span>

                          <button
                            onClick={() =>
                              handleAdjustStock(product.id, product.stock + 1)
                            }
                            disabled={updatingId === product.id}
                            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                            aria-label="Increase stock"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() =>
                            handleDeleteProduct(product.id, product.title)
                          }
                          disabled={updatingId === product.id}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS FULFILLMENT TABLE */}
      {activeTab === "orders" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          {orders.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              No customer orders have been placed yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Order</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-5 text-right">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-slate-900">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-800">
                          {order.shipping_address?.full_name || "Customer"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {order.shipping_address?.city}
                          {order.shipping_address?.country
                            ? `, ${order.shipping_address.country}`
                            : ""}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {order.order_items.map((item) => (
                          <div key={item.id}>
                            {item.quantity}× {item.product_title}
                          </div>
                        ))}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        ${Number(order.total_amount).toFixed(2)}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleOrderStatusChange(order.id, e.target.value)
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}