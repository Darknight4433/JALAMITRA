import { createContext, useContext, type ReactNode } from 'react';
import { useFirebase } from '@/hooks/useFirebase';
import { useSensorData } from '@/hooks/useSensorData';
import { useIrrigation } from '@/hooks/useIrrigation';
import { useAlerts } from '@/hooks/useAlerts';

type FarmContextValue = ReturnType<typeof useFarmController>;

function useFarmController() {
  const firebase = useFirebase();
  const data = useSensorData();
  const irrigation = useIrrigation({
    currentSoilMoisture: data.sensors.soilMoisture,
    connected: firebase.connected,
    soilDry: data.soilDry,
  });
  const alertState = useAlerts({
    firebase,
    sensors: data.sensors,
    status: data.status,
    settings: data.settings,
    esp32Online: data.esp32Online,
    isStale: data.isStale,
    hasSensorData: data.hasSensorData,
  });

  return {
    firebase,
    ...data,
    irrigation,
    alertState,
  };
}

const FarmContext = createContext<FarmContextValue | null>(null);

export function FarmProvider({ children }: { children: ReactNode }) {
  const value = useFarmController();
  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}

export function useFarm(): FarmContextValue {
  const ctx = useContext(FarmContext);
  if (!ctx) {
    throw new Error('useFarm must be used within a FarmProvider');
  }
  return ctx;
}
