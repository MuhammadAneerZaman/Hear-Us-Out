"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import UploadProductForm from "@/components/UploadProductForm"
import GetAllProducts from "@/components/GetAllProducts"
import UpdateCompanyDetails from "@/components/CompanyUpdate"

// Define the type for the company data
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

const ProfilePage = () => {
  const router = useRouter()
  const [company, setCompany] = useState<CompanyType | null>(null)
  const [error, setError] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(true)
  const [isUpdateFormVisible, setIsUpdateFormVisible] = useState<boolean>(false)

  useEffect(() => {
    // Fetch company data when the component mounts
    const fetchCompanyData = async () => {
      const token = localStorage.getItem("token")

      if (!token) {
        router.push("/login")
        return
      }

      try {
        const response = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (response.ok) {
          setCompany(result.company)
        } else {
          setError(result.message || "Failed to fetch company data.")
        }
      } catch (error) {
        console.error("Error fetching company data:", error)
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchCompanyData()
  }, [router])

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
        <p className="text-lg text-cyan-800">Loading company profile...</p>
      </div>
    )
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
            onClick={() => router.push("/login")}
            className="mt-4 px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-100">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg max-w-md text-center">
          <p className="font-medium">No company data found.</p>
          <button
            onClick={() => router.push("/login")}
            className="mt-4 px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Company Profile Card */}
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm mb-8 border border-cyan-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-cyan-900">Company Profile</h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                company.isVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {company.isVerified ? "Verified" : "Pending Verification"}
            </span>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg">
              <p>{error}</p>
            </div>
          )}

          <div className="flex flex-col items-center mb-8">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-cyan-100 mb-4">
              {company.companyLogo ? (
                <Image
                  src={company.companyLogo || "/placeholder.svg"}
                  alt={company.companyName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-cyan-100 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16 text-cyan-500"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>
            <h2 className="text-2xl font-bold text-center text-cyan-900">{company.companyName}</h2>
            {company.isVerified && (
              <div className="flex items-center mt-1 text-green-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm font-medium">Verified Company</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-cyan-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Email</label>
              <p className="text-cyan-900 font-medium">{company.email}</p>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Phone</label>
              <p className="text-cyan-900 font-medium">{company.phone || "Not provided"}</p>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Address</label>
              <p className="text-cyan-900 font-medium">{company.address}</p>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Industry Type</label>
              <p className="text-cyan-900 font-medium">{company.industryType}</p>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg md:col-span-2">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Website</label>
              <a
                href={company.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-600 hover:underline font-medium"
              >
                {company.websiteUrl || "Not provided"}
              </a>
            </div>
            <div className="bg-cyan-50 p-4 rounded-lg md:col-span-2">
              <label className="block text-sm font-medium text-cyan-700 mb-1">Description</label>
              <p className="text-cyan-900">{company.description}</p>
            </div>
          </div>

          <button
            onClick={() => setIsUpdateFormVisible(true)}
            className="w-full sm:w-auto py-2.5 px-5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors flex items-center justify-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Update Company Details
          </button>
        </div>

        {/* Product Management Section */}
        <UploadProductForm />
        <GetAllProducts />

        {/* Update Company Modal */}
        {isUpdateFormVisible && (
          <UpdateCompanyDetails company={company} onClose={() => setIsUpdateFormVisible(false)} />
        )}
      </div>
    </div>
  )
}

export default ProfilePage