import { View } from "react-native";
import { ui } from "../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../components";
export default function VE06() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color="#142D40" />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"माझे कार्यक्रम"} heading />
              <Copy style={ui.body} value={"रहिवासी आयोजक डॅशबोर्ड • सोनगाव"} />
            </View>
          </View>
          <Action style={ui.s265} link={1} to="VE04">
            <Copy style={ui.s116} value={"नवीन जोडा"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s595}>
            <Action style={ui.s265} index={0}>
              <Copy style={ui.s71} value={"प्रसिद्ध (१)"} />
            </Action>
            <Action style={ui.s424} index={1}>
              <Copy style={ui.s73} value={"प्रलंबित (१)"} />
            </Action>
            <Action style={ui.s424} index={2}>
              <Copy style={ui.s73} value={"पूर्ण झालेले"} />
            </Action>
          </View>
          <Slot
            name="card0"
            search={
              "प्रसिद्ध १९ / ३० सहभागी पुस्तक वाचन मंडळ २४ जाने २०२७ • सायं. ५:०० IST • गाव वाचनालय content_copy लिंक कॉपी schedule वेळ बदला warning रद्द केल्यास सहभागी झ"
            }
          >
            <View style={ui.card}>
              <View style={ui.s93}>
                <Copy style={ui.s188} value={"प्रसिद्ध"} />
                <Copy style={ui.s242} value={"१९ / ३० सहभागी"} />
              </View>
              <View>
                <Copy style={ui.title} value={"पुस्तक वाचन मंडळ"} heading />
                <Copy
                  style={ui.body}
                  value={"२४ जाने २०२७ • सायं. ५:०० IST • गाव वाचनालय"}
                />
              </View>
              <View style={ui.stack}>
                <View style={ui.row}>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s638} index={3}>
                      <Glyph name="content-copy" size={14} color="#123854" />
                      <Copy style={ui.s213} value={"लिंक कॉपी"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s638} link={2} to="VE04">
                      <Glyph name="schedule" size={14} color="#123854" />
                      <Copy style={ui.s213} value={"वेळ बदला"} />
                    </Action>
                  </View>
                </View>
              </View>
              <View style={ui.s641}>
                <Glyph name="warning" size={14} color="#410002" />
                <Copy
                  style={ui.s640}
                  value={
                    "रद्द केल्यास सहभागी झालेल्या सर्व १९ रहिवाशांना तात्काळ सूचना जाईल."
                  }
                />
              </View>
              <Action style={ui.s642} index={4}>
                <Copy style={ui.s421} value={"कार्यक्रम रद्द करा"} />
              </Action>
            </View>
          </Slot>
          <Slot
            name="card1"
            search={
              "दुरुस्तीसाठी परत मसुदा युवा अभ्यास शिबिर तपासणी अभिप्राय: कृपया अचूक सार्वजनिक सभागृह नाव व प्रवेश वेळ जोडावी. मसुदा सुधारा →"
            }
          >
            <View style={ui.s189}>
              <View style={ui.s93}>
                <Copy style={ui.s158} value={"दुरुस्तीसाठी परत"} />
                <Copy style={ui.s67} value={"मसुदा"} />
              </View>
              <Copy style={ui.title} value={"युवा अभ्यास शिबिर"} />
              <Copy
                style={ui.body}
                value={
                  "तपासणी अभिप्राय: कृपया अचूक सार्वजनिक सभागृह नाव व प्रवेश वेळ जोडावी."
                }
              />
              <Action style={ui.s643} link={3} to="VE04">
                <Copy style={ui.s51} value={"मसुदा सुधारा →"} />
              </Action>
            </View>
          </Slot>
        </View>
      </View>
    </Screen>
  );
}
