import { StrictMode } from 'react';

import { createRoot } from 'react-dom/client';

import './index.css';
import 'leaflet/dist/leaflet.css';

import App from './App.tsx';

import { GoogleOAuthProvider } from '@react-oauth/google';

import { AppProvider } from './context/AppContext.tsx';

import { BrowserRouter } from "react-router-dom";
import { SocketProvider } from './context/SocketContext.tsx';

export const authService = "https://khanapani-auth-1.onrender.com";

export const restaurantService = "https://khanapani-restaurant.onrender.com";
export const utilsService = "https://khanapani-utils.onrender.com";
export const realtimeService = "https://khanapani-realtime.onrender.com";
export const riderService = "https://khanapani-rider.onrender.com";
export const adminService = "https://khanapani-admin.onrender.com";

createRoot(document.getElementById('root')!).render(

  <StrictMode>

    <BrowserRouter>

      <GoogleOAuthProvider clientId="1019360707315-6c51601k2mi55qbfn004tli019e5vscd.apps.googleusercontent.com">

        <AppProvider>
          
          <SocketProvider>
           
            <App />
          
          </SocketProvider>
       
        </AppProvider>

      </GoogleOAuthProvider>

    </BrowserRouter>

  </StrictMode>

);