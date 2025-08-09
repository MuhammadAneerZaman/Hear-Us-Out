"use client"

import type React from "react"

import { useState } from "react"

interface FeedbackFormProps {
  productId: string
}

const FeedbackForm = ({ productId }: FeedbackFormProps) => {
  const [content, setContent] = useState<string>("")
  const [rating, setRating] = useState<number>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<boolean>(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (rating === 0) {
      setError("Please select a rating")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/product/${productId}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content, rating }),
      })

      const result = await response.json()

      if (response.ok) {
        setSuccess(true)
        setContent("")
        setRating(0)

        // Refresh the page after a short delay to show the success message
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      } else {
        setError(result.message || "Failed to submit feedback.")
      }
    } catch (error) {
      console.error("Error submitting feedback:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-6 bg-cyan-50 p-6 rounded-xl border border-cyan-200">
      {success ? (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 flex items-center justify-center">
          <p className="text-center font-medium">Thank you for your feedback! The page will refresh shortly.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="feedback-content" className="block text-sm font-medium text-cyan-700 mb-1">
              Your Feedback
            </label>
            <textarea
              id="feedback-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full min-h-[120px] px-3 py-2 border border-cyan-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
              placeholder="Share your thoughts about this product..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-cyan-700 mb-2">Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-md"
                  aria-label={`Rate ${star} stars`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill={(hoveredRating ? star <= hoveredRating : star <= rating) ? "currentColor" : "none"}
                    stroke="currentColor"
                    className={`w-8 h-8 transition-colors ${
                      (hoveredRating ? star <= hoveredRating : star <= rating) ? "text-yellow-400" : "text-cyan-300"
                    }`}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                    />
                  </svg>
                </button>
              ))}
              <span className="ml-2 text-sm text-cyan-600">
                {rating > 0 ? `${rating} star${rating !== 1 ? "s" : ""}` : "Select a rating"}
              </span>
            </div>
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3">{error}</div>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2.5 bg-cyan-600 text-white rounded-lg font-medium transition-colors
                hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2
                ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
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
                  Submitting...
                </span>
              ) : (
                "Submit Feedback"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default FeedbackForm