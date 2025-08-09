"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

const UploadProductForm = () => {
  const router = useRouter()
  const [productName, setProductName] = useState<string>("")
  const [productDescription, setProductDescription] = useState<string>("")
  const [productLogo, setProductLogo] = useState<File | null>(null)
  const [error, setError] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      router.push("/signin")
      return
    }

    // Create a FormData object to handle file uploads
    const formData = new FormData()
    formData.append("productName", productName)
    formData.append("productDescription", productDescription)
    if (productLogo) {
      formData.append("productLogo", productLogo)
    }

    try {
      const response = await fetch("/api/product", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        // Reset form after successful submission
        setProductName("")
        setProductDescription("")
        setProductLogo(null)
        setPreviewUrl(null)

        // Refresh the page to show the new product
        router.push("/dashboard")
        window.location.reload()
      } else {
        setError(result.message || "Failed to upload product.")
      }
    } catch (error) {
      console.error("Error uploading product:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm mb-8 border border-cyan-200">
      <h2 className="text-2xl font-bold mb-6 text-cyan-900">Add New Product</h2>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="productName" className="block text-sm font-medium text-cyan-700 mb-1">
            Product Name
          </label>
          <input
            id="productName"
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            placeholder="Enter product name"
            required
          />
        </div>

        <div>
          <label htmlFor="productDescription" className="block text-sm font-medium text-cyan-700 mb-1">
            Product Description
          </label>
          <textarea
            id="productDescription"
            value={productDescription}
            onChange={(e) => setProductDescription(e.target.value)}
            className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            placeholder="Describe your product"
            rows={4}
            required
          />
        </div>

        <div>
          <label htmlFor="productLogo" className="block text-sm font-medium text-cyan-700 mb-1">
            Product Logo
          </label>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="productLogo"
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-cyan-300 border-dashed rounded-lg cursor-pointer bg-cyan-50 hover:bg-cyan-100 transition-colors relative"
            >
              {previewUrl ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="relative w-40 h-40">
                    <Image
                      src={previewUrl || "/placeholder.svg"}
                      alt="Product logo preview"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setProductLogo(null)
                      setPreviewUrl(null)
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  <p className="absolute bottom-2 text-sm text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full">
                    Click to change image
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg
                    className="w-10 h-10 mb-3 text-cyan-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    ></path>
                  </svg>
                  <p className="mb-2 text-sm text-cyan-600">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-cyan-500">PNG, JPG or GIF (MAX. 2MB)</p>
                </div>
              )}
              <input id="productLogo" type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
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
                Uploading Product...
              </span>
            ) : (
              "Upload Product"
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default UploadProductForm
