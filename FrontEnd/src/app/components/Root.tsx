import { Outlet } from "react-router";
import { InteractiveBackground } from "./InteractiveBackground";

export function Root() {
  return (
    <div className="min-h-screen bg-black relative">
      <InteractiveBackground />
      <div className="relative z-10">
        <Outlet />
      </div>
    </div>
  );
}