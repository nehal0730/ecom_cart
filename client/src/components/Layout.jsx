import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Toast from './Toast';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-300">&copy; 2024 Mock E-Commerce. All rights reserved.</p>
        </div>
      </footer>
      <Toast />
    </div>
  );
}

export default Layout;