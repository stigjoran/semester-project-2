export function saveSession(profile) {
  const { accessToken, ...user } = profile;

  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("profile", JSON.stringify(user));
}

export function getAccessToken() {
  return localStorage.getItem("accessToken");
}

export function getProfile() {
  const profile = localStorage.getItem("profile");

  return profile ? JSON.parse(profile) : null;
}

export function clearSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("profile");
}

export function isLoggedIn() {
  return Boolean(getAccessToken() && getProfile());
}

export function requireAuth() {
  if (!isLoggedIn()) {
    window.location.replace("/login.html");
    return false;
  }

  return true;
}
