import { createContext, useContext, useState, ReactNode } from "react";

interface CallContextType {
  isCallActive: boolean;
  setCallActive: (active: boolean) => void;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

export function CallProvider({ children }: { children: ReactNode }) {
  const [isCallActive, setIsCallActive] = useState(false);
  
  return (
    <CallContext.Provider value={{ isCallActive, setCallActive: setIsCallActive }}>
      {children}
    </CallContext.Provider>
  );
}

export function useCall() {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error("useCall must be used within a CallProvider");
  }
  return context;
}
