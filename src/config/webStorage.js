// webStorage.js
export const setToken = (key, value, email = "") => {
  const storageKey = email ? `${email}:${key}` : key;
  const tokenData = {
    value,
    expiresAt: Date.now() + 90 * 24 * 60 * 60 * 1000
  };
  localStorage.setItem(storageKey, JSON.stringify(tokenData));
};

export const getToken = (key, email = "") => {
  const storageKey = email ? `${email}:${key}` : key;
  const tokenData = localStorage.getItem(storageKey);

  if (!tokenData) return null;

  try {
    const parsed = JSON.parse(tokenData);
    if (parsed.expiresAt && parsed.expiresAt < Date.now()) {
      localStorage.removeItem(storageKey);
      return null;
    }
    return parsed.value;
  } catch (e) {
    console.error("Error parsing token:", e);
    localStorage.removeItem(storageKey); 
    return null;
  }
};

export const removeToken = (key, email = "") => {
  const storageKey = email ? `${email}:${key}` : key;
  localStorage.removeItem(storageKey);
};

export const decodeJWT = (token) => {
    try {
      if (!token) return null;
      const base64Url = token.split(".")[1];
      if (!base64Url) return null;

      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const decoded = JSON.parse(jsonPayload);
      
      // Check JWT expiration (exp is in seconds, Date.now() is in milliseconds)
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        console.warn("JWT token has expired");
        return null;
      }
      
      return decoded;
    } catch (e) {
      console.error("JWT decode error:", e);
      return null;
    }
  };


  