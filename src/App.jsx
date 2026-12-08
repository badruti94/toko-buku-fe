import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyRegister from './pages/VerifyRegister';
import ForgetPassword from './pages/ForgetPassword';
import ResetPassword from './pages/ResetPassword';
import OrderDetail from './pages/OrderDetail';
import OrderList from './pages/OrderList';
import AdminCategory from './pages/AdminCategory';
import BookDetail from './pages/BookDetail';
import BookReader from './pages/BookReader';
import Collection from './pages/Collection';
import WishList from './pages/WishList';
import AdminAuthor from './pages/AdminAuthor';
import AdminBook from './pages/AdminBooks';
import ToastHost from './components/ToastHost';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  return token && role === 'admin' ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/verify" element={<VerifyRegister />} />
        <Route path="/forget-password" element={<ForgetPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/books/:id/read" element={<PrivateRoute><BookReader /></PrivateRoute>} />
        <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
        <Route path="/orders" element={<PrivateRoute><OrderList /></PrivateRoute>} />
        <Route path="/collections" element={<PrivateRoute><Collection /></PrivateRoute>} />
        <Route path="/wishlists" element={<PrivateRoute><WishList /></PrivateRoute>} />
        <Route path="/categories" element={<AdminRoute><AdminCategory /></AdminRoute>} />
        <Route path="/authors" element={<AdminRoute><AdminAuthor /></AdminRoute>} />
        <Route path="/books" element={<AdminRoute><AdminBook /></AdminRoute>} />

      </Routes>
      <ToastHost />
    </BrowserRouter>
  );
}

export default App;