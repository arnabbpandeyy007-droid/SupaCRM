"use client";

import React, { createContext, useContext, useState } from "react";

export const DragContext = createContext({
  activeId: null as string | null,
  setActiveId: (id: string | null) => {}
});

export const DragProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  return (
    <DragContext.Provider value={{ activeId, setActiveId }}>
      {children}
    </DragContext.Provider>
  );
};

export const useDrag = () => useContext(DragContext);
