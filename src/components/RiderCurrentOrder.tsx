import type { IOrder } from "../types";
import axios from "axios";
import { riderService } from "../main";
import toast from "react-hot-toast";

interface Props {
  order: IOrder;
  onStatusUpdate: () => void;
}

const RiderCurrentOrder = ({ order, onStatusUpdate }: Props) => {
  
  // Destructure properties safely with structural fallback targets matching database payloads
  const status = order.status || (order as any).order?.status || "Unknown";
  const restaurantName = order.restaurantName || (order as any).order?.restaurantName || "Restaurant Partner";
  const totalAmount = order.totalAmount || (order as any).order?.totalAmount || 0;
  const riderAmount = order.riderAmount || (order as any).order?.riderAmount || 0;
  const distance = (order as any).Distance || (order as any).distance || "0";

  const deliveryAddress = order.deliveryAddress || (order as any).order?.deliveryAddress;
  const formattedAddress = deliveryAddress?.formattedAddress || "Address details unassigned";
  const customerMobile = deliveryAddress?.mobile || deliveryAddress?.phone || "";

  const updateStatus = async () => {
    try {
      await axios.put(
        `${riderService}/api/rider/order/update/${order._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Order stage updated successfully");
      onStatusUpdate(); 
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to advance order status");
    }
  };

  return (
    <div className="rounded-xl bg-white shadow-md p-5 space-y-4 border border-gray-100">
      <div className="flex justify-between items-center border-b pb-2">
        <h1 className="font-bold text-gray-800 text-lg">Active Delivery Assignment</h1>
        <span className="text-xs bg-blue-50 text-blue-600 font-semibold px-2 py-1 rounded-md capitalize">
          {status.replaceAll("_", " ")}
        </span>
      </div>

      <div className="text-sm text-gray-600 space-y-2.5">
        <div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Pickup From</p>
          <p className="font-semibold text-gray-800 text-base">{restaurantName}</p>
        </div>

        <div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Destination Drop Address</p>
          <p className="font-medium text-gray-700 leading-relaxed">{formattedAddress}</p>
        </div>

        <div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Trip Distance</p>
          <p className="font-semibold text-gray-700">{distance} km</p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-dashed">
          <div>
            <p className="text-xs text-gray-400 font-medium">Bill Total Amount</p>
            <p className="font-bold text-gray-900 text-lg">₹{totalAmount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Your Payout Earnings</p>
            <p className="font-bold text-green-600 text-lg">₹{riderAmount}</p>
          </div>
        </div>
      </div>

      {/* Customer Contact Panel */}
      {customerMobile && (
        <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3 border border-gray-100">
          <div className="text-sm">
            <p className="text-xs text-gray-400 font-medium">Customer Contact</p>
            <p className="font-bold text-gray-800">{customerMobile}</p>
          </div>

          <a
            href={`tel:${customerMobile}`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-sm"
          >
            Call Customer
          </a>
        </div>
      )}

      
<div className="pt-2">
  {/* Phase 1: Rider is on the way to the restaurant or has just been assigned */}
  {(status === "ready_for_rider" || status === "rider_assigned") && (
    <button
      onClick={updateStatus}
      className="w-full rounded-lg bg-yellow-500 py-3 font-semibold text-white hover:bg-yellow-600 transition shadow-sm text-sm"
    >
      Reached Restaurant
    </button>
  )}

  {/* Phase 2: Rider has picked up the food from the kitchen counter and is heading to the user location */}
  {status === "picked_up" && (
    <button
      onClick={updateStatus}
      className="w-full rounded-lg bg-green-500 py-3 font-semibold text-white hover:bg-green-600 transition shadow-sm text-sm"
    >
      Confirm Delivery Drop
    </button>
  )}
</div>
    </div>
  );
};

export default RiderCurrentOrder;