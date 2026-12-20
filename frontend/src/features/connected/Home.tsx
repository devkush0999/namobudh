import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { HomeHeader, Screen, Photo, Shade, Glyph } from "../../components";
import { useApp, type Route } from "../../model";
import { colors as c, fontFamily as font } from "../../theme";
import { ui } from "../../styles";
import { Card, Line, Link, Row, style, Page } from "./ui";
import { EventCard, type EventItem } from "./Events";
import { useResource } from "../../app/api/hooks";
export function Home() {
  const { t, v, go } = useApp();
  const events = useResource<EventItem[]>(
    v.villageId ? "villages/" + v.villageId + "/events" : undefined,
  );
  const tiles = [
    ["JP01", "self-improvement", t("Naam Jaap", "नामजप")],
    ["ED01", "menu-book", t("Education", "शिक्षण")],
    ["CM01", "groups", t("Community", "समुदाय")],
    ["BL01", "storefront", t("Business", "व्यवसाय")],
  ] as const;
  const event = events.data
    ?.filter((e) => e.status === "published")
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))[0];
  return (
    <Screen tabs>
      <View style={style.page}>
        <HomeHeader />
        <Pressable
          accessibilityRole="button"
          onPress={() => go("VG02")}
          style={[
            style.row,
            { padding: 13, borderRadius: 16, backgroundColor: c.accentSurface },
          ]}
        >
          <Glyph name="cottage" color={c.accentText} size={21} />
          <Text style={[style.text, { flex: 1, fontFamily: font.bold }]}>
            {v.villageName || t("Choose your village", "गाव निवडा")}
          </Text>
          <Glyph name="chevron-right" color={c.accentText} size={20} />
        </Pressable>
        <Pressable
          style={ui.s220}
          accessibilityRole="button"
          onPress={() => go("B01")}
        >
          <Photo
            index={1}
            label={t("Dr B. R. Ambedkar", "डॉ. बाबासाहेब आंबेडकर")}
            style={ui.s156}
          />
          <Shade />
          <View style={ui.s219}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.semibold, color: c.accent }}>
                {t("READ & REFLECT", "वाचा आणि विचार करा")}
              </Text>
              <Text style={[style.title, { color: c.white }]}>
                {t("Dr B. R. Ambedkar", "डॉ. बाबासाहेब आंबेडकर")}
              </Text>
            </View>
            <Glyph name="arrow-forward" color={c.white} size={22} />
          </View>
        </Pressable>
        <View style={style.row}>
          {tiles.map(([route, icon, title], i) => (
            <Pressable
              key={route}
              accessibilityRole="button"
              onPress={() => go(route)}
              style={[style.card, { width: "48%", flexGrow: 1 }]}
            >
              <View
                style={{
                  alignSelf: "flex-start",
                  padding: 9,
                  backgroundColor:
                    i % 3 === 0 ? c.accentSurface : c.infoSurface,
                  borderRadius: 14,
                }}
              >
                <Glyph name={icon} size={23} color={c.primary} />
              </View>
              <Text style={style.title}>{title}</Text>
            </Pressable>
          ))}
        </View>
        <Row>
          <Text style={[style.title, { flex: 1 }]}>
            {t("Village events", "गावातील कार्यक्रम")}
          </Text>
          <Link to="VE01" label={t("View all", "सर्व पाहा")} />
        </Row>
        {v.villageId && !events.data && !events.error ? (
          <ActivityIndicator color={c.primary} />
        ) : event ? (
          <EventCard event={event} />
        ) : (
          <Card>
            <Line>
              {events.error ||
                (v.villageId
                  ? t("No upcoming events yet.", "सध्या कार्यक्रम नाहीत.")
                  : t(
                      "Join a village to take part.",
                      "सहभागी होण्यासाठी गाव निवडा.",
                    ))}
            </Line>
            <Link to={v.villageId ? "VE04" : "VG02"} />
          </Card>
        )}
        <Row>
          <Link to="S01" label={t("Viharas", "विहार")} />
          <Link to="F01" />
          <Link to="BL05" label={t("Enquiries", "चौकशी")} />
        </Row>
      </View>
    </Screen>
  );
}
export function Menu() {
  const links: Route[] = [
    "VG02",
    "VE01",
    "CM01",
    "BL01",
    "BL05",
    "S01",
    "T03",
    "F01",
    "JP01",
    "B01",
    "ED01",
    "P01",
    "P02",
    "P03",
    "D03",
  ];
  return (
    <Page>
      {links.map((to) => (
        <Link key={to} to={to} />
      ))}
    </Page>
  );
}
