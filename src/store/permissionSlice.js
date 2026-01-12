import { createSlice } from "@reduxjs/toolkit";
import { decodeJWT, getToken } from "../config/webStorage";

const buildPermissionMap = (tokenData) => {
  if (!tokenData?.permissions) return {};

  const map = {};

  tokenData.permissions.forEach((mod) => {

    if (mod.module_name === "Unrestricted") return;

    if (!map[mod.module_name]) {
      map[mod.module_name] = {};
    }

    mod.submodules?.forEach((sub) => {
      map[mod.module_name][sub.submodule_name] = {
        read: !!sub.p_read,
        write: !!sub.p_write,
        update: !!sub.p_update,
        delete: !!sub.p_delete,
      };
    });
  });

  return map;
};

const permissionSlice = createSlice({
  name: "permissions",
  initialState: {
    tokenData: null,
    permissionMap: {},
    isSuperAdmin: false,
    isLoading: true,
  },

  reducers: {
    loadPermissions: (state) => {
      const token = getToken("auth_token");
      const decoded = decodeJWT(token);

      if (!token || !decoded) {
        state.tokenData = null;
        state.permissionMap = {};
        state.isSuperAdmin = false;
        state.isLoading = false;
        return;
      }

      state.tokenData = decoded;
      state.permissionMap = buildPermissionMap(decoded);

      // Super admin if module_name = Unrestricted + submodule_name = All
      state.isSuperAdmin = decoded.permissions?.some(
        (p) =>
          p.module_name === "Unrestricted" &&
          p.submodules?.some((s) => s.submodule_name === "All")
      );

      state.isLoading = false;
    },

    clearPermissions: (state) => {
      state.tokenData = null;
      state.permissionMap = {};
      state.isSuperAdmin = false;
      state.isLoading = false;
    },

    logout: (state) => {
      state.tokenData = null;
      state.permissionMap = {};
      state.isSuperAdmin = false;
      state.isLoading = false;
    }

  },
});

export const { loadPermissions, clearPermissions, logout } = permissionSlice.actions;

export default permissionSlice.reducer;
