import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RoleRedirect(){
    const {user} = useAuth();
    return <Navigate to={user?.role === 'owner' ? '/owner' : '/services'} replace/>
}