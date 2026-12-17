// Where each role lands after login.
export const homePathFor = (role) =>
  role === "user" ? "/my-leads" : "/dashboard";