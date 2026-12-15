import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Shade } from "../../../components";
export default function PracticeHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"नामजप व बुद्धवंदना"} heading />
          </View>
          <Action
            style={ui.iconButton}
            link={1}
            to="JP05"
            label={"वैयक्तिक साधना नोंद"}
          >
            <Glyph name="history" size={16} color={colors.primary} />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.s220}>
            <Photo
              index={17}
              label={"सुवर्ण सूर्योदयात ध्यानस्थ भगवान बुद्ध"}
              style={ui.s278}
            />
            <Shade />
            <View style={ui.s463}>
              <View style={ui.s480}>
                <Glyph name="lock" size={12} color={colors.accentText} />
                <Copy style={ui.s232} value={"केवळ वैयक्तिक साधना"} />
              </View>
              <Copy style={ui.s216} value={"खाजगी साधना सुरू ठेवा"} heading />
              <Copy
                style={ui.s481}
                value={"कोणतेही सार्वजनिक गुण किंवा स्पर्धा नाही"}
              />
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s132} value={"साधना निवडा"} heading />
              <Copy style={ui.s67} value={"एक पर्याय निवडा"} />
            </View>
            <View style={ui.stack}>
              <Action style={ui.s484} index={0}>
                <View style={ui.headerGroup}>
                  <View style={ui.s342}>
                    <Glyph name="spa" size={16} color={colors.accentText} />
                  </View>
                  <View style={ui.compactText}>
                    <Copy style={ui.s482} value={"नमो तस्स"} />
                    <Copy
                      style={ui.s483}
                      value={"नमो तस्स भगवतो अरहतो सम्मासंबुद्धस्स"}
                    />
                  </View>
                </View>
                <Glyph
                  name="radio-button-checked"
                  size={18}
                  color={colors.primary}
                />
              </Action>
              <Action style={ui.s364} index={1}>
                <View style={ui.headerGroup}>
                  <View style={ui.s343}>
                    <Glyph
                      name="menu-book"
                      size={16}
                      color={colors.primaryDark}
                    />
                  </View>
                  <View style={ui.compactText}>
                    <Copy style={ui.s482} value={"त्रिशरण"} />
                    <Copy style={ui.s483} value={"बुद्धं सरणं गच्छामि · धम्मं · संघं"} />
                  </View>
                </View>
                <Glyph
                  name="radio-button-unchecked"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
              <Action style={ui.s364} index={2}>
                <View style={ui.headerGroup}>
                  <View style={ui.s345}>
                    <Glyph
                      name="hourglass-top"
                      size={16}
                      color={colors.primary}
                    />
                  </View>
                  <View style={ui.compactText}>
                    <Copy style={ui.s482} value={"शांत ध्यान टायमर"} />
                    <Copy
                      style={ui.s483}
                      value={"आनापानसती व शांत श्वासोच्छ्वास"}
                    />
                  </View>
                </View>
                <Glyph
                  name="radio-button-unchecked"
                  size={18}
                  color={colors.mutedText}
                />
              </Action>
            </View>
          </View>
          <View style={ui.s485}>
            <View style={ui.headerGroup}>
              <View style={ui.s342}>
                <Glyph name="flag" size={16} color={colors.accentText} />
              </View>
              <View style={ui.compactText}>
                <Copy style={ui.s66} value={"आजचे वैयक्तिक लक्ष्य"} />
                <Copy style={ui.title} value={"९ जप · सुमारे ३ मिनिटे"} />
              </View>
            </View>
            <Action style={ui.s181} link={2} to="JP02">
              <Copy style={ui.s51} value={"बदला"} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={3} to="JP02">
              <Glyph name="play-arrow" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"साधना सुरू करा"} />
            </Action>
            <Action style={ui.s172} link={4} to="JP05">
              <Copy style={ui.s399} value={"मागील ७ दिवसांची वैयक्तिक नोंद पहा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
