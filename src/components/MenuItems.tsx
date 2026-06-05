import { useState } from "react";
import type { IMenuItem } from "../types";
import {  BsCartPlus, BsEye } from "react-icons/bs";
import { FiEyeOff } from "react-icons/fi";
import { BiTrash } from "react-icons/bi";
import { VscLoading } from "react-icons/vsc";
import  toast  from "react-hot-toast";
import { restaurantService } from "../main";
import axios from "axios";
import { useAppData } from "../context/AppContext";

interface MenuItemsProps {
  items: IMenuItem[];
  onItemDeleted: () => void;
  isSeller: boolean;
}

const MenuItems = ({ items, onItemDeleted, isSeller }: MenuItemsProps) => {
    
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const handleDelete = async (itemId: string) => {
  const confirm = window.confirm("Are you sure you want to delete this item?");
  if (!confirm) return;

  // 1. Set loading state for this specific item
  setLoadingItemId(itemId); 

  try {
    await axios.delete(`${restaurantService}/api/item/${itemId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        
      },
    });

    toast.success("Item deleted");
    onItemDeleted();
  } catch (error: any) {
    // 2. Use the error response from the server to debug
    console.error("Delete failed:", error.response?.data || error.message);
    toast.error("Failed to delete item");
  } finally {
    // 3. Always clear the loading state, even if the request fails
    setLoadingItemId(null);
  }
};
const toggleMenuItemAvailability = async (itemId: string) => {
  
  try {
     const {data}=await axios.put(`${restaurantService}/api/item/status/${itemId}`,{}, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    toast.success(data.message);
    onItemDeleted();
  } catch (error: any) {
    // 2. Use the error response from the server to debug
    console.error("Toggle failed:", error.response?.data || error.message);
    toast.error("Failed to toggle item availability");
  } finally {
    // 3. Always clear the loading state, even if the request fails
    setLoadingItemId(null);
  }
};

const { fetchCart } = useAppData();

const addToCart = async (
  restaurantId: string,
  itemId: string
) => {
  try {
    setLoadingItemId(itemId);

    const { data } = await axios.post(
      `${restaurantService}/api/cart/add`,
      {
        restaurantId,
        itemId,
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success(data.message);

    await fetchCart();

  } catch (error: any) {
    toast.error(error.response.data.message);

  } finally {
    setLoadingItemId(null);
  }
};



  return (
    
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((item) => {
        const isLoading = loadingItemId === item._id;

        return (
          <div
            
            // CHANGE 2: Added rounded-lg, border, and improved shadow
            className={`relative flex gap-4 bg-white p-4 rounded-lg border border-gray-100 shadow-sm transition-all hover:shadow-md ${
              !item.isAvailable ? "opacity-75 bg-gray-50" : ""
            }`}
            key={item._id}
          >
            {/* Image Container */}
            <div className="relative shrink-0">
              <img
                src={item.image}
                alt={item.name}
                
                className={`h-24 w-24 rounded-md object-cover ${
                  !item.isAvailable ? "grayscale brightness-75" : ""
                }`}
              />
              {!item.isAvailable && (
                <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/60 text-xs font-semibold text-white px-2 text-center">
                  Not Available
                </span>
              )}
            </div>

            {/* Content Container */}
            <div className="flex flex-1 flex-col justify-between py-1">
              <div>
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                {item.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Price and Actions Row */}
              <div className="flex items-center justify-between mt-2">
                <p className="font-bold text-gray-900">₹{item.price}</p>

                {isSeller && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleMenuItemAvailability(item._id)}
                      disabled={isLoading}
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50"
                      title={item.isAvailable ? "Mark Unavailable" : "Mark Available"}
                    >
                      {isLoading ? (
                         <VscLoading size={18} className="animate-spin" />
                      ) : item.isAvailable ? (
                         <BsEye size={18} />
                      ) : (
                         <FiEyeOff size={18} />
                      )}
                    </button>

                    <button
                      onClick={() => handleDelete(item._id)}
                      disabled={isLoading}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Delete Item"
                    >
                      <BiTrash size={18} />
                    </button>
                  </div>
                )}
                
                {!isSeller && (
                 <button
  disabled={!item.isAvailable || isLoading}
  onClick={() => addToCart(item.restaurantId, item._id)}
  className={`flex items-center justify-center rounded-lg p-2 ${
    !item.isAvailable || isLoading
      ? "cursor-not-allowed text-gray-400"
      : "text-red-500 hover:bg-red-50"
  }`}
>
  {isLoading ? (
    <VscLoading
      size={18}
      className="animate-spin"
    />
  ) : (
    <BsCartPlus size={18} />
  )}
</button>
                ) }
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
export default MenuItems;