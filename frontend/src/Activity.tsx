import {
  control,
  radius,
  spacing,
  colors,
  fontFamily,
  fontSize,
  lineHeight,
} from "./theme";
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  Share,
} from "react-native";
import { useApp, fields, latin } from "./model";
import {
  eventDate,
  matches,
  modify,
  start,
  unique,
  type Entry,
  type Status,
  type Message,
} from "./records";
import { StoredPhoto, Glyph } from "./controls";

function Button({
  label,
  onPress,
  primary = false,
  danger = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  danger?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        primary && s.primary,
        danger && s.danger,
        pressed && { opacity: control.pressedOpacity },
      ]}
    >
      <Text
        style={[
          s.bold,
          primary && { color: colors.white },
          danger && { color: colors.dangerStrong },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
function Composer({
  placeholder,
  send,
  button,
}: {
  placeholder: string;
  send: (value: string) => void;
  button: string;
}) {
  const [value, set] = useState("");
  return (
    <View style={s.row}>
      <TextInput
        multiline
        maxLength={500}
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedText}
        style={[s.input, { flex: 1, minWidth: 130 }]}
        value={value}
        onChangeText={set}
      />
      <Button
        primary
        label={button}
        onPress={() => {
          if (value.trim()) {
            send(value.trim());
            set("");
          }
        }}
      />
    </View>
  );
}
function Thread({
  entry: e,
  request: r,
  owner,
}: {
  entry: Entry;
  request: Message;
  owner: boolean;
}) {
  const m = useApp(),
    { t } = m;
  const update = (changes: Partial<Message>) =>
    modify(
      m,
      e,
      {
        requests: e.requests.map((x) =>
          x.id === r.id ? { ...r, ...changes } : x,
        ),
      },
      ["Enquiry updated", "चौकशी अद्ययावत"],
    );
  return (
    <View style={s.inset}>
      <Text style={s.bold}>
        {
          {
            pending: t("New enquiry", "नवीन चौकशी"),
            accepted: t("Replied", "उत्तर दिले"),
            declined: t("Declined", "नाकारली"),
            closed: t("Closed", "बंद"),
          }[r.state]
        }
      </Text>
      <Text style={s.body}>{r.text}</Text>
      {!!r.reply && (
        <Text style={s.body}>
          {t("Reply", "उत्तर")} · {r.reply}
        </Text>
      )}
      {owner && r.state === "pending" && (
        <>
          <Composer
            placeholder={t("Price and availability", "दर आणि उपलब्धता")}
            button={t("Reply", "उत्तर द्या")}
            send={(reply) => update({ reply, state: "accepted" })}
          />
          <Button
            label={t("Decline", "नकार द्या")}
            onPress={() => update({ state: "declined" })}
          />
        </>
      )}
      {!owner && ["accepted", "pending"].includes(r.state) && (
        <Button
          label={t("Close enquiry", "चौकशी बंद करा")}
          onPress={() => update({ state: "closed" })}
        />
      )}
    </View>
  );
}
function Discussion({ entry: e }: { entry: Entry }) {
  const m = useApp(),
    { t, digits } = m;
  return (
    <View style={s.stack}>
      <View style={s.row}>
        <Button
          label={e.liked ? t("Liked ♥", "आवडले ♥") : t("Like ♡", "आवडले ♡")}
          onPress={() => modify(m, e, { liked: !e.liked })}
        />
        <Text style={s.body}>
          {digits(e.comments.length)} {t("comments", "प्रतिक्रिया")}
        </Text>
      </View>
      {e.comments.map((c, i) => (
        <View key={i} style={s.inset}>
          <Text style={s.body}>{c}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              m.confirm(t("Delete comment?", "प्रतिक्रिया हटवायची?"), () =>
                modify(m, e, {
                  comments: e.comments.filter((_, j) => j !== i),
                }),
              )
            }
          >
            <Text style={s.bold}>{t("Delete", "हटवा")}</Text>
          </Pressable>
        </View>
      ))}
      <Composer
        placeholder={t("Add a comment", "प्रतिक्रिया लिहा")}
        button={t("Post", "पाठवा")}
        send={(text) =>
          modify(m, e, { comments: [...e.comments, text] }, [
            "New comment",
            "नवीन प्रतिक्रिया",
          ])
        }
      />
    </View>
  );
}
function Card({
  entry: e,
  owner = false,
  review = false,
}: {
  entry: Entry;
  owner?: boolean;
  review?: boolean;
}) {
  const m = useApp(),
    { id, t, tr, digits, go } = m;
  const [expanded, toggle] = useState(review || owner);
  const data = e.data,
    event = e.kind === "event",
    post = e.kind === "post",
    business = e.kind === "business",
    live = e.status === "approved";
  const status: Record<Status, string> = {
    pending: t("Pending review", "तपासणी बाकी"),
    approved: t("Published", "प्रसिद्ध"),
    paused: t("Paused", "स्थगित"),
    cancelled: t("Cancelled", "रद्द"),
    returned: t("Needs changes", "दुरुस्ती आवश्यक"),
    draft: t("Draft", "मसुदा"),
  };
  const kind = event
    ? t("Event", "कार्यक्रम")
    : post
      ? data["CM04.tab"] === "1"
        ? t("Offer", "मदत")
        : t("Question", "प्रश्न")
      : tr(fields.VB04[1].options[Number(data["VB04.profPick"])] || "");
  const line = event
    ? [
        data["VE04.evDate"],
        data["VE04.evTime"],
        data["VE04.evVenue"],
        data["VE04.evVillage"],
      ]
    : business
      ? [
          data["VB04.shopName"],
          data["VB04.customSkill"],
          data["VB05.primVillage"],
        ]
      : [e.author];
  const cap = Number(latin(data["VE04.evCap"] || ""));
  const change = (next: Status, reason = "") =>
    modify(
      m,
      e,
      {
        status: next,
        reason,
        ...(next === "cancelled" ? { joined: false } : {}),
      },
      [
        next === "approved"
          ? "Published"
          : next === "paused"
            ? "Paused"
            : next === "cancelled"
              ? "Cancelled"
              : next === "pending"
                ? "Resubmitted"
                : "Changes requested",
        status[next],
      ],
    );
  const photos = Object.entries(data).filter(
    ([k, u]) => k.startsWith("photo") && u,
  );
  return (
    <View style={s.card} testID={"record-" + e.id}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => toggle(!expanded)}
        style={s.stack}
      >
        <View style={s.between}>
          <Text style={s.tag}>
            {kind} · {status[e.status]}
          </Text>
          <Glyph name={expanded ? "expand-less" : "expand-more"} />
        </View>
        <Text style={s.title}>{e.title}</Text>
        {!!line.some(Boolean) && (
          <Text style={s.body}>{line.filter(Boolean).join(" · ")}</Text>
        )}
      </Pressable>
      {expanded && (
        <>
          {!!photos.length && (
            <View style={s.row}>
              {photos.map(([k, uri]) => (
                <StoredPhoto key={k} label={e.title} source={uri} />
              ))}
            </View>
          )}
          <Text style={s.body}>{e.body}</Text>
          {business && (
            <Text style={s.body}>
              {[
                data["VB05.workDays"],
                data["VB05.workHours"],
                data["VB05.otherVillages"],
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          )}
          {event && (
            <Text style={s.bold}>
              {digits(Number(e.joined))}
              {cap ? " / " + digits(cap) : ""} {t("joined", "सहभागी")}
            </Text>
          )}
          {!!e.reason && (review || owner) && (
            <Text style={s.body}>{e.reason}</Text>
          )}
          {review ? (
            <View style={s.stack}>
              <View style={s.row}>
                {!live && (
                  <Button
                    primary
                    label={t("Approve", "मंजूर करा")}
                    onPress={() => change("approved")}
                  />
                )}
                {live && (
                  <Button
                    label={t("Pause", "स्थगित करा")}
                    onPress={() => change("paused")}
                  />
                )}
              </View>
              <Composer
                placeholder={t("Reason to return", "परत पाठवण्याचे कारण")}
                button={t("Return", "परत पाठवा")}
                send={(reason) => change("returned", reason)}
              />
            </View>
          ) : (
            <>
              {live && !owner && (
                <>
                  {event && (
                    <Button
                      primary
                      label={
                        e.joined
                          ? t("Leave event", "सहभाग रद्द करा")
                          : t("Join event", "सहभागी व्हा")
                      }
                      onPress={() =>
                        modify(
                          m,
                          e,
                          { joined: !e.joined },
                          e.joined
                            ? ["Left event", "सहभाग रद्द"]
                            : ["Joined event", "सहभाग निश्चित"],
                        )
                      }
                    />
                  )}
                  {business && (
                    <Composer
                      placeholder={t("Describe your request", "गरज लिहा")}
                      button={t("Enquire", "चौकशी करा")}
                      send={(text) =>
                        modify(
                          m,
                          e,
                          {
                            requests: [
                              { id: unique(), text, state: "pending" },
                              ...e.requests,
                            ],
                          },
                          ["New enquiry", "नवीन चौकशी"],
                        )
                      }
                    />
                  )}
                  {post && <Discussion entry={e} />}
                  <View style={s.row}>
                    <Button
                      label={
                        e.saved
                          ? t("Remove from saved", "जतन रद्द करा")
                          : t("Save", "जतन करा")
                      }
                      onPress={() => modify(m, e, { saved: !e.saved })}
                    />
                    <Button
                      label={t("Share", "शेअर करा")}
                      onPress={() =>
                        void Share.share({
                          message: [e.title, ...line, e.body]
                            .filter(Boolean)
                            .join("\n"),
                        }).catch(() =>
                          m.notify(t("Sharing unavailable", "शेअर उपलब्ध नाही")),
                        )
                      }
                    />
                  </View>
                </>
              )}
              {business &&
                e.requests.map((r) => (
                  <Thread key={r.id} entry={e} request={r} owner={owner} />
                ))}
              {(owner || (post && id === "CM01")) && (
                <View style={s.row}>
                  {e.status !== "cancelled" && (
                    <Button
                      label={t("Edit", "बदला")}
                      onPress={() => start(m, e.kind, e)}
                    />
                  )}
                  {live && event && (
                    <Button
                      danger
                      label={t("Cancel event", "कार्यक्रम रद्द करा")}
                      onPress={() =>
                        m.confirm(
                          t("Cancel this event?", "कार्यक्रम रद्द करायचा?"),
                          () => change("cancelled"),
                        )
                      }
                    />
                  )}
                  {live && business && (
                    <Button
                      label={t("Pause", "स्थगित करा")}
                      onPress={() => change("paused")}
                    />
                  )}
                  {e.status === "paused" && (
                    <Button
                      label={t("Resubmit", "पुन्हा पाठवा")}
                      onPress={() => change("pending")}
                    />
                  )}
                  <Button
                    danger
                    label={t("Delete", "हटवा")}
                    onPress={() =>
                      m.confirm(
                        t(
                          "Delete this item and its activity?",
                          "नोंद आणि तिची माहिती हटवायची?",
                        ),
                        () => m.dispatch({ type: "remove", id: e.id }),
                      )
                    }
                  />
                  {e.status === "pending" && (
                    <Button
                      label={t("Review queue", "तपासणी रांग")}
                      onPress={() => go("VG03")}
                    />
                  )}
                </View>
              )}
            </>
          )}
        </>
      )}
    </View>
  );
}
export function Entries({ day }: { day?: Date }) {
  const m = useApp(),
    { id, t, ledger, go } = m;
  const owner = id === "VE06" || id === "VB09",
    review = id === "VG03";
  const entries = ledger.entries.filter((e) =>
    day
      ? e.kind === "event" &&
        e.status === "approved" &&
        e.village === (m.v.village || "1") &&
        eventDate(e)?.toDateString() === day.toDateString()
      : matches(m, e),
  );
  if (!entries.length && !owner && !review) return null;
  return (
    <View style={s.stack}>
      {!day && (
        <Text style={s.bold}>
          {review
            ? t("Local review queue", "स्थानिक तपासणी रांग")
            : owner
              ? t("Your entries", "तुमच्या नोंदी")
              : t("My village", "माझं गाव")}
        </Text>
      )}
      {entries.map((e) => (
        <Card entry={e} owner={owner} review={review} key={e.id} />
      ))}
      {!entries.length && (
        <Text style={s.body}>{t("No entries yet", "अद्याप नोंदी नाहीत")}</Text>
      )}
      {owner && (
        <Button
          primary
          label={
            id === "VE06"
              ? t("Create event", "कार्यक्रम तयार करा")
              : t("Add listing", "नोंदणी करा")
          }
          onPress={() => start(m, id === "VE06" ? "event" : "business")}
        />
      )}
      {owner && (
        <Button
          label={t("Village moderation", "गाव व्यवस्थापन")}
          onPress={() => go("VG03")}
        />
      )}
    </View>
  );
}
export function Management() {
  const { id, t, title, go } = useApp();
  return (
    <View style={s.wrap}>
      <View style={s.row}>
        <Button
          label={t("Back", "मागे")}
          onPress={() =>
            go(id === "VB09" ? "BL01" : id === "VE06" ? "VE01" : "P01")
          }
        />
        <Text style={s.title}>{title(id)}</Text>
      </View>
      <Entries />
    </View>
  );
}
export function Notices() {
  const { ledger, t, dispatch, go } = useApp();
  if (!ledger.notices.length) return null;
  return (
    <View style={s.wrap}>
      <Button
        label={t("Mark all read", "सर्व वाचले")}
        onPress={() => dispatch({ type: "read" })}
      />
      {ledger.notices.map((n) => {
        const e = ledger.entries.find((item) => item.id === n.entry);
        if (!e) return null;
        return (
          <Pressable
            key={n.id}
            style={s.card}
            onPress={() => {
              dispatch({ type: "read", id: n.id });
              go(
                e.kind === "event"
                  ? "VE06"
                  : e.kind === "post"
                    ? "CM01"
                    : "VB09",
              );
            }}
          >
            <Text style={s.bold}>
              {n.read ? "" : "● "}
              {t(n.text, n.mr)}
            </Text>
            <Text style={s.body}>{e.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export function ProfileEditor() {
  const { v, set, t, notify } = useApp();
  const [edit, show] = useState(false);
  const [name, rename] = useState(v.profileName || ""),
    [job, profession] = useState(v.profession || ""),
    [interests, about] = useState(v.interests || "");
  return (
    <View style={s.card}>
      {edit ? (
        <>
          {[
            [t("Display name", "सार्वजनिक नाव"), name, rename],
            [t("Profession", "व्यवसाय"), job, profession],
            [t("Interests", "आवडी"), interests, about],
          ].map(([label, value, change]) => (
            <TextInput
              style={s.input}
              key={String(label)}
              value={String(value)}
              maxLength={90}
              accessibilityLabel={String(label)}
              placeholder={String(label)}
              placeholderTextColor={colors.mutedText}
              onChangeText={change as (s: string) => void}
            />
          ))}
          <Button
            primary
            label={t("Save profile", "प्रोफाइल जतन करा")}
            onPress={() => {
              if (!name.trim()) return notify(t("Enter a name", "नाव भरा"));
              set({
                profileName: name.trim(),
                profession: job.trim(),
                interests: interests.trim(),
              });
              show(false);
            }}
          />
          <Button label={t("Cancel", "रद्द करा")} onPress={() => show(false)} />
        </>
      ) : (
        <>
          {!!v.profileName && <Text style={s.title}>{v.profileName}</Text>}
          {!!(v.profession || v.interests) && (
            <Text style={s.body}>
              {[v.profession, v.interests].filter(Boolean).join(" · ")}
            </Text>
          )}
          <Button
            label={t("Edit profile", "प्रोफाइल बदला")}
            onPress={() => {
              rename(v.profileName || "");
              profession(v.profession || "");
              about(v.interests || "");
              show(true);
            }}
          />
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { padding: 18, gap: 14 },
  stack: { gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    gap: 12,
    padding: 16,
  },
  inset: {
    backgroundColor: colors.canvas,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  text: { fontFamily: fontFamily.regular, color: colors.text },
  body: {
    fontFamily: fontFamily.regular,
    color: colors.mutedText,
    lineHeight: lineHeight.px21,
  },
  bold: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    color: colors.primary,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px18,
    color: colors.text,
    flexShrink: 1,
  },
  tag: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px12,
    color: colors.success,
    backgroundColor: colors.successSurface,
    borderRadius: 10,
    padding: 6,
    flexShrink: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.strongBorder,
    padding: 10,
    fontFamily: fontFamily.regular,
    borderRadius: 12,
    color: colors.text,
  },
  btn: {
    minHeight: control.touchTarget,
    borderRadius: radius.pill,
    paddingVertical: spacing.small,
    paddingHorizontal: spacing.large,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.infoSurface,
  },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.dangerSurface },
});
