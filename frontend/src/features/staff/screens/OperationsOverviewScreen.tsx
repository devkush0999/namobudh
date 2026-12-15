import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, StaffMenu } from "../../../components";
export default function OperationsOverviewScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Operations Overview"} heading />
              <View>
                <Copy
                  style={ui.body}
                  value={
                    "Showing live counts and incoming centre suggestions strictly for your assigned district:"
                  }
                />
                <Copy style={ui.s149} value={"Nagpur, Maharashtra"} />
                <Copy style={ui.body} value={"."} />
              </View>
            </View>
            <View style={ui.headerGroup}>
              <View style={ui.s383}>
                <Glyph
                  name="location-on"
                  size={14}
                  color={colors.successText}
                />
                <Copy style={ui.s190} value={"Assigned: Nagpur Only"} />
              </View>
              <Copy style={ui.s669} value={"Live Ledger • No Sample Metrics"} />
            </View>
          </View>
          <View style={ui.s392}>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Pending Centre Claims"} />
                  <Copy style={ui.s672} value={"4"} />
                  <Copy style={ui.s66} value={"Nagpur district only"} />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Incoming Suggestions"} />
                  <Copy style={ui.s674} value={"3"} />
                  <Copy style={ui.s66} value={"Requires staff follow-up"} />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy
                    style={ui.caption}
                    value={"Trust & Safety Escalations"}
                  />
                  <Copy style={ui.s675} value={"2"} />
                  <Copy style={ui.s66} value={"Active review required"} />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Verified Nagpur Centres"} />
                  <Copy style={ui.s676} value={"28"} />
                  <Copy
                    style={ui.s66}
                    value={"Unassigned districts excluded"}
                  />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s160}>
            <View style={ui.s679}>
              <View style={ui.compactText}>
                <Copy
                  style={ui.s677}
                  value={"Incoming Missing Centre Suggestions (Nagpur)"}
                  heading
                />
                <Copy
                  style={ui.body}
                  value={
                    "Submitted by devotees; must be verified before publishing or claim approval."
                  }
                />
              </View>
              <Action style={ui.s678} link={5} to="W03">
                <Copy style={ui.s60} value={"Open Full Queue"} />
              </Action>
            </View>
            <View style={ui.s690}>
              <View style={ui.s509}>
                <View style={ui.s687}>
                  <Copy style={ui.s681} value={"बुद्ध विहार, कमाल चौक"} />
                  <Copy style={ui.s682} value={"Kamal Chowk, Nagpur"} />
                  <Copy style={ui.s682} value={"14 Dec 2026 • 09:12 IST"} />
                  <View style={ui.s685}>
                    <Copy style={ui.s684} value={"Follow-up Needed"} />
                  </View>
                  <View style={ui.s685}>
                    <Action style={ui.s196} link={6} to="W03">
                      <Copy style={ui.s686} value={"Review in Queue"} />
                    </Action>
                  </View>
                </View>
                <View style={ui.s687}>
                  <Copy style={ui.s681} value={"समता बुद्ध विहार, अजनी"} />
                  <Copy style={ui.s682} value={"Ajni, Nagpur"} />
                  <Copy style={ui.s682} value={"13 Dec 2026 • 18:40 IST"} />
                  <View style={ui.s685}>
                    <Copy style={ui.s684} value={"Follow-up Needed"} />
                  </View>
                  <View style={ui.s685}>
                    <Action style={ui.s196} link={7} to="W03">
                      <Copy style={ui.s686} value={"Review in Queue"} />
                    </Action>
                  </View>
                </View>
                <View style={ui.s687}>
                  <Copy style={ui.s681} value={"तथागत धम्म केंद्र, हिंगणा"} />
                  <Copy style={ui.s682} value={"Hingna, Nagpur"} />
                  <Copy style={ui.s682} value={"12 Dec 2026 • 14:25 IST"} />
                  <View style={ui.s685}>
                    <Copy style={ui.s689} value={"Locality Checked"} />
                  </View>
                  <View style={ui.s685}>
                    <Action style={ui.s196} link={8} to="W03">
                      <Copy style={ui.s686} value={"Review in Queue"} />
                    </Action>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
