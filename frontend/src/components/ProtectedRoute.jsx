import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import Card from "./ui/Card";
import Skeleton from "./ui/Skeleton";

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Card className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8"><Skeleton className="h-9 w-9 rounded-full" /><p className="text-sm text-muted-foreground">Checking your session...</p></Card>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
