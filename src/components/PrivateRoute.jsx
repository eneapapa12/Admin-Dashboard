import { useAuth } from "../auth/AuthContext";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!(user.role === "admin" || user.role === "manager")) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default PrivateRoute;