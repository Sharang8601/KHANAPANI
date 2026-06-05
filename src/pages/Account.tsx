import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { BiLogOut, BiMapPin, BiPackage } from "react-icons/bi";

import { useAppData } from "../context/AppContext";

const Account = () => {

  const { user, setUser, setIsAuth } = useAppData();

  const navigate = useNavigate();

  const firstLetter = user?.name.charAt(0).toUpperCase();

  const logoutHandler = () => {

    localStorage.setItem("token", "");

    setUser(null);

    setIsAuth(false);

    navigate("/login");

    toast.success("Logout Success");
  };

  return (

    <div className="min-h-screen bg-gray-50 px-4 py-6">

      <div className="mx-auto max-w-md rounded-lg bg-white shadow-sm">

        {/* Profile Section */}
        <div className="flex items-center gap-4 border-b p-5">

          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 text-xl font-semibold text-white">
            {firstLetter}
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              {user?.name}
            </h2>

            <p className="text-sm text-gray-500">
              {user?.email}
            </p>
          </div>

        </div>

        {/* Menu Section */}
        <div className="divide-y">

          {/* Orders */}
          <div
            className="flex cursor-pointer items-center gap-4 p-5 hover:bg-gray-50"
            onClick={() => navigate("/orders")}
          >
            <BiPackage className="h-5 w-5 text-red-500" />

            <span className="font-medium">
              Your Orders
            </span>
          </div>

          {/* Address */}
          <div
            className="flex cursor-pointer items-center gap-4 p-5 hover:bg-gray-50"
            onClick={() => navigate("/address")}
          >
            <BiMapPin className="h-5 w-5 text-red-500" />

            <span className="font-medium">
              Addresses
            </span>
          </div>

          {/* Logout */}
          <div
            className="flex cursor-pointer items-center gap-4 p-5 hover:bg-gray-50"
            onClick={logoutHandler}
          >
            <BiLogOut className="h-5 w-5 text-red-500" />

            <span className="font-medium">
              Logout
            </span>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Account;