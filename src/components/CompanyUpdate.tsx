"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface CompanyType {
  _id: string
  companyName: string
  email: string
  address: string
  websiteUrl: string
  industryType: string
  description: string
  companyLogo: string
  isVerified: boolean
  phone: string
}

interface UpdateCompanyDetailsProps {
  company: CompanyType
  onClose: () => void
}

const UpdateCompanyDetails = ({ company, onClose }: UpdateCompanyDetailsProps) => {
  const router = useRouter()
  const [formData, setFormData] = useState({
    logo: null as File | null,
    address: company.address,
    phone: company.phone || "",
    websiteUrl: company.websiteUrl || "",
    industryType: company.industryType,
    description: company.description,
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(company.companyLogo || null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData({ ...formData, logo: file })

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

    // Basic validation for password confirmation
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!")
      setLoading(false)
      return
    }

    const token = localStorage.getItem("token")

    if (!token) {
      setError("Authentication token not found. Please log in again.")
      setLoading(false)
      return
    }

    const formSubmissionData = new FormData()
    formSubmissionData.append("address", formData.address)
    formSubmissionData.append("phone", formData.phone)
    formSubmissionData.append("websiteUrl", formData.websiteUrl)
    formSubmissionData.append("industryType", formData.industryType)
    formSubmissionData.append("description", formData.description)

    if (formData.logo) {
      formSubmissionData.append("logo", formData.logo)
    }

    if (formData.password) {
      formSubmissionData.append("password", formData.password)
    }

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formSubmissionData,
      })

      const result = await response.json()

      if (response.ok) {
        // Close the modal and refresh the page
        onClose()
        router.refresh()
      } else {
        setError(result.message || "Failed to update company details.")
      }
    } catch (error) {
      console.error("Error updating company details:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-cyan-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-cyan-900">Update Company Details</h2>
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
              <label className="block text-sm font-medium text-cyan-700 mb-1">Company Logo</label>
              <div className="flex flex-col items-center gap-4">
                {previewUrl && (
                  <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-cyan-100">
                    <Image
                      src={previewUrl || "/placeholder.svg"}
                      alt="Company logo"
                      height={64}
                      width={64}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="w-full">
                  <label
                    htmlFor="companyLogo"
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
                      id="companyLogo"
                      name="logo"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-cyan-700 mb-1">
                  Company Address
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-cyan-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="websiteUrl" className="block text-sm font-medium text-cyan-700 mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  id="websiteUrl"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="industryType" className="block text-sm font-medium text-cyan-700 mb-1">
                  Industry Type
                </label>
                <input
                  type="text"
                  id="industryType"
                  name="industryType"
                  value={formData.industryType}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-cyan-700 mb-1">
                Company Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                rows={4}
                required
              />
            </div>

            <div className="border-t border-cyan-200 pt-4 mt-4">
              <h3 className="text-lg font-medium text-cyan-900 mb-3">Change Password (Optional)</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-cyan-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-cyan-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-cyan-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  />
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
                  "Update Company"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default UpdateCompanyDetails