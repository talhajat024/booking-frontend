import { Route,Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AppLayout from './components/AppLayout';
import CheckEmail from './pages/CheckEmail';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './auth/ProtectedRoute';
import RoleRedirect from './auth/RoleRedirect';
import BrowseServices from './pages/BrowseServices';
import AiAssistant from './pages/AiAssistant';
import ServiceDetails from './pages/ServiceDetails';
import MyBookings from './pages/MyBookings';

function Placeholder({title}:{title:string}) {
  return <h1 className="text-2xl font-bold text-navy">{title}</h1>;
}

function App() {

  return (
    <Routes>

      <Route element={<ProtectedRoute />}>
      <Route path="/" element={<RoleRedirect/>} />
      
      <Route element={<AppLayout />}>

      {/* both roles */}
      <Route path="/profile" element={<Placeholder title="My Profile" />} />
      <Route path="/settings" element={<Placeholder title="Account Settings" />} />

      <Route element={<ProtectedRoute role="owner"/>}>
       <Route path="/owner" element={<Placeholder title="Owner dashboard" />} />
      </Route>

      <Route element={<ProtectedRoute role="customer" />}>
      <Route path="/services" element={<BrowseServices />} />
      <Route path="/services/:id" element={<ServiceDetails />} />
       <Route path="/assistant" element={<AiAssistant />} />
       <Route path="/bookings" element={<MyBookings />} />
      </Route>

      </Route>
     </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
    </Routes>
  )
}

export default App
