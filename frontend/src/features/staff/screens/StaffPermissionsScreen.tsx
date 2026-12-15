import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, StaffMenu } from "../../../components";
export default function StaffPermissionsScreen() {
  return (
    <Screen>
      <View style={ui.s692}>
        <StaffMenu />
        <View style={ui.s691}>
          <View style={ui.s670}>
            <View style={ui.compactText}>
              <Copy style={ui.s663} value={"Staff Permissions"} heading />
              <Copy
                style={ui.body}
                value={
                  "Manage Nagpur district staff scopes, role expiries, and session enforcement."
                }
              />
            </View>
            <Action style={ui.s724} link={9} to="W01">
              <Glyph name="lock" size={14} color={colors.white} />
              <Copy style={ui.s109} value={"Reauthenticate to Edit Roles"} />
            </Action>
          </View>
          <View style={ui.s614}>
            <Glyph name="policy" size={16} color={colors.primaryDark} />
            <View style={ui.shrink}>
              <Copy style={ui.s112} value={"Access Policy:"} />
              <Copy
                style={ui.s112}
                value={
                  "Scope, expiry, and second-factor reauthentication are strictly enforced. The last active district owner cannot be deactivated, and removed staff are blocked on all new sessions immediately."
                }
              />
            </View>
          </View>
          <View style={ui.s160}>
            <View style={ui.s690}>
              <View style={ui.s509}>
                <View style={ui.s687}>
                  <View style={ui.s685}>
                    <Copy style={ui.s680} value={"Anjali Deshmukh"} />
                    <Copy
                      style={ui.s483}
                      value={"anjali.deshmukh@namobudha.org"}
                    />
                  </View>
                  <Copy
                    style={ui.s697}
                    value={"District Owner (Last Active) • Nagpur"}
                  />
                  <Copy style={ui.s682} value={"31 Dec 2027"} />
                  <View style={ui.s685}>
                    <Copy style={ui.s699} value={"Active • Protected"} />
                  </View>
                  <View style={ui.s685}>
                    <Copy
                      style={ui.s703}
                      value={"Cannot deactivate last owner"}
                    />
                  </View>
                </View>
                <View style={ui.s687}>
                  <View style={ui.s685}>
                    <Copy style={ui.s680} value={"Sandeep Bansod"} />
                    <Copy
                      style={ui.s483}
                      value={"sandeep.bansod@namobudha.org"}
                    />
                  </View>
                  <Copy style={ui.s697} value={"Queue Reviewer • Nagpur"} />
                  <Copy style={ui.s682} value={"30 Jun 2027"} />
                  <View style={ui.s685}>
                    <Copy style={ui.s689} value={"Active"} />
                  </View>
                  <View style={ui.s685}>
                    <Action style={ui.s706} index={0}>
                      <Copy style={ui.s726} value={"Deactivate"} />
                    </Action>
                  </View>
                </View>
                <View style={ui.s716}>
                  <View style={ui.s685}>
                    <Copy style={ui.s727} value={"Prashant Meshram"} />
                    <Copy
                      style={ui.s483}
                      value={"prashant.meshram@namobudha.org"}
                    />
                  </View>
                  <Copy style={ui.s682} value={"Temporary Reviewer • Nagpur"} />
                  <Copy style={ui.s729} value={"Expired 01 Dec 2026"} />
                  <View style={ui.s685}>
                    <Copy
                      style={ui.s715}
                      value={"Removed • New Sessions Blocked"}
                    />
                  </View>
                  <View style={ui.s685}>
                    <Copy style={ui.s703} value={"Access revoked"} />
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
