
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Booking from './pages/Booking.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminBookings from './pages/AdminBookings.jsx'
import AdminServices from './pages/AdminServices.jsx'
import AdminPromotions from './pages/AdminPromotions.jsx'
import AdminGallery from './pages/AdminGallery.jsx'
import AdminArticles from './pages/AdminArticles.jsx'
import AdminFAQ from './pages/AdminFAQ.jsx';
import AdminReviews from './pages/AdminReviews.jsx';
import ReviewForm from './pages/ReviewForm.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route path="/admin/layanan" element={<AdminServices />} />
        <Route path="/admin/promosi" element={<AdminPromotions />} />
        <Route path="/admin/galeri" element={<AdminGallery />} />
        <Route path="/admin/artikel" element={<AdminArticles />} />
        <Route path="/admin/faq" element={<AdminFAQ />} />
        <Route path="/admin/ulasan" element={<AdminReviews />} />
        <Route path="/ulasan/:token" element={<ReviewForm />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
