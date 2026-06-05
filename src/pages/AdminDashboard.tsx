import { useEffect, useState } from "react";
import axios from "axios";

const adminService = "http://localhost:5010";

const AdminDashboard = () => {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<
    "restaurant" | "rider"
  >("restaurant");

  const fetchData = async () => {
    try {
      const restaurantResponse =
        await axios.get(
          `${adminService}/api/v1/admin/restaurants/pending`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "token"
              )}`,
            },
          }
        );

      const riderResponse =
        await axios.get(
          `${adminService}/api/v1/admin/riders/pending`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "token"
              )}`,
            },
          }
        );

      setRestaurants(
        restaurantResponse.data.restaurants || []
      );

      setRiders(
        riderResponse.data.riders || []
      );
    } catch (error) {
      console.log(
        "ADMIN FETCH ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyRestaurant = async (
    id: string
  ) => {
    try {
      await axios.patch(
        `${adminService}/api/v1/admin/restaurant/${id}/verify`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      fetchData();
    } catch (error) {
      console.log(error);
    }
  };

  const verifyRider = async (
    id: string
  ) => {
    try {
      await axios.patch(
        `${adminService}/api/v1/admin/rider/${id}/verify`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
        }
      );

      fetchData();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-gray-500 text-lg">
          Loading Admin Panel...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-6">
      <h1 className="mb-6 text-3xl font-bold">
        Admin Dashboard
      </h1>

      <div className="mb-6 flex gap-4">
        <button
          onClick={() =>
            setTab("restaurant")
          }
          className={`rounded px-4 py-2 ${
            tab === "restaurant"
              ? "bg-red-500 text-white"
              : "bg-gray-200"
          }`}
        >
          Restaurants
        </button>

        <button
          onClick={() => setTab("rider")}
          className={`rounded px-4 py-2 ${
            tab === "rider"
              ? "bg-red-500 text-white"
              : "bg-gray-200"
          }`}
        >
          Riders
        </button>
      </div>

      {tab === "restaurant" && (
        <div className="space-y-4">
          {restaurants.length === 0 ? (
            <p>No Pending Restaurants</p>
          ) : (
            restaurants.map((restaurant) => (
              <div
                key={restaurant._id}
                className="rounded-lg border p-4 flex justify-between items-center"
              >
                <div>
                  <h2 className="font-bold text-lg">
                    {restaurant.name}
                  </h2>

                  <p>{restaurant.address}</p>

                  <p>{restaurant.phone}</p>
                </div>

                <button
                  onClick={() =>
                    verifyRestaurant(
                      restaurant._id
                    )
                  }
                  className="bg-green-500 text-white px-4 py-2 rounded"
                >
                  Verify
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "rider" && (
        <div className="space-y-4">
          {riders.length === 0 ? (
            <p>No Pending Riders</p>
          ) : (
            riders.map((rider) => (
              <div
                key={rider._id}
                className="rounded-lg border p-4 flex justify-between items-center"
              >
                <div>
                  <p>
                    Phone:
                    {rider.phoneNumber}
                  </p>

                  <p>
                    Aadhaar:
                    {rider.aadharNumber}
                  </p>

                  <p>
                    License:
                    {
                      rider.drivingLicenseNumber
                    }
                  </p>
                </div>

                <button
                  onClick={() =>
                    verifyRider(
                      rider._id
                    )
                  }
                  className="bg-green-500 text-white px-4 py-2 rounded"
                >
                  Verify
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;