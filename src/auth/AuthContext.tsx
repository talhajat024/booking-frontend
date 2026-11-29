import { createContext,useContext,useState,type ReactNode } from "react";
import { getUser,setToken } from "../api";

type User = {sub:number; name: string;role: 'owner' | 'customer'};

type AuthValue = {
    user:User | null;
    login:(token:string, remember:boolean)=> User | null;
    logout:()=> void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({children}:{children:ReactNode}){

    // lazy initializer: reads the stored token once, on first render
    const [user,setUser] = useState<User | null>(()=> getUser());
    
    function login(token:string,remember:boolean){
        setToken(token, remember);
        const u = getUser();
        setUser(u);
        return u;
    }

    function logout(){
        setToken(null);
        setUser(null);
    }

    return(
        <AuthContext.Provider value= {{user,login,logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(){
    const ctx = useContext(AuthContext);
    if(!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
}