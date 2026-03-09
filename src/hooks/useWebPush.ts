import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export function useWebPush() {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' ? Notification.permission : 'default'
  );

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      toast.error("Votre navigateur ne supporte pas les notifications.");
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        toast.success("Notifications activées !");
        
        // Register service worker if not already done
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register('/sw.js');
        }
        return true;
      } else {
        toast.error("Permission refusée pour les notifications.");
        return false;
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  };

  return { permission, requestPermission };
}
