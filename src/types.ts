export interface User {
    _id: string;
    name: string;
    email: string;
    image: string;
    role: string;
    phone?: string;       // Added: Alignment for backend model authentication properties
    phoneNumber?: string; // Added: Alignment for frontend auth context mappings
}

export interface LocationData {
    latitude: number;
    longitude: number;
    formattedAddress: string;
}

export interface AppContextType {
    user: User | null;
    loading: boolean;
    isAuth: boolean;
    setUser: React.Dispatch<React.SetStateAction<User | null>>;
    setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
    setLocation: React.Dispatch<React.SetStateAction<LocationData | null>>;
    location: LocationData | null;
    loadingLocation: boolean;
    city: string;
    cart: ICart[] | null;
    fetchCart: () => Promise<void>;
    subTotal: number;
    quantity: number;
}

export interface IRestaurant {
    _id: string;
    name: string;
    description: string;
    image: string;
    ownerId: string;
    phone: number;
    isVerified: boolean;
    autolocation: {
        type: "Point",
        coordinates: [number, number]; // [longitude, latitude]
        formattedAddress: string;
    };
    isOpen: boolean;
    createdAt: Date;
}

export interface IMenuItem {
    _id: string;
    restaurantId: string;
    name: string;
    description: string;
    image?: string;
    price: number;
    isAvailable: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface ICart {
    _id: string;
    userId: string;
    restaurantId: string | null;
    itemId: string | IMenuItem;
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface IOrder {
    _id: string;
    userId: string;
    restaurantId: string;
    restaurantName: string;

    riderId?: string | null;
    riderPhone?: number | string | null; // Fixed: Can be number or string matching database input logs
    riderName?: string | null;
    Distance?: number;
    riderAmount?: number;

    items: {
        itemId: string;
        name: string;
        price: number;
        quantity: number;
    }[];
    subtotal: number;
    deliveryFee: number;
    platformFee: number;
    totalAmount: number;

    addressId: string;

    deliveryAddress: {
        formattedAddress: string;
        mobile: number | string; // Fixed: Handles number formatting conversions smoothly
        phone?: number | string;  // Added: Fallback property for address objects
        latitude: number;
        longitude: number;
    };

    status:
    | "placed"
    | "accepted"
    | "preparing"
    | "ready_for_rider"
    | "rider_assigned"
    | "picked_up"
    | "delivered"
    | "cancelled";

    paymentMethod: "razorpay" | "stripe";
    paymentStatus: "pending" | "paid" | "failed";

    expiredAt: Date;
    createdAt: Date;
    updatedAt: Date;

    // Added: Microservice payload definitions.
    // This allows components to safely read order fields if they are nested inside an 'order' property wrapper.
    order?: IOrder; 
}