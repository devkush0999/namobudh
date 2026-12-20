import { useState } from "react";
import { useApp } from "../../model";
import { useAppSelector } from "../../app/store/hooks";
import { useCommand, useResource } from "../../app/api/hooks";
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
  useSearch,
  when,
} from "./ui";
import { Gallery, PhotoView } from "./Media";
type Village = {
  id: string;
  name: string;
  state: string;
  district: string;
  joined: boolean;
  moderator: boolean;
};
export function Villages() {
  const { v, t, set, confirm, go } = useApp(),
    { write } = useCommand();
  const { q, box } = useSearch();
  function select(x: Village) {
    set({
      villageId: x.id,
      villageName: x.name,
      villageModerator: x.moderator ? "1" : "",
      circleId: "",
      eventId: "",
      centreId: "",
      serviceId: "",
    });
    go("H01D", {}, true);
  }
  return (
    <Page title={t("My village", "माझे गाव")}>
      {box}
      <List<Village>
        path={"villages?q=" + q}
        render={(x) => (
          <Card title={x.name} meta={x.district + " · " + x.state}>
            {x.joined ? (
              <Row>
                <Button
                  primary
                  label={
                    x.id === v.villageId
                      ? t("Selected", "निवडलेले")
                      : t("Select", "निवडा")
                  }
                  onPress={() => select(x)}
                />
                <Button
                  danger
                  label={t("Leave", "बाहेर पडा")}
                  onPress={() =>
                    confirm(
                      t(
                        "Leave this village and its circles?",
                        "गाव व मंडळे सोडायची?",
                      ),
                      () =>
                        void write(
                          "villages/" + x.id + "/membership",
                          "DELETE",
                          undefined,
                          () => {
                            if (v.villageId === x.id)
                              set({
                                villageId: "",
                                villageName: "",
                                villageModerator: "",
                              });
                          },
                        ),
                    )
                  }
                />
              </Row>
            ) : (
              <Button
                primary
                label={t("Join village", "गावात सामील व्हा")}
                onPress={() =>
                  confirm(
                    t(
                      "I am 18 or older and agree to respect others, protect privacy and avoid spam.",
                      "मी १८ वर्षांचा किंवा त्याहून मोठा आहे. आदर, गोपनीयता व स्पॅमविरोधी नियम मान्य आहेत.",
                    ),
                    () =>
                      void write(
                        "villages/" + x.id + "/membership",
                        "PUT",
                        { adult: true, rules_version: 1 },
                        () => select(x),
                      ),
                  )
                }
              />
            )}
          </Card>
        )}
      />
    </Page>
  );
}
export function Safety({ id, author }: { id: string; author: string }) {
  const { t, confirm } = useApp(),
    { write } = useCommand();
  const [report, open] = useState(false);
  const self = useAppSelector((s) => s.remote.userId === author);
  if (self) return null;
  return (
    <>
      <Row>
        <Button label={t("Report", "तक्रार")} onPress={() => open(!report)} />
        <Button
          danger
          label={t("Block", "ब्लॉक करा")}
          onPress={() =>
            confirm(
              t(
                "Block this user and close active enquiries?",
                "ब्लॉक करून चौकशी बंद करायची?",
              ),
              () => void write("blocks/" + author, "PUT"),
            )
          }
        />
      </Row>
      {report && (
        <Form
          labels={{ reason: t("Private reason", "खाजगी कारण") }}
          submit={t("Send report", "तक्रार पाठवा")}
          onSave={(b) =>
            void write("reports", "POST", { ...b, submission_id: id }, () =>
              open(false),
            )
          }
        />
      )}
    </>
  );
}
type Circle = {
  id: string;
  active: boolean | null;
  restricted: boolean;
  name: string;
};
type Thread = {
  has_media: boolean;
  id: string;
  kind: string;
  body: string;
  author: string;
  likes: number;
  liked: boolean;
  created_at: string;
};
export function Community() {
  const { id, v, t, go } = useApp(),
    { write } = useCommand();
  const uid = useAppSelector((s) => s.remote.userId);
  const [text, setText] = useState(""),
    [kind, setKind] = useState("post");
  const reply = id === "CM05";
  const path = reply
    ? "threads/" + v.threadId + "/replies"
    : "circles/" + v.circleId + "/threads";
  return (
    <Page title={id === "CM01" ? t("Community", "समुदाय") : v.circleName}>
      <VillageGate>
        {id === "CM01" ? (
          <>
            <Row>
              <Link to="VE06" label={t("My posts", "माझ्या पोस्ट")} />
              {v.villageModerator === "1" && <Link to="VG03" />}
            </Row>
            <List<Circle>
              path={"villages/" + v.villageId + "/circles"}
              render={(c) => (
                <Card
                  title={c.name}
                  meta={
                    c.restricted
                      ? t("Approval required", "मंजुरी आवश्यक")
                      : t("Open", "खुले")
                  }
                >
                  <Row>
                    {c.active ? (
                      <Button
                        primary
                        label={t("Read posts", "पोस्ट वाचा")}
                        onPress={() =>
                          go("CM02", { circleId: c.id, circleName: c.name })
                        }
                      />
                    ) : c.active === false ? (
                      <Line>{t("Requested", "विनंती केली")}</Line>
                    ) : (
                      <Button
                        primary
                        label={t("Join", "सामील व्हा")}
                        onPress={() =>
                          void write("circles/" + c.id + "/memberships", "POST")
                        }
                      />
                    )}
                    {c.active != null && (
                      <Button
                        label={t("Leave", "बाहेर पडा")}
                        onPress={() =>
                          void write(
                            "circles/" + c.id + "/memberships/me",
                            "DELETE",
                          )
                        }
                      />
                    )}
                  </Row>
                  {c.restricted && v.villageModerator === "1" && (
                    <MemberRequests id={c.id} />
                  )}
                </Card>
              )}
            />
          </>
        ) : (
          <>
            <Card>
              {!reply && (
                <Row>
                  {["post", "question"].map((k) => (
                    <Button
                      key={k}
                      label={
                        k === "post"
                          ? t("Post", "पोस्ट")
                          : t("Question", "प्रश्न")
                      }
                      primary={kind === k}
                      onPress={() => setKind(k)}
                    />
                  ))}
                </Row>
              )}
              <Field
                multi
                label={
                  reply
                    ? t("Your reply", "तुमचे उत्तर")
                    : t("Share with the circle", "मंडळात शेअर करा")
                }
                value={text}
                set={setText}
              />
              <Button
                disabled={!text.trim()}
                primary
                label={t("Submit for review", "मंजुरीसाठी पाठवा")}
                onPress={() =>
                  void write(
                    path,
                    "POST",
                    reply ? { body: text } : { kind, body: text },
                    () => {
                      setText("");
                      go("VE06");
                    },
                  )
                }
              />
            </Card>
            <List<Thread>
              path={path}
              render={(x) => (
                <Card meta={when(x.created_at)}>
                  <Line>{x.body}</Line>
                  {!reply && (
                    <>
                      <Button
                        label={t("Replies", "उत्तरे")}
                        onPress={() => go("CM05", { threadId: x.id })}
                      />
                      <Button
                        label={(x.liked ? "♥ " : "♡ ") + x.likes}
                        onPress={() =>
                          void write(
                            "submissions/" + x.id + "/like",
                            x.liked ? "DELETE" : "PUT",
                          )
                        }
                      />
                      <Gallery
                        id={x.id}
                        owner={uid === x.author}
                        enabled={x.has_media}
                      />
                    </>
                  )}
                  <Safety id={x.id} author={x.author} />
                </Card>
              )}
            />
          </>
        )}
      </VillageGate>
    </Page>
  );
}
function MemberRequests({ id }: { id: string }) {
  const { t } = useApp(),
    { write } = useCommand();
  const [show, toggle] = useState(false);
  return (
    <>
      <Button
        label={t("Membership requests", "सदस्य विनंत्या")}
        onPress={() => toggle(!show)}
      />
      {show && (
        <List<{ id: string }>
          path={"circles/" + id + "/requests"}
          render={(x) => (
            <Card title={x.id}>
              <Row>
                {["approve", "reject"].map((decision) => (
                  <Button
                    key={decision}
                    label={
                      decision === "approve"
                        ? t("Approve", "मंजूर करा")
                        : t("Reject", "नाकारा")
                    }
                    onPress={() =>
                      void write("circles/" + id + "/decision", "POST", {
                        decision,
                        user_id: x.id,
                      })
                    }
                  />
                ))}
              </Row>
            </Card>
          )}
        />
      )}
    </>
  );
}
type Review = {
  id: string;
  kind: string;
  body: string;
  version: number;
  reason?: string;
  event?: { title: string; venue: string; starts_at: string };
  listing?: { name: string; profession: string };
  service?: { title: string };
};
export function ReviewQueue() {
  const { t, v } = useApp(),
    { write } = useCommand();
  const [tab, choose] = useState("reviews");
  const [restricted, toggle] = useState(false);
  const [adding, show] = useState(false);
  const overview = useResource<{
    members: number;
    pending: number;
    reports: number;
  }>("villages/" + v.villageId + "/overview");
  return (
    <Page title={t("Village moderation", "गाव व्यवस्थापन")}>
      {overview.data && (
        <Line>
          {t("Members", "सदस्य")} {overview.data.members} ·{" "}
          {t("Pending", "प्रलंबित")} {overview.data.pending} ·{" "}
          {t("Reports", "तक्रारी")} {overview.data.reports}
        </Line>
      )}
      <Button
        label={t("New circle", "नवीन मंडळ")}
        onPress={() => show(!adding)}
      />
      {adding && (
        <Card>
          <Button
            primary={restricted}
            label={
              restricted
                ? t("Approval required", "मंजुरी आवश्यक")
                : t("Open membership", "खुले सदस्यत्व")
            }
            onPress={() => toggle(!restricted)}
          />
          <Form
            labels={{ name: t("Circle name", "मंडळाचे नाव") }}
            submit={t("Create", "तयार करा")}
            onSave={(b) =>
              void write(
                "villages/" + v.villageId + "/circles",
                "POST",
                { ...b, restricted },
                () => show(false),
              )
            }
          />
        </Card>
      )}
      <Row>
        {[
          "reviews",
          "media",
          "reports",
          "changes",
          "photos",
          "suggestions",
          "claims",
          "audit",
        ].map((x) => (
          <Button
            key={x}
            label={
              x === "reviews"
                ? t("Posts", "पोस्ट")
                : x === "media"
                  ? t("Photos", "फोटो")
                  : x === "reports"
                    ? t("Reports", "तक्रारी")
                    : x === "changes"
                      ? t("Edits", "सुधारणा")
                      : x === "photos"
                        ? t("Older photos", "जुने फोटो")
                        : x === "suggestions"
                          ? t("Viharas", "विहार")
                          : x === "claims"
                            ? t("Claims", "दावे")
                            : t("Activity", "नोंदी")
            }
            primary={x === tab}
            onPress={() => choose(x)}
          />
        ))}
      </Row>
      {["suggestions", "claims", "audit", "changes"].includes(tab) ? (
        <OtherReviews tab={tab} />
      ) : (
        <List<Review>
          path={"villages/" + v.villageId + "/" + tab}
          render={(x) => (
            <Card
              title={x.event?.title || x.listing?.name || x.service?.title}
              meta={x.kind}
            >
              {x.event && (
                <Line>
                  {x.event.venue} · {when(x.event.starts_at)}
                </Line>
              )}
              {x.listing && <Line>{x.listing.profession}</Line>}
              {x.reason && <Line>{x.reason}</Line>}
              {tab === "media" || tab === "photos" ? (
                <PhotoView id={x.id} legacy={tab === "photos"} />
              ) : (
                <Line>{x.body}</Line>
              )}
              <Row>
                {(tab === "reports"
                  ? ["dismiss", "remove"]
                  : ["approve", "reject"]
                ).map((decision, i) => (
                  <Button
                    key={decision}
                    label={
                      decision === "approve"
                        ? t("Approve", "मंजूर करा")
                        : decision === "reject"
                          ? t("Reject", "नाकारा")
                          : decision === "dismiss"
                            ? t("Dismiss", "बंद करा")
                            : t("Remove", "हटवा")
                    }
                    danger={i === 1}
                    onPress={() =>
                      void write(
                        tab + "/" + x.id + "/decision",
                        "POST",
                        tab === "media" || tab === "photos"
                          ? { decision }
                          : { decision, expected_version: x.version },
                      )
                    }
                  />
                ))}
              </Row>
            </Card>
          )}
        />
      )}
    </Page>
  );
}
type Case = {
  id: string;
  name: string;
  locality: string;
  landmark: string;
  status: string;
  scope: string;
  proof: string;
  centre_id: string;
  applicant: string;
  expires_at: string;
  decision: string;
  created_at: string;
  actor: string;
  resource: string;
  before_data: Review;
  proposal: Record<string, string | number | null>;
  base_version: number;
};
function OtherReviews({ tab }: { tab: string }) {
  const { v, t, confirm } = useApp(),
    { write } = useCommand();
  return (
    <List<Case>
      path={"villages/" + v.villageId + "/" + tab}
      render={(x) => {
        if (tab === "audit")
          return (
            <Card title={x.decision} meta={when(x.created_at)}>
              <Line>
                {x.actor} · {x.resource}
              </Line>
            </Card>
          );
        if (tab === "changes")
          return (
            <Card title={x.before_data.kind}>
              <Line>{x.before_data.body}</Line>
              {Object.entries(x.proposal).map(([key, value]) =>
                value != null && value !== "" && key !== "expected_version" ? (
                  <Line key={key}>
                    {key} · {value}
                  </Line>
                ) : null,
              )}
              <Row>
                {["approve", "reject"].map((decision) => (
                  <Button
                    key={decision}
                    label={
                      decision === "approve"
                        ? t("Approve", "मंजूर करा")
                        : t("Reject", "नाकारा")
                    }
                    onPress={() =>
                      void write("changes/" + x.id + "/decision", "POST", {
                        decision,
                        expected_version: x.base_version,
                      })
                    }
                  />
                ))}
              </Row>
            </Card>
          );
        const claim = tab === "claims",
          path = (claim ? "claims/" : "centres/") + x.id + "/decision";
        return (
          <Card
            title={claim ? x.scope : x.name}
            meta={claim ? x.status : x.locality}
          >
            <Line>
              {claim
                ? [x.centre_id, x.applicant, x.proof, when(x.expires_at)].join(
                    " · ",
                  )
                : x.landmark}
            </Line>
            {!claim && (
              <Form
                labels={{
                  duplicate_of: t("Existing Vihara ID", "विद्यमान विहार आयडी"),
                }}
                submit={t("Mark duplicate", "दुबार नोंद")}
                onSave={(b) =>
                  void write(path, "POST", { ...b, decision: "duplicate" })
                }
              />
            )}
            {x.status === "approved" ? (
              <Button
                danger
                label={t("Suspend permission", "अधिकार स्थगित करा")}
                onPress={() =>
                  confirm(
                    t("Suspend this grant?", "अधिकार स्थगित करायचे?"),
                    () => void write(path, "POST", { decision: "suspended" }),
                  )
                }
              />
            ) : (
              <Row>
                <Button
                  label={t("Approve", "मंजूर करा")}
                  onPress={() =>
                    confirm(
                      claim
                        ? t(
                            "Have you verified the evidence, venue, permission scope and expiry?",
                            "पुरावा, स्थळ, अधिकार आणि मुदत तपासली आहे का?",
                          )
                        : t("Approve this Vihara?", "विहार मंजूर करायचा?"),
                      () =>
                        void write(path, "POST", {
                          decision: "approved",
                          ...(claim
                            ? {
                                evidence_checked: true,
                                venue_checked: true,
                                scope_checked: true,
                                expiry_checked: true,
                              }
                            : {}),
                        }),
                    )
                  }
                />
                <Button
                  danger
                  label={t("Reject", "नाकारा")}
                  onPress={() =>
                    void write(path, "POST", { decision: "rejected" })
                  }
                />
              </Row>
            )}
          </Card>
        );
      }}
    />
  );
}
