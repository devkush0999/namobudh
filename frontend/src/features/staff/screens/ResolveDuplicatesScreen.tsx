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
export default function ResolveDuplicatesScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Duplicate Resolution"} heading />
              <Copy
                style={ui.body}
                value={
                  "Compare possible duplicate Nagpur centre records. Both canonical IDs remain preserved until a second reviewer resolves the pair."
                }
              />
            </View>
            <View style={ui.shrink}>
              <Glyph name="search" size={14} color={colors.mutedText} />
              <Field index={0} style={ui.s693} />
            </View>
          </View>
          <View style={ui.s707}>
            <Glyph name="rule" size={16} color={colors.accentText} />
            <View style={ui.shrink}>
              <Copy style={ui.s173} value={"No unattended merge:"} />
              <Copy
                style={ui.s173}
                value={
                  "Automated merging is disabled. Flagging a pair preserves both centre IDs and routes the case to a second independent reviewer."
                }
              />
            </View>
          </View>
          <View style={ui.s75}>
            <Action style={ui.s72} index={0}>
              <Copy style={ui.s71} value={"Flagged Pairs (2)"} />
            </Action>
            <Action style={ui.s74} index={1}>
              <Copy style={ui.s73} value={"Awaiting Second Review (1)"} />
            </Action>
            <Action style={ui.s74} index={2}>
              <Copy style={ui.s73} value={"Resolved (14)"} />
            </Action>
          </View>
          <Slot
            name="pair0"
            search={
              "Candidate Pair: Indora, Nagpur Both IDs are currently preserved and routable until second-review sign-off. Both IDs Preserved Record A • ID: CTR-NGP-014 इं"
            }
          >
            <View style={ui.s665}>
              <View style={ui.s719}>
                <View style={ui.compactText}>
                  <Copy
                    style={ui.s677}
                    value={"Candidate Pair: Indora, Nagpur"}
                    heading
                  />
                  <Copy
                    style={ui.body}
                    value={
                      "Both IDs are currently preserved and routable until second-review sign-off."
                    }
                  />
                </View>
                <Copy style={ui.s657} value={"Both IDs Preserved"} />
              </View>
              <View style={ui.s392}>
                <View style={ui.s671}>
                  <View style={{ flex: 1 }}>
                    <View style={ui.s720}>
                      <Copy
                        style={ui.s78}
                        value={"Record A • ID: CTR-NGP-014"}
                      />
                      <Copy style={ui.s45} value={"इंदोरा बुद्ध विहार"} />
                      <Copy
                        style={ui.body}
                        value={"Indora Chowk, Ward 14, Nagpur"}
                      />
                      <Copy
                        style={ui.s243}
                        value={"Verified Committee • 4 upcoming programmes"}
                      />
                    </View>
                  </View>
                </View>
                <View style={ui.s671}>
                  <View style={{ flex: 1 }}>
                    <View style={ui.s720}>
                      <Copy
                        style={ui.s41}
                        value={"Record B • ID: CTR-NGP-089"}
                      />
                      <Copy style={ui.s45} value={"बुद्ध विहार, इंदोरा चौक"} />
                      <Copy
                        style={ui.body}
                        value={"Near Indora Square, Nagpur"}
                      />
                      <Copy
                        style={ui.s66}
                        value={"Suggested Record • 0 published programmes"}
                      />
                    </View>
                  </View>
                </View>
              </View>
              <View style={ui.s723}>
                <Action style={ui.s721} index={3}>
                  <Copy style={ui.s60} value={"Keep Both IDs Separate"} />
                </Action>
                <Action style={ui.s722} index={4}>
                  <Copy
                    style={ui.s109}
                    value={"Flag Duplicate for Second Review"}
                  />
                </Action>
              </View>
              <Slot name="dupFeedback">
                <Copy
                  style={ui.s243}
                  value={
                    "Pair flagged for second independent review. Both IDs remain preserved."
                  }
                  name="dupFeedback"
                />
              </Slot>
            </View>
          </Slot>
        </View>
      </View>
    </Screen>
  );
}
