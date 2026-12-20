import { useState, useEffect } from "react";
import { Linking } from "react-native";
import { useApp } from "../../model";
import { useResource } from "../../app/api/hooks";
import { Button, Card, Line, Link, List, Page, Row, Status } from "./ui";
type Question = {
  id: string;
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string;
};
type Lesson = {
  id: string;
  locale: string;
  title: string;
  kind: string;
  body: string;
  revision: number;
  withdrawn: boolean;
  source: string;
  questions: Question[] | null;
};
function Reading({ item: x }: { item: Lesson }) {
  const { t, v, set } = useApp();
  const [expanded, open] = useState(false);
  const bookmark = "bookmark." + x.id;
  useEffect(() => {
    if (x.withdrawn && v[bookmark]) set({ [bookmark]: "" });
  }, [x.withdrawn, bookmark, v[bookmark]]);
  if (x.withdrawn) return null;
  return (
    <Card meta={x.kind} title={x.title}>
      <Row>
        <Button
          primary
          label={expanded ? t("Close", "बंद करा") : t("Read", "वाचा")}
          onPress={() => open(!expanded)}
        />
        <Button
          label={v[bookmark] ? t("Unsave", "काढा") : t("Save", "जतन करा")}
          onPress={() => {
            const cache = { item: x, at: Date.now() };
            const data = JSON.stringify(cache);
            // Keep a bounded offline copy of public study material only.
            const canCache =
              [
                "lesson",
                "quiz",
                "guide",
                "babasaheb",
                "practice",
                "vandana",
              ].includes(x.kind) &&
              data.length < 30000 &&
              Object.keys(v).filter(
                (k) => k.startsWith("bookmark.") && v[k].length > 1,
              ).length < 10;
            set({ [bookmark]: v[bookmark] ? "" : canCache ? data : "1" });
          }}
        />
      </Row>
      {expanded && (
        <>
          <Line>{x.body}</Line>
          {x.questions?.map((q) => {
            const key = "quiz." + x.id + "." + x.revision + "." + q.id;
            return (
              <Card key={q.id} title={q.prompt}>
                {q.options.map((answer, i) => (
                  <Button
                    label={answer}
                    primary={v[key] === String(i)}
                    key={answer}
                    onPress={() => set({ [key]: String(i) })}
                  />
                ))}
                {v[key] !== undefined && (
                  <Line>
                    {Number(v[key]) === q.correct_index
                      ? "✓ "
                      : t("Try again · ", "पुन्हा प्रयत्न करा · ")}
                    {q.explanation}
                  </Line>
                )}
              </Card>
            );
          })}
          {x.source?.startsWith("https://") && (
            <Button
              label={t("Original source", "मूळ स्रोत")}
              onPress={() => void Linking.openURL(x.source).catch(() => {})}
            />
          )}
        </>
      )}
    </Card>
  );
}
function SavedReading({ id }: { id: string }) {
  const { en, t, set, v } = useApp();
  const key = "bookmark." + id;
  const q = useResource<Lesson>("content/" + id);
  const raw = v[key];
  const cached = readCopy(raw, id);
  const current = q.data;
  useEffect(() => {
    if (!raw) return;
    if (current?.withdrawn || q.status === 404) {
      set({ [key]: "" });
      return;
    }
    if (raw === "1") return;
    if (current && (!cached || current.revision !== cached.revision)) {
      const data = JSON.stringify({ item: current, at: Date.now() });
      set({ [key]: data.length < 30000 ? data : "1" });
    } else if (!cached && !current) set({ [key]: "1" });
  }, [current, q.status, raw]);
  const item = current || (q.status === 0 ? cached : undefined);
  if (!item) return <Status {...q} />;
  if (item.withdrawn || item.locale !== (en ? "en" : "mr")) return null;
  return (
    <>
      {!current && <Line>{t("Offline copy", "ऑफलाइन प्रत")}</Line>}
      <Reading item={item} />
    </>
  );
}
function readCopy(s: string | undefined, id: string): Lesson | undefined {
  if (!s || s === "1") return;
  try {
    const { item, at } = JSON.parse(s);
    const age = Date.now() - at;
    if (item?.id === id && age >= 0 && age < 86400000) return item;
  } catch {
    return;
  }
}
function SavedList() {
  const { v, t } = useApp();
  const [limit, more] = useState(5);
  const ids = Object.keys(v)
    .filter((k) => k.startsWith("bookmark.") && v[k])
    .map((k) => k.slice(9));
  return (
    <>
      {!ids.length && (
        <Line>{t("No saved readings yet", "जतन केलेले वाचन नाही")}</Line>
      )}
      {ids.slice(0, limit).map((id) => (
        <SavedReading key={id} id={id} />
      ))}
      {ids.length > limit && (
        <Button label={t("More", "अधिक")} onPress={() => more(limit + 5)} />
      )}
    </>
  );
}
export function Learning() {
  const { t, en, id } = useApp();
  const [kind, filter] = useState(
    id === "B01" ? "babasaheb" : id === "B03" ? "" : "lesson",
  );
  const kinds: Record<string, string> = {
    lesson: t("Lessons", "धडे"),
    quiz: t("Quiz", "प्रश्नमंजुषा"),
    scholarship: t("Scholarships", "शिष्यवृत्ती"),
    babasaheb: t("Babasaheb", "बाबासाहेब"),
    guide: t("Reading guides", "वाचन मार्गदर्शक"),
    article: t("Articles", "लेख"),
    practice: t("Practice", "साधना"),
    vandana: t("Vandana", "वंदना"),
  };
  return (
    <Page>
      <Row>
        {Object.keys(kinds).map((k) => (
          <Button
            label={kinds[k]}
            key={k}
            primary={kind === k}
            onPress={() => filter(k)}
          />
        ))}
        <Button
          label={t("Saved", "जतन केलेले")}
          primary={!kind}
          onPress={() => filter("")}
        />
      </Row>
      {!kind && (
        <Line>
          {t(
            "Saved readings in your current language",
            "निवडलेल्या भाषेतील जतन केलेले वाचन",
          )}
        </Line>
      )}
      {!kind ? (
        <SavedList />
      ) : (
        <List<Lesson>
          path={"content?locale=" + (en ? "en" : "mr") + "&kind=" + kind}
          render={(x) => <Reading item={x} />}
        />
      )}
      <Link to="JP01" />
    </Page>
  );
}
