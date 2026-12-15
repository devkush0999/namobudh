import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Slot,
  StaffMenu,
} from "../../../components";
export default function TrustAndSafetyScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Trust & Safety"} heading />
              <Copy
                style={ui.body}
                value={
                  "Manage committee freezes, restorations, and unreliable notice holds across Nagpur."
                }
              />
            </View>
            <Copy style={ui.s92} value={"No Private Guest Details Shown"} />
          </View>
          <View style={ui.s614}>
            <Glyph name="visibility-off" size={16} color={colors.primaryDark} />
            <View style={ui.shrink}>
              <Copy style={ui.s112} value={"Privacy Guardrail:"} />
              <Copy
                style={ui.s112}
                value={
                  "Private family memorial guest lists, RSVPs, and personal attendee contacts are strictly redacted from staff Trust & Safety views."
                }
              />
            </View>
          </View>
          <View style={ui.s392}>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s717}>
                  <View style={ui.s713}>
                    <Copy
                      style={ui.s712}
                      value={"Escalated Trust & Notice Cases"}
                      heading
                    />
                    <Copy style={ui.s67} value={"Nagpur District"} />
                  </View>
                  <View style={ui.s690}>
                    <View style={ui.s509}>
                      <View style={ui.s716}>
                        <View style={ui.s685}>
                          <Copy
                            style={ui.s680}
                            value={"इंदोरा बुद्ध विहार (अनाधिकृत दावा)"}
                          />
                          <Copy
                            style={ui.s483}
                            value={
                              "Indora, Nagpur • Escalated from committee inbox"
                            }
                          />
                        </View>
                        <Copy
                          style={ui.s682}
                          value={"Parallel hall claim & conflicting schedule"}
                        />
                        <View style={ui.s685}>
                          <Copy style={ui.s715} value={"Under Review"} />
                        </View>
                      </View>
                      <View style={ui.s687}>
                        <View style={ui.s685}>
                          <Copy style={ui.s680} value={"कामठी धम्म सभा सूचना"} />
                          <Copy
                            style={ui.s483}
                            value={
                              "Kamptee, Nagpur • Unconfirmed speaker notice"
                            }
                          />
                        </View>
                        <Copy
                          style={ui.s682}
                          value={"Unreliable time & entry wording"}
                        />
                        <View style={ui.s685}>
                          <Copy style={ui.s684} value={"Notice Withheld"} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s709}>
                  <View style={ui.compactStack}>
                    <Copy
                      style={ui.s677}
                      value={"Account & Notice Action"}
                      heading
                    />
                    <Copy
                      style={ui.body}
                      value={"Selected: इंदोरा समन्वय मंडळ (Indora, Nagpur)"}
                    />
                  </View>
                  <View style={ui.s718}>
                    <Copy style={ui.s67} value={"Recorded Acting Staff"} />
                    <Copy style={ui.s121} value={"Anjali Deshmukh"} />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy
                      style={ui.s318}
                      value={"Mandatory Reason (Audit Log)"}
                    />
                    <Field index={0} style={ui.s529} />
                  </View>
                  <View style={ui.stack}>
                    <Action style={ui.s610} index={0}>
                      <Copy
                        style={ui.s109}
                        value={"Withhold Unreliable Notice"}
                      />
                    </Action>
                    <Action style={ui.s627} index={1}>
                      <Copy
                        style={ui.s421}
                        value={"Freeze Committee Account"}
                      />
                    </Action>
                    <Action style={ui.s627} index={2}>
                      <Copy style={ui.s60} value={"Restore Account Access"} />
                    </Action>
                  </View>
                  <Slot name="safetyFeedback">
                    <Copy
                      style={ui.s243}
                      value={
                        "Action recorded with actor Anjali Deshmukh and reason."
                      }
                      name="safetyFeedback"
                    />
                  </Slot>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
