import { useState } from "react";
import { useApp } from "../../model";
import { useCommand, useResource } from "../../app/api/hooks";
import { useAppSelector } from "../../app/store/hooks";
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
  VillageGate,
  when,
} from "./ui";
import { Safety } from "./Community";
import { Gallery } from "./Media";
export type EventItem = {
  id: string;
  author: string;
  title: string;
  entry: string;
  status: string;
  venue: string;
  starts_at: string;
  ends_at: string;
  participant_count: number;
  capacity?: number;
  saved: boolean;
  joined: boolean;
  description: string;
  previous_start?: string;
};
export function EventCard({ event: e }: { event: EventItem }) {
  const { t, go } = useApp();
  return (
    <Card
      title={e.title}
      meta={
        e.status === "cancelled" ? t("Cancelled", "रद्द") : when(e.starts_at)
      }
    >
      <Line>{e.venue}</Line>
      <Button
        label={t("View event", "कार्यक्रम पाहा")}
        onPress={() => go("VE02", { eventId: e.id })}
      />
    </Card>
  );
}
export function EventList() {
  const { v, t, id } = useApp();
  const [month, setMonth] = useState(
    new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7),
  );
  const saved = id === "V01";
  return (
    <Page>
      {saved ? (
        <Row>
          <Link to="B03" />
          <Link to="JP05" />
          <Link to="T03" />
        </Row>
      ) : (
        <Row>
          <Link to="VE04" />
          <Link to="VE06" label={t("My submissions", "माझ्या नोंदी")} />
          <Link to="F01" />
        </Row>
      )}
      {id === "C01" && (
        <Field
          label={t("Month (YYYY-MM)", "महिना (YYYY-MM)")}
          value={month}
          set={setMonth}
        />
      )}
      {saved ? (
        <List<EventItem>
          path="events/me"
          render={(e) => <EventCard event={e} />}
        />
      ) : (
        <VillageGate>
          <List<EventItem>
            path={
              "villages/" +
              v.villageId +
              (id === "C01"
                ? "/calendar?month=" + encodeURIComponent(month)
                : "/events")
            }
            render={(e) => <EventCard event={e} />}
          />
        </VillageGate>
      )}
    </Page>
  );
}
export function EventDetails() {
  const { t, v } = useApp(),
    { write } = useCommand();
  const path = "events/" + v.eventId;
  const q = useResource<EventItem>(path),
    e = q.data;
  const self = useAppSelector((s) => s.remote.userId === e?.author);
  return (
    <Page>
      {!e ? (
        <Status {...q} />
      ) : (
        <Card title={e.title} meta={e.status}>
          <Line>{e.description}</Line>
          <Line>
            {e.venue} · {when(e.starts_at)} – {when(e.ends_at)}
          </Line>
          {e.previous_start && (
            <Line>
              {t("Previously", "आधी")} · {when(e.previous_start)}
            </Line>
          )}
          <Line>
            {e.entry}
            {e.capacity ? " · " + e.participant_count + " / " + e.capacity : ""}
          </Line>
          {e.status === "published" && (
            <Row>
              {e.entry === "registration" && (
                <Button
                  primary
                  label={
                    e.joined
                      ? t("Leave event", "सहभाग रद्द करा")
                      : t("Join", "सामील व्हा")
                  }
                  onPress={() =>
                    void write(path + "/rsvp/me", e.joined ? "DELETE" : "PUT")
                  }
                />
              )}
              <Button
                label={e.saved ? t("Unsave", "काढा") : t("Save", "जतन करा")}
                onPress={() =>
                  void write(path + "/save", e.saved ? "DELETE" : "PUT")
                }
              />
            </Row>
          )}
          <Gallery id={e.id} owner={self} />
          <Safety id={e.id} author={e.author} />
        </Card>
      )}
    </Page>
  );
}
export function indiaDate(value: string) {
  return /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(value)
    ? value.replace(" ", "T") + ":00+05:30"
    : "";
}
export function NewEvent() {
  const { t, v, go, notify, id } = useApp(),
    { write, busy } = useCommand();
  const [registration, select] = useState(false);
  return (
    <Page>
      <VillageGate>
        <Card>
          <Row>
            <Button
              label={t("Open entry", "मुक्त प्रवेश")}
              primary={!registration}
              onPress={() => select(false)}
            />
            <Button
              label={t("Registration", "नोंदणी")}
              primary={registration}
              onPress={() => select(true)}
            />
          </Row>
          <Form
            labels={{
              ...(id === "M04"
                ? {
                    organiser: t("Organiser", "आयोजक"),
                    language: t("Language", "भाषा"),
                  }
                : {}),
              title: t("Title", "नाव"),
              description: t("Description", "माहिती"),
              venue: t("Venue", "ठिकाण"),
              start: t("Start", "सुरुवात") + " · YYYY-MM-DD HH:mm IST",
              end: t("End", "समाप्ती") + " · YYYY-MM-DD HH:mm IST",
              ...(registration ? { capacity: t("Seats", "जागा") } : {}),
            }}
            multi={["description"]}
            busy={busy}
            submit={t("Submit for review", "मंजुरीसाठी पाठवा")}
            onSave={(x) => {
              const starts_at = indiaDate(x.start || ""),
                ends_at = indiaDate(x.end || "");
              if (
                registration &&
                (!/^\d{1,6}$/.test(x.capacity || "") ||
                  Number(x.capacity) < 1 ||
                  Number(x.capacity) > 100000)
              )
                return notify(
                  t(
                    "Enter between 1 and 100000 seats",
                    "१ ते १००००० जागा निवडा",
                  ),
                );
              if (
                !starts_at ||
                !ends_at ||
                !(Date.parse(starts_at) > Date.now()) ||
                !(Date.parse(ends_at) > Date.parse(starts_at))
              )
                return notify(t("Check dates and times", "तारीख व वेळ तपासा"));
              void write(
                "events",
                "POST",
                {
                  ...(id === "M04"
                    ? {
                        centre_id: v.centreId,
                        organiser: x.organiser,
                        language: x.language,
                      }
                    : {}),
                  title: x.title,
                  description: x.description,
                  venue: x.venue,
                  starts_at,
                  ends_at,
                  entry: registration ? "registration" : "open",
                  capacity: registration ? Number(x.capacity) : null,
                  village_id: v.villageId,
                },
                () => go("VE06"),
              );
            }}
          />
        </Card>
      </VillageGate>
    </Page>
  );
}
