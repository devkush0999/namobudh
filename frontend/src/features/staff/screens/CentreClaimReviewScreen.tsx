import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Choice,
  StaffMenu,
} from "../../../components";
export default function CentreClaimReviewScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <View style={ui.s75}>
                <Action style={ui.centered} link={5} to="W03">
                  <Copy style={ui.s51} value={"Verification Queue"} />
                </Action>
                <Copy style={ui.s247} value={"/"} />
                <Copy style={ui.s247} value={"Claim Review"} />
              </View>
              <Copy
                style={ui.s663}
                value={"दीक्षाभूमी विहार समिती — Centre Claim Review"}
                heading
              />
            </View>
            <Copy style={ui.s92} value={"Nagpur District"} />
          </View>
          <View style={ui.s707}>
            <Glyph name="block" size={16} color={colors.accentText} />
            <View style={ui.shrink}>
              <Copy style={ui.s173} value={"Self-approval rejected:"} />
              <Copy
                style={ui.s173}
                value={
                  "Reviewers cannot approve claims submitted by their own identity or affiliated family committee. Applicant: Milind Kamble (+91 ••••• •7310) — Independent reviewer: Anjali Deshmukh."
                }
              />
            </View>
          </View>
          <View style={ui.s392}>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s709}>
                  <Copy
                    style={ui.s677}
                    value={"Independent Verification Checks"}
                    heading
                  />
                  <Choice style={ui.s708} index={0}>
                    <Field index={0} style={ui.s534} />
                    <View style={ui.compactText}>
                      <Copy
                        style={ui.titleSmall}
                        value={"1. Authority Evidence Confirmed"}
                      />
                      <Copy
                        style={ui.body}
                        value={
                          "Trust registration letter (DOC-••••-914) matches committee secretary Milind Kamble."
                        }
                      />
                    </View>
                  </Choice>
                  <Choice style={ui.s708} index={1}>
                    <Field index={1} style={ui.s534} />
                    <View style={ui.compactText}>
                      <Copy
                        style={ui.titleSmall}
                        value={"2. Physical Venue & Locality Confirmed"}
                      />
                      <Copy
                        style={ui.body}
                        value={
                          "दीक्षाभूमी, Laxminagar / South Ambazari Road, Nagpur verified against district registry."
                        }
                      />
                    </View>
                  </Choice>
                  <Choice style={ui.s708} index={2}>
                    <Field index={2} style={ui.s534} />
                    <View style={ui.compactText}>
                      <Copy
                        style={ui.titleSmall}
                        value={"3. Scope Confirmed"}
                      />
                      <Copy
                        style={ui.body}
                        value={
                          "Public धम्मदेसना notices & private memorial hall slot checks within Nagpur district."
                        }
                      />
                    </View>
                  </Choice>
                  <Choice style={ui.s708} index={3}>
                    <Field index={3} style={ui.s534} />
                    <View style={ui.compactText}>
                      <Copy
                        style={ui.titleSmall}
                        value={"4. Expiry Date Confirmed"}
                      />
                      <Copy
                        style={ui.body}
                        value={
                          "Authorization valid until 31 December 2027 (annual renewal required)."
                        }
                      />
                    </View>
                  </Choice>
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s711}>
                  <View style={ui.s665}>
                    <View style={ui.compactStack}>
                      <Copy
                        style={ui.s677}
                        value={"Separate Permission Grants"}
                        heading
                      />
                      <Copy
                        style={ui.body}
                        value={
                          "Organiser publishing and venue verification are reviewed and granted independently."
                        }
                      />
                    </View>
                    <Choice style={ui.s710} index={4}>
                      <View style={ui.compactText}>
                        <Copy
                          style={ui.titleSmall}
                          value={"Organiser Publishing Permission"}
                        />
                        <Copy
                          style={ui.body}
                          value={"Publish public धम्मदेसना & festival notices."}
                        />
                      </View>
                      <Field index={4} style={ui.s534} />
                    </Choice>
                    <Choice style={ui.s710} index={5}>
                      <View style={ui.compactText}>
                        <Copy
                          style={ui.titleSmall}
                          value={"Venue Verification Permission"}
                        />
                        <Copy
                          style={ui.body}
                          value={
                            "Verify private स्मृती सभा hall bookings (no public promo)."
                          }
                        />
                      </View>
                      <Field index={5} style={ui.s534} />
                    </Choice>
                  </View>
                  <View style={ui.s94}>
                    <Action style={ui.s610} link={6} to="W03">
                      <Copy
                        style={ui.flexOnPrimary}
                        value={"Approve Selected Permissions"}
                      />
                    </Action>
                    <Action style={ui.s627} link={7} to="W03">
                      <Copy
                        style={ui.s313}
                        value={"Reject Claim with Reason"}
                      />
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
