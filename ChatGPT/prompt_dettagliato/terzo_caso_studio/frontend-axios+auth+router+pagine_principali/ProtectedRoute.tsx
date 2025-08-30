import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import Loader from "@/components/Loader";

const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

export default ProtectedRoute;
