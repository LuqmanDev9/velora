import "./globals.css";

import Nav from "@/components/nav";
import Footer from "@/components/footer";
import CartDrawer from "../components/cartdrawer";

import { CartProvider } from "@/context/cartcontext";
import { AuthProvider } from "@/context/authcontext";
import { ProductProvider } from "@/context/productcontext";

export const metadata = {
  title: "VELORA — The Art of Fragrance",
  description: "Crafted to linger. Made to be remembered.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-neutral-900 antialiased">
        <AuthProvider>
          <ProductProvider>
            <CartProvider>
              <Nav />
              {children}
              <Footer />
              <CartDrawer />
            </CartProvider>
          </ProductProvider>
        </AuthProvider>
      </body>
    </html>
  );
}