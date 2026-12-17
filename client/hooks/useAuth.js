import { useContext } from "react";
import AuthContext from "../context/auth-context-instance";

export const useAuth = () => useContext(AuthContext);
