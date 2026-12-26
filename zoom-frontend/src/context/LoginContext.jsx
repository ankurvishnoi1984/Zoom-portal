import { createContext, useState } from "react";

export const LoginContext = createContext();

const readStoredId = (key) => {
  const value = sessionStorage.getItem(key);
  return value && value !== "null" && value !== "undefined" ? value : null;
};

export const LoginContextProvider = ({ children }) => {
  const [clientId, setClientId] = useState(() => readStoredId("clientId"));
  const [deptId, setDeptId] = useState(() => readStoredId("deptId"));

  const handelSetClientId = (value) => {
    const normalized = value === "" || value == null ? null : String(value);
    setClientId(normalized);
    if (normalized) sessionStorage.setItem("clientId", normalized);
    else sessionStorage.removeItem("clientId");
  };

  const handelSetDeptId = (value) => {
    const normalized = value === "" || value == null ? null : String(value);
    setDeptId(normalized);
    if (normalized) sessionStorage.setItem("deptId", normalized);
    else sessionStorage.removeItem("deptId");
  };

  return (
    <LoginContext.Provider value={{ deptId, clientId, handelSetClientId, handelSetDeptId }}>
      {children}
    </LoginContext.Provider>
  );
};
