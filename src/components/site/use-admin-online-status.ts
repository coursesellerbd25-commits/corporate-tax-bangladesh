
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useAdminOnlineStatus() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const channel = supabase.channel("admin-presence");

    channel
      .on("presence", { event: "sync" }, () => {
        const presenceState = channel.presenceState();

        const online = Object.values(presenceState).some(
          (presences) => presences.length > 0,
        );

        setIsOnline(online);
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setIsOnline(false);
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return isOnline;
}
