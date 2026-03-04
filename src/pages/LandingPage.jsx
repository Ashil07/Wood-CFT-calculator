import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function LandingPage() {
  const [email, setEmail] = useState('')
  const navigate = useNavigate()
  const { currentUser } = useAuth()

  const handleGetStarted = () => {
    if (currentUser) {
      navigate('/calculator')
    } else {
      navigate('/signup')
    }
  }

  const handleSubscribe = (e) => {
    e.preventDefault()
    // Handle newsletter subscription
    alert('Thank you for subscribing!')
    setEmail('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-green-400 to-blue-500 transform rotate-12 scale-150"></div>
        </div>
        
        {/* Navigation */}
        <nav className="relative z-10 px-4 py-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">🪵</span>
              </div>
              <span className="text-xl font-bold text-gray-900">WoodCFT Pro</span>
            </div>
            <div className="flex items-center space-x-3">
              {currentUser ? (
                <>
                  <Link
                    to="/calculator"
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/calculator"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-lg"
                  >
                    Go to Calculator
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    Sign In
                  </Link>
                  <button
                    onClick={handleGetStarted}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-lg"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="block">Wood CFT Calculator</span>
              <span className="block text-green-600">Made Simple</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Professional wood volume calculator for timber merchants, contractors, and woodworkers. 
              Calculate cubic feet with precision for both round logs and cut sizes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button
                onClick={handleGetStarted}
                className="bg-green-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-700 transition-all transform hover:scale-105 shadow-xl"
              >
                {currentUser ? 'Go to Calculator' : 'Start Calculating'}
              </button>
              <button
                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                className="bg-white text-green-600 border-2 border-green-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-green-50 transition-all"
              >
                Learn More
              </button>
            </div>

            {/* App Preview */}
            <div className="relative max-w-sm mx-auto sm:max-w-md lg:max-w-2xl">
              <div className="bg-white rounded-2xl shadow-2xl p-4 transform hover:scale-105 transition-transform">
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-3 text-white text-center font-semibold">
                  WoodCFT Pro Calculator
                </div>
                <div className="bg-gray-50 rounded-lg p-4 mt-2">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-gray-500 text-xs">Item Name</div>
                      <div className="font-medium">Teak Wood</div>
                    </div>
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-gray-500 text-xs">Length</div>
                      <div className="font-medium">8.5 ft</div>
                    </div>
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-gray-500 text-xs">Breadth</div>
                      <div className="font-medium">12.0 in</div>
                    </div>
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-gray-500 text-xs">Height</div>
                      <div className="font-medium">6.0 in</div>
                    </div>
                  </div>
                  <div className="mt-3 bg-green-100 p-3 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-700">Total CFT:</span>
                      <span className="text-lg font-bold text-green-600">2.833</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose WoodCFT Pro?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Professional features designed for the wood industry
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🪵</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Round Log Calculator</h3>
              <p className="text-gray-600">
                Calculate volume using perimeter and length measurements for round logs
              </p>
            </div>

            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📐</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Cut Size Calculator</h3>
              <p className="text-gray-600">
                Perfect for sawn timber with length, breadth, and height measurements
              </p>
            </div>

            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📄</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">PDF Export</h3>
              <p className="text-gray-600">
                Generate professional estimates with detailed calculations and billing
              </p>
            </div>

            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💾</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Save Records</h3>
              <p className="text-gray-600">
                Store and retrieve your calculations for future reference
              </p>
            </div>

            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Mobile Optimized</h3>
              <p className="text-gray-600">
                Works perfectly on smartphones and tablets for on-site calculations
              </p>
            </div>

            <div className="text-center p-6 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🧮</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Auto Calculations</h3>
              <p className="text-gray-600">
                Instant CFT calculations as you type with precise formulas
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get accurate wood volume calculations in 3 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Enter Measurements</h3>
              <p className="text-gray-600">
                Input wood dimensions using our intuitive interface
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Get Instant Results</h3>
              <p className="text-gray-600">
                See real-time CFT calculations as you type
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Export & Save</h3>
              <p className="text-gray-600">
                Generate PDF estimates and save your records
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            {currentUser ? 'Ready to Continue Your Work?' : 'Ready to Simplify Your Wood Calculations?'}
          </h2>
          <p className="text-xl text-green-100 mb-8">
            {currentUser 
              ? 'Access your calculator and saved records anytime' 
              : 'Join thousands of professionals using WoodCFT Pro for accurate timber calculations'
            }
          </p>
          <button
            onClick={handleGetStarted}
            className="bg-white text-green-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl"
          >
            {currentUser ? 'Go to Calculator' : 'Start Using WoodCFT Pro - Free'}
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">🪵</span>
                </div>
                <span className="text-xl font-bold">WoodCFT Pro</span>
              </div>
              <p className="text-gray-400">
                Professional wood volume calculator for the timber industry
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Round Log Calculator</li>
                <li>Cut Size Calculator</li>
                <li>PDF Export</li>
                <li>Record Management</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Contact Us</li>
                <li>Documentation</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 WoodCFT Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
