// /og/<product>.jpg: the link-preview image for each product page.
import type { APIRoute, GetStaticPaths } from "astro";
import { getProducts, type Product } from "@/lib/catalog";
import { productShareImage } from "@/lib/share-image";

export const getStaticPaths = (async () =>
  (await getProducts())
    .filter((product) => product.photos.length > 0)
    .map((product) => ({ params: { product: product.id }, props: { product } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { product } = props as { product: Product };
  return new Response(new Uint8Array(await productShareImage(product.photos[0])), {
    headers: { "Content-Type": "image/jpeg" },
  });
};
