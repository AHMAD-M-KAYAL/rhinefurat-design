"use client";

import { createContext, useContext } from "react";

const NavDataContext = createContext({
  expertiseItems: [],
  serviceItems: [],
});

export function NavDataProvider({
  children,
  expertiseItems = [],
  serviceItems = [],
}) {
  return (
    <NavDataContext.Provider value={{ expertiseItems, serviceItems }}>
      {children}
    </NavDataContext.Provider>
  );
}

export function useNavData() {
  return useContext(NavDataContext);
}
