import { View } from "react-native";
import { ui } from "../styles";
import { Screen, Copy, Action, Glyph } from "../components";
export default function VG03() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color="#142D40" />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"गाव व्यवस्थापन"} heading />
              <Copy style={ui.body} value={"सोनगाव · नागपूर तपासणी रांग"} />
            </View>
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s114}>
            <Glyph name="visibility-off" size={16} color="#0B334F" />
            <Copy
              style={ui.s113}
              value={
                "खाजगी संपर्क क्रमांक व सहभागींची वैयक्तिक नावे गाव व्यवस्थापकांसाठी लपवलेली आहेत."
              }
            />
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s657} value={"समुदाय कार्यक्रम"} />
              <Action style={ui.centered} link={1} to="VE05">
                <Copy style={ui.s78} value={"सार्वजनिक पूर्वदृश्य →"} />
              </Action>
            </View>
            <View>
              <Copy style={ui.title} value={"पुस्तक वाचन मंडळ"} heading />
              <Copy
                style={ui.body}
                value={"२४ जाने २०२७ • सायं. ५:०० IST • गाव वाचनालय"}
              />
            </View>
            <View style={ui.s661}>
              <Glyph name="flag" size={14} color="#432C00" />
              <Copy
                style={ui.s377}
                value={"अहवाल कारण: वाचनालय वेळेची पुष्टी तपासावी."}
              />
            </View>
            <View style={ui.compactStack}>
              <View style={ui.s182}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s622} index={0}>
                    <Copy style={ui.s116} value={"मंजूर"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s623} index={1}>
                    <Copy style={ui.s86} value={"परत पाठवा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s623} index={2}>
                    <Copy style={ui.s624} value={"निलंबित"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s158} value={"व्यावसायिक नोंद"} />
              <Action style={ui.centered} link={2} to="VB06">
                <Copy style={ui.s78} value={"सार्वजनिक पूर्वदृश्य →"} />
              </Action>
            </View>
            <View>
              <Copy style={ui.title} value={"सुनीता मोरे · सुनीता टेलर्स"} heading />
              <Copy style={ui.body} value={"शिंपी • सोनगाव, कामठी, येरखेडा"} />
            </View>
            <View style={ui.s641}>
              <Glyph name="content-copy" size={14} color="#410002" />
              <Copy
                style={ui.s640}
                value={"दुहेरी नोंद सूचना: सोनगावमध्ये यापूर्वीची समान नोंद आढळली आहे."}
              />
            </View>
            <View style={ui.compactStack}>
              <View style={ui.s182}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s622} index={3}>
                    <Copy style={ui.s116} value={"मंजूर"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s623} index={4}>
                    <Copy style={ui.s86} value={"परत पाठवा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s623} index={5}>
                    <Copy style={ui.s624} value={"निलंबित"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
