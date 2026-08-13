import { useState, useEffect } from 'react';

interface BatteryState {
  supported: boolean;
  level: number;
  charging: boolean;
}

export function useBattery() {
  const [batteryState, setBatteryState] = useState<BatteryState>({
    supported: false,
    level: 100,
    charging: false,
  });

  useEffect(() => {
    let batteryManager: any = null;

    const updateBatteryInfo = () => {
      if (batteryManager) {
        setBatteryState({
          supported: true,
          level: batteryManager.level * 100,
          charging: batteryManager.charging,
        });
      }
    };

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        batteryManager = battery;
        updateBatteryInfo();

        battery.addEventListener('levelchange', updateBatteryInfo);
        battery.addEventListener('chargingchange', updateBatteryInfo);
      });
    } else {
      // Not supported
    }

    return () => {
      if (batteryManager) {
        batteryManager.removeEventListener('levelchange', updateBatteryInfo);
        batteryManager.removeEventListener('chargingchange', updateBatteryInfo);
      }
    };
  }, []);

  return batteryState;
}
