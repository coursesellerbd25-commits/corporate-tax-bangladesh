
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Listener = (online: boolean) => void;

let presenceChannel: ReturnType<typeof supabase.channel> | null = null;
let isOnline = false;
const listeners = new Set<Listener>();

function notifyListeners(online: boolean) {
  isOnline = online;
  listeners.forEach((listener) => listener(online));
}

function startPresenceChannel() {
  if (presenceChannel) return;

  const channel = supabase.channel("admin-presence");

  presenceChannel = channel;

  channel
    .on("presence", { event: "sync" }, () => {
      const presenceState = channel.presenceState();

      const online = Object.values(presenceState).some(
        (presences) => presences.length > 0,
      );

      notifyListeners(online);
    })
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        notifyListeners(false);
      }
    });
}

function subscribeToAdminStatus(listener: Listener) {
  listeners.add(listener);

  // Immediately provide the latest known status.
  listener(isOnline);

  if (listeners.size === 1) {
    startPresenceChannel();
  }

  return () => {
    listeners.delete(listener);

    // Close the channel only when no components need it.
    if (listeners.size === 0 && presenceChannel) {
      const channel = presenceChannel;
      presenceChannel = null;
      notifyListeners(false);
      void supabase.removeChannel(channel);
    }
  };
}

export function useAdminOnlineStatus() {
  const [online, setOnline] = useState(isOnline);

  useEffect(() => {
    return subscribeToAdminStatus(setOnline);
  }, []);

  return online;
}
