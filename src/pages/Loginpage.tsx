import{useState} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { authService } from '../main';
import toast from 'react-hot-toast';
import { useGoogleLogin } from '@react-oauth/google';
import{FcGoogle}from 'react-icons/fc'
import { useAppData } from '../context/AppContext';
const Loginpage = () =>{
  const[loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const {setUser,setIsAuth} =useAppData();
   const responseGoogle = async (authResult: any) => {

  setLoading(true);

  try {
         console.log(authResult);

       const userInfo = await axios.get(
       "https://www.googleapis.com/oauth2/v1/userinfo",
      {
        headers: {
          Authorization: `Bearer ${authResult.access_token}`,
        },
      }
    );
      console.log(userInfo.data);

    const result = await axios.post(
      `${authService}/api/auth/google`,
      {
        name: userInfo.data.name,
        email: userInfo.data.email,
        picture: userInfo.data.picture,
      }
    );

    localStorage.setItem("token", result.data.token);

    toast.success(result.data.message);
    setLoading(false);
    setUser(result.data.user);
    setIsAuth(true);


    navigate("/select-role");

  } catch (error) {

    console.log(error);

    toast.error("Problem while login");

  } finally {

    setLoading(false);
  }
};
   const googleLogin = useGoogleLogin({
  onSuccess: responseGoogle,
  onError: () => {
    toast.error("Google Login Failed");
  },
});
  return (
    <div className ="flex min-h-screen items-center justify-center bg-white px-4 ">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-center text-3xl font-bold front-bold text-[#E23774]">
              KhanaPani
        </h1>
        <p className="text-center text-sm text-gray-500">
           Log in or sign up to continue
        </p>

        <button onClick={() => googleLogin()} disabled={loading} className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3">
          <FcGoogle size={20}/>{loading?"Signing in...":"Sign in with Google"}
        </button>
        <p className="text-center text-xs text-gray-400">
          
          By signing in you agree to our {" "}<span  className='text-[#E23774]'> Terms of service </span> & {" "}
          
        <span className='text-[#E23774]'> Privacy Policy</span>
       
        </p>

      </div>
    </div>
  );
};

export default Loginpage;