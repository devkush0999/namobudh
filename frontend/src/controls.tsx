import { control, colors, fontFamily, fontSize, lineHeight } from "./theme";
import { readPhoto, storePhoto } from "./media";
import { alerts } from "./reminders";
import {
  useEffect,
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type TextStyle,
  type ViewStyle,
  type ImageStyle,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { photos } from "./art";
import { fields, latin, useApp, type Route } from "./model";
import { active, follow, press, selected } from "./actions";
import { copy, visible } from "./content";
const Selection = createContext<boolean | undefined>(undefined);
const InChoice = createContext(false);
type Children = { children?: ReactNode };
export function Copy({
  style,
  value,
  heading,
  reading,
  name,
}: {
  style: TextStyle;
  value: string;
  heading?: boolean;
  reading?: boolean;
  name?: string;
}) {
  const m = useApp(),
    on = useContext(Selection);
  const size = [fontSize.px18, fontSize.px22, fontSize.px28][
    Number(m.v.size ?? 1)
  ];
  const text = copy(m, value, name);
  return (
    <Text
      accessibilityRole={heading ? "header" : undefined}
      style={[
        {
          fontFamily: fontFamily.regular,
          fontSize: fontSize.px14,
          lineHeight: lineHeight.px21,
          color: colors.text,
          flexShrink: 1,
        },
        style,
        style.fontFamily === fontFamily.display &&
          !m.en && { fontFamily: fontFamily.bold },
        on !== undefined && { color: on ? colors.white : colors.primary },
        reading && {
          fontSize: m.v.font === "2" ? fontSize.px21 : fontSize.px16,
          lineHeight: m.v.wide === "1" ? lineHeight.px38 : lineHeight.px29,
        },
        name === "chant" && {
          fontFamily: fontFamily.semibold,
          fontSize: size,
          lineHeight: size * 1.5,
        },
      ]}
    >
      {text}
    </Text>
  );
}
export function Glyph({
  name,
  size = 22,
  color = colors.primary,
}: {
  name: keyof typeof MaterialIcons.glyphMap;
  size?: number;
  color?: string;
}) {
  const on = useContext(Selection);
  if (
    on !== undefined &&
    ["radio-button-checked", "radio-button-unchecked", "check-circle"].includes(
      name,
    )
  )
    name = on ? "radio-button-checked" : "radio-button-unchecked";
  return (
    <MaterialIcons
      name={name}
      size={size}
      color={on ? colors.white : color}
      accessible={false}
    />
  );
}
export function Shade() {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={[colors.transparent, colors.heroScrim, colors.primary]}
      style={StyleSheet.absoluteFill}
    />
  );
}
async function selectPhoto(m: ReturnType<typeof useApp>, key: string) {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled) {
      const a = result.assets[0];
      m.set({ [key]: await storePhoto(a.uri, a.width, a.height) });
    }
  } catch {
    m.notify(m.t("Unable to select image", "चित्र निवडता आले नाही"));
  }
}
export function ChangePhoto({ index }: { index: number }) {
  const m = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={() =>
        selectPhoto(
          m,
          m.id === "VE04" ? "photoevent" + index : "photoservice" + index,
        )
      }
    >
      <Text
        style={{
          color: colors.primary,
          fontFamily: fontFamily.semibold,
          fontSize: fontSize.px13,
        }}
      >
        {m.t("Change", "बदला")}
      </Text>
    </Pressable>
  );
}
function usePhoto(key?: string) {
  const [uri, set] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    set(null);
    if (key)
      readPhoto(key)
        .then((x) => {
          if (live) set(x);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, [key]);
  return uri;
}
export function StoredPhoto({
  source,
  label,
}: {
  source: string;
  label: string;
}) {
  const uri = usePhoto(source);
  return uri ? (
    <Image
      source={{ uri }}
      accessibilityLabel={label}
      style={{ height: 110, borderRadius: 12, flex: 1 }}
    />
  ) : null;
}
export function Photo({
  style,
  index,
  label,
}: {
  style: ImageStyle;
  index: number;
  label: string;
}) {
  const m = useApp();
  const key =
    "photo" +
    (m.id.startsWith("VE")
      ? "event"
      : m.id === "BL02"
        ? "service"
        : "business") +
    index;
  const picker = ["VB04", "VE04", "BL02"].includes(m.id);
  const uri = usePhoto(
    picker || ["VE05", "VB06"].includes(m.id) ? m.v[key] : undefined,
  );
  if (m.id === "T01" && m.v.vihara) index = [8, 10, 13, 14][Number(m.v.vihara)];
  const picture = (
    <Image
      source={uri ? { uri } : photos[index]}
      accessibilityLabel={m.tr(label)}
      style={
        picker
          ? { width: "100%", height: "100%", borderRadius: style.borderRadius }
          : style
      }
      resizeMode="cover"
    />
  );
  if (!picker) return picture;
  return (
    <Pressable
      accessibilityLabel={m.t("Change photo", "छायाचित्र बदला")}
      style={style as ViewStyle}
      onPress={() => selectPhoto(m, key)}
    >
      {picture}
    </Pressable>
  );
}
export function Action({
  style,
  index,
  link,
  to,
  label,
  children,
}: Children & {
  style?: ViewStyle;
  index?: number;
  link?: number;
  to?: Route | `https:${string}`;
  label?: string;
}) {
  const m = useApp(),
    i = index ?? -1;
  const on = selected(m, i),
    marked = active(m, i);
  const disabled = m.id === "F05" && index === 0 && m.v.hall !== "approved";
  function handle() {
    if (m.id === "F05" && index === 0) m.go("E05", { shared: "F06" });
    else if (to) follow(m, to, link ?? -1);
    else press(m, i);
  }
  return (
    <Pressable
      testID={index === undefined ? "link-" + link : "action-" + index}
      accessibilityRole="button"
      accessibilityLabel={label ? m.tr(label) : undefined}
      accessibilityState={{ disabled, selected: on ?? marked }}
      disabled={disabled}
      hitSlop={3}
      onPress={handle}
      style={({ pressed }) => [
        style,
        on !== undefined && {
          backgroundColor: on ? colors.primary : colors.white,
          borderWidth: 1,
          borderColor: on ? colors.primary : colors.strongBorder,
        },
        marked && { borderColor: colors.accent, borderWidth: 2 },
        pressed && { opacity: control.pressedOpacity },
        disabled && { opacity: control.disabledOpacity },
      ]}
    >
      <Selection.Provider value={on}>
        {children}
        {marked && (
          <Glyph name="check-circle" size={16} color={colors.accent} />
        )}
      </Selection.Provider>
    </Pressable>
  );
}
export function ServiceEditor() {
  const { v, set, t } = useApp();
  return (
    <TextInput
      style={{
        borderWidth: 1,
        borderColor: colors.strongBorder,
        padding: 12,
        borderRadius: 12,
        fontFamily: fontFamily.medium,
        color: colors.primary,
      }}
      placeholder={t("Service name", "सेवेचे नाव")}
      placeholderTextColor={colors.mutedText}
      value={v.serviceDraft || ""}
      onChangeText={(serviceDraft) => set({ serviceDraft })}
    />
  );
}
export function Toggle({
  index,
  initial,
  label,
}: {
  index: number;
  initial: boolean;
  label: string;
}) {
  const m = useApp(),
    key = m.id + ".switch" + index;
  return (
    <Switch
      accessibilityLabel={m.tr(label)}
      trackColor={{ true: colors.primary, false: colors.strongBorder }}
      value={(m.v[key] ?? String(initial)) === "true"}
      onValueChange={(on) =>
        key === "JP05.switch0"
          ? alerts(m, key, String(on))
          : m.set({ [key]: String(on) })
      }
    />
  );
}
function check(m: ReturnType<typeof useApp>, index: number) {
  const f = fields[m.id][index];
  if (m.id === "P02")
    return alerts(
      m,
      index === 0 ? "P02.0" : "P02.1",
      String(m.value(m.id, index) !== "true"),
    );
  if (m.id === "VE03")
    return alerts(
      m,
      (["eventAlert0", "eventAlert1", "eventAlert2"] as const)[
        Number(m.v.event || 0)
      ],
      String(m.value(m.id, index) !== "true"),
    );
  if (m.id === "VB05" && index === 5)
    return m.notify(
      m.t("Business phone sharing is disabled", "व्यवसाय क्रमांक दाखवणे बंद आहे"),
    );
  if (f.type === "radio") m.set({ [m.id + ".radio"]: String(index) });
  else m.set({ [m.id + "." + f.key]: String(m.value(m.id, index) !== "true") });
}
export function Choice({
  index,
  style,
  children,
}: Children & { index: number; style?: ViewStyle }) {
  const m = useApp(),
    on = m.value(m.id, index) === "true",
    radio = fields[m.id][index].type === "radio";
  return (
    <Pressable
      accessibilityRole={radio ? "radio" : "checkbox"}
      accessibilityState={{ checked: on }}
      onPress={() => check(m, index)}
      style={[
        style,
        radio && {
          backgroundColor: on ? colors.infoSurface : colors.white,
          borderColor: on ? colors.primary : colors.border,
        },
      ]}
    >
      <InChoice.Provider value={true}>{children}</InChoice.Provider>
    </Pressable>
  );
}
export function Field({ index, style }: { index: number; style: TextStyle }) {
  const m = useApp(),
    f = fields[m.id][index],
    key = m.id + "." + f.key;
  const [open, show] = useState(false),
    nested = useContext(InChoice);
  const value =
      m.id === "BL04" && index === 0 && m.v.provider && m.v.provider !== "0"
        ? [
            "",
            m.t("Home wiring", "घरगुती वायरिंग"),
            m.t("Career guidance", "करिअर मार्गदर्शन"),
            m.display("VB04", 2),
          ][Number(m.v.provider)]
        : m.value(m.id, index),
    on = value === "true",
    label = m.tr(f.label || f.placeholder || f.key);
  const update = (x: string) => m.set({ [key]: x });
  if (f.type === "radio" || f.type === "checkbox") {
    const icon = (
      <Glyph
        name={
          f.type === "radio"
            ? on
              ? "radio-button-checked"
              : "radio-button-unchecked"
            : on
              ? "check-box"
              : "check-box-outline-blank"
        }
        color={on ? colors.primary : colors.mutedText}
        size={22}
      />
    );
    return nested ? (
      icon
    ) : (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole={f.type}
        accessibilityState={{ checked: on }}
        hitSlop={8}
        onPress={() => check(m, index)}
      >
        {icon}
      </Pressable>
    );
  }
  if (f.type === "select")
    return (
      <>
        <Pressable
          onPress={() => show(true)}
          accessibilityLabel={label}
          style={[
            style as ViewStyle,
            {
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            },
          ]}
        >
          <Text
            style={{
              fontFamily: fontFamily.medium,
              color: colors.primary,
              flexShrink: 1,
            }}
          >
            {m.display(m.id, index)}
          </Text>
          <Glyph name="expand-more" />
        </Pressable>
        <Modal transparent visible={open} onRequestClose={() => show(false)}>
          <Pressable
            style={{
              flex: 1,
              backgroundColor: colors.primaryScrim,
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => show(false)}
          >
            <View
              style={{
                width: "88%",
                maxWidth: 420,
                maxHeight: "80%",
                borderRadius: 20,
                backgroundColor: colors.white,
                padding: 18,
              }}
            >
              <ScrollView>
                {f.options.map((s, i) => (
                  <Pressable
                    key={i}
                    onPress={() => {
                      update(String(i));
                      show(false);
                    }}
                    style={{
                      padding: 14,
                      backgroundColor:
                        i === Number(value) ? colors.infoSurface : colors.white,
                    }}
                  >
                    <Text style={{ fontFamily: fontFamily.semibold }}>
                      {m.tr(s)}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </Pressable>
        </Modal>
      </>
    );
  const numeric =
    ["number", "tel"].includes(f.type) || m.id === "A02" || f.key === "evCap";
  return (
    <TextInput
      testID={"field-" + index}
      value={value}
      onChangeText={(s) => update(numeric ? latin(s).replace(/\D/g, "") : s)}
      accessibilityLabel={label}
      placeholder={m.tr(f.placeholder || "")}
      placeholderTextColor={colors.placeholder}
      editable={!f.readOnly}
      maxLength={f.limit ?? 1000}
      secureTextEntry={f.type === "password"}
      autoCapitalize={f.type === "email" ? "none" : "sentences"}
      keyboardType={
        numeric
          ? "number-pad"
          : f.type === "email"
            ? "email-address"
            : "default"
      }
      selectTextOnFocus={m.id === "A02"}
      multiline={f.type === "textarea"}
      onSubmitEditing={() => {
        if (m.id.startsWith("H"))
          m.go("S01", { "S01.search-results-input": value });
      }}
      style={[
        {
          padding: 8,
          fontFamily: fontFamily.regular,
          color: colors.text,
          fontSize: fontSize.px15,
          minHeight: 40,
          flexShrink: 1,
        },
        style,
        f.type === "textarea" && { minHeight: 90, textAlignVertical: "top" },
        f.type === "search" && { flexGrow: 1 },
      ]}
    />
  );
}
export function Slot({
  name,
  search,
  children,
}: Children & { name: string; search?: string }) {
  const m = useApp();
  return visible(m, name, search) ? <>{children}</> : null;
}
