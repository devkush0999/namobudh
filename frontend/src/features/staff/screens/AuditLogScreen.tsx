import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Glyph,
  Field,
  Slot,
  StaffMenu,
} from "../../../components";
export default function AuditLogScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Immutable Audit Log"} heading />
              <Copy
                style={ui.body}
                value={
                  "Append-only record of Nagpur administrative actions, scope, actor, reason, date, and redacted diffs."
                }
              />
            </View>
            <View style={ui.headerGroup}>
              <View style={ui.shrink}>
                <Glyph name="search" size={14} color={colors.mutedText} />
                <Field index={0} style={ui.s693} />
              </View>
              <Copy style={ui.s730} value={"Read-Only Ledger"} />
            </View>
          </View>
          <View style={ui.s614}>
            <Glyph name="visibility-off" size={16} color={colors.primaryDark} />
            <View style={ui.shrink}>
              <Copy style={ui.s112} value={"Strict Redaction:"} />
              <Copy
                style={ui.s112}
                value={
                  "Private family guest content, full phone numbers, identity proof attachments, and OTP values are never recorded or exposed in audit diffs."
                }
              />
            </View>
          </View>
          <View style={ui.s160}>
            <View style={ui.s690}>
              <View style={ui.s509}>
                <Slot
                  name="row0"
                  search={
                    "14 Dec 2026 • 09:38 Milind Kamble Scope: दीक्षाभूमी समिती, Nagpur Time Correction Published Reason: पूज्य भदंतजींच्या आगमनानुसार वेळ बदल start_time: 10:00 "
                  }
                >
                  <View style={ui.s687}>
                    <Copy style={ui.s682} value={"14 Dec 2026 • 09:38"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"Milind Kamble"} />
                      <Copy
                        style={ui.s731}
                        value={"Scope: दीक्षाभूमी समिती, Nagpur"}
                      />
                    </View>
                    <View style={ui.s685}>
                      <Copy
                        style={ui.s680}
                        value={"Time Correction Published"}
                      />
                      <Copy
                        style={ui.s483}
                        value={"Reason: पूज्य भदंतजींच्या आगमनानुसार वेळ बदल"}
                      />
                    </View>
                    <Copy
                      style={ui.s697}
                      value={"start_time: 10:00 -> 09:00 IST"}
                    />
                  </View>
                </Slot>
                <Slot
                  name="row1"
                  search={
                    "13 Dec 2026 • 17:14 Anjali Deshmukh Scope: Nagpur Trust & Safety Committee Account Frozen Reason: Conflicting hall authorization at Indora status: active -"
                  }
                >
                  <View style={ui.s687}>
                    <Copy style={ui.s682} value={"13 Dec 2026 • 17:14"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"Anjali Deshmukh"} />
                      <Copy
                        style={ui.s731}
                        value={"Scope: Nagpur Trust & Safety"}
                      />
                    </View>
                    <View style={ui.s685}>
                      <Copy
                        style={ui.s732}
                        value={"Committee Account Frozen"}
                      />
                      <Copy
                        style={ui.s483}
                        value={
                          "Reason: Conflicting hall authorization at Indora"
                        }
                      />
                    </View>
                    <Copy
                      style={ui.s697}
                      value={"status: active -> frozen (phone/proof redacted)"}
                    />
                  </View>
                </Slot>
                <Slot
                  name="row2"
                  search={
                    "12 Dec 2026 • 11:05 Anjali Deshmukh Scope: Nagpur Permissions Staff Session Expired & Revoked Reason: Temporary assignment term ended reviewer_role: active"
                  }
                >
                  <View style={ui.s687}>
                    <Copy style={ui.s682} value={"12 Dec 2026 • 11:05"} />
                    <View style={ui.s685}>
                      <Copy style={ui.s680} value={"Anjali Deshmukh"} />
                      <Copy
                        style={ui.s731}
                        value={"Scope: Nagpur Permissions"}
                      />
                    </View>
                    <View style={ui.s685}>
                      <Copy
                        style={ui.s680}
                        value={"Staff Session Expired & Revoked"}
                      />
                      <Copy
                        style={ui.s483}
                        value={"Reason: Temporary assignment term ended"}
                      />
                    </View>
                    <Copy
                      style={ui.s697}
                      value={"reviewer_role: active -> revoked (OTP redacted)"}
                    />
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
