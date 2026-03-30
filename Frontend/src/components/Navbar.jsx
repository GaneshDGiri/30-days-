import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Settings, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">
            Ganesh's Portfolio
          </Link>
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link to="/admin" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium">Dashboard</Link>
                <button onClick={handleLogout} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition">
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <Link to="/login" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
                <Settings size={20} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}


