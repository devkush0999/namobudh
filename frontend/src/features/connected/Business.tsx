import { useState } from "react";
import { useApp } from "../../model";
import { useCommand, useResource } from "../../app/api/hooks";
import { request } from "../../app/api/client";
import { useAppSelector } from "../../app/store/hooks";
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
  when,
  useSearch,
} from "./ui";
import { Safety } from "./Community";
import { Gallery } from "./Media";
import { indiaDate } from "./Events";

type Listing = {
  id: string;
  name: string;
  profession: string;
  body: string;
  author: string;
  services: Service[];
};
type Price = { min_paise: number | null; max_paise: number | null };
type Service = Price & {
  id: string;
  title: string;
  version: number;
  body: string;
  name: string;
  author: string;
};
type Enquiry = {
  id: string;
  requirement: string;
  requested_date: string;
  provider: string;
  status: string;
  version: number;
  estimate?: Price & { scope: string; valid_until: string };
};
type Submission = {
  id: string;
  body: string;
  version: number;
  kind: string;
  state: string;
  has_media: boolean;
  listing?: {
    name: string;
    profession: string;
    aliases: string;
    paused: boolean;
  };
  event?: {
    title: string;
    starts_at: string;
    ends_at: string;
    capacity?: number;
  };
  service?: Price & { title: string };
};
const istInput = (value: string) =>
  new Date(Date.parse(value) + 330 * 60000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");
const rupees = (price?: number | null) =>
  price == null ? "" : String(price / 100);
const paise = (s?: string) => (s?.trim() ? Math.round(Number(s) * 100) : null);
const price = (s: Price) =>
  s.min_paise == null
    ? ""
    : "₹" + s.min_paise / 100 + " – ₹" + (s.max_paise || 0) / 100;

export function Directory() {
  const { v, t, go } = useApp(),
    { q, box } = useSearch();
  const [services, toggle] = useState(false);
  const suffix = "?village_id=" + v.villageId + "&q=" + q;
  return (
    <Page title={t("Local businesses", "स्थानिक व्यवसाय")}>
      <Row>
        <Link to="VB04" label={t("List your business", "नोंदणी करा")} />
        <Link to="BL05" label={t("Enquiries", "चौकशी")} />
        <Link to="VE06" label={t("My listings", "माझ्या नोंदी")} />
      </Row>
      <VillageGate>
        {box}
        <Row>
          <Button
            label={t("Businesses", "व्यवसाय")}
            primary={!services}
            onPress={() => toggle(false)}
          />
          <Button
            label={t("Services", "सेवा")}
            primary={services}
            onPress={() => toggle(true)}
          />
        </Row>
        {services ? (
          <List<Service>
            path={"services" + suffix}
            render={(x) => (
              <Card title={x.title} meta={x.name}>
                <Offer service={x} />
              </Card>
            )}
          />
        ) : (
          <List<Listing>
            path={"listings" + suffix}
            render={(x) => (
              <Card title={x.name} meta={x.profession}>
                <Line>{x.body}</Line>
                <Button
                  label={t("View services", "सेवा पहा")}
                  onPress={() => go("BL03", { listingId: x.id })}
                />
              </Card>
            )}
          />
        )}
      </VillageGate>
    </Page>
  );
}
export function CreateListing() {
  const { t, v, go } = useApp(),
    { write, busy } = useCommand();
  return (
    <Page>
      <VillageGate>
        <Card title={v.villageName}>
          <Line>
            {t(
              "Only share public details. Keep your phone and address private.",
              "फक्त सार्वजनिक माहिती द्या. फोन व पत्ता खाजगी ठेवा.",
            )}
          </Line>
          <Form
            labels={{
              name: t("Business name", "व्यवसायाचे नाव"),
              profession: t("Profession", "व्यवसाय"),
              aliases: t("Other names (optional)", "इतर नावे"),
              description: t("Description", "वर्णन"),
            }}
            multi={["description"]}
            busy={busy}
            submit={t("Send for review", "मंजुरीसाठी पाठवा")}
            onSave={(x) =>
              void write(
                "listings",
                "POST",
                { ...x, village_id: v.villageId },
                () => go("VE06"),
              )
            }
          />
        </Card>
      </VillageGate>
    </Page>
  );
}
function Offer({ service: s }: { service: Service }) {
  const { v, t, go } = useApp(),
    { write, busy } = useCommand();
  const self = useAppSelector((a) => a.remote.userId === s.author);
  const [open, set] = useState(false);
  return (
    <>
      <Line>{s.body}</Line>
      <Line>{price(s) || t("Ask for a quote", "अंदाज मागवा")}</Line>
      {!self && (
        <Button
          primary
          label={t("Request estimate", "अंदाज मागवा")}
          onPress={() => set(!open)}
        />
      )}
      {open && (
        <Form
          labels={{
            requested_date: t("Date", "दिनांक") + " · YYYY-MM-DD",
            requirement: t("Requirement", "गरज"),
          }}
          busy={busy}
          submit={t("Send", "पाठवा")}
          onSave={(x) =>
            void write(
              "services/" + s.id + "/enquiries",
              "POST",
              { ...x, village_id: v.villageId, service_version: s.version },
              () => go("BL05"),
            )
          }
        />
      )}
    </>
  );
}
export function Business() {
  const { t, v, go } = useApp(),
    { write, busy } = useCommand();
  const q = useResource<Listing>("listings/" + v.listingId),
    x = q.data;
  const self = useAppSelector((a) => a.remote.userId === x?.author);
  return (
    <Page title={t("Business profile", "व्यवसाय माहिती")}>
      {x ? (
        <>
          <Card title={x.name} meta={x.profession}>
            <Line>{x.body}</Line>
            <Gallery id={x.id} owner={self} legacy />
            <Safety id={x.id} author={x.author} />
          </Card>
          {x.services.map((s) => (
            <Card title={s.title} key={s.id}>
              <Offer service={s} />
            </Card>
          ))}
          {self && (
            <Card title={t("Add service", "सेवा जोडा")}>
              <Form
                labels={{
                  title: t("Name", "नाव"),
                  description: t("Description", "माहिती"),
                  min: t("Minimum ₹ (optional)", "किमान ₹ (पर्यायी)"),
                  max: t("Maximum ₹ (optional)", "कमाल ₹ (पर्यायी)"),
                }}
                submit={t("Submit service", "सेवा पाठवा")}
                busy={busy}
                onSave={(b) =>
                  void write(
                    "listings/" + x.id + "/services",
                    "POST",
                    {
                      title: b.title,
                      description: b.description,
                      min_paise: paise(b.min),
                      max_paise: paise(b.max),
                    },
                    () => go("VE06"),
                  )
                }
              />
            </Card>
          )}
        </>
      ) : (
        <Status {...q} />
      )}
    </Page>
  );
}
function MyItem({ item: x }: { item: Submission }) {
  const { t, go, confirm } = useApp(),
    { write, busy } = useCommand();
  const [edit, set] = useState(false);
  const live = x.state === "published",
    listing = x.kind === "listing",
    event = x.kind === "event";
  const base = "submissions/" + x.id;
  const initial: Record<string, string> = { body: x.body };
  if (x.event)
    Object.assign(initial, {
      start: istInput(x.event.starts_at),
      end: istInput(x.event.ends_at),
      capacity: String(x.event.capacity || ""),
    });
  if (x.listing)
    Object.assign(initial, {
      name: x.listing.name,
      profession: x.listing.profession,
      aliases: x.listing.aliases,
    });
  if (x.service)
    Object.assign(initial, {
      name: x.service.title,
      min: rupees(x.service.min_paise),
      max: rupees(x.service.max_paise),
    });
  return (
    <Card
      title={x.listing?.name || x.service?.title || x.event?.title}
      meta={x.kind + " · " + x.state}
    >
      <Line>{x.body}</Line>
      {(live || x.state === "pending") &&
        x.kind !== "service" &&
        x.kind !== "reply" && <Gallery id={x.id} owner enabled={x.has_media} />}
      {live && event && (
        <Button
          label={t("View event", "कार्यक्रम पाहा")}
          onPress={() => go("VE02", { eventId: x.id })}
        />
      )}
      {live && listing && (
        <Row>
          {!x.listing?.paused && (
            <Button
              label={t("Manage services", "सेवा व्यवस्थापन")}
              onPress={() => go("BL03", { listingId: x.id })}
            />
          )}
          <Button
            label={
              x.listing?.paused
                ? t("Resume", "पुन्हा सुरू करा")
                : t("Pause", "थांबवा")
            }
            onPress={() =>
              void write("listings/" + x.id + "/availability", "PATCH", {
                expected_version: x.version,
                paused: !x.listing?.paused,
              })
            }
          />
        </Row>
      )}
      {live && (
        <Button
          label={t("Propose correction", "दुरुस्ती सुचवा")}
          onPress={() => set(!edit)}
        />
      )}
      {live && edit && (
        <Form
          key={x.version}
          initial={initial}
          labels={{
            body: t("Description", "वर्णन"),
            ...(event
              ? {
                  start: "YYYY-MM-DD HH:mm IST",
                  end: "End · YYYY-MM-DD HH:mm IST",
                  ...(x.event?.capacity
                    ? { capacity: t("Seats", "जागा") }
                    : {}),
                }
              : {}),
            ...(listing || x.kind === "service"
              ? { name: t("Name", "नाव") }
              : {}),
            ...(listing
              ? {
                  profession: t("Profession", "व्यवसाय"),
                  aliases: t("Other names", "इतर नावे"),
                }
              : {}),
            ...(x.kind === "service" ? { min: "Min ₹", max: "Max ₹" } : {}),
          }}
          submit={t("Send correction", "दुरुस्ती पाठवा")}
          busy={busy}
          onSave={(b) =>
            void write(
              base + "/changes",
              "POST",
              {
                body: b.body,
                name: b.name,
                profession: b.profession,
                aliases: b.aliases,
                expected_version: x.version,
                ...(event
                  ? {
                      starts_at: indiaDate(b.start || ""),
                      ends_at: indiaDate(b.end || ""),
                      capacity: b.capacity ? Number(b.capacity) : undefined,
                    }
                  : {}),
                ...(x.kind === "service"
                  ? { min_paise: paise(b.min), max_paise: paise(b.max) }
                  : {}),
              },
              () => set(false),
            )
          }
        />
      )}
      {(live || x.state === "pending") && (
        <Button
          danger
          label={
            event
              ? t("Cancel event", "कार्यक्रम रद्द करा")
              : t("Remove", "हटवा")
          }
          onPress={() =>
            confirm(
              t("Confirm removal?", "हटवायचे?"),
              () => void write(base, "DELETE"),
            )
          }
        />
      )}
    </Card>
  );
}
export function MySubmissions() {
  const { t } = useApp();
  return (
    <Page title={t("My submissions", "माझ्या नोंदी")}>
      <List<Submission>
        path="submissions/me"
        render={(x) => <MyItem item={x} />}
      />
    </Page>
  );
}
function Lead({ x }: { x: Enquiry }) {
  const { t, confirm, notify } = useApp(),
    { write, run, busy } = useCommand();
  const provider = useAppSelector((a) => a.remote.userId === x.provider);
  const path = "enquiries/" + x.id;
  const active = ["accepted", "pending", "estimated"].includes(x.status);
  function decide(decision: string) {
    void write(path + (provider ? "/decision" : "/close"), "POST", {
      decision,
      expected_version: x.version,
    });
  }
  return (
    <Card
      title={x.requirement}
      meta={
        (provider ? t("Received", "आलेली") : t("Sent", "पाठवली")) +
        " · " +
        x.status
      }
    >
      <Line>{x.requested_date}</Line>
      {x.estimate && (
        <Line>
          {price(x.estimate)} · {x.estimate.scope} ·{" "}
          {when(x.estimate.valid_until)}
        </Line>
      )}
      {active && provider && (
        <>
          <Row>
            {x.status === "pending" && (
              <Button
                label={t("Accept", "स्वीकारा")}
                onPress={() => decide("accepted")}
              />
            )}
            <Button
              danger
              label={t("Decline", "नाकारा")}
              onPress={() => decide("declined")}
            />
          </Row>
          <Form
            labels={{
              scope: t("Work included", "कामाचे स्वरूप"),
              min: "Min ₹",
              max: "Max ₹",
            }}
            submit={t("Send estimate · valid 7 days", "अंदाज पाठवा · ७ दिवस")}
            busy={busy}
            onSave={(v) =>
              void write(path + "/estimates", "POST", {
                scope: v.scope,
                min_paise: paise(v.min),
                max_paise: paise(v.max),
                valid_until: new Date(Date.now() + 7 * 86400000).toISOString(),
                expected_version: x.version,
              })
            }
          />
        </>
      )}
      {active && x.status !== "pending" && (
        <>
          <Line>
            {t(
              "Both parties must agree on the same channel.",
              "दोन्ही बाजूंची एकाच माध्यमासाठी संमती आवश्यक आहे.",
            )}
          </Line>
          <Row>
            {["phone", "email"].map((channel) => (
              <Button
                key={channel}
                label={
                  channel === "phone"
                    ? t("Share phone", "फोन शेअर करा")
                    : t("Share email", "ईमेल शेअर करा")
                }
                onPress={() =>
                  confirm(
                    t(
                      "Share verified contact if they agree?",
                      "संमतीनंतर संपर्क शेअर करायचा?",
                    ),
                    () => void write(path + "/contact/me", "PUT", { channel }),
                  )
                }
              />
            ))}
            <Button
              label={t("View contact", "संपर्क पहा")}
              onPress={() =>
                void run(
                  () => request<{ value: string }>(path + "/contact"),
                  (x) => confirm(x.value, () => {}),
                  false,
                )
              }
            />
            <Button
              danger
              label={t("Revoke", "संमती काढा")}
              onPress={() =>
                void write(path + "/contact/me", "DELETE", undefined, () =>
                  notify(t("Consent revoked", "संमती काढली")),
                )
              }
            />
          </Row>
        </>
      )}
      {active && !provider && (
        <Row>
          {x.status !== "pending" && (
            <Button
              label={t("Helped", "मदत मिळाली")}
              onPress={() => decide("helped")}
            />
          )}
          <Button
            label={t("Unresolved", "निराकरण झाले नाही")}
            onPress={() => decide("unresolved")}
          />
          <Button
            danger
            label={t("Withdraw", "मागे घ्या")}
            onPress={() => decide("withdrawn")}
          />
        </Row>
      )}
    </Card>
  );
}
export function Enquiries() {
  const { t } = useApp();
  return (
    <Page title={t("Enquiries", "चौकशी")}>
      <List<Enquiry> path="enquiries" render={(x) => <Lead x={x} />} />
    </Page>
  );
}
