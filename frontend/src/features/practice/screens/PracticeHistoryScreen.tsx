import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Toggle,
  History,
} from "../../../components";
export default function PracticeHistoryScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action
            style={ui.iconButton}
            link={0}
            to="JP01"
            label={"नामजप मुख्यपृष्ठावर जा"}
          >
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"वैयक्तिक साधना नोंद"} heading />
            <Copy style={ui.body} value={"फक्त तुमच्यासाठी जतन केलेली साधना"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s132} value={"मागील ७ दिवसांची नोंद"} heading />
              <Copy style={ui.s67} value={"खाजगी व डिव्हाइसपुरती"} />
            </View>
            <History />
          </View>
          <View style={ui.s227}>
            <View style={ui.headerGroup}>
              <View style={ui.s343}>
                <Glyph
                  name="notifications-none"
                  size={16}
                  color={colors.primaryDark}
                />
              </View>
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"ऐच्छिक खाजगी स्मरणपत्र"} />
                <Copy style={ui.body} value={"दररोज सकाळी ६:३० वा."} />
              </View>
            </View>
            <Toggle index={0} label={"खाजगी स्मरणपत्र"} initial={false} />
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="JP02">
              <Glyph name="replay" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"पुन्हा सुरू करा"} />
            </Action>
            <Action style={ui.s500} index={1}>
              <Glyph name="delete-sweep" size={16} color={colors.danger} />
              <Copy style={ui.s313} value={"नोंद पुसा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
