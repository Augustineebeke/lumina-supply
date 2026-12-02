import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { getServerSupabaseClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  Receipt,
  ShoppingBag,
} from "lucide-react";

export const revalidate = 0;

interface OrdersPageProps {
  searchParams: Promise<{
    new?: string;
  }>;
}

interface OrderItemRow {
  id: string;
  product_title: string;
  product_image: string;
  unit_price: number;
  quantity: number;
}

interface ShippingAddress {
  full_name?: string;
  street?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  shipping_cost: number;
  tax: number;
  total_amount: number;
  shipping_address: ShippingAddress;
  created_at: string;
  order_items: OrderItemRow[];
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-slate-100 text-slate-800 border-slate-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const resolvedParams = await searchParams;
  const supabase = await getServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      status,
      subtotal,
      shipping_cost,
      tax,
      total_amount,
      shipping_address,
      created_at,
      order_items (
        id,
        product_title,
        product_image,
        unit_price,
        quantity
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user orders:", error.message);
  }

  const orders = (data || []) as OrderRow[];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <CartDrawer />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Order History
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              View receipts, fulfillment status, and past purchases for {user.email}.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-full w-fit">
            {orders.length} {orders.length === 1 ? "Order" : "Orders"}
          </span>
        </div>

        {/* Instant Confirmation Banner After Checkout */}
        {resolvedParams.new && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-emerald-900">
                Order {resolvedParams.new} Confirmed!
              </p>
              <p className="text-xs text-emerald-700 mt-0.5">
                Thank you for shopping with Lumina Supply. Your payment was processed and inventory has been reserved for shipment.
              </p>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              No orders placed yet
            </h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once you complete a checkout, your itemized receipts and live delivery statuses will appear here.
            </p>
            <Link
              href="/#featured"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              <ShoppingBag className="w-4 h-4" /> Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const formattedDate = new Date(order.created_at).toLocaleDateString(
                "en-US",
                {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                }
              );
              const badgeClass =
                STATUS_STYLES[order.status] || STATUS_STYLES.paid;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                >
                  {/* Order Receipt Header */}
                  <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <p className="text-slate-400 uppercase font-semibold tracking-wider text-[10px]">
                          Order Number
                        </p>
                        <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                          <Receipt className="w-3.5 h-3.5 text-indigo-600" />
                          {order.order_number}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400 uppercase font-semibold tracking-wider text-[10px]">
                          Date Placed
                        </p>
                        <p className="font-medium text-slate-700 mt-0.5">
                          {formattedDate}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400 uppercase font-semibold tracking-wider text-[10px]">
                          Total Paid
                        </p>
                        <p className="font-bold text-slate-900 mt-0.5">
                          ${Number(order.total_amount).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${badgeClass}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Line Items */}
                  <div className="p-6 divide-y divide-slate-100">
                    {order.order_items.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={item.product_image}
                            alt={item.product_title}
                            className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-50 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.product_title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Qty: {item.quantity} × $
                              {Number(item.unit_price).toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-bold text-slate-900 shrink-0">
                          ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Receipt Footer: Shipping & Cost Breakdown */}
                  <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        Shipped to{" "}
                        <strong className="text-slate-700">
                          {order.shipping_address?.full_name}
                        </strong>
                        {order.shipping_address?.street
                          ? ` — ${order.shipping_address.street}, ${order.shipping_address.city}, ${order.shipping_address.country}`
                          : ""}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span>
                        Subtotal: ${Number(order.subtotal).toFixed(2)}
                      </span>
                      <span>
                        Shipping:{" "}
                        {Number(order.shipping_cost) === 0
                          ? "FREE"
                          : `$${Number(order.shipping_cost).toFixed(2)}`}
                      </span>
                      <span>Tax: ${Number(order.tax).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p>© 2026 Lumina Supply. Built for Portfolio Showcase.</p>
      </footer>
    </div>
  );
}