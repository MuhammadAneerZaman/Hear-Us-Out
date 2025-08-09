"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface Product {
  _id: string
  productDescription: string
  productLogo: string
}

interface ProductUpdateProps {
  product: Product
  onClose: () => void
}

const ProductUpdate = ({ product, onClose }: ProductUpdateProps) => {
  const router = useRouter()
  const [productDescription, setProductDescription] = useState<string>(product.productDescription)
  const [productLogo, setProductLogo] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(product.productLogo || null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setProductLogo(file)

      // Create a preview URL for the selected image
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const token = localStorage.getItem("token")

    if (!token) {
      setError("Authentication token not found. Please log in again.")
      setLoading(false)
      return
    }

    const formData = new FormData()
    formData.append("productDescription", productDescription)

    if (productLogo) {
      formData.append("productLogo", productLogo)
    }

    try {
      const response = await fetch(`/api/product/${product._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        // Close the modal and refresh the page
        onClose()
        router.refresh()
      } else {
        setError(result.message || "Failed to update product.")
      }
    } catch (error) {
      console.error("Error updating product:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-cyan-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-cyan-900">Update Product</h2>
            <button onClick={onClose} className="text-cyan-700 hover:text-cyan-900 transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg">
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="productDescription" className="block text-sm font-medium text-cyan-700 mb-1">
                Product Description
              </label>
              <textarea
                id="productDescription"
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                rows={4}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-cyan-700 mb-1">Product Logo</label>
              <div className="flex flex-col items-center gap-4">
                {previewUrl && (
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-cyan-200">
                    <Image
                      src={previewUrl || "/placeholder.svg"}
                      alt="Product logo"
                      height={64}
                      width={64}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="w-full">
                  <label
                    htmlFor="productLogoUpdate"
                    className="flex items-center justify-center w-full py-2.5 px-4 border border-cyan-300 border-dashed rounded-lg cursor-pointer bg-cyan-50 hover:bg-cyan-100 transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-cyan-500"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-sm text-cyan-700">Choose a new logo</span>
                    <input
                      id="productLogoUpdate"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 border border-cyan-300 rounded-lg text-cyan-700 bg-white hover:bg-cyan-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="py-2 px-4 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating...
                  </span>
                ) : (
                  "Update Product"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ProductUpdate