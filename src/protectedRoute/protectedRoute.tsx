import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getToken } from "../config/webStorage";

interface ProtectedRouteProps {
  element: React.ComponentType;
  name: string;
}

interface PermissionActions {
  read?: boolean;
  write?: boolean;
  update?: boolean;
  delete?: boolean;
}

interface PermissionMap {
  [moduleName: string]: {
    [submoduleName: string]: PermissionActions;
  };
}

interface PermissionState {
  permissions: {
    isSuperAdmin: boolean;
    permissionMap: PermissionMap;
    isLoading: boolean;
  };
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ element: Element, name }) => {

  const token = getToken("auth_token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  const { isSuperAdmin, permissionMap, isLoading } = useSelector(
    (state: PermissionState) => state.permissions
  );

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center text-lg">
        Loading...
      </div>
    );
  }

  if (isSuperAdmin) return <Element />;

  // Search through all modules and submodules to find matching permission
  for (const module in permissionMap) {
    const modulePermissions = permissionMap[module];
    const submodule = modulePermissions[name];

    // Check if user has read permission for this submodule
    if (submodule?.read) {
      return <Element />;
    }
  }

  return <Navigate to="/" replace />;
};

export default ProtectedRoute;
