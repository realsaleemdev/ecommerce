import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  LogOut,
  Lock,
  UserPlus,
  LogIn,
  Home as HomeIcon,
  Menu,
  X,
} from "lucide-react";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import AnnouncementBar from "./AnnouncementBar";

const Navbar = () => {
  const { user, logout } = useUserStore();
  const isAdmin = user?.role === "admin";
  const { cart } = useCartStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <>
      <AnnouncementBar />
      <header className="fixed top-0 left-0 w-full bg-gray-900 bg-opacity-90 backdrop-blur-md shadow-lg z-40 transition-all duration-300 border-b border-emerald-800">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-wrap justify-between items-center">
            {/* Logo */}
            <Link
              to="/"
              className="text-2xl font-bold text-emerald-400 items-center space-x-2 flex"
            >
              E-Commerce
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-4">
              <Link
                to="/"
                className="text-gray-300 hover:text-emerald-400 transition duration-300 ease-in-out"
              >
                <HomeIcon className="inline-block mr-1" size={18} />
                Home
              </Link>
              {user && (
                <Link
                  to="/cart"
                  className="relative group text-gray-300 hover:text-emerald-400 transition duration-300 ease-in-out"
                >
                  <ShoppingCart
                    className="inline-block mr-1 group-hover:text-emerald-400"
                    size={20}
                  />
                  <span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -left-2 bg-emerald-500 text-white rounded-full px-2 py-0.5 text-xs group-hover:bg-emerald-400 transition duration-300 ease-in-out">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1 rounded-md font-medium transition duration-300 ease-in-out flex items-center"
                >
                  <Lock className="inline-block mr-1" size={18} />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              )}
              {user ? (
                <button
                  className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-md flex items-center transition duration-300 ease-in-out"
                  onClick={logout}
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline ml-2">Log Out</span>
                </button>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-md flex items-center transition duration-300 ease-in-out"
                  >
                    <UserPlus className="mr-2" size={18} />
                    Sign Up
                  </Link>
                  <Link
                    to="/login"
                    className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-md flex items-center transition duration-300 ease-in-out"
                  >
                    <LogIn className="mr-2" size={18} />
                    Login
                  </Link>
                </>
              )}
            </nav>

            {/* Mobile hamburger */}
            <button
              type="button"
              className="md:hidden text-gray-300"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile menu */}
          {mobileOpen && (
            <nav className="md:hidden mt-3 flex flex-col gap-2 pb-3 border-t border-gray-700 pt-3">
              <Link
                to="/"
                className="text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
              >
                <HomeIcon className="mr-2" size={18} />
                Home
              </Link>
              {user && (
                <Link
                  to="/cart"
                  className="relative text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
                >
                  <ShoppingCart className="mr-2" size={18} />
                  Cart
                  {cartCount > 0 && (
                    <span className="ml-2 bg-emerald-500 text-white rounded-full px-2 py-0.5 text-xs">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
                >
                  <Lock className="mr-2" size={18} />
                  Dashboard
                </Link>
              )}
              {user ? (
                <button
                  className="text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
                  onClick={logout}
                >
                  <LogOut className="mr-2" size={18} />
                  Log Out
                </button>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
                  >
                    <UserPlus className="mr-2" size={18} />
                    Sign Up
                  </Link>
                  <Link
                    to="/login"
                    className="text-gray-300 hover:text-emerald-400 transition duration-300 flex items-center py-2"
                  >
                    <LogIn className="mr-2" size={18} />
                    Login
                  </Link>
                </>
              )}
            </nav>
          )}
        </div>
      </header>
    </>
  );
};

export default Navbar;
