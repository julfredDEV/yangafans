import { createContext, useContext, useState, ReactNode } from "react";
import { InsufficientBalanceModal, InsufficientBalanceData } from "@/components/shared/InsufficientBalanceModal";

interface WalletContextType {
  showInsufficientBalance: (data: InsufficientBalanceData) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [modalData, setModalData] = useState<InsufficientBalanceData | null>(null);

  const showInsufficientBalance = (data: InsufficientBalanceData) => {
    setModalData(data);
  };

  const closeModal = () => {
    setModalData(null);
  };

  return (
    <WalletContext.Provider value={{ showInsufficientBalance }}>
      {children}
      <InsufficientBalanceModal 
        isOpen={!!modalData} 
        onClose={closeModal} 
        data={modalData} 
      />
    </WalletContext.Provider>
  );
}

export function useWalletUX() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWalletUX must be used within a WalletProvider");
  }
  return context;
}
