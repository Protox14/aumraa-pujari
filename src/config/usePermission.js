import { useSelector } from "react-redux";

export const usePermission = () => {
  const { isSuperAdmin, permissionMap } = useSelector(
    (state) => state.permissions
  );

  const canAccess = (module, submodule, action = "read") => {
    if (isSuperAdmin) return true;

    if (!submodule && permissionMap[module]) return true;

    const perms = permissionMap[module]?.[submodule];
    if (!perms) return false;

    return perms[action] === true;
  };

  return { canAccess };
};
