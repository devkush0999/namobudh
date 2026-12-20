import { Image, View } from "react-native";
import * as Picker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { request, sessionId } from "../../app/api/client";
import { useResource, useCommand } from "../../app/api/hooks";
import { useApp } from "../../model";
import { Button, Status, Row, Line } from "./ui";
import { radius } from "../../theme";
type Ticket = {
  id: string;
  url: string;
  fields: Record<string, string>;
  max_bytes: number;
};
async function upload(submission?: string) {
  const actor = sessionId();
  const choice = await Picker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 1,
  });
  if (choice.canceled) return false;
  const { uri, width, height } = choice.assets[0];
  const edit = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > 1100)
    edit.resize(width > height ? { width: 1100 } : { height: 1100 });
  const image = await edit.renderAsync().finally(() => edit.release());
  try {
    const output = await image.saveAsync({
      format: SaveFormat.JPEG,
      compress: 0.74,
      base64: true,
    });
    if (actor !== sessionId()) return false;
    if (
      !output.base64 ||
      (output.base64.length * 3) / 4 -
        (output.base64.match(/=+$/)?.[0].length || 0) >
        524288
    )
      throw new Error("Choose a smaller picture.");
    const ticket = await request<Ticket>(
      "media/presign",
      "POST",
      submission
        ? { purpose: "submission", submission_id: submission }
        : { purpose: "avatar" },
    );
    if (
      !ticket.max_bytes ||
      output.base64.length > 4 * Math.ceil(ticket.max_bytes / 3)
    )
      throw new Error("Choose a smaller picture.");
    if (
      !/^https:\/\/api\.cloudinary\.com\/v1_1\/[\w-]+\/image\/upload$/.test(
        ticket.url,
      )
    )
      throw new Error("Invalid media provider.");
    const form = new FormData();
    for (const [name, value] of Object.entries(ticket.fields))
      form.append(name, value);
    form.append("file", "data:image/jpeg;base64," + output.base64);
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch(ticket.url, {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      if (!response.ok)
        throw new Error("Upload failed. Try a different picture.");
    } finally {
      clearTimeout(timer);
    }
    if (actor !== sessionId()) return false;
    await request("media/" + ticket.id + "/confirm", "POST");
    return true;
  } finally {
    image.release();
  }
}
export function AddPhoto({ submission }: { submission?: string }) {
  const { t, notify } = useApp(),
    { run, busy } = useCommand();
  return (
    <Button
      label={
        busy
          ? t("Uploading…", "अपलोड होत आहे…")
          : t("Choose photo", "फोटो निवडा")
      }
      disabled={busy}
      onPress={() =>
        void run(
          () => upload(submission),
          (ok) => {
            if (ok)
              notify(
                submission
                  ? t("Photo sent for review", "फोटो तपासणीसाठी पाठवला")
                  : t("Photo updated", "फोटो बदलला"),
              );
          },
        )
      }
    />
  );
}
export function PhotoView({
  id,
  owner,
  legacy = false,
}: {
  id: string;
  owner?: boolean;
  legacy?: boolean;
}) {
  const { t, confirm } = useApp(),
    { write } = useCommand();
  const q = useResource<{ url: string; jpeg_base64: string }>(
    legacy ? "photos/" + id : "media/" + id + "/download",
  );
  if (!q.data) return <Status {...q} />;
  return (
    <View style={{ gap: 8 }}>
      <Image
        accessibilityLabel={t("Photo", "फोटो")}
        style={{ width: "100%", height: 190, borderRadius: radius.control }}
        resizeMode="cover"
        source={{
          uri: legacy
            ? "data:image/jpeg;base64," + q.data.jpeg_base64
            : q.data.url,
          cache: "reload",
        }}
      />
      {owner && (
        <Button
          danger
          label={t("Delete photo", "फोटो हटवा")}
          onPress={() =>
            confirm(
              t("Delete this photo?", "हा फोटो हटवायचा?"),
              () => void write((legacy ? "photos/" : "media/") + id, "DELETE"),
            )
          }
        />
      )}
    </View>
  );
}
export function Gallery({
  id,
  owner,
  enabled = true,
  legacy = false,
}: {
  id: string;
  owner?: boolean;
  enabled?: boolean;
  legacy?: boolean;
}) {
  const { t } = useApp();
  const q = useResource<{ id: string; state: string }[]>(
    enabled ? "submissions/" + id + "/media" : undefined,
  );
  const old = useResource<{ id: string }[]>(
    legacy ? "listings/" + id + "/photos" : undefined,
  );
  return (
    <>
      {old.data?.map((a) => (
        <PhotoView key={a.id} id={a.id} owner={owner} legacy />
      ))}
      {q.data?.map((a) => (
        <View key={a.id}>
          {owner && a.state === "pending" && (
            <Line>{t("Pending review", "मंजुरी बाकी")}</Line>
          )}
          <PhotoView id={a.id} owner={owner} />
        </View>
      ))}
      {q.error && <Status {...q} />}
      {owner && (
        <Row>
          <AddPhoto submission={id} />
        </Row>
      )}
    </>
  );
}
