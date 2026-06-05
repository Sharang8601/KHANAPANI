import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { authService } from '../main';
import { useAppData } from '../context/AppContext';

type Role = 'customer' | 'rider' | 'seller';
const SelectRole = () => {
    const [role, setRole] = useState<Role | null>(null);
    const {setUser} = useAppData();
    const navigate = useNavigate();


    const roles: Role[] = ["customer", "rider", "seller"];
    const addRole = async (selectedRole: Role) => {
        try{
            
            const { data } = await axios.put(`${authService}/api/auth/add/role`,
                
                { role: selectedRole },
                
                {
                    headers:{
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                }
            );
                    localStorage.setItem('token', data.token);

setUser(data.user);

    setTimeout(() => {

    if (selectedRole === "seller") {

        navigate("/restaurant", {
            replace: true,
        });

    } else {

        navigate("/", {
            replace: true,
        });

    }

}, 100);
        
    } catch (error) {
        alert('something went wrong');
        console.log(error);
    }
    };

    return <div className="flex min-h-screen items-center justify-center bg-white px-4">
    <div className="w-full max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-bold"> choose your role</h1>
        <div className="space-y-4">
            
               { roles.map((r)=>(
                    <button key={r} onClick={() => { setRole(r);  }} className={ `
                    w-full rounded-xl border px-4 py-2 text-sm font-medium capitalize transition ${
                    role === r ? "border-[#E23744] bg-[#E23744] text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50" }
`}
                    >
                    Continue as {r}
                    </button>
                ))}

        </div>
        <button disabled={!role} onClick={() => role && addRole(role)} className={`w-full rounded-xl  py-4 px-3 text-sm font-semibold transition ${ role
                  ? "border-[#E23744] bg-[#E23744] text-white hover:bg-[#d32f3a]"
                  : "border-gray-200  text-gray-400 cursor-not-allowed"
                }
                
            `}
            >

                Next

        </button>
    </div>
    </div>
    
}
  

export default SelectRole;

 



            