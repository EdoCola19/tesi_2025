// App.tsx
import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";

const App: React.FC = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);
export default App;
