import { Routes, Route } from "react-router-dom";

import Homepage from "./pages/Homepage";
import Loginpage from "./pages/Loginpage";

import AdminDashboard from "./pages/AdminDashboard";

import PublicRoute from "./components/publicRoute";
import ProtectedRoute from "./components/protectedRoute";

import SelectRole from "./pages/SelectRole";

import Navbar from "./components/navbar";

import Account from "./pages/Account";

import Restaurantpage from "./pages/Restaurantpage";
import { Toaster } from "react-hot-toast";
import RestaurantID from "./pages/RestaurantID";
import CartPage from "./pages/CartPage";

import AddAddressPage from "./pages/Addresspage";
import Checkoutpage from "./pages/Checkoutpage";
import PaymentSuccess from "./pages/PaymentSuccess";
import ORDERS from "./pages/ORDERS";
import ORDERpage from "./pages/ORDERpage";
import { useAppData } from "./context/AppContext";
import RiderDashboard from "./pages/RiderDashboard";

const App = () => {
  const { user, loading } = useAppData();
  if (loading) {
    return <h1 className="text-2xl font-bold text-red-500 text-center mt-56">Loading...</h1>
  }
  if (user && user.role === "seller") {
    return <Restaurantpage />;
  }
  if (user && user.role === "rider") {
    return <RiderDashboard />;
  }
  if (user && user.role === "admin") {
    return <AdminDashboard />;
  }

  return (

    <>

      <Navbar />
      <Toaster position="top-center" reverseOrder={false} />


      <Routes>

        <Route element={<PublicRoute />}>

          <Route
            path="/login"
            element={<Loginpage />}
          />

        </Route>

        <Route element={<ProtectedRoute />}>

          <Route
            path="/"
            element={<Homepage />}
          />
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/PaymentSuccess/:paymentId"
            element={<PaymentSuccess />}
          />
          <Route
            path="/ORDERS"
            element={<ORDERS />}
          />
          <Route
            path="/order/:id"
            element={<ORDERpage />}
          />


          <Route
            path="/Checkout"
            element={<Checkoutpage />}
          />

          <Route
            path="/address"
            element={<AddAddressPage />} />



          <Route
            path="/select-role"
            element={<SelectRole />}
          />

          <Route
            path="/account"
            element={<Account />}
          />

          <Route
            path="/restaurant"
            element={<Restaurantpage />}
          />

          <Route
            path="/restaurant/:id"
            element={<RestaurantID />}
          />
          <Route
            path="/cart"
            element={<CartPage />}
          />

        </Route>

      </Routes>


    </>

  );

};

export default App;