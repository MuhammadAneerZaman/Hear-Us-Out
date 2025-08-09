"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Loader2, Star, Mail, Linkedin, ArrowRight, CheckCircle } from "lucide-react"

// Interface for random user data
interface User {
  name: {
    first: string
    last: string
  }
  picture: {
    large: string
  }
  login: {
    username: string
  }
}

// Interface for feedback
interface Feedback {
  id: number
  user: User
  content: string
  rating: number
}

// Array of possible feedback content for more variety
const feedbackContents = [
  "This app is amazing! It made collecting feedback so easy. Highly recommend it!",
  "I've tried many feedback tools, but this one stands out. The interface is intuitive and the results are insightful.",
  "Game changer for our business! We're now able to understand our customers better than ever.",
  "The analytics provided by this platform helped us improve our product significantly.",
  "Simple to use yet powerful. Exactly what we needed for our growing startup.",
]

// Features list for the features section
const features = [
  {
    title: "Real-time Feedback",
    description: "Collect and analyze customer feedback in real-time to make immediate improvements.",
  },
  {
    title: "Customizable Forms",
    description: "Create branded feedback forms that match your company's look and feel.",
  },
  {
    title: "Advanced Analytics",
    description: "Gain insights with powerful analytics tools that help you understand customer sentiment.",
  },
]

const HomePage = () => {
  const router = useRouter()
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch random feedbacks from an open-source API
  useEffect(() => {
    const fetchFeedbacks = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const usersResponse = await fetch("https://randomuser.me/api/?results=3")

        if (!usersResponse.ok) {
          throw new Error(`API responded with status: ${usersResponse.status}`)
        }

        const usersData = await usersResponse.json()

        const feedbacksData = usersData.results.map((user: User, index: number) => ({
          id: index + 1,
          user,
          // Select a random feedback content for variety
          content: feedbackContents[Math.floor(Math.random() * feedbackContents.length)],
          rating: Math.floor(Math.random() * 3) + 3, // Random rating between 3 and 5 for more positive reviews
        }))

        setFeedbacks(feedbacksData)
      } catch (error) {
        console.error("Error fetching feedbacks:", error)
        setError("Failed to load testimonials. Please try again later.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchFeedbacks()
  }, [])

  // Star Rating Component using Lucide icons
  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 mr-0.5 ${star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100">
      {/* Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-xl font-bold text-cyan-700">HearUsOut</span>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <a
                href="#features"
                className="text-cyan-600 hover:text-cyan-800 px-3 py-2 rounded-md text-sm font-medium"
              >
                Features
              </a>
              <a
                href="#testimonials"
                className="text-cyan-600 hover:text-cyan-800 px-3 py-2 rounded-md text-sm font-medium"
              >
                Testimonials
              </a>
              <a href="#contact" className="text-cyan-600 hover:text-cyan-800 px-3 py-2 rounded-md text-sm font-medium">
                Contact
              </a>
              <button
                onClick={() => router.push("/login")}
                className="ml-4 px-4 py-2 text-sm font-medium text-white bg-cyan-600 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
              >
                Login
              </button>
            </div>
            <div className="md:hidden">
              <button className="text-cyan-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 py-12"
      >
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/placeholder.svg?height=800&width=1600')] bg-cover bg-center opacity-5 z-0"></div>
        <div className="relative z-10 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-block px-4 py-1 bg-cyan-100 rounded-full text-cyan-800 text-sm font-medium mb-6"
          >
            Feedback Management Platform
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-bold text-cyan-900 mb-6 leading-tight">
            Transform Customer <span className="text-cyan-600">Feedback</span> Into Growth
          </h1>
          <p className="text-lg md:text-xl text-cyan-700 mb-10 max-w-2xl mx-auto">
            Collect, analyze, and act on customer feedback with our powerful yet simple platform. Make data-driven
            decisions that improve your product and delight your customers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/registration/company")}
              className="px-8 py-4 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors shadow-md flex items-center justify-center"
            >
              Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
            </motion.button>
           
          </div>
         
        </div>
      </motion.div>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-cyan-900 mb-4">Powerful Features</h2>
            <p className="text-lg text-cyan-600 max-w-2xl mx-auto">
              Everything you need to collect and analyze customer feedback effectively
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-cyan-50 p-6 rounded-xl border border-cyan-100 hover:border-cyan-300 transition-all hover:shadow-md"
              >
                <div className="bg-cyan-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-cyan-600" />
                </div>
                <h3 className="text-xl font-semibold text-cyan-900 mb-2">{feature.title}</h3>
                <p className="text-cyan-700">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Random Feedback Section */}
      <motion.div
        id="testimonials"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="bg-gradient-to-b from-cyan-50 to-white py-20 px-4 sm:px-6"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-cyan-900 mb-4">What Our Users Say</h2>
            <p className="text-lg text-cyan-600 max-w-2xl mx-auto">
              Join thousands of satisfied customers who have transformed their feedback process
            </p>
          </div>

          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
              <span className="ml-2 text-cyan-600">Loading testimonials...</span>
            </div>
          )}

          {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center max-w-md mx-auto">{error}</div>}

          {!isLoading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {feedbacks.map((feedback, index) => (
                <motion.div
                  key={feedback.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white p-8 rounded-xl border border-cyan-100 hover:border-cyan-300 transition-all shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-cyan-200">
                      <Image
                        src={feedback.user.picture.large || "/placeholder.svg"}
                        alt={`${feedback.user.name.first} ${feedback.user.name.last}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-cyan-900 text-lg">
                        {feedback.user.name.first} {feedback.user.name.last}
                      </p>
                      <p className="text-sm text-cyan-600">@{feedback.user.login.username}</p>
                    </div>
                  </div>
                  <div className="mb-4">
                    <StarRating rating={feedback.rating} />
                  </div>
                  <p className="text-cyan-700 mb-4 italic">&quot;{feedback.content}&quot;</p>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/testimonials")}
              className="px-6 py-3 text-cyan-600 border border-cyan-300 rounded-lg hover:bg-cyan-50 transition-colors"
            >
              View All Testimonials
            </motion.button>
          </div>
        </div>
      </motion.div>

  

      {/* Footer */}
      <footer id="contact" className="bg-cyan-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-2xl font-bold mb-4">HearUsOut</h3>
              <p className="text-cyan-200 mb-6 max-w-md">
                Transforming how businesses collect and utilize customer feedback. Our platform helps you make
                data-driven decisions that improve your product and customer experience.
              </p>
      
            </div>

          

          
          </div>

          <div className="border-t border-cyan-800 pt-8 mt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-4 md:mb-0">
                <p className="text-cyan-300 text-sm">
                  &copy; {new Date().getFullYear()} HearUsOut. All rights reserved.
                </p>
              </div>

              <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
                <div className="flex items-center text-cyan-300 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 mr-2" />
                  <a href="mailto:aneerzaman1@gmail.com">aneerzaman1@gmail.com</a>
                </div>
                <div className="flex items-center text-cyan-300 hover:text-white transition-colors">
                  <Linkedin className="w-4 h-4 mr-2" />
                  <a
                    href="https://www.linkedin.com/in/muhammad-aneer-zaman-3046372a7"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Muhammad Aneer Zaman
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center text-xs text-cyan-400">
              <a href="#" className="hover:text-white transition-colors mr-4">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-white transition-colors mr-4">
                Terms of Service
              </a>
              <a href="#" className="hover:text-white transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage

