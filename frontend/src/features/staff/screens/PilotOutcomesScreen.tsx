import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Glyph, StaffMenu } from "../../../components";
export default function PilotOutcomesScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy
                style={ui.s663}
                value={"Pilot Outcomes — Nagpur District"}
                heading
              />
              <Copy
                style={ui.body}
                value={
                  "Measurement of paired deadlines, repeat family & committee use, eligibility failures, and missing observations."
                }
              />
            </View>
            <Copy style={ui.s422} value={"Groups < 5 Suppressed"} />
          </View>
          <View style={ui.s614}>
            <Glyph name="lock" size={16} color={colors.primaryDark} />
            <View style={ui.shrink}>
              <Copy style={ui.s112} value={"Small-Group Privacy Rule:"} />
              <Copy
                style={ui.s112}
                value={
                  "Any shared cohort or locality subgroup with fewer than 5 observations is suppressed to prevent household re-identification."
                }
              />
            </View>
          </View>
          <View style={ui.s392}>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Paired Deadlines Met"} />
                  <Copy style={ui.s676} value={"92%"} />
                  <Copy
                    style={ui.s66}
                    value={"24 of 26 notice updates on time"}
                  />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Repeat Use (2+ Events)"} />
                  <Copy style={ui.s672} value={"68%"} />
                  <Copy style={ui.s66} value={"Active Nagpur households"} />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Eligibility Failures"} />
                  <Copy style={ui.s675} value={"11"} />
                  <Copy
                    style={ui.s66}
                    value={"Blocked claims & expired roles"}
                  />
                </View>
              </View>
            </View>
            <View style={ui.s671}>
              <View style={{ flex: 1 }}>
                <View style={ui.s673}>
                  <Copy style={ui.caption} value={"Missing Observations"} />
                  <Copy style={ui.s674} value={"4"} />
                  <Copy style={ui.s66} value={"Pending post-event logs"} />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s160}>
            <View style={ui.s713}>
              <Copy
                style={ui.s712}
                value={"Nagpur Locality Cohort Breakdown"}
                heading
              />
              <Copy
                style={ui.s67}
                value={"Reporting Window: Dec 2026 – Jan 2027"}
              />
            </View>
            <View style={ui.s690}>
              <View style={ui.s509}>
                <View style={ui.s687}>
                  <Copy
                    style={ui.s681}
                    value={"दीक्षाभूमी व लक्ष्मीनगर (n = 42)"}
                  />
                  <Copy style={ui.s734} value={"95%"} />
                  <Copy style={ui.s697} value={"74%"} />
                  <Copy style={ui.s697} value={"3"} />
                  <Copy style={ui.s682} value={"1"} />
                </View>
                <View style={ui.s687}>
                  <Copy style={ui.s681} value={"इंदोरा व कमाल चौक (n = 29)"} />
                  <Copy style={ui.s697} value={"89%"} />
                  <Copy style={ui.s697} value={"62%"} />
                  <Copy style={ui.s729} value={"6"} />
                  <Copy style={ui.s682} value={"2"} />
                </View>
                <View style={ui.s687}>
                  <Copy
                    style={ui.s681}
                    value={"कामठी व ड्रॅगन पॅलेस परिसर (n = 18)"}
                  />
                  <Copy style={ui.s734} value={"91%"} />
                  <Copy style={ui.s697} value={"66%"} />
                  <Copy style={ui.s697} value={"2"} />
                  <Copy style={ui.s682} value={"1"} />
                </View>
                <View style={ui.s716}>
                  <Copy
                    style={ui.s735}
                    value={"हिंगणा उप-गट (Hingna Subgroup)"}
                  />
                  <View style={ui.s685}>
                    <View style={ui.s409}>
                      <Glyph
                        name="visibility-off"
                        size={14}
                        color={colors.accentText}
                      />
                      <Copy
                        style={ui.s683}
                        value={"Suppressed (shared group under 5 observations)"}
                      />
                    </View>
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
