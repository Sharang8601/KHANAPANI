import { createContext,  useContext, useEffect, useState } from "react";
import { authService, restaurantService } from "../main";
import axios from "axios";
import type { AppContextType, User, LocationData, ICart } from "../types";
import { Toaster } from "react-hot-toast";
             
                      
      

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider = ({ children }: AppProviderProps) => {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [city, setCity] = useState("Fetching Location...");

  async function fetchUser() {
    try {
      const token = localStorage.getItem("token");
      
      // If no token exists, stop loading and don't ping the backend
      if (!token) {
        setIsLoading(false);
        return;
      }

      const { data } = await axios.get(`${authService}/api/auth/myprofile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUser(data.user);
      setIsAuth(true);
    } catch (error) {
      console.log(error);
      // Clean up invalid/expired tokens
      localStorage.removeItem("token");
      setIsAuth(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }
  const [cart , setCart] = useState<ICart[]>([]);
  const [subTotal , setSubTotal] = useState(0);
  const[quantity , setQuantity] = useState(0);


 async function fetchCart() {

  const token = localStorage.getItem("token");

  if (!token) return;

  try {

    const { data } = await axios.get(
      `${restaurantService}/api/cart/all`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setCart(data.cart || []);
    setSubTotal(data.subtotal || 0);
    setQuantity(data.cartLength || 0);

  } catch (error) {
    console.log(error);
  }
}
  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
  if (user) {
    fetchCart();
  }
}, [user]);

  useEffect(() => {
    if (!navigator.geolocation) {
      alert("Please Allow Location to continue");
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
        );

        const data = await res.json();

        setLocation({
          latitude,
          longitude,
          formattedAddress: data.display_name || "Current Location",
        });

        setCity(
          data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            "Your Location"
        );
        setLoadingLocation(false);
      } catch (error) {
        console.log(error);

        setLocation({
          latitude,
          longitude,
          formattedAddress: "Current Location",
        });

        setCity("Failed to load");
        setLoadingLocation(false);
      }
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        isAuth,
        loading,
        user,
        setUser,
        setIsAuth,
        setLocation,
        location,
        loadingLocation,
        city,
        cart,
        fetchCart,
        quantity,
        subTotal,
      }}
    >
      {children}
      <Toaster />
    </AppContext.Provider>
  );
};

export const useAppData = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppProvider");
  }
  return context;
};