"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import FeedbackForm from "@/components/FeedbackForm";
import Image from "next/image";

const ProductPage = () => {
  const router = useRouter();
  const { productId } = router.query;
  const [product, setProduct] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const response = await fetch(`/api/products/${productId}`);
        const result = await response.json();

        if (response.ok) {
          setProduct(result.product);
        } else {
          setError(result.message || "Failed to fetch product data.");
        }
      } catch (error) {
        console.error("Error fetching product data:", error);
        setError("An error occurred. Please try again.");
      }
    };

    if (productId) {
      fetchProductData();
    }
  }, [productId]);

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-6 text-center">{product.productName}</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <div className="space-y-6">
          <div className="flex items-center justify-center">
            {product.productLogo && (
              <Image
                src={product.productLogo}
                alt="Product Logo"
                className="w-32 h-32 rounded-full object-cover"
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Product Description</label>
            <p className="mt-1 text-lg font-semibold">{product.productDescription}</p>
          </div>
          <FeedbackForm productId={productId as string} />
        </div>
      </div>
    </div>
  );
};

export default ProductPage;