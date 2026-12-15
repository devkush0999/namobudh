import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  ChangePhoto,
  ServiceEditor,
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
} from "../../../components";
export default function ManageServiceCatalogueScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VB09" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"सेवा सूची"} heading />
              <Copy style={ui.body} value={"सुनीता टेलर्स • सोनगाव"} />
            </View>
          </View>
          <Action style={ui.s143} link={1} to="BL03">
            <Copy style={ui.s86} value={"पूर्वदृश्य"} />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.card}>
            <Copy
              style={ui.title}
              value={"सेवा जोडा: कपडे दुरुस्ती व फिटिंग"}
              heading
            />
            <View style={ui.s145}>
              <Photo
                index={15}
                label={"शिवणकामाचा नमुना फोटो"}
                style={ui.s144}
              />
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"नमुना छायाचित्र जोडले आहे"} />
                <ChangePhoto index={15} />
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s66} value={"दर प्रकार"} />
              <View style={ui.stack}>
                <View style={ui.row}>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s146} index={0}>
                      <Copy style={ui.s116} value={"अंदाजे ₹ श्रेणी"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s147} index={1}>
                      <Copy style={ui.s125} value={"फक्त कोटेशन"} />
                    </Action>
                  </View>
                </View>
              </View>
              <ServiceEditor />
              <Copy
                style={ui.s148}
                value={"₹१५० – ₹३५० (अंदाजे दर)"}
                name="rate-preview"
              />
            </View>
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s66} value={"कालावधी"} />
                    <Copy style={ui.s149} value={"१ ते २ दिवस"} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s66} value={"सेवा गावे"} />
                    <Copy style={ui.s149} value={"सोनगाव, हिंगणा"} />
                  </View>
                </View>
              </View>
            </View>
            <Action style={ui.s151} index={2}>
              <Copy style={ui.s71} value={"सेवा जतन करा"} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"सध्याच्या सेवा"} heading />
            <View style={ui.s153}>
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"कपडे दुरुस्ती व फिटिंग"} />
                <Copy style={ui.body} value={"₹१५० – ₹३५० • १-२ दिवस"} />
              </View>
              <View style={ui.iconRow}>
                <Action style={ui.s152} index={3} label={"वर न्या"}>
                  <Glyph name="arrow-upward" size={14} color={colors.text} />
                </Action>
                <Action style={ui.s152} index={4} label={"संपादित करा"}>
                  <Glyph name="edit" size={14} color={colors.primary} />
                </Action>
              </View>
            </View>
            <View style={ui.s153}>
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"शालेय गणवेश व ब्लाउज शिवण"} />
                <Copy style={ui.body} value={"₹४०० पासून • ३ दिवस"} />
              </View>
              <View style={ui.iconRow}>
                <Action style={ui.s152} index={5} label={"खाली न्या"}>
                  <Glyph name="arrow-downward" size={14} color={colors.text} />
                </Action>
                <Action style={ui.s152} index={6} label={"संपादित करा"}>
                  <Glyph name="edit" size={14} color={colors.primary} />
                </Action>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
