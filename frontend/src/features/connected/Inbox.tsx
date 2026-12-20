import { useApp } from "../../model";
import { useCommand } from "../../app/api/hooks";
import { Button, Card, Link, List, Page, Row, when } from "./ui";
type Notice = {
  id: string;
  kind: string;
  created_at: string;
  read_at: string | null;
  resource_id: string;
  summary_count?: number;
};
export function Inbox() {
  const { t, go } = useApp(),
    { write } = useCommand();
  return (
    <Page>
      <Row>
        <Link to="P02" />
        <Button
          label={t("Mark all read", "सर्व वाचले")}
          onPress={() => void write("notifications/read", "PUT")}
        />
      </Row>
      <List<Notice>
        path="notifications"
        render={(x) => (
          <Card
            meta={when(x.created_at)}
            title={
              (x.read_at ? "" : "● ") +
              x.kind.replaceAll("_", " ") +
              (x.summary_count ? " · " + x.summary_count : "")
            }
          >
            <Button
              label={t("Open", "उघडा")}
              onPress={() => {
                if (!x.read_at)
                  void write(
                    "notifications/" + x.id + "/read",
                    "PUT",
                    undefined,
                    () => {},
                  );
                if (x.kind.startsWith("event_"))
                  go("VE02", { eventId: x.resource_id });
                else if (x.kind.startsWith("enquiry_")) go("BL05");
                else if (x.kind === "support_answer") go("D03");
                else if (x.kind === "centre_week")
                  go("T01", { centreId: x.resource_id });
                else if (x.kind === "reply") go("CM01");
                else go("VE06");
              }}
            />
          </Card>
        )}
      />
    </Page>
  );
}
