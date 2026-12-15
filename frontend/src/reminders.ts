import { Platform } from "react-native";
import type { AppModel } from "./model";
type Setting =
  | "JP05.switch0"
  | "P02.1"
  | "reminder"
  | "P02.0"
  | "eventAlert0"
  | "eventAlert1"
  | "eventAlert2";
const settings: Setting[] = [
  "JP05.switch0",
  "P02.1",
  "reminder",
  "eventAlert0",
  "eventAlert1",
  "eventAlert2",
];
const channel = "namo-local";
let queue = Promise.resolve();
export function resetAlerts() {
  if (Platform.OS !== "web")
    queue = queue
      .then(async () => {
        const api = await import("expo-notifications");
        await Promise.all(
          settings.map((k) =>
            api.cancelScheduledNotificationAsync(channel + k),
          ),
        );
      })
      .catch(() => {});
}
export function alerts(
  m: AppModel,
  key: Setting,
  value: string,
  complete?: () => void,
) {
  const { t, notify } = m;
  const patch = { [key]: value };
  const enabled = value === "true" || (key === "reminder" && !!value);
  if (Platform.OS === "web") {
    m.set(patch);
    complete?.();
    notify(
      t(
        "Preference saved · Alerts require the phone app",
        "पसंती जतन केली · सूचनांसाठी फोन अ‍ॅप वापरा",
      ),
    );
    return;
  }
  queue = queue
    .then(async () => {
      const api = await import("expo-notifications");
      const types = api.SchedulableTriggerInputTypes;
      const mute = key === "P02.0" ? value === "true" : m.v["P02.0"] === "true";
      if (!mute && (enabled || key === "P02.0")) {
        if (Platform.OS === "android")
          await api.setNotificationChannelAsync(channel, {
            name: "Namo Budha",
            importance: api.AndroidImportance.DEFAULT,
          });
        const p = await api.requestPermissionsAsync();
        if (!p.granted) {
          notify(
            t(
              "Allow notifications in device settings",
              "डिव्हाइस सेटिंग्जमध्ये सूचना सुरू करा",
            ),
          );
          return;
        }
      }
      const keys = key === "P02.0" ? settings : [key];
      for (const k of keys) {
        const x = k === key ? value : m.v[k],
          identifier = channel + k;
        if (mute || !x || x === "false") {
          await api.cancelScheduledNotificationAsync(identifier);
          continue;
        }
        const daily = k === "JP05.switch0",
          weekly = k === "P02.1";
        const date =
          k === "reminder"
            ? new Date(
                Date.parse("2027-01-17T09:00:00+05:30") -
                  [1, 24, 48][Number(x)] * 3600000,
              )
            : new Date(
                [
                  "2027-01-24T15:00:00+05:30",
                  "2027-01-26T06:00:00+05:30",
                  "2027-01-30T05:30:00+05:30",
                ][Number(k.slice(-1))],
              );
        if (!daily && !weekly && date.getTime() <= Date.now()) {
          if (k === key) {
            notify(t("Reminder time has passed", "स्मरणपत्राची वेळ निघून गेली"));
            return;
          }
          continue;
        }
        const body = daily
          ? t("Time for your practice", "साधनेची वेळ झाली")
          : weekly
            ? t(
                "Explore village updates for this week",
                "या आठवड्यातील गावातील उपक्रम पहा",
              )
            : k === "reminder"
              ? t(
                  "Dhamma talk · 17 Jan, 9 AM IST",
                  "धम्मदेसना · १७ जानेवारी सकाळी ९",
                )
              : t("Village event in two hours", "गावातील कार्यक्रम दोन तासांनी");
        await api.scheduleNotificationAsync({
          identifier,
          content: { title: "Namo Budha", body },
          trigger: daily
            ? { type: types.DAILY, hour: 6, minute: 30, channelId: channel }
            : weekly
              ? {
                  type: types.WEEKLY,
                  weekday: 7,
                  hour: 18,
                  minute: 0,
                  channelId: channel,
                }
              : { type: types.DATE, date, channelId: channel },
        });
      }
      m.set(patch);
      complete?.();
      notify(
        mute
          ? t("Device alerts muted", "सूचना बंद आहेत")
          : t("Reminder settings updated", "स्मरणपत्र बदलले"),
      );
    })
    .catch(() =>
      notify(t("Could not update device alerts", "सूचना बदलता आल्या नाहीत")),
    );
}
