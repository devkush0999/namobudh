import { expoProjectId } from "../../app/api/expoProject";
import { Platform, Switch } from "react-native";
import { useState } from "react";
import { useApp } from "../../model";
import { logout, request, sessionId } from "../../app/api/client";
import { useResource, useCommand } from "../../app/api/hooks";
import { social, googleEnabled } from "../auth/social";
import {
  Button,
  Card,
  Field,
  Form,
  Line,
  Link,
  List,
  Page,
  Row,
  Status,
  when,
} from "./ui";
import { AddPhoto, PhotoView } from "./Media";
type Profile = {
  display_name: string;
  profession: string;
  interests: string;
  district: string;
  village: string;
  language: string;
};
export function Account() {
  const { t, en, set, go } = useApp(),
    { write, run, busy } = useCommand();
  const p = useResource<Profile>("profile/me"),
    a = useResource<{ id: string | null }>("profile/avatar");
  const labels = {
    display_name: t("Your name", "नाव"),
    profession: t("Profession", "व्यवसाय"),
    interests: t("Interests", "आवडी"),
    district: t("District", "जिल्हा"),
    village: t("Village", "गाव"),
  };
  return (
    <Page>
      <Card>
        {a.data?.id && <PhotoView id={a.data.id} owner />}
        <AddPhoto />
        {p.data ? (
          <Form
            key={JSON.stringify(p.data)}
            initial={p.data}
            labels={labels}
            busy={busy}
            submit={t("Save profile", "जतन करा")}
            onSave={(v) => {
              const body = Object.fromEntries(
                Object.keys(labels).map((k) => [k, v[k]?.trim() || ""]),
              );
              void write("profile/me", "PATCH", {
                ...body,
                language: en ? "en" : "mr",
              });
            }}
          />
        ) : (
          <Status {...p} />
        )}
        <Button
          label={en ? "मराठी" : "English"}
          onPress={() => set({ lang: en ? "mr" : "en" })}
        />
      </Card>
      <Card>
        <Link to="VG02" />
        <Link to="VE06" label={t("My submissions", "माझ्या नोंदी")} />
        <Link to="BL05" />
        <Link to="F01" />
        <Link to="P02" />
        <Link to="P03" />
        <Link to="D03" />
      </Card>
      <Button
        danger
        label={t("Sign out", "साइन आउट")}
        onPress={() => void run(logout, () => go("A01", {}, true), false)}
      />
    </Page>
  );
}
type Session = { id: string; current_session: boolean; created_at: string };
export function Privacy() {
  const { t, confirm, notify } = useApp(),
    { write, run } = useCommand();
  const links = useResource<{ method: string; identifier?: string }[]>(
    "auth/linked-accounts",
  );
  const deletion = useResource<{ status: string; id?: string }>(
    "account/deletion",
  );
  const [method, choose] = useState("phone"),
    [destination, target] = useState(""),
    [requested, sent] = useState(false);
  return (
    <Page>
      <Card title={t("Linked accounts", "जोडलेली खाती")}>
        {links.data?.map((a) => (
          <Line key={a.method}>
            {a.method} · {a.identifier}
          </Line>
        ))}
        <Row>
          {["phone", "email"].map((x) => (
            <Button
              key={x}
              primary={method === x}
              label={x === "phone" ? t("Mobile", "मोबाईल") : t("Email", "ईमेल")}
              onPress={() => {
                choose(x);
                target("");
                sent(false);
              }}
            />
          ))}
        </Row>
        <Field
          label={
            method === "email"
              ? t("Email", "ईमेल")
              : t("Phone number", "मोबाईल क्रमांक")
          }
          value={destination}
          set={(v) => {
            sent(false);
            target(v);
          }}
        />
        {requested ? (
          <Form
            labels={
              method === "email"
                ? {
                    code: t("Verification token", "टोकन"),
                    password: t(
                      "Password (15+ characters)",
                      "पासवर्ड (१५+ अक्षरे)",
                    ),
                  }
                : { code: "OTP" }
            }
            secret={["password"]}
            submit={t("Verify and link", "पडताळा व जोडा")}
            onSave={(v) =>
              void write(
                "auth/link/contact/confirm",
                "POST",
                { method, destination, ...v },
                () => {
                  sent(false);
                  target("");
                },
              )
            }
          />
        ) : (
          <Button
            label={t("Send verification", "कोड पाठवा")}
            onPress={() =>
              void write(
                "auth/link/contact/request",
                "POST",
                { method, destination },
                () => sent(true),
              )
            }
          />
        )}
        {googleEnabled && (
          <Button
            label={t("Link Google", "Google जोडा")}
            onPress={() => void run(() => social("google", true))}
          />
        )}
        {Platform.OS === "ios" && (
          <Button
            label={t("Link Apple", "Apple जोडा")}
            onPress={() => void run(() => social("apple", true))}
          />
        )}
      </Card>
      <Card title={t("Devices", "उपकरणे")}>
        <List<Session>
          path="account/sessions"
          render={(x) => (
            <Line>
              {x.current_session ? "● " : ""}
              {when(x.created_at)}
            </Line>
          )}
        />
        <Button
          label={t("Sign out other devices", "इतर उपकरणांवरून बाहेर पडा")}
          onPress={() => void write("account/sessions/others", "DELETE")}
        />
      </Card>
      <Card title={t("My reports", "माझ्या तक्रारी")}>
        <List<{ id: string; decision?: string; created_at: string }>
          path="reports/me"
          render={(x) => (
            <Line>
              {when(x.created_at)} ·{" "}
              {x.decision || t("Under review", "तपासणी सुरू")}
            </Line>
          )}
        />
      </Card>
      <Card title={t("Blocked accounts", "ब्लॉक केलेली खाती")}>
        <List<{ id: string }>
          path="blocks"
          render={(x) => (
            <Button
              label={t("Unblock", "ब्लॉक हटवा") + " · " + x.id.slice(0, 8)}
              onPress={() => void write("blocks/" + x.id, "DELETE")}
            />
          )}
        />
      </Card>
      {deletion.data?.status === "pending" ? (
        <Button
          label={t("Cancel deletion request", "विनंती रद्द करा")}
          onPress={() =>
            void write("account/deletion/" + deletion.data?.id, "DELETE")
          }
        />
      ) : (
        <Button
          danger
          label={t("Request account deletion", "खाते हटवण्याची विनंती")}
          onPress={() =>
            confirm(
              t(
                "Request permanent closure? You can cancel until it is processed.",
                "खाते हटवायचे? प्रक्रिया होईपर्यंत रद्द करता येईल.",
              ),
              () =>
                void write("account/deletion", "POST", { confirm: true }, () =>
                  notify(t("Requested", "विनंती केली")),
                ),
            )
          }
        />
      )}
    </Page>
  );
}
export function Support() {
  const { t } = useApp(),
    { write, busy } = useCommand();
  const [body, set] = useState("");
  return (
    <Page>
      <Card>
        <Field
          multi
          label={t("How can we help?", "आम्ही कशी मदत करू शकतो?")}
          value={body}
          set={set}
        />
        <Button
          primary
          disabled={busy || !body.trim()}
          label={t("Send", "पाठवा")}
          onPress={() => void write("support", "POST", { body }, () => set(""))}
        />
      </Card>
      <List<{ id: string; question: string; response: string }>
        path="support"
        render={(x) => (
          <Card title={x.question}>
            <Line>
              {x.response || t("Awaiting reply", "उत्तराची प्रतीक्षा")}
            </Line>
          </Card>
        )}
      />
    </Page>
  );
}
export function Preferences() {
  const { t, v, set, notify } = useApp(),
    { run, write } = useCommand();
  const q = useResource<{ mute: boolean; weekly: boolean }>(
    "notifications/settings",
  );
  async function subscribe() {
    if (Platform.OS === "web")
      throw new Error("Use the mobile app for push alerts.");
    if (!expoProjectId)
      throw new Error("Push notifications are not configured.");
    const actor = sessionId();
    const api = await import("expo-notifications");
    if (Platform.OS === "android")
      await api.setNotificationChannelAsync("default", {
        name: "Namo Budha",
        importance: api.AndroidImportance.DEFAULT,
      });
    if (!(await api.requestPermissionsAsync()).granted)
      throw new Error("Notifications are disabled.");
    const token = (
      await api.getExpoPushTokenAsync({
        projectId: expoProjectId,
      })
    ).data;
    if (!actor || actor !== sessionId()) throw new Error("Session changed.");
    return request<{ id: string }>("notifications/devices", "PUT", { token });
  }
  return (
    <Page>
      <Card>
        {q.data ? (
          (["mute", "weekly"] as const).map((k) => (
            <Row key={k}>
              <Line>
                {k === "mute"
                  ? t("Mute alerts", "सूचना बंद करा")
                  : t("Weekly summary", "साप्ताहिक सारांश")}
              </Line>
              <Switch
                value={q.data![k]}
                onValueChange={(on) =>
                  void write("notifications/settings", "PUT", {
                    ...q.data,
                    [k]: on,
                  })
                }
              />
            </Row>
          ))
        ) : (
          <Status {...q} />
        )}
        {Platform.OS !== "web" &&
          (v.deviceId && v.pushSession === sessionId() ? (
            <Button
              label={t("Turn off push", "पुश बंद करा")}
              onPress={() =>
                void write(
                  "notifications/devices/" + v.deviceId,
                  "DELETE",
                  undefined,
                  () => set({ deviceId: "", pushSession: "" }),
                )
              }
            />
          ) : (
            <Button
              label={t("Turn on push", "पुश सुरू करा")}
              onPress={() =>
                void run(subscribe, (x) => {
                  set({ deviceId: x.id, pushSession: sessionId() || "" });
                  notify(t("Registered", "नोंदणी झाली"));
                })
              }
            />
          ))}
      </Card>
    </Page>
  );
}
