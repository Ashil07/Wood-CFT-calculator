import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Navbar({ currentPage, setCurrentPage }) {
  const { currentUser, logout } = useAuth()
  const location = useLocation()
  const isCalculatorPage = location.pathname === '/calculator'
  const isSavedPage = location.pathname === '/saved'

  const handleLogout = async () => {
    try {
      await logout()
      window.location.href = '/'
    } catch (error) {
      console.error('Failed to log out:', error)
    }
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-1">
            <Link
              to="/calculator"
              className={`flex-1 py-3 px-4 text-center font-medium transition-colors relative ${
                isCalculatorPage
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="block text-sm">🧮</span>
              <span className="block text-xs mt-1">Calculator</span>
              {isCalculatorPage && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></span>
              )}
            </Link>
            <Link
              to="/saved"
              className={`flex-1 py-3 px-4 text-center font-medium transition-colors relative ${
                isSavedPage
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="block text-sm">📋</span>
              <span className="block text-xs mt-1">Saved</span>
              {isSavedPage && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></span>
              )}
            </Link>
          </div>
          
          {currentUser && (
            <div className="flex items-center space-x-2">
              <div className="hidden sm:block text-right">
                <p className="text-xs text-gray-500">Welcome</p>
                <p className="text-sm font-medium text-gray-900 truncate max-w-32">
                  {currentUser.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
