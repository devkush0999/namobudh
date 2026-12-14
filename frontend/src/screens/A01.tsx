import { View } from "react-native";
import { ui } from "../styles";
import { Screen, Copy, Action, Glyph, Field } from "../components";
export default function A01() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="A02">
            <Copy style={ui.flexOnPrimary} value={"OTP पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color="#142D40" />
          </Action>
          <Copy style={ui.flexHeading} value={"मोबाईल क्रमांक पडताळणी"} heading />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.stack}>
            <Copy
              style={ui.heroTitle}
              value={"संरक्षित क्रियेसाठी साइन इन करा"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "खाते व्यवस्थापित करण्यासाठी किंवा जतन केलेली माहिती सुरक्षित ठेवण्यासाठी १० अंकी भारतीय मोबाईल क्रमांकाची पडताळणी आवश्यक आहे. मागे गेल्यास तुमचे सार्वजनिक वाचन कायम राहील."
              }
            />
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"मोबाईल क्रमांक"} />
            <View style={ui.inputGroup}>
              <Copy style={ui.fixedTitle} value={"+91"} />
              <Copy style={ui.flexSeparator} value={"|"} />
              <Field index={0} style={ui.plainInput} />
            </View>
            <Copy
              style={ui.body}
              value={"केवळ १० अंकी क्रमांक स्वीकारला जातो; चुकीची लांबी नाकारली जाईल."}
              name="phone-hint"
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
