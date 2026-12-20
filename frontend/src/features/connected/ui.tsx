import { useState, type ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Screen, Glyph } from "../../components";
import { useApp, type Route } from "../../model";
import {
  colors as c,
  theme,
  fontFamily as font,
  spacing as gap,
  radius,
  control,
} from "../../theme";
import { useResource } from "../../app/api/hooks";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";
import { invalidate } from "../../app/api/slice";

export const style = StyleSheet.create({
  page: {
    padding: gap.large,
    gap: gap.medium,
    backgroundColor: c.canvas,
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: gap.small,
    flexWrap: "wrap",
  },
  card: {
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.card,
    padding: gap.large,
    gap: gap.medium,
  },
  title: { fontFamily: font.bold, fontSize: 20, color: c.primaryDark },
  text: { ...theme.text.body, color: c.text },
  small: { color: c.mutedText, fontSize: 14, fontFamily: font.medium },
  button: {
    minHeight: control.touchTarget,
    paddingHorizontal: gap.medium,
    paddingVertical: 9,
    borderRadius: radius.control,
    backgroundColor: c.infoSurface,
    justifyContent: "center",
    alignItems: "center",
  },
  field: {
    borderWidth: 1,
    borderColor: c.authBorder,
    borderRadius: radius.control,
    paddingHorizontal: gap.medium,
    paddingVertical: 9,
    minHeight: control.fieldHeight,
    fontFamily: font.regular,
    fontSize: 16,
    color: c.text,
    backgroundColor: c.authCanvas,
  },
  badge: {
    backgroundColor: c.accentSurface,
    borderRadius: radius.pill,
    paddingVertical: 3,
    paddingHorizontal: gap.medium,
    alignSelf: "flex-start",
    color: c.accentText,
    fontFamily: font.semibold,
  },
});
export function Page({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) {
  const m = useApp(),
    dispatch = useAppDispatch();
  const busy = useAppSelector((s) => s.remote.pending);
  return (
    <Screen tabs>
      <View style={style.page}>
        <View style={style.row}>
          <Pressable
            accessibilityLabel={m.t("Back", "मागे")}
            style={style.button}
            onPress={m.back}
          >
            <Glyph name="arrow-back" color={c.primary} size={20} />
          </Pressable>
          <Text accessibilityRole="header" style={[style.title, { flex: 1 }]}>
            {title || m.title(m.id)}
          </Text>
          <Pressable
            accessibilityLabel={m.t("Refresh", "पुन्हा लोड करा")}
            style={style.button}
            onPress={() => dispatch(invalidate())}
          >
            {busy ? (
              <ActivityIndicator color={c.primary} />
            ) : (
              <Glyph name="refresh" color={c.primary} size={20} />
            )}
          </Pressable>
        </View>
        {children}
      </View>
    </Screen>
  );
}
export function Card({
  children,
  title,
  meta,
}: {
  children?: ReactNode;
  title?: string;
  meta?: string;
}) {
  return (
    <View style={style.card}>
      {!!meta && <Text style={style.badge}>{meta}</Text>}
      {!!title && <Text style={style.title}>{title}</Text>}
      {children}
    </View>
  );
}
export function Line({ children }: { children: ReactNode }) {
  return (
    <Text selectable style={style.text}>
      {children}
    </Text>
  );
}
export function Row({ children }: { children: ReactNode }) {
  return <View style={style.row}>{children}</View>;
}
export function Button({
  label,
  onPress,
  primary = false,
  danger = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        style.button,
        primary && { backgroundColor: c.primary },
        danger && { backgroundColor: c.dangerSurface },
        { opacity: disabled ? 0.45 : pressed ? 0.72 : 1 },
      ]}
    >
      <Text
        style={{
          fontFamily: font.semibold,
          fontSize: 15,
          color: danger ? c.danger : primary ? c.white : c.primary,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Link({ to, label }: { to: Route; label?: string }) {
  const m = useApp();
  return <Button label={label || m.title(to)} onPress={() => m.go(to)} />;
}
export function Field({
  label,
  value,
  set,
  multi = false,
  secret = false,
  number = false,
}: {
  label: string;
  value: string;
  set: (value: string) => void;
  multi?: boolean;
  secret?: boolean;
  number?: boolean;
}) {
  return (
    <View>
      <Text style={style.small}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={[
          style.field,
          multi && { minHeight: 85, textAlignVertical: "top" },
        ]}
        maxLength={multi ? 2000 : secret ? 128 : 300}
        multiline={multi}
        value={value}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={number ? "numeric" : "default"}
        secureTextEntry={secret}
        onChangeText={set}
      />
    </View>
  );
}
export function Form({
  labels,
  submit,
  onSave,
  initial = {},
  secret = [],
  multi = [],
  busy = false,
}: {
  labels: Record<string, string>;
  submit: string;
  onSave: (values: Record<string, string>) => void;
  initial?: Record<string, string>;
  secret?: string[];
  multi?: string[];
  busy?: boolean;
}) {
  const [v, set] = useState(initial);
  return (
    <>
      {Object.entries(labels).map(([key, label]) => (
        <Field
          key={key}
          label={label}
          value={v[key] || ""}
          set={(text) => set((old) => ({ ...old, [key]: text }))}
          multi={multi.includes(key)}
          secret={secret.includes(key)}
        />
      ))}
      <Button
        primary
        disabled={busy}
        label={submit}
        onPress={() => onSave(v)}
      />
    </>
  );
}
export function Status({
  error,
  retry,
}: {
  error?: string;
  retry: () => void;
}) {
  const { t } = useApp();
  return error ? (
    <Card>
      <Line>{error}</Line>
      <Button label={t("Retry", "पुन्हा प्रयत्न करा")} onPress={retry} />
    </Card>
  ) : (
    <ActivityIndicator color={c.primary} />
  );
}
export function List<T extends { id: string }>({
  path,
  render,
  empty,
}: {
  path: string;
  render: (item: T) => ReactNode;
  empty?: string;
}) {
  return <Paged key={path} path={path} render={render} empty={empty} />;
}
function Paged<T extends { id: string }>({
  path,
  render,
  empty,
}: {
  path: string;
  render: (item: T) => ReactNode;
  empty?: string;
}) {
  const { t } = useApp();
  const [pages, setPages] = useState([""]);
  const cursor = pages[pages.length - 1];
  const q = useResource<T[]>(
    path +
      (cursor
        ? (path.includes("?") ? "&" : "?") +
          "after=" +
          encodeURIComponent(cursor)
        : ""),
  );
  return (
    <>
      {!q.data ? (
        <Status {...q} />
      ) : q.data.length ? (
        q.data.map((item) => <View key={item.id}>{render(item)}</View>)
      ) : (
        <Card>
          <Line>{empty || t("Nothing here yet.", "अद्याप नोंदी नाहीत.")}</Line>
        </Card>
      )}
      <Row>
        {pages.length > 1 && (
          <Button
            label={t("Previous", "मागील")}
            onPress={() => setPages(pages.slice(0, -1))}
          />
        )}
        {q.data?.length === 20 && (
          <Button
            label={t("Next", "पुढील")}
            onPress={() => setPages([...pages, q.data![19].id])}
          />
        )}
      </Row>
    </>
  );
}
export function VillageGate({ children }: { children: ReactNode }) {
  const { v, t } = useApp();
  return v.villageId ? (
    <>{children}</>
  ) : (
    <Card title={t("Choose your village first", "प्रथम गाव निवडा")}>
      <Link to="VG02" />
    </Card>
  );
}
export function useSearch() {
  const { t } = useApp();
  const [term, setTerm] = useState(""),
    [q, search] = useState("");
  return {
    q: encodeURIComponent(q),
    box: (
      <Card>
        <Field label={t("Search", "शोधा")} value={term} set={setTerm} />
        <Button
          label={t("Search", "शोधा")}
          onPress={() => search(term.trim())}
        />
      </Card>
    ),
  };
}
export function when(s: string) {
  return new Date(s).toLocaleString();
}
