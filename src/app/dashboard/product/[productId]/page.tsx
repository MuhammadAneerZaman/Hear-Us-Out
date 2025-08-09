"use client"

import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

interface Feedback {
  _id: string
  sender: string
  content: string
  sentAt: Date
  rating: number
}

const ProductFeedbacks = () => {
  const { productId } = useParams()

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>("")
  // const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  // const [isDeleting, setIsDeleting] = useState<boolean>(false)

  useEffect(() => {
    const fetchFeedbacks = async () => {
      const token = localStorage.getItem("token")

      if (!token) {
        setError("No token found. Please log in.")
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`/api/feedback/${productId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const result = await response.json()

        if (response.ok) {
          setFeedbacks(result.feedbacks || [])
        } else {
          setError(result.message || "Failed to fetch feedbacks.")
        }
      } catch (error) {
        console.error("Error fetching feedbacks:", error)
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchFeedbacks()
    }
  }, [productId])

  // const handleDeleteFeedback = async (feedbackId: string) => {
  //   setIsDeleting(true)
  //   const token = localStorage.getItem("token")

  //   if (!token) {
  //     setError("No token found. Please log in.")
  //     setIsDeleting(false)
  //     return
  //   }

  //   try {
  //     const response = await fetch(`/api/feedback/${productId}/${feedbackId}`, {
  //       method: "DELETE",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //       },
  //     })

  //     const result = await response.json()

  //     if (response.ok) {
  //       // Remove the deleted feedback from the state
  //       setFeedbacks(feedbacks.filter((feedback) => feedback._id !== feedbackId))
  //       setDeleteConfirm(null)
  //     } else {
  //       setError(result.message || "Failed to delete feedback.")
  //     }
  //   } catch (error) {
  //     console.error("Error deleting feedback:", error)
  //     setError("An error occurred. Please try again.")
  //   } finally {
  //     setIsDeleting(false)
  //   }
  // }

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
            className={`w-4 h-4 mr-0.5 ${star <= rating ? "text-yellow-400" : "text-gray-300"}`}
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

  // Format date function
  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100 px-4">
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg max-w-md text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 mx-auto mb-2 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="font-medium">{error}</p>
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="mt-4 px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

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
        <p className="text-lg text-cyan-800">Loading feedbacks...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-cyan-200">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-cyan-900">Product Feedbacks</h1>
          <span className="bg-cyan-100 text-cyan-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {feedbacks.length} {feedbacks.length === 1 ? "Feedback" : "Feedbacks"}
          </span>
        </div>

        {/* Feedback List */}
        <div className="space-y-4">
          {feedbacks.length > 0 ? (
            feedbacks.map((feedback) => (
              <div
                key={feedback._id}
                className="p-5 border border-cyan-200 rounded-xl hover:border-cyan-300 transition-colors bg-white"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                  <div className="flex items-center mb-2 sm:mb-0">
                    <div className="bg-cyan-100 text-cyan-800 p-2 rounded-full mr-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-cyan-900">{feedback.sender}</p>
                      <p className="text-xs text-cyan-700">{formatDate(feedback.sentAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <StarRating rating={feedback.rating} />
                    <span className="ml-2 text-sm text-cyan-700">{feedback.rating}/5</span>
                  </div>
                </div>

                <div className="bg-cyan-50 p-4 rounded-lg mb-4">
                  <p className="text-cyan-900 whitespace-pre-line">{feedback.content}</p>
                </div>

                {/* Delete feedback section - commented out */}
                {/* <div className="flex justify-end">
                  {deleteConfirm === feedback._id ? (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-cyan-700">Confirm delete?</span>
                      <button
                        onClick={() => handleDeleteFeedback(feedback._id)}
                        disabled={isDeleting}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        {isDeleting ? "Deleting..." : "Yes"}
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 bg-cyan-200 text-cyan-800 text-sm rounded hover:bg-cyan-300 transition-colors"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(feedback._id)}
                      className="flex items-center text-sm text-red-600 hover:text-red-800 transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </button>
                  )}
                </div> */}
              </div>
            ))
          ) : (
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
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
              </svg>
              <p className="text-cyan-700 text-lg font-medium">No feedbacks found</p>
              <p className="text-cyan-600 mt-1">There are no feedbacks for this product yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductFeedbacks