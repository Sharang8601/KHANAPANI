import { useEffect, useState } from "react";
import axios from "axios";
import { useAppData } from "../context/AppContext";
import { restaurantService, utilsService } from "../main";
import { useNavigate } from "react-router-dom";
import type { ICart, IMenuItem, IRestaurant } from "../types";
import toast from "react-hot-toast";
import { BiCreditCard, BiLoader } from "react-icons/bi";

interface Address {
  _id: string;
  formattedAddress: string;
  mobile: number;
}

const Checkout =  () => {
  
  const { cart, subTotal, quantity } = useAppData();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const[loadingRazorpay, setLoadingRazorpay] = useState(false);
  const[creatingOrder, setCreatingOrder] = useState(false);

  useEffect(() => {
    const fetchAddresses = async () => {
      if(!cart || cart.length === 0) {
        setLoadingAddresses(false);
        return;
      }
      try {
        const{data} =await axios.get(`${restaurantService}/api/address/all`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
            
          

        );
        
        setAddresses(data.addresses||[]);

      }catch (error) {
        console.log(error);

      }finally {
        setLoadingAddresses(false);
      }
    };
      fetchAddresses();
  },[cart]);
  
  const navigate = useNavigate();

  if (!cart || cart.length === 0) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <p className="text-lg text-gray-500">Your cart is empty</p>
    </div>
  );
}



const restaurant = cart[0].restaurantId as unknown as IRestaurant;
 const deliveryFee =subTotal <250 ? 49 : 0;
 const platFormFee = 7;
 
 const grandTotal = subTotal + deliveryFee + platFormFee;
 const createOreder = async(paymentMethod:"razorpay") => {
  console.log("CREATE ORDER CALLED");
   console.log({
  paymentMethod,
  selectedAddressId,
});
  setCreatingOrder(true);
  try {
    const {data} = await axios.post(`${restaurantService}/api/order/new`,{
      paymentMethod,
      addressId: selectedAddressId,
    },{
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
  return data;
 } catch (error) {
  toast.error("Failed to create order");
  console.log(error);
 } finally {  
  setCreatingOrder(false);
 }

};

const payWithRazorpay = async() => {
  console.log("PAY BUTTON CLICKED");
   
  try {
  setLoadingRazorpay(true);

  const order = await createOreder("razorpay");
  if (!order) return;

  const { orderId, amount } = order;

  const { data } = await axios.post(
    `${utilsService}/api/payment/create`,
    {
      orderId,
    }
  );
  const{razorpayOrderId, key} = data;
  const options = {
    key,
    amount: amount * 100,
    currency: "INR",
    name: "KhanaPani", 
    description: "Food Order Payment",
   
    order_id: razorpayOrderId, 

    handler: async (response: any)=> {
      try {
        await axios.post(`${utilsService}/api/payment/verify`, {
  razorpay_order_id: response.razorpay_order_id,
  razorpay_payment_id: response.razorpay_payment_id,
  razorpay_signature: response.razorpay_signature,
  orderId,
});

toast.success("Payment successful 🍾");
 

navigate("/paymentsuccess/" + response.razorpay_payment_id);
  
      }catch (error) {
        toast.error("Payment verification failed");

      }

    },
    
    theme: {
        color: "#E23744",
    }
  };
  const razorpay = new (window as any).Razorpay(options);
  razorpay.open();
} catch (error) {
  console.log(error);
  toast.error(" Payment failed please refresh the page");

}finally {
  setLoadingRazorpay(false);
}

};
 return (
   <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
  <h1 className="text-2xl font-bold">Checkout</h1>

  <div className="rounded-xl bg-white p-4 shadow-sm">
    <h2 className="text-lg font-semibold">{restaurant.name}</h2>

    <p className="text-sm text-gray-500">
      {restaurant.autolocation.formattedAddress}
    </p>
  </div>
  <div className="rounded-xl bg-white p-4 shadow-sm space-y-3">
  <h3 className="font-semibold">Delivery Address</h3>

  {
    loadingAddresses ? (
      <p className="text-sm text-gray-500">
        Loading addresses...
      </p>
    ) : addresses.length === 0 ? (
      <p className="text-sm text-gray-500">
        No address found. Please add one
      </p>
    ) : (
      
      addresses.map((add) => (
        
        <label
        
          key={add._id}
          className={`flex gap-3 rounded-lg border p-3 cursor-pointer transition ${
            selectedAddressId === add._id
            ? "border-[#e23744] bg-red-200"
            : "hover:bg-gray-50"
          }`}
        >
          
          <input
  type="radio"
  checked={selectedAddressId === add._id}
  onChange={() => setSelectedAddressId(add._id)}
/>

<div>
  <p className="text-sm font-medium">
    {add.formattedAddress}
  </p>

  <p className="text-xs text-gray-500">
    {add.mobile}
  </p>
</div>
        </label>
      ))
    )
  }
</div>
  <div className="rounded-xl bg-white p-4 shadow-sm space-y-4">
  <h3 className="font-semibold">Order Summary</h3>

  {cart.map((cartItem: ICart) => {
    const item = cartItem.itemId as IMenuItem;

    return (
      <div
        className="flex justify-between text-sm"
        key={cartItem._id}
      >
        <span>
          {item.name} x {cartItem.quantity}
        </span>

        <span>
          ₹{item.price * cartItem.quantity}
        </span>
      </div>
    );
  })}

  <hr />
  <div className="flex justify-between text-sm">
    <span>Items({quantity})</span>
    <span>₹{subTotal}</span>
  </div>
  <div className="flex justify-between text-sm">
    <span>Delivery Fee</span>
    <span>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
  </div>
  <div className="flex justify-between text-sm">
    <span>PlatFrom fee</span>
    <span>₹{platFormFee}</span>
  </div>
  
   {
    subTotal<250 && (
      <p className="text-sm text-gray-500">
        Add Item worth ₹{250 - subTotal} more to get free delivery
      </p>
    )
   }
   <div className="border-t pt-2 flex justify-between font-semibold">
    <span>Grand Total</span>
    <span>₹{grandTotal}</span>
  </div>
</div>

 <div className="rounded-xl bg-white p-4 shadow-sm space-y-3">
  <h3 className="font-semibold">Payment Method</h3>

  <button
    disabled={
      !selectedAddressId ||
      loadingRazorpay ||
      creatingOrder
    }
   onClick={payWithRazorpay}
  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2D7FF9] py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
  >
    {loadingRazorpay ? (
      <BiLoader size={18} className="animate-spin" />
    ) : (
      <BiCreditCard size={18} />
    )}

    Pay With Razorpay
  </button>
</div>

</div>

 );
};
export default Checkout;