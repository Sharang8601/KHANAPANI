import { useEffect, useRef, useState } from "react";
import { useAppData } from "../context/AppContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { riderService } from "../main";
import toast from "react-hot-toast";
import { BiUpload } from "react-icons/bi";
import type { IOrder } from "../types";
import audio from "../assets/fahhh_slowed.mp3";
import RiderOrderRequest from "../components/RiderOrderRequest";
import RiderCurrentOrder from "../components/RiderCurrentOrder";
import RiderOrderMap from "../components/RiderOrderMap";

interface IRider {
  _id: string;
  picture: string;
  phoneNumber: string;
  aadharNumber: string;
  drivingLicenseNumber: string;
  isAvailble: boolean;
  isVerified: boolean;
}

const RiderDashboard = () => {
  const { user } = useAppData();
  const { socket } = useSocket();

  const [profile, setProfile] = useState<IRider | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [incomingOrder, setIncomingOrder] = useState<string[]>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [aadharNumber, setAadharNumber] = useState("");
  const [drivingLicenseNumber, setDrivingLicenseNumber] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<IOrder | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  useEffect(() => {
    audioRef.current = new Audio(audio);
    audioRef.current.preload = "auto";
  }, []);

  const unlockAudio = async () => {
    try {
      if (!audioRef.current) return;

      await audioRef.current.play();
      audioRef.current.pause();
      audioRef.current.currentTime = 0;

      setAudioUnlocked(true);
      toast.success("Sound Enabled");
    } catch (error) {
      toast.error("Tap again to enable sound");
    }
  };

  useEffect(() => {
    if (!socket) {
      console.log("SOCKET IS NULL");
      return;
    }

    console.log("LISTENER REGISTERED");

    const onOrderAvailable = (data: any) => {
      console.log("🔥 ORDER RECEIVED", data);
    };

    socket.on("order:available", onOrderAvailable);

    return () => {
      socket.off("order:available", onOrderAvailable);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    const onOrderAvailable = ({ orderId }: { orderId: string }) => {
      setIncomingOrder((prev) => prev.includes(orderId) ? prev : [...prev, orderId]);
      if (audioUnlocked && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => { });
      }
      setTimeout(() => {
        setIncomingOrder((prev) => prev.filter((id) => id !== orderId))
      }, 10000);
    };

    socket.on("order:available", onOrderAvailable);

    return () => {
      socket.off("order:available", onOrderAvailable);
    };
  }, [socket, audioUnlocked]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(
        `${riderService}/api/rider/myprofile`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setProfile(data || null);
    } catch (error) {
      console.log(error);
      setProfile(null);
    } finally {
      loading && setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "rider") fetchProfile();
    else setLoading(false);
  }, [user]);

  const fetchCurrentOrder = async () => {
  try {
    const { data } = await axios.get(
      `${riderService}/api/rider/order/current`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    console.log("📦 RIDER DASHBOARD FETCH RESPONSE:", data);

    if (data && data.order) {
      // FIXED: If the nested order payload property is an array, extract the first entry document
      if (Array.isArray(data.order)) {
        if (data.order.length > 0) {
          setCurrentOrder(data.order[0]); 
        } else {
          setCurrentOrder(null);
        }
      } else if (data.order._id) {
        setCurrentOrder(data.order); // If it is already a direct un-nested object
      } else {
        setCurrentOrder(null);
      }
    } else {
      setCurrentOrder(null);
    }
  } catch (error) {
    console.error("Error fetching current order:", error);
    setCurrentOrder(null);
  }
};

  useEffect(() => {
    fetchCurrentOrder();
  }, []);

  const toggleAvailability = async () => {
    if (!navigator.geolocation) {
      toast.error("Location Access Required");
      return;
    }

    setToggleLoading(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        await axios.patch(
          `${riderService}/api/rider/toggle`,
          {
            isAvailble: !profile?.isAvailble,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        toast.success(`You are now ${!profile?.isAvailble ? "online" : "offline"}`);
        fetchProfile();
      } catch (error: any) {
        toast.error("Failed to update availability");
      } finally {
        setToggleLoading(false);
      }
    });
  };

  const handleSubmit = async () => {
    if (!navigator.geolocation) {
      toast.error("Location Access Required");
      return;
    }

    setSubmitting(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const formData = new FormData();
      formData.append("phoneNumber", phoneNumber);
      formData.append("aadharNumber", aadharNumber);
      formData.append("drivingLicenseNumber", drivingLicenseNumber);
      formData.append("latitude", pos.coords.latitude.toString());
      formData.append("longitude", pos.coords.longitude.toString());

      if (image) {
        formData.append("file", image);
        formData.append("image", image);
      }

      try {
        const { data } = await axios.post(
          `${riderService}/api/rider/new`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        toast.success(data.message || "Profile created successfully");
        fetchProfile();
      } catch (error: any) {
        toast.error("Failed to create profile");
      } finally {
        setSubmitting(false);
      }
    });
  };

  if (user?.role !== "rider") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        You are not registered as a rider
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Loading rider details...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-6">
        <div className="mx-auto max-w-lg rounded-xl bg-white p-6 shadow-sm space-y-5">
          <h1 className="text-xl font-semibold">Add Your Profile</h1>
          <input
            type="text"
            placeholder="Aadhar Number"
            value={aadharNumber}
            onChange={(e) => setAadharNumber(e.target.value)}
            className="w-full rounded-lg border px-4 py-2 text-sm outline-none"
          />
          <input
            type="number"
            placeholder="Contact number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full rounded-lg border px-4 py-2 text-sm outline-none"
          />
          <input
            type="text"
            placeholder="Driving License Number"
            value={drivingLicenseNumber}
            onChange={(e) => setDrivingLicenseNumber(e.target.value)}
            className="w-full rounded-lg border px-4 py-2 text-sm outline-none"
          />
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm text-gray-500">
            <BiUpload className="h-5 w-5 text-red-500" />
            {image ? image.name : " Upload Profile Image"}
            <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </label>
          <button
            className="w-full rounded-lg py-3 text-sm font-semibold text-white bg-[#e23744] disabled:bg-gray-400"
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Submitting..." : "Add Profile"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mx-auto max-w-md px-4 py-4">
        <div className="rounded-xl bg-white p-4 shadow space-y-3">
          <img src={profile.picture} className="mx-auto h-24 w-24 rounded-full object-cover" alt="Profile" />
          <p className="text-center font-semibold">{user?.name}</p>
          <p className="text-center text-sm text-gray-500">{profile.phoneNumber}</p>

          <div className="flex justify-center gap-2">
            <span className={`rounded-full px-2 py-1 text-xs ${profile.isVerified ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"}`}>
              {profile.isVerified ? "Verified" : "Pending Verification"}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${profile.isAvailble ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {profile.isAvailble ? "Online" : "Offline"}
            </span>
          </div>

          <div className="pt-2 space-y-3">
            <p className="text-xs text-blue-500 bg-blue-50 p-3 rounded-lg leading-relaxed">
              Please be within a 500m radius of any restaurant (hotspot) to receive order requests. Ensure location tracking is active before switching states.
            </p>

            {profile.isVerified && (!currentOrder || !currentOrder._id) && (
              <button
                onClick={toggleAvailability}
                disabled={toggleLoading}
                className={`w-full rounded-lg py-2.5 text-white font-semibold text-sm transition-colors ${toggleLoading
                    ? "bg-gray-400 cursor-not-allowed"
                    : profile.isAvailble
                      ? "bg-gray-600 hover:bg-gray-700"
                      : "bg-[#e23744] hover:bg-[#c82e3a]"
                  }`}
              >
                {toggleLoading ? "Updating..." : profile.isAvailble ? "Go Offline" : "Go Online"}
              </button>
            )}
          </div>
        </div>
      </div>
         {!audioUnlocked && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔔</span>

            <div>
              <p className="font-medium text-blue-900">
                Enable Sound Notification
              </p>

              <p className="text-sm text-blue-700">
                Get notified of new orders arrive
              </p>
            </div>
          </div>

          <button
            onClick={unlockAudio}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition"
          >
            Enable Sound
          </button>
        </div>
      )}

      {currentOrder && currentOrder._id ? (
        <div className="mx-auto max-w-md px-4 space-y-4">
          <RiderCurrentOrder
            order={currentOrder}
            onStatusUpdate={fetchCurrentOrder}
          />

          <RiderOrderMap order={currentOrder} />
        </div>
      ) : (
        profile.isAvailble &&
        incomingOrder.length > 0 && (
          <div className="mx-auto max-w-md px-4 space-y-3">
            <h3 className="font-semibold text-gray-700">
              Incoming Orders
            </h3>

            {incomingOrder.map((id) => (
              <RiderOrderRequest
                key={id}
                orderId={id}
                onAccepted={() => {
                  fetchProfile();
                  fetchCurrentOrder();
                }}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
};


     

export default RiderDashboard;