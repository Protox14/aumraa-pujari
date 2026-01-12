export const getPermissions = (decodedToken, moduleName, submoduleName) => {
  if (!decodedToken?.permissions) {
    return { read: false, write: false, update: false, delete: false };
  }

  // Find the module
  const moduleAccess = decodedToken.permissions.find(
    (m) => m.module_name === moduleName || m.module_name === "Unrestricted"
  );

  if (!moduleAccess) {
    return { read: false, write: false, update: false, delete: false };
  }

  // If Unrestricted => full access
  if (moduleAccess.module_name === "Unrestricted") {
    return {
      read: true,
      write: true,
      update: true,
      delete: true,
    };
  }

  // Find submodule
  const sub = moduleAccess.submodules?.find(
    (s) => s.submodule_name === submoduleName
  );

  return {
    read: sub?.p_read || false,
    write: sub?.p_write || false,
    update: sub?.p_update || false,
    delete: sub?.p_delete || false,
  };
};
