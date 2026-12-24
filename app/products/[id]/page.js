import { getProducts } from "@/lib/api";
import ProductDetails from "@/components/productdetails";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function findProduct(id) {
  const products = await getProducts();

  return products.find(
    (product) =>
      String(product.id) === String(id) ||
      product.slug === id
  );
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await findProduct(id);

  if (!product) {
    return {
      title: "Product Not Found | VELORA",
    };
  }

  return {
    title: `${product.name} | VELORA`,
    description: product.description,
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await findProduct(id);

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}