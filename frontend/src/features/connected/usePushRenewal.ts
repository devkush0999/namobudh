import { expoProjectId } from "../../app/api/expoProject";
import { useEffect } from "react";
import { Platform } from "react-native";
import type { DevicePushToken } from "expo-notifications";
import { ApiError, request, sessionId } from "../../app/api/client";
import { schedule } from "../../app/api/jobs";
import { useAppDispatch } from "../../app/store/hooks";
import { valuesPatched } from "../../app/store/valuesSlice";

// Only an explicit opt-in from Preferences can create a registration.
export function usePushRenewal(
  enabled: boolean,
  deviceId?: string,
  ownerSession?: string,
) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const projectId = expoProjectId;
    if (
      Platform.OS === "web" ||
      !enabled ||
      !deviceId ||
      !projectId ||
      !ownerSession ||
      sessionId() !== ownerSession
    )
      return;
    let active = true;
    let subscription: { remove: () => void } | undefined;
    const current = () => active && sessionId() === ownerSession;
    const forget = () => {
      if (current()) dispatch(valuesPatched({ deviceId: "", pushSession: "" }));
    };
    void import("expo-notifications")
      .then((api) => {
        if (!current()) return;
        let queue = Promise.resolve();
        function renew(token?: DevicePushToken) {
          queue = queue
            .then(async () => {
              if (!current()) return;
              await schedule(dispatch, async () => {
                const permission = await api.getPermissionsAsync();
                if (!current()) return;
                if (!permission.granted) {
                  await request("notifications/devices/" + deviceId, "DELETE");
                  forget();
                  return;
                }
                const expo = await api.getExpoPushTokenAsync({
                  projectId,
                  devicePushToken: token,
                });
                if (current())
                  await request("notifications/devices", "PUT", {
                    existing_id: deviceId,
                    token: expo.data,
                  });
              });
            })
            .catch((error) => {
              // A missing registration means opt-in is no longer active. Retry network errors on the next launch.
              if (error instanceof ApiError && error.status === 404) forget();
            });
        }
        subscription = api.addPushTokenListener(renew);
        renew();
      })
      .catch(() => {});
    return () => {
      active = false;
      subscription?.remove();
    };
  }, [enabled, deviceId, ownerSession, dispatch]);
}
