import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function AppLayout(){
    return(
        <div className="min-h-screen bg-surface">
            <Navbar/>
            <main className="mx-auto max-w-6xl p-6">
            <Outlet/>
            </main>
        </div>
    )
}