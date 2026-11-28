import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type PrivateRouteProps = {
  children: JSX.Element;
};

export default function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, initialized } = useAuth();

  // Wait until AuthContext finishes loading from localStorage
  if (!initialized) {
    return (
      <div className="room-auth-wait" role="status">
        Loading…
      </div>
    );
  }

  // Redirect to landing page if not logged in
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Render the protected route
  return children;
}
