export interface Product {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  description: string;
  image: string;
  isFeatured: boolean;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    title: "Transparent Light Speaker",
    slug: "transparent-light-speaker",
    category: "Audio",
    price: 350.00,
    description: "Portable glass speaker with ambient lantern lighting and 360-degree wireless sound.",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=800",
    isFeatured: true,
  },
  {
    id: "2",
    title: "Ekster Cardholder Pro",
    slug: "ekster-cardholder-pro",
    category: "Everyday Carry",
    price: 89.00,
    description: "Ultra-slim metal smart wallet with quick card trigger access and modular extensions.",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800",
    isFeatured: true,
  },
  {
    id: "3",
    title: "Switchbot AI Art Frame",
    slug: "switchbot-ai-art-frame",
    category: "Smart Home",
    price: 299.00,
    description: "Color E-Ink digital display with glare-free paper texture and wireless photo refresh.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800",
    isFeatured: true,
  },
  {
    id: "4",
    title: "Minimalist MagSafe Desk Stand",
    slug: "magsafe-desk-stand",
    category: "Accessories",
    price: 49.00,
    description: "Precision-milled aluminum charging stand built for clean workspace cable management.",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=800",
    isFeatured: false,
  },
];