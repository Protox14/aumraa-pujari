import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  CalenderIcon
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { decodeJWT, getToken } from "../config/webStorage.js";


// ======================= ALL NAV ITEMS =======================
const allNavItems = [
  { icon: <GridIcon />, name: "Dashboard", path: "/dashboard", module: "Dashboard" },
  { icon: <CalenderIcon />, name: "Booking", path: "/booking", module: "Booking" },
];

const AppSidebar = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState(null);
  const subMenuRefs = useRef({});

  const token = getToken("auth_token");
  const decodedToken = decodeJWT(token);

  const navItems = allNavItems


  const isActive = useCallback(
    (path) => location.pathname === path,
    [location.pathname]
  );


  // =================== Auto open submenu when route matches ===================
  useEffect(() => {
    const activeIndex = navItems.findIndex((nav) =>
      nav.subItems?.some((sub) => isActive(sub.path))
    );
    setOpenSubmenu(activeIndex !== -1 ? activeIndex : null);
  }, [location.pathname, navItems, isActive]);


  // =================== Smooth animation for submenu ===================
  useEffect(() => {
    if (openSubmenu !== null) {
      const el = subMenuRefs.current[openSubmenu];
      if (el) {
        requestAnimationFrame(() => {
          el.style.height = "auto";
          const height = el.scrollHeight;
          el.style.height = "0px";
          requestAnimationFrame(() => {
            el.style.height = `${height}px`;
          });
        });
      }
    }
  }, [openSubmenu, navItems]);


  const toggleSubmenu = (index) => {
    setOpenSubmenu((prev) => (prev === index ? null : index));
  };

  // =================== RENDER MENU ITEMS ===================
  const renderMenuItems = () => (
    <ul className="flex flex-col gap-4">
      {navItems.map((nav, index) => (
        <li key={nav.name}>

          {/* If item has subItems */}
          {nav.subItems ? (
            <button
              onClick={() => toggleSubmenu(index)}
              className={`menu-item group w-full flex items-center ${openSubmenu === index
                ? "menu-item-active"
                : "menu-item-inactive"
                } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
                }`}
            >
              <span
                className={`menu-item-icon-size ${openSubmenu === index
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>

              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text flex-1 text-left">
                  {nav.name}
                </span>
              )}

              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`w-5 h-5 transition-transform duration-200 ml-auto ${openSubmenu === index ? "rotate-180 text-[#175C52]" : ""
                    }`}
                />
              )}
            </button>
          ) : (
            <Link
              to={nav.path}
              className={`menu-item group w-full flex items-center ${isActive(nav.path)
                ? "menu-item-active"
                : "menu-item-inactive"
                }`}
            >
              <span
                className={`menu-item-icon-size ${isActive(nav.path)
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>

              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text flex-1 text-left">
                  {nav.name}
                </span>
              )}
            </Link>
          )}

          {/* Render SUBMENU */}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => (subMenuRefs.current[index] = el)}
              className="overflow-hidden transition-all duration-300 ease-in-out"
              style={{ height: openSubmenu === index ? "auto" : "0px" }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((sub) => (
                  <li key={sub.name}>
                    <Link
                      to={sub.path}
                      className={`menu-dropdown-item block w-full text-left ${isActive(sub.path)
                        ? "menu-dropdown-item-active"
                        : "menu-dropdown-item-inactive"
                        }`}
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
          }`}
      >
        <div className="text-3xl font-semibold">Pujari</div>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar flex-1">
        <nav className="mb-6">
          <h2
            className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
              }`}
          >
            {isExpanded || isHovered || isMobileOpen ? (
              "Menu"
            ) : (
              <HorizontaLDots className="size-6" />
            )}
          </h2>

          {renderMenuItems()}
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
