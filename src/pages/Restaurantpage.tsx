import { useEffect, useState } from "react";
import axios from "axios";
import AddRestaurant from "../components/AddRestaurant"; 
import RestaurantProfile from "../components/RestaurantProfile"; 
import { restaurantService } from "../main"; 
// Make sure you import your type!
import type { IMenuItem, IRestaurant } from "../types"; 
import AddMenuItem from "../components/AddMenuItem";
import MenuItems from "../components/MenuItems";
import RestaurantOrders from "../components/RestaurantOrders";

type SellerTab = "menu" | "add-item" | "sales";

const Restaurantpage = () => {
  // 1. We hold the actual data object now, not just true/false
  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SellerTab>("menu");

  const checkRestaurant = async () => {
  try {
    const token = localStorage.getItem("token");

    const { data } = await axios.get(
      `${restaurantService}/api/restaurant/my`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (data.token) {
      localStorage.setItem("token", data.token);

      console.log("✅ Updated token with restaurantId");

      // reconnect socket with new token
      window.location.reload();
      return;
    }

    setRestaurant(data.restaurant);
  } catch (error: any) {
    if (error.response?.status === 400) {
      setRestaurant(null);
    } else {
      console.error("Database error:", error);
    }
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    checkRestaurant();
  }, []);


  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);  

  const fetchMenuItems = async (restaurantId: string) => {
  try {
    const { data } = await axios.get(
      `${restaurantService}/api/item/all/${restaurantId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setMenuItems(data);
  } catch (error) {
    console.log(error);
  }
};
  useEffect(() => {
  if (restaurant?._id) {
    fetchMenuItems(restaurant._id);
  }
}, [restaurant]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium">Loading workspace...</p>
      </div>
    );
  }

  // 3. If there is no restaurant, show the form
  if (!restaurant) {
    return <AddRestaurant fetchMyRestaurants={checkRestaurant} />;
  }

  // 4. If there IS a restaurant, show the Profile exactly like the video
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      
      {/* MASTER WRAPPER: Constrains everything (Profile + Tabs) to the same centered column */}
      <div className="mx-auto max-w-4xl">
        
      
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <RestaurantProfile 
            restaurant={restaurant} 
            onUpdate={setRestaurant} 
            isSeller={true}  
          />
        </div>

        <RestaurantOrders restaurantId={restaurant._id} />
        
        {/* Tabs and Content Box */}
        <div className="mt-8 rounded-xl bg-white shadow-sm overflow-hidden border border-gray-100">
          <div className="flex border-b">
            {[
              { key: "menu", label: "Menu Items" },
              { key: "add-item", label: "Add Item" },
              { key: "sales", label: "Sales" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as SellerTab)}
                className={`flex-1 px-4 py-4 text-sm font-medium transition ${
                  tab === t.key
                    ? "border-b-2 border-red-500 text-red-500"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          
          <div className="p-5">
            {tab === "menu" && (
              <MenuItems
                items={menuItems} 
                onItemDeleted={() => fetchMenuItems(restaurant._id)}
                isSeller={true}
              />
            )}
            {tab === "add-item" && <AddMenuItem onItemAdded={()=> fetchMenuItems(restaurant._id)}/>}
            {tab === "sales" && <p className="text-gray-500">Sales Page Data</p>}
          </div>
        </div> 

      </div>
    </div>
  );
};

export default Restaurantpage;