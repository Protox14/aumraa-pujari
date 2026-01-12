import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { loadPermissions, logout } from "../store/permissionSlice";
import { setToken, removeToken, decodeJWT } from "../config/webStorage";
import { getFirstAllowedRoute } from "../config/utils";
import { connectSocket } from "../socket/socket";

export default function AuthSync() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const bc = new BroadcastChannel("auth");

    bc.onmessage = async (event) => {
      const data = event.data;

      if (data.type === "LOGOUT") {
        removeToken("auth_token");
        dispatch(logout());
        navigate("/", { replace: true });
        return;
      }

      // =================== LOGIN ===================
      if (data.type === "LOGIN") {
        setToken("auth_token", data.token);
        await dispatch(loadPermissions());

        const user = decodeJWT(data.token);

        if (!user || !user.permissions) {
          navigate("/", { replace: true });
          return;
        }

        // Connect socket after login
        connectSocket();

        const firstRoute = getFirstAllowedRoute(user.permissions);
        navigate(firstRoute || "/", { replace: true });
      }
    };

    return () => bc.close();
  }, []);

  return null;
}
