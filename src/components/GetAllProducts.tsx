"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import ProductUpdate from "@/components/ProductUpdate"

interface Product {
  _id: string
  productName: string
  productDescription: string
  productLogo: string
  productRatings: string
  isAcceptingMessages: boolean
}

const GetAllProducts = () => {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [copySuccess, setCopySuccess] = useState<string | null>(null)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)

  useEffect(() => {
    const fetchCompanyProducts = async () => {
      const token = localStorage.getItem("token")

      if (!token) {
        setError("No token found. Please log in.")
        setLoading(false)
        return
      }

      try {
        const response = await fetch("/api/product", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const result = await response.json()

        if (response.ok) {
          setProducts(result.products)
        } else {
          setError(result.message || "Failed to fetch products.")
        }
      } catch (error) {
        console.error("Error fetching products:", error)
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchCompanyProducts()
  }, [])

  const toggleAcceptingMessages = async (productId: string) => {
    const token = localStorage.getItem("token")

    if (!token) {
      setError("No token found. Please log in.")
      return
    }

    try {
      const response = await fetch(`/api/product/${productId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const result = await response.json()

      if (response.ok) {
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product._id === productId
              ? {
                  ...product,
                  isAcceptingMessages: !product.isAcceptingMessages,
                }
              : product,
          ),
        )
      } else {
        setError(result.message || "Failed to toggle accepting messages.")
      }
    } catch (error) {
      console.error("Error toggling accepting messages:", error)
      setError("An error occurred. Please try again.")
    }
  }

  const copyToClipboard = (text: string, productId: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopySuccess(productId)
        setTimeout(() => setCopySuccess(null), 2000)
      })
      .catch(() => {
        setError("Failed to copy to clipboard")
      })
  }

  const handleDeleteClick = (productId: string) => {
    setProductToDelete(productId)
  }

  const cancelDelete = () => {
    setProductToDelete(null)
  }

  const confirmDelete = async () => {
    if (!productToDelete) return

    setIsDeleting(true)
    const token = localStorage.getItem("token")

    try {
      const response = await fetch(`/api/product/${productToDelete}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const result = await response.json()

      if (response.ok) {
        setProducts((prevProducts) =>
          prevProducts.filter((product) => product._id !== productToDelete)
        )
      } else {
        setError(result.message || "Failed to delete product.")
      }
    } catch (error) {
      console.error("Error deleting product:", error)
      setError("An error occurred while deleting the product.")
    } finally {
      setIsDeleting(false)
      setProductToDelete(null)
    }
  }

  if (loading) {
    return (
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm mb-8 flex justify-center items-center min-h-[200px]">
        <svg
          className="animate-spin h-10 w-10 text-cyan-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm mb-8">
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg">
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm mb-8 border border-cyan-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-cyan-900">Your Products</h2>
        <span className="bg-cyan-100 text-cyan-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          {products.length} {products.length === 1 ? "Product" : "Products"}
        </span>
      </div>

      {products.length === 0 ? (
        <div className="bg-cyan-50 p-8 rounded-xl text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 mx-auto text-cyan-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
          <p className="text-cyan-700 text-lg font-medium">No products found</p>
          <p className="text-cyan-600 mt-1">Add your first product using the form above.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="border border-cyan-200 rounded-xl p-5 hover:border-cyan-300 transition-colors"
            >
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-cyan-100 flex-shrink-0">
                  {product.productLogo ? (
                    <Image
                      src={product.productLogo || "/placeholder.svg"}
                      alt={product.productName}
                      height={64}
                      width={64}
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-cyan-100 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8 text-cyan-500"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-cyan-900">{product.productName}</h3>
                  <p className="text-cyan-700 mt-1 line-clamp-2">{product.productDescription}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleAcceptingMessages(product._id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center ${
                        product.isAcceptingMessages ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mr-1.5 ${
                          product.isAcceptingMessages ? "bg-green-500" : "bg-red-500"
                        }`}
                      ></span>
                      {product.isAcceptingMessages ? "Accepting Feedback" : "Not Accepting Feedback"}
                    </button>

                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="px-3 py-1.5 bg-cyan-100 text-cyan-800 rounded-lg text-sm font-medium flex items-center"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                      Edit
                    </button>

                    <button
                      onClick={() => router.push(`/dashboard/product/${product._id}`)}
                      className="px-3 py-1.5 bg-purple-100 text-purple-800 rounded-lg text-sm font-medium flex items-center"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                        <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
                      </svg>
                      View Feedback
                    </button>

                    <button
                      onClick={() => handleDeleteClick(product._id)}
                      className="px-3 py-1.5 bg-red-100 text-red-800 rounded-lg text-sm font-medium flex items-center"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-cyan-100">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="text-sm text-cyan-700">Feedback URL:</span>
                  <div className="flex-1 flex items-center">
                    <input
                      type="text"
                      value={`${window.location.origin}/product/${product._id}`}
                      readOnly
                      className="flex-1 text-sm bg-cyan-50 border border-cyan-200 rounded-l-lg py-1.5 px-3 focus:outline-none"
                    />
                    <button
                      onClick={() => copyToClipboard(`${window.location.origin}/product/${product._id}`, product._id)}
                      className="bg-cyan-100 border border-cyan-200 border-l-0 rounded-r-lg py-1.5 px-3 hover:bg-cyan-200 transition-colors"
                    >
                      {copySuccess === product._id ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-green-600"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-cyan-600"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                          <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProduct && <ProductUpdate product={selectedProduct} onClose={() => setSelectedProduct(null)} />}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Confirm Deletion</h3>
              <button
                onClick={cancelDelete}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this product? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 flex items-center"
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GetAllProducts