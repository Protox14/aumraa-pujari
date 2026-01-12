export const routeMap = {
  "Dashboard": "/dashboard",
};


export function getFirstAllowedRoute(permissions) {
  if (!permissions || permissions.length === 0) return "/";

  const isSuperAdmin = permissions.some(
    (p) =>
      p.module_name === "Unrestricted" &&
      p.submodules?.some((s) => s.submodule_name === "All")
  );
  if (isSuperAdmin) return "/dashboard";

  for (let module of permissions) {

    for (let sub of module.submodules) {
      const hasAccess = sub.p_read || sub.p_write || sub.p_update || sub.p_delete;

      if (!hasAccess) continue; 

      if (routeMap[sub.submodule_name]) {
        return routeMap[sub.submodule_name];
      }
    }

    // if module itself has a route & any child has access
    const anyChildHasAccess = module.submodules.some(
      (s) => s.p_read || s.p_write || s.p_update || s.p_delete
    );
    if (anyChildHasAccess && routeMap[module.module_name]) {
      return routeMap[module.module_name];
    }
  }

  return "/";
}


