import { useEffect, useState } from 'react';
import { riderService } from '../main';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAppData } from '../context/AppContext'; // 👈 1. Import App Context

interface Props {
  orderId: string;
  onAccepted: () => void;
}

const RiderOrderRequest = ({ orderId, onAccepted }: Props) => {
  const { user } = useAppData(); // 👈 2. Access the logged-in user profile
  const [accepting, setAccepting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onAccepted();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onAccepted]);

 const acceptOrder = async () => {
  setAccepting(true);
  try {
    // FIXED: Changed from PUT to POST and used your exact native backend path string
    const { data } = await axios.post(
      `${riderService}/api/rider/accept/${orderId}`,
      {}, // Keep request body empty because your backend is reading params and isAuth tokens
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Order accepted successfully!");
    onAccepted(); // Tells the parent dashboard to refresh profiles and transition states
  } catch (error: any) {
    console.error("Accept Order Error:", error);
    toast.error(error.response?.data?.message || "Order already claimed or connection timed out.");
    onAccepted();
  } finally {
    setAccepting(false);
  }
};
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-green-300 space-y-3">
      <p className="text-center text-xs font-semibold text-red-600">
        Accept Within {secondsLeft}s
      </p>
      <p className="text-center text-xs font-semibold text-green-600">
        New Delivery Request!
      </p>
      <p className="text-xs text-gray-600">
        Order ID: <b>{orderId.slice(-6)}</b>
      </p>
      <button
        disabled={accepting}
        onClick={acceptOrder}
        className="w-full rounded-lg bg-green-600 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
      >
        {accepting ? "Accepting..." : "Accept Order"}
      </button>
    </div>
  );
};

export default RiderOrderRequest;