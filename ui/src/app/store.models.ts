export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: 'software' | 'ebook' | 'design' | 'audio';
  imageUrl: string;
  downloadUrl: string;
  features: string[];
  requiresKey: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerEmail: string;
  productId: string;
  productTitle: string;
  price: number;
  date: string;
  licenseKey?: string;
}
