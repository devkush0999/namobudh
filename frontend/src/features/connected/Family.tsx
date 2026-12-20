import { useState } from "react";
import { Share } from "react-native";
import { useApp } from "../../model";
import { useCommand, useResource } from "../../app/api/hooks";
import {
  Button,
  Card,
  Form,
  Line,
  Link,
  List,
  Page,
  Row,
  Status,
  VillageGate,
  useSearch,
  when,
} from "./ui";
import { EventCard, indiaDate, type EventItem } from "./Events";
type Centre = {
  id: string;
  name: string;
  locality: string;
  landmark: string;
  alerts?: string;
  can_publish: boolean;
  can_verify: boolean;
};
type Programme = {
  id: string;
  title: string;
  audience: string;
  version: number;
  status: string;
  starts_at: string;
  is_host: boolean;
  centre_id: string;
};
export function Centres() {
  const { v, t, go, id } = useApp(),
    { q, box } = useSearch(),
    { write, busy } = useCommand();
  const [add, show] = useState(false);
  return (
    <Page title={t("Viharas", "विहार")}>
      <Row>
        <Link to="T03" label={t("Following", "अनुसरण")} />
        <Link to="F01" />
        <Link to="VG02" />
      </Row>
      <VillageGate>
        {id !== "T03" && (
          <>
            {box}
            <Button
              label={t("Suggest a Vihara", "विहार सुचवा")}
              onPress={() => show(!add)}
            />
            {add && (
              <Card>
                <Form
                  labels={{
                    name: t("Name", "नाव"),
                    locality: t("Locality", "परिसर"),
                    landmark: t("Landmark", "खूण"),
                  }}
                  busy={busy}
                  submit={t("Submit", "पाठवा")}
                  onSave={(b) =>
                    void write(
                      "villages/" + v.villageId + "/centres",
                      "POST",
                      b,
                      () => show(false),
                    )
                  }
                />
              </Card>
            )}
          </>
        )}
        <List<Centre>
          path={
            id === "T03"
              ? "following"
              : "villages/" + v.villageId + "/centres?q=" + q
          }
          render={(x) => (
            <Card title={x.name} meta={x.locality}>
              <Line>{x.landmark}</Line>
              {v.villageModerator === "1" && <Line>{x.id}</Line>}
              <Button
                primary
                label={t("View Vihara", "विहार पाहा")}
                onPress={() => go("T01", { centreId: x.id })}
              />
              <Row>
                {["all", "weekly", "changes", "mute"].map((a) => (
                  <Button
                    key={a}
                    primary={a === x.alerts}
                    label={
                      a === "all"
                        ? t("Follow", "अनुसरण")
                        : a === "weekly"
                          ? t("Weekly", "साप्ताहिक")
                          : a === "changes"
                            ? t("Changes", "बदल")
                            : t("Mute", "बंद")
                    }
                    onPress={() =>
                      void write("centres/" + x.id + "/follow", "PUT", {
                        alerts: a,
                      })
                    }
                  />
                ))}
                {x.alerts && (
                  <Button
                    danger
                    label={t("Unfollow", "अनुसरण थांबवा")}
                    onPress={() =>
                      void write("centres/" + x.id + "/follow", "DELETE")
                    }
                  />
                )}
              </Row>
            </Card>
          )}
        />
      </VillageGate>
    </Page>
  );
}
export function CentreDetail() {
  const { v, t, go, confirm } = useApp(),
    { write, busy } = useCommand();
  const path = "centres/" + v.centreId;
  const q = useResource<Centre>(path);
  const [audience, pick] = useState("private");
  const [scope, claim] = useState("venue");
  if (!q.data)
    return (
      <Page>
        <Status {...q} />
      </Page>
    );
  return (
    <Page title={q.data.name}>
      <Card title={t("Request a venue", "सभागृह विनंती")}>
        <Row>
          {["private", "venue_only", "unlisted"].map((k) => (
            <Button
              key={k}
              primary={audience === k}
              label={
                k === "private"
                  ? t("Approved guests", "मंजूर पाहुणे")
                  : k === "venue_only"
                    ? t("Venue only", "फक्त सभागृह")
                    : t("Anyone with code", "कोड असलेले सर्व")
              }
              onPress={() => pick(k)}
            />
          ))}
        </Row>
        <Form
          busy={busy}
          labels={{
            title: t("Programme", "कार्यक्रम"),
            reference: t("Private receipt reference", "खाजगी पावती क्रमांक"),
            start: "YYYY-MM-DD HH:mm IST",
          }}
          submit={t("Send request", "विनंती पाठवा")}
          onSave={(x) => {
            const send = () =>
              void write(
                path + "/family",
                "POST",
                {
                  title: x.title,
                  reference: x.reference,
                  starts_at: indiaDate(x.start || ""),
                  audience,
                  accept_forwarding: audience === "unlisted",
                },
                () => go("F01"),
              );
            if (audience === "unlisted")
              confirm(
                t(
                  "Anyone signed in with a forwarded code can see this event. Continue?",
                  "कोड असलेल्या कोणत्याही सदस्याला माहिती दिसेल. पुढे जायचे?",
                ),
                send,
              );
            else send();
          }}
        />
      </Card>
      {q.data.can_verify && (
        <List<{
          id: string;
          reference: string;
          version: number;
          starts_at: string;
        }>
          path={path + "/venue-checks"}
          render={(x) => (
            <Card title={x.reference} meta={when(x.starts_at)}>
              <Row>
                {["approved", "rejected"].map((decision) => (
                  <Button
                    key={decision}
                    label={
                      decision === "approved"
                        ? t("Verify venue", "मंजूर करा")
                        : t("Reject", "नाकारा")
                    }
                    onPress={() =>
                      void write("family/" + x.id + "/verify", "POST", {
                        decision,
                        expected_version: x.version,
                      })
                    }
                  />
                ))}
              </Row>
            </Card>
          )}
        />
      )}
      {q.data.can_publish && (
        <Button
          label={t("Propose centre event", "विहार कार्यक्रम सुचवा")}
          onPress={() => go("M04")}
        />
      )}
      <List<EventItem>
        path={path + "/events"}
        render={(x) => <EventCard event={x} />}
      />
      <Card title={t("Committee authorization", "समिती अधिकार")}>
        <Row>
          {["venue", "publish"].map((x) => (
            <Button
              key={x}
              primary={scope === x}
              label={
                x === "venue" ? t("Venue", "सभागृह") : t("Publisher", "प्रकाशक")
              }
              onPress={() => claim(x)}
            />
          ))}
        </Row>
        <Form
          labels={{
            proof: t("Proof reference", "पुरावा क्रमांक"),
            until: "YYYY-MM-DD",
          }}
          submit={t("Apply", "अर्ज करा")}
          onSave={(b) =>
            void write(path + "/claims", "POST", {
              scope,
              proof: b.proof,
              expires_at: indiaDate(b.until + " 23:59"),
            })
          }
        />
      </Card>
    </Page>
  );
}
function FamilyCard({ x }: { x: Programme }) {
  const { t, confirm, go } = useApp(),
    { write } = useCommand();
  const [guests, show] = useState(false);
  const path = "family/" + x.id;
  return (
    <Card title={x.title} meta={x.status}>
      <Line>{when(x.starts_at)}</Line>
      <Button
        label={t("Venue details", "स्थळाची माहिती")}
        onPress={() => go("T01", { centreId: x.centre_id })}
      />
      {x.is_host && x.status === "approved" && x.audience !== "venue_only" && (
        <>
          <Button
            primary
            label={t("Replace & share invite code", "नवीन कोड शेअर करा")}
            onPress={() =>
              confirm(
                t("Invalidate the old code?", "जुना कोड रद्द करायचा?"),
                () =>
                  void write<{ token: string }>(
                    path + "/link",
                    "PUT",
                    { expected_version: x.version },
                    (a) =>
                      void Share.share({ message: a.token }).catch(() => {}),
                  ),
              )
            }
          />
          <Button
            label={t("Revoke invite code", "कोड रद्द करा")}
            onPress={() => void write(path + "/link", "DELETE")}
          />
          {x.audience === "private" && (
            <Button
              label={t("Manage guests", "पाहुण्यांचे व्यवस्थापन")}
              onPress={() => show(!guests)}
            />
          )}
          {guests && (
            <List<{ id: string; display_name?: string; status: string }>
              path={path + "/guests"}
              render={(g) => (
                <Card
                  title={g.display_name || g.id.slice(0, 8)}
                  meta={g.status}
                >
                  {g.status !== "revoked" && (
                    <Row>
                      {(g.status === "pending"
                        ? ["approved", "revoked"]
                        : ["revoked"]
                      ).map((decision) => (
                        <Button
                          key={decision}
                          label={
                            decision === "approved"
                              ? t("Approve", "मंजूर करा")
                              : t("Revoke", "रद्द करा")
                          }
                          onPress={() =>
                            void write(path + "/guests", "POST", {
                              user_id: g.id,
                              decision,
                            })
                          }
                        />
                      ))}
                    </Row>
                  )}
                </Card>
              )}
            />
          )}
        </>
      )}
      {x.is_host && x.status !== "cancelled" && (
        <Button
          danger
          label={t("Cancel programme", "कार्यक्रम रद्द करा")}
          onPress={() =>
            confirm(
              t("Cancel programme?", "कार्यक्रम रद्द करायचा?"),
              () => void write(path, "DELETE"),
            )
          }
        />
      )}
    </Card>
  );
}
export function Family() {
  const { t, notify } = useApp(),
    { write } = useCommand();
  const [privateMode, choose] = useState(true),
    [event, set] = useState<Programme>();
  return (
    <Page>
      <Link to="S01" label={t("Find a venue", "सभागृह शोधा")} />
      <Card>
        <Row>
          <Button
            label={t("Private", "खाजगी")}
            primary={privateMode}
            onPress={() => choose(true)}
          />
          <Button
            label={t("Unlisted", "कोडने प्रवेश")}
            primary={!privateMode}
            onPress={() => choose(false)}
          />
        </Row>
        <Form
          labels={{ token: t("Invite code", "निमंत्रण कोड") }}
          submit={
            privateMode
              ? t("Request entry", "विनंती करा")
              : t("Open invitation", "निमंत्रण पहा")
          }
          onSave={(v) => {
            set(undefined);
            if (privateMode)
              void write("family/request", "POST", v, () =>
                notify(t("Requested", "विनंती केली")),
              );
            else void write<Programme>("family/open", "PUT", v, set);
          }}
        />
        {event && (
          <Line>
            {event.title} · {when(event.starts_at)}
          </Line>
        )}
      </Card>
      <List<Programme> path="family" render={(x) => <FamilyCard x={x} />} />
    </Page>
  );
}
