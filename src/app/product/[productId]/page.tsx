"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession, signIn, signOut } from "next-auth/react"
import Image from "next/image"
import FeedbackForm from "@/components/FeedbackForm"

// Enhanced TypeScript interfaces with more specific types
interface Feedback {
  _id?: string
  sender: string
  content: string
  sentAt: string
  rating: number
}

interface Product {
  _id: string
  productName: string
  productDescription: string
  productLogo: string
  productRatings: number
  isAcceptingMessages: boolean
  feedbacks: Feedback[]
}

interface Company {
  companyName: string
  companyLogo: string
  email: string
  address: string
  websiteUrl: string
  industryType: string
  description: string
}

const ProductFeedbackPage = () => {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const productId = params?.productId as string

  const [product, setProduct] = useState<Product | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const response = await fetch(`/api/product/${productId}`)
        const result = await response.json()

        if (response.ok) {
          setProduct(result.product)
          setCompany(result.company)
        } else {
          setError(result.message || "Failed to fetch product data.")
        }
      } catch (error) {
        console.error("Error fetching product data:", error)
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProductData()
    }
  }, [productId])

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100">
        <svg
          className="animate-spin h-12 w-12 text-cyan-600 mb-4"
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
        <p className="text-lg text-cyan-800">Loading product information...</p>
      </div>
    )
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100">
        <div className="bg-red-50 text-red-800 p-4 rounded-lg max-w-md text-center">
          <p className="font-medium">{error}</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // Render not found state
  if (!product || !company) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100">
        <div className="bg-cyan-50 p-6 rounded-lg max-w-md text-center">
          <p className="text-xl font-semibold mb-4">Product not found</p>
          <p className="text-cyan-700 mb-6">
            The product you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // Star Rating component
  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={star <= rating ? "currentColor" : "none"}
            stroke="currentColor"
            className={`w-4 h-4 mr-0.5 ${star <= rating ? "text-yellow-400" : "text-cyan-300"}`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-cyan-200">
        {/* User Profile Section */}
        {session?.user && (
          <div className="flex justify-end mb-6">
            <div className="flex items-center gap-3">
              {session.user.image && (
                <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-cyan-200">
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User profile"}
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </div>
              )}
              <div className="text-right">
                <p className="text-sm font-medium text-cyan-900">{session.user.name}</p>
                <p className="text-xs text-cyan-600">{session.user.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: `/product/${productId}` })}
                className="ml-2 text-sm text-cyan-600 hover:text-cyan-800 transition-colors"
                title="Sign out"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        <h1 className="text-3xl font-bold mb-8 text-center text-cyan-900">Product Feedback</h1>

        {/* Company Details Card */}
        <div className="mb-8 bg-cyan-50 p-6 rounded-xl">
          <div className="flex items-center gap-2 mb-4">
            {/* Building Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-cyan-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
              <line x1="12" y1="6" x2="12" y2="6.01"></line>
              <line x1="12" y1="10" x2="12" y2="10.01"></line>
              <line x1="12" y1="14" x2="12" y2="14.01"></line>
              <line x1="12" y1="18" x2="12" y2="18.01"></line>
            </svg>
            <h2 className="text-2xl font-semibold text-cyan-900">Company Details</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {company.companyLogo ? (
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-100 flex-shrink-0">
                <Image
                  src={company.companyLogo || "/placeholder.svg"}
                  alt={company.companyName}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-full bg-cyan-100 flex items-center justify-center flex-shrink-0">
                {/* Building Icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-cyan-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                  <line x1="12" y1="6" x2="12" y2="6.01"></line>
                  <line x1="12" y1="10" x2="12" y2="10.01"></line>
                  <line x1="12" y1="14" x2="12" y2="14.01"></line>
                  <line x1="12" y1="18" x2="12" y2="18.01"></line>
                </svg>
              </div>
            )}
            <div className="space-y-2">
              <p className="text-xl font-semibold text-cyan-900">{company.companyName}</p>
              <p className="text-cyan-700">{company.industryType}</p>
              {company.description && <p className="text-cyan-700 text-sm max-w-2xl">{company.description}</p>}
              {company.websiteUrl && (
                <a
                  href={company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 hover:underline text-sm inline-block"
                >
                  Visit Website
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Product Details Card */}
        <div className="mb-8 bg-cyan-50 p-6 rounded-xl">
          <div className="flex items-center gap-2 mb-4">
            {/* Package Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-cyan-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <h2 className="text-2xl font-semibold text-cyan-900">Product Details</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {product.productLogo ? (
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-100 flex-shrink-0">
                <Image
                  src={product.productLogo || "/placeholder.svg"}
                  alt={product.productName}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-full bg-cyan-100 flex items-center justify-center flex-shrink-0">
                {/* Package Icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-cyan-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
              </div>
            )}
            <div className="space-y-2">
              <p className="text-xl font-semibold text-cyan-900">{product.productName}</p>
              <p className="text-cyan-700 max-w-2xl">{product.productDescription}</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center">
                  <StarRating rating={product.productRatings} />
                  <span className="ml-2 text-sm text-cyan-700">{product.productRatings.toFixed(1)}</span>
                </div>
                <div className="flex items-center">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.isAcceptingMessages ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.isAcceptingMessages ? "Accepting Feedback" : "Not Accepting Feedback"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            {/* Message Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-cyan-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <h2 className="text-2xl font-semibold text-cyan-900">Feedback</h2>
          </div>

          {product.feedbacks.length === 0 ? (
            <div className="bg-cyan-50 p-6 rounded-xl text-center">
              <p className="text-cyan-700">No feedback has been submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.feedbacks.map((feedback, index) => (
                <div
                  key={feedback._id || index}
                  className="p-5 border border-cyan-200 rounded-xl hover:border-cyan-300 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <p className="font-medium text-cyan-900">{feedback.sender}</p>
                    <StarRating rating={feedback.rating} />
                  </div>
                  <p className="text-cyan-700 mb-3 whitespace-pre-line">{feedback.content}</p>
                  <p className="text-xs text-cyan-600">
                    {new Date(feedback.sentAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feedback Form Section */}
        <div className="mt-10 border-t border-cyan-200 pt-6">
          <h2 className="text-xl font-semibold mb-4 text-cyan-900">Submit Your Feedback</h2>

          {!session ? (
            <div className="bg-cyan-50 p-6 rounded-lg text-center">
              <p className="text-cyan-800 mb-4">Please sign in with Google to submit your feedback.</p>
              <button
                onClick={() => signIn("google", { callbackUrl: `/product/${productId}` })}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-white text-gray-700 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors shadow-sm mx-auto"
              >
                <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                  <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                    <path
                      fill="#4285F4"
                      d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"
                    />
                    <path
                      fill="#34A853"
                      d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"
                    />
                  </g>
                </svg>
                Sign in with Google
              </button>
            </div>
          ) : product.isAcceptingMessages ? (
            <FeedbackForm productId={productId} />
          ) : (
            <div className="bg-red-50 text-red-800 p-4 rounded-lg">
              <p>This product is not currently accepting feedback.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductFeedbackPage