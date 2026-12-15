import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Slot,
} from "../../../components";
export default function SearchResultsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"विहार शोध"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s571}>
            <Glyph name="search" size={18} color={colors.primary} />
            <Field index={0} style={ui.s69} />
          </View>
          <View style={ui.s205}>
            <Action style={ui.s72} index={0}>
              <Copy style={ui.s71} value={"सर्व नागपूर"} />
            </Action>
            <Action style={ui.s126} index={1}>
              <Copy style={ui.s204} value={"इंदोरा"} />
            </Action>
            <Action style={ui.s126} index={2}>
              <Copy style={ui.s204} value={"दीक्षाभूमी"} />
            </Action>
            <Action style={ui.s126} index={3}>
              <Copy style={ui.s204} value={"कामठी"} />
            </Action>
          </View>
          <View style={ui.s446}>
            <Copy style={ui.s121} value={"“बुद्ध विहार” साठी ४ ठिकाणे"} />
            <Copy style={ui.s247} value={"नागपूर शहर"} />
          </View>
          <View style={ui.section}>
            <Slot
              name="vihara0"
              search={
                "त्रिरत्न बुद्ध विहार verified इंदोरा चौक, उत्तर नागपूर • २.४ किमी chevron_right"
              }
            >
              <Action style={ui.s138} link={1} to="T01">
                <Photo index={9} label={"त्रिरत्न बुद्ध विहार"} style={ui.s134} />
                <View style={ui.s137}>
                  <View style={ui.s36}>
                    <Copy style={ui.s132} value={"त्रिरत्न बुद्ध विहार"} heading />
                    <Glyph name="verified" size={14} color={colors.success} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"इंदोरा चौक, उत्तर नागपूर • २.४ किमी"}
                  />
                </View>
                <Glyph
                  name="chevron-right"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
            </Slot>
            <Slot
              name="vihara1"
              search={
                "दीक्षाभूमी स्तूप व विहार verified लक्ष्मीनगर, पश्चिम नागपूर • ४.१ किमी chevron_right"
              }
            >
              <Action style={ui.s138} link={2} to="T01">
                <Photo
                  index={10}
                  label={"दीक्षाभूमी बुद्ध विहार"}
                  style={ui.s134}
                />
                <View style={ui.s137}>
                  <View style={ui.s36}>
                    <Copy
                      style={ui.s132}
                      value={"दीक्षाभूमी स्तूप व विहार"}
                      heading
                    />
                    <Glyph name="verified" size={14} color={colors.success} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"लक्ष्मीनगर, पश्चिम नागपूर • ४.१ किमी"}
                  />
                </View>
                <Glyph
                  name="chevron-right"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
            </Slot>
            <Slot
              name="vihara2"
              search={
                "शांतीवन बुद्ध विहार अजनी रेल्वे कॉलनी, दक्षिण नागपूर • ५.३ किमी chevron_right"
              }
            >
              <Action style={ui.s138} link={3} to="T01">
                <Photo index={13} label={"शांतीवन बुद्ध विहार"} style={ui.s134} />
                <View style={ui.s137}>
                  <Copy style={ui.title} value={"शांतीवन बुद्ध विहार"} heading />
                  <Copy
                    style={ui.body}
                    value={"अजनी रेल्वे कॉलनी, दक्षिण नागपूर • ५.३ किमी"}
                  />
                </View>
                <Glyph
                  name="chevron-right"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
            </Slot>
            <Slot
              name="vihara3"
              search={
                "ड्रॅगन पॅलेस बुद्ध विहार verified कामठी रोड, नागपूर • १४.८ किमी chevron_right"
              }
            >
              <Action style={ui.s138} link={4} to="T01">
                <Photo index={14} label={"ड्रॅगन पॅलेस विहार"} style={ui.s134} />
                <View style={ui.s137}>
                  <View style={ui.s36}>
                    <Copy
                      style={ui.s132}
                      value={"ड्रॅगन पॅलेस बुद्ध विहार"}
                      heading
                    />
                    <Glyph name="verified" size={14} color={colors.success} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"कामठी रोड, नागपूर • १४.८ किमी"}
                  />
                </View>
                <Glyph
                  name="chevron-right"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
            </Slot>
          </View>
          <View style={ui.s573}>
            <View style={ui.compactText}>
              <Copy
                style={ui.titleSmall}
                value={"तुमच्या भागातील विहार दिसत नाही का?"}
              />
              <Copy
                style={ui.body}
                value={"नागपूरमधील नवीन विहाराची माहिती पाठवा."}
              />
            </View>
            <Action style={ui.s572} index={4}>
              <Copy style={ui.s71} value={"ठिकाण सुचवा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
