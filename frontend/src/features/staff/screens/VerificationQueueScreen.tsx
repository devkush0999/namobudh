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
export default function VerificationQueueScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Verification Queue"} heading />
              <Copy
                style={ui.body}
                value={
                  "Filter pending centre claims and suggestions by district and owner. Contact & document identifiers are masked until formal review."
                }
              />
            </View>
          </View>
          <View style={ui.s695}>
            <View style={ui.s122}>
              <Action style={ui.s72} index={0}>
                <Copy style={ui.s71} value={"All Pending (7)"} />
              </Action>
              <Action style={ui.s74} index={1}>
                <Copy style={ui.s73} value={"Centre Claims (4)"} />
              </Action>
              <Action style={ui.s74} index={2}>
                <Copy style={ui.s73} value={"Suggestions (3)"} />
              </Action>
            </View>
            <View style={ui.headerGroup}>
              <View style={ui.shrink}>
                <Glyph name="search" size={14} color={colors.mutedText} />
                <Field index={0} style={ui.s693} />
              </View>
              <Field index={1} style={ui.s694} />
              <Field index={2} style={ui.s694} />
            </View>
          </View>
          <View style={ui.s160}>
            <View style={ui.s690}>
              <View style={ui.s509}>
                <Slot
                  name="row0"
                  search={
                    "दीक्षाभूमी विहार समिती Deekshabhoomi, Nagpur Centre Claim +91 ••••• •7310 • DOC-••••-914 Anjali Deshmukh Ready for Review Review Claim"
                  }
                >
                  <View style={ui.s687}>
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"दीक्षाभूमी विहार समिती"} />
                      <Copy style={ui.s483} value={"Deekshabhoomi, Nagpur"} />
                    </View>
                    <Copy style={ui.s697} value={"Centre Claim"} />
                    <Copy
                      style={ui.s682}
                      value={"+91 ••••• •7310 • DOC-••••-914"}
                    />
                    <Copy style={ui.s697} value={"Anjali Deshmukh"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s699} value={"Ready for Review"} />
                    </View>
                    <View style={ui.s685}>
                      <Action style={ui.s702} link={5} to="W04">
                        <Copy style={ui.s701} value={"Review Claim"} />
                      </Action>
                    </View>
                  </View>
                </Slot>
                <Slot
                  name="row1"
                  search={
                    "बुद्ध विहार, कमाल चौक Kamal Chowk, Nagpur Missing Suggestion +91 ••••• •4821 • SUG-••••-208 Unassigned Follow-up Required Follow-up before claim"
                  }
                >
                  <View style={ui.s687}>
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"बुद्ध विहार, कमाल चौक"} />
                      <Copy style={ui.s483} value={"Kamal Chowk, Nagpur"} />
                    </View>
                    <Copy style={ui.s697} value={"Missing Suggestion"} />
                    <Copy
                      style={ui.s682}
                      value={"+91 ••••• •4821 • SUG-••••-208"}
                    />
                    <Copy style={ui.s682} value={"Unassigned"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s684} value={"Follow-up Required"} />
                    </View>
                    <View style={ui.s685}>
                      <Copy style={ui.s703} value={"Follow-up before claim"} />
                    </View>
                  </View>
                </Slot>
                <Slot
                  name="row2"
                  search={
                    "ड्रॅगन पॅलेस टेम्पल, कामठी Kamptee, Nagpur Delegate Renewal +91 ••••• •1194 • DOC-••••-652 Anjali Deshmukh Ready for Review Inspect"
                  }
                >
                  <View style={ui.s687}>
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"ड्रॅगन पॅलेस टेम्पल, कामठी"} />
                      <Copy style={ui.s483} value={"Kamptee, Nagpur"} />
                    </View>
                    <Copy style={ui.s697} value={"Delegate Renewal"} />
                    <Copy
                      style={ui.s682}
                      value={"+91 ••••• •1194 • DOC-••••-652"}
                    />
                    <Copy style={ui.s697} value={"Anjali Deshmukh"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s699} value={"Ready for Review"} />
                    </View>
                    <View style={ui.s685}>
                      <Action style={ui.s706} link={6} to="W04">
                        <Copy style={ui.s705} value={"Inspect"} />
                      </Action>
                    </View>
                  </View>
                </Slot>
                <Slot
                  name="row3"
                  search={
                    "समता बुद्ध विहार, अजनी Ajni, Nagpur Missing Suggestion +91 ••••• •9032 • SUG-••••-419 Unassigned Follow-up Required Follow-up before claim"
                  }
                >
                  <View style={ui.s687}>
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"समता बुद्ध विहार, अजनी"} />
                      <Copy style={ui.s483} value={"Ajni, Nagpur"} />
                    </View>
                    <Copy style={ui.s697} value={"Missing Suggestion"} />
                    <Copy
                      style={ui.s682}
                      value={"+91 ••••• •9032 • SUG-••••-419"}
                    />
                    <Copy style={ui.s682} value={"Unassigned"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s684} value={"Follow-up Required"} />
                    </View>
                    <View style={ui.s685}>
                      <Copy style={ui.s703} value={"Follow-up before claim"} />
                    </View>
                  </View>
                </Slot>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
