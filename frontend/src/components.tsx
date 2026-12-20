import { demo } from "./app/api/config";
import { colors, fontFamily, fontSize } from "./theme";
import { guides } from "./features/babasaheb/readingGuides";
import { Entries, Notices } from "./Activity";
import { eventDate } from "./records";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, View, Text, StyleSheet } from "react-native";
import { Glyph } from "./controls";
import { type Route, useApp } from "./model";
export * from "./controls";
export { Counter, History } from "./features/practice/PracticeControls";

const extras: Partial<Record<Route, Route[]>> = {
  P01: ["VG01", "VE06", "VB09", "F01", "M01", "M02", "VG03", "W01"],
  F06: ["F07", "G01"],
  G01: ["G02", "G03"],
  VB09: ["BL02", "BL05"],
  BL01: ["VB01", "VB09"],
  VE01: ["VE06"],
  E01: ["E06"],
  P02: ["E04"],
  CM01: ["VG01"],
  W01: ["H01D"],
  V01: ["JP05", "B03", "VB08"],
};
const tabs = ["H01D", "C01", "V01", "P01"] as const;
function Tabs() {
  const { id, go, t } = useApp();
  return (
    <View style={s.tabs}>
      {tabs.map((to, i) => {
        const selected = to === id || (i === 0 && !tabs.some((r) => r === id));
        return (
          <Pressable
            key={to}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => go(to, {}, true)}
            testID={"tab-" + to}
            style={{
              alignItems: "center",
              flex: 1,
              gap: 4,
              paddingVertical: 10,
            }}
          >
            <Glyph
              name={
                (["home", "calendar-month", "bookmark", "person"] as const)[i]
              }
              color={selected ? colors.primary : colors.subtleText}
              size={23}
            />
            <Text
              style={{
                fontFamily: fontFamily.semibold,
                color: selected ? colors.primary : colors.mutedText,
                fontSize: fontSize.px12,
              }}
            >
              {
                [
                  t("Home", "मुख्यपृष्ठ"),
                  t("Calendar", "दिनदर्शिका"),
                  t("Saved", "जतन केलेले"),
                  t("Profile", "प्रोफाइल"),
                ][i]
              }
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
function Row({
  to,
  children,
  action,
}: {
  to?: Route;
  children?: ReactNode;
  action?: () => void;
}) {
  const { go, title } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      style={s.row}
      onPress={action || (() => to && go(to))}
    >
      <Text style={[s.text, { flex: 1 }]}>{children || (to && title(to))}</Text>
      <Glyph name="chevron-right" size={18} />
    </Pressable>
  );
}
function Additional() {
  const m = useApp(),
    { id, v, t, go, display } = m;
  const list = extras[id] || [];
  const rows: ReactNode[] = [];
  const info = (x: string) =>
    rows.push(
      <Text style={[s.text, s.notice]} key={rows.length}>
        {x}
      </Text>,
    );
  const pending = t("Pending review", "तपासणी बाकी");
  if (id === "P01")
    rows.push(
      <Row action={m.directory} key="all">
        {t("All 107 screens", "सर्व १०७ स्क्रीन")}
      </Row>,
    );
  if (id === "V01")
    for (const [flag, r] of Object.entries({
      lesson: "ED03",
      guide: "ED06",

      offline: "ED02",
      professional: "BL03",
      sunita: "VB03",
      ramesh: "VB03",
    }))
      if (v[flag] === "1") rows.push(<Row key={flag} to={r as Route} />);
  if (id === "V01")
    guides.forEach((g, i) => {
      if (v["savedGuide" + i] === "1")
        rows.push(
          <Row key={g.name} action={() => go("B04", { guideIndex: String(i) })}>
            {m.tr(g.name)}
          </Row>,
        );
    });
  if (id === "CM03" && v.member) info(pending);
  if (id === "F06" && v.invite)
    info(
      v.invite === "renewed"
        ? t("Link replaced", "दुवा बदलला")
        : t("Access revoked", "प्रवेश रद्द"),
    );
  if (id === "VB08" && v.contactSent === "1")
    info(pending + " · " + display("VB07", 1));
  if (id === "BL06" && v.enquiry) info(display("BL04", 3));
  if (id === "BL05" && v.enquiry) info(display("BL04", 3));
  if (id === "E07" && v["E06.correction-text"]) info(display("E06", 0));
  if (id === "S03") info(display("S02", 0) + " · " + display("S02", 1));
  if (id === "ED05") info([0, 1, 2].map((i) => display("ED05", i)).join(" · "));
  if (id === "W03" && v.claim)
    info(
      v.claim === "6"
        ? t("Permissions approved", "परवानगी मंजूर")
        : t("Claim rejected", "दावा नाकारला"),
    );
  if (id === "M05" || id === "M06")
    info([0, 1, 2, 3, 4, 5].map((i) => display("M04", i)).join(" · "));
  if (id === "M06" && v.revised)
    info([0, 1, 2, 3].map((i) => display("M07", i)).join(" · "));
  if (id === "F04" || id === "F05")
    info([2, 0, 1, 3, 4].map((i) => display("F02", i)).join(" · "));
  if (!list.length && !rows.length) return null;
  return (
    <View style={{ gap: 8, padding: 18 }}>
      {rows}
      {list.map((to) => (
        <Row key={to} to={to} />
      ))}
    </View>
  );
}
export function Screen({
  children,
  tabs,
  footer,
}: {
  children: ReactNode;
  tabs?: boolean;
  footer?: ReactNode;
}) {
  const { id, t } = useApp();
  return (
    <View style={{ flex: 1 }} testID={"screen-" + id}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: tabs ? 12 : 0 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {id === "W01" && (
          <Text style={[s.text, s.notice]}>
            {t(
              "Preview · Use sample details only",
              "नमुना · फक्त नमुना माहिती वापरा",
            )}
          </Text>
        )}
        {demo && id === "N01" && <Notices />}
        {children}
        {demo && <Additional />}
      </ScrollView>
      {footer}
      {tabs && <Tabs />}
    </View>
  );
}
export function HomeHeader() {
  const { en, t, v, set, go, directory, ledger } = useApp();
  return (
    <View style={s.header}>
      <Pressable
        accessibilityLabel={t("Menu", "मेनू")}
        onPress={() => go("D01")}
        onLongPress={demo ? directory : undefined}
        style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}
      >
        <Glyph name="brightness-7" color={colors.accent} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontFamily: en ? fontFamily.display : fontFamily.bold,
            fontSize: en ? 17 : 21,
            color: colors.text,
            flexShrink: 1,
          }}
        >
          {t("Namo Budha", "नमो बुद्ध")}
        </Text>
      </Pressable>
      <Pressable
        hitSlop={5}
        testID="language"
        onPress={() =>
          set({ lang: en ? "mr" : "en", "D02.radio": en ? "0" : "1" })
        }
      >
        <Text style={s.text}>{t("मराठी", "EN")}</Text>
      </Pressable>
      <Pressable
        onPress={() => go("L01")}
        style={[s.pill, { gap: 3, paddingHorizontal: 6 }]}
      >
        <Glyph name="place" size={14} />
        <Text style={[s.text, { fontSize: fontSize.px12 }]}>
          {!demo
            ? t("Village", "गाव")
            : [
                t("Nagpur", "नागपूर"),
                t("North", "उत्तर"),
                t("West", "पश्चिम"),
                t("Kamptee", "कामठी"),
              ][Number(v.area || 0)]}
        </Text>
        <Glyph name="expand-more" size={14} />
      </Pressable>
      <Pressable
        hitSlop={4}
        accessibilityLabel={t("Search", "शोधा")}
        onPress={() => go("S01")}
      >
        <Glyph name="search" size={20} />
      </Pressable>
      <Pressable
        accessibilityLabel={t("Notifications", "सूचना")}
        onPress={() => go("N01")}
        style={[s.pill, { width: 36, height: 36 }]}
      >
        <Glyph name="notifications-none" size={19} />
        {demo && (v.read !== "1" || ledger.notices.some((n) => !n.read)) && (
          <View
            style={{
              position: "absolute",
              right: 7,
              top: 6,
              width: 7,
              height: 7,
              borderRadius: 5,
              backgroundColor: colors.accent,
            }}
          />
        )}
      </Pressable>
    </View>
  );
}
export function StaffMenu() {
  const { title, go, id, t } = useApp();
  return (
    <View style={{ backgroundColor: colors.primary, padding: 16, gap: 12 }}>
      <Text
        style={{
          fontFamily: fontFamily.display,
          fontSize: fontSize.px22,
          color: colors.white,
        }}
      >
        Namo Budha · {t("Staff preview", "कर्मचारी नमुना")}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {(
          [
            "W02",
            "W03",
            "W04",
            "W05",
            "W06",
            "W07",
            "W08",
            "W09",
            "W01",
            "H01D",
          ] as Route[]
        ).map((r) => (
          <Pressable key={r} onPress={() => go(r)} style={{ padding: 10 }}>
            <Text
              style={{
                fontFamily: fontFamily.semibold,
                color: id === r ? colors.accent : colors.white,
              }}
            >
              {title(r)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
export function Calendar() {
  const { t, en, digits, v, ledger } = useApp();
  const [date, set] = useState(new Date(2027, 0, 17));
  const month = date.getMonth(),
    year = date.getFullYear();
  const start = new Date(year, month, 1).getDay(),
    end = new Date(year, month + 1, 0).getDate();
  const locale = en ? "en-IN" : "mr-IN";
  const filters = [v.filter0, v.filter1, v.filter2, v.filter3].filter(Boolean);
  const events = month === 0 && year === 2027 && date.getDate() === 17;
  return (
    <View style={{ padding: 18, gap: 14 }}>
      <View
        style={{
          borderRadius: 18,
          backgroundColor: colors.white,
          padding: 12,
          gap: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Pressable
            accessibilityLabel={t("Previous", "मागे")}
            hitSlop={10}
            onPress={() => set(new Date(year, month - 1, 1))}
          >
            <Glyph name="chevron-left" />
          </Pressable>
          <Text style={s.text}>
            {date.toLocaleDateString(locale, {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <Pressable
            accessibilityLabel={t("Next", "पुढे")}
            hitSlop={10}
            onPress={() => set(new Date(year, month + 1, 1))}
          >
            <Glyph name="chevron-right" />
          </Pressable>
        </View>
        <View style={{ flexDirection: "row" }}>
          {t("Sun Mon Tue Wed Thu Fri Sat", "रवि सोम मंगळ बुध गुरु शुक्र शनि")
            .split(" ")
            .map((s) => (
              <Text
                key={s}
                style={{
                  flex: 1,
                  fontFamily: fontFamily.semibold,
                  fontSize: fontSize.px12,
                  textAlign: "center",
                }}
              >
                {s}
              </Text>
            ))}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Array.from({ length: start + end }, (_, i) => {
            const day = i - start + 1,
              on = day === date.getDate();
            return (
              <Pressable
                key={i}
                disabled={day < 1}
                onPress={() => set(new Date(year, month, day))}
                style={{
                  width: "14.28%",
                  height: 42,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 32,
                  backgroundColor: on ? colors.primary : colors.white,
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.medium,
                    color: on ? colors.white : colors.text,
                  }}
                >
                  {day > 0 ? digits(day) : ""}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Row to="C02" />
      <Text style={s.text}>
        {date.toLocaleDateString(locale, { dateStyle: "full" })}
      </Text>
      {events &&
        filters.every((f) => ["0", "1", "3", "6", "9"].includes(f)) && (
          <Row to="E01">{t("9 AM · Dhamma talk", "स. ९ · धम्मदेसना")}</Row>
        )}
      {events && filters.every((f) => ["0", "2", "7", "10"].includes(f)) && (
        <Row to="T01">{t("5 PM · Discussion", "सायं. ५ · चर्चा")}</Row>
      )}
      <Entries day={date} />
      {!events &&
        !ledger.entries.some(
          (e) =>
            e.kind === "event" &&
            e.status === "approved" &&
            e.village === (v.village || "1") &&
            eventDate(e)?.toDateString() === date.toDateString(),
        ) && <Text>{t("No events", "कार्यक्रम नाहीत")}</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 9,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  text: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    color: colors.primary,
  },
  row: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pill: {
    backgroundColor: colors.white,
    borderRadius: 24,
    paddingVertical: 5,
    borderColor: colors.border,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  notice: {
    backgroundColor: colors.infoSurface,
    padding: 12,
    borderRadius: 14,
  },
});
