import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { useAppData } from "./AppContext";
import { realtimeService } from "../main";

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const { isAuth } = useAppData();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!isAuth) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketInstance = io(realtimeService, {
      auth: { token: localStorage.getItem("token") },
      transports: ['websocket'],
    });

    socketInstance.on("connect", () => {
      console.log("✅ Socket Connected", socketInstance.id);
      setSocket(socketInstance);
    });

    socketInstance.on("disconnect", () => {
      console.log("❌ Socket Disconnected");
      setSocket(null);
    });

    return () => {
      socketInstance.disconnect();
      setSocket(null);
    };
  }, [isAuth]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);