import { visible } from "../../../content";
import { useApp } from "../../../model";
import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field, Slot } from "../../../components";
const bookSearch = [
  "खंड ११ The Buddha & His Dhamma मूळ इंग्रजी • मराठी मार्गदर्शक bookmark The Buddha and His Dhamma पृष्ठ ३०६ • वाचन प्रगती ६४% वाचन मार्गदर्शक उघडा arrow_for",
  "खंड १ Annihilation of Caste मूळ इंग्रजी • मराठी मार्गदर्शक Annihilation of Caste लेखन व भाषणे खंड १ • समता व सामाजिक सुधारणा मार्गदर्शक पहा arrow_forward",
  "खंड १३ Constituent Assembly मूळ इंग्रजी • मराठी मार्गदर्शक Constituent Assembly Speeches संविधान सभेतील भाषणे व घटनात्मक मूल्ये मार्गदर्शक पहा arrow_forwar",
];

export default function LibraryScreen() {
  const app = useApp();
  const hasResults = bookSearch.some((search, index) =>
    visible(app, "book" + index, search),
  );
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="B01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"ग्रंथालय"} heading />
            <Copy
              style={ui.body}
              value={"मूळ इंग्रजी ग्रंथ व मराठी वाचन मार्गदर्शक"}
            />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <View style={ui.librarySearch}>
              <Glyph name="search" size={18} color={colors.mutedText} />
              <Field index={0} style={ui.libraryInput} />
            </View>
            <View style={ui.libraryFilters}>
              <Action style={ui.libraryFilter} index={0}>
                <Copy style={ui.s73} value={"सर्व (३)"} />
              </Action>
              <Action style={ui.libraryFilter} index={1}>
                <Copy style={ui.s73} value={"जतन केलेले (१)"} />
              </Action>
              <Action style={ui.libraryFilter} index={2}>
                <Copy style={ui.s73} value={"वाचन सुरू"} />
              </Action>
            </View>
          </View>
          <View style={ui.section}>
            {!hasResults && (
              <View style={ui.emptyState}>
                <Glyph name="menu-book" size={24} />
                <Copy
                  heading
                  style={ui.title}
                  value={app.t(
                    "No reading guides here",
                    "इथे वाचन मार्गदर्शक नाहीत",
                  )}
                />
                <Copy
                  style={ui.body}
                  value={app.t(
                    "Try a different search or choose All.",
                    "वेगळे शब्द शोधा किंवा सर्व निवडा.",
                  )}
                />
              </View>
            )}
            <Slot name="book0" search={bookSearch[0]}>
              <View style={ui.s84}>
                <Action style={ui.s77} link={1} to="B04">
                  <Copy style={ui.s76} value={"खंड ११"} />
                  <Copy style={ui.s71} value={"The Buddha & His Dhamma"} />
                </Action>
                <View style={ui.s83}>
                  <View>
                    <View style={ui.s80}>
                      <Copy
                        style={ui.s79}
                        value={"मूळ इंग्रजी • मराठी मार्गदर्शक"}
                      />
                    </View>
                    <Copy
                      style={ui.title}
                      value={"The Buddha and His Dhamma"}
                      heading
                    />
                    <Copy style={ui.body} value={"पृष्ठ ३०६ • वाचन प्रगती ६४%"} />
                  </View>
                  <Action style={ui.textButton} link={2} to="B04">
                    <Copy style={ui.s51} value={"वाचन मार्गदर्शक उघडा"} />
                    <Glyph
                      name="arrow-forward"
                      size={14}
                      color={colors.primary}
                    />
                  </Action>
                </View>
              </View>
            </Slot>
            <Slot name="book1" search={bookSearch[1]}>
              <View style={ui.s84}>
                <View style={ui.s85}>
                  <Copy style={ui.s76} value={"खंड १"} />
                  <Copy style={ui.s71} value={"Annihilation of Caste"} />
                </View>
                <View style={ui.s83}>
                  <View>
                    <Copy style={ui.s78} value={"मूळ इंग्रजी • मराठी मार्गदर्शक"} />
                    <Copy
                      style={ui.title}
                      value={"Annihilation of Caste"}
                      heading
                    />
                    <Copy
                      style={ui.body}
                      value={"लेखन व भाषणे खंड १ • समता व सामाजिक सुधारणा"}
                    />
                  </View>
                  <Action style={ui.textButton} link={3} to="B04">
                    <Copy style={ui.s51} value={"मार्गदर्शक पहा"} />
                    <Glyph
                      name="arrow-forward"
                      size={14}
                      color={colors.primary}
                    />
                  </Action>
                </View>
              </View>
            </Slot>
            <Slot name="book2" search={bookSearch[2]}>
              <View style={ui.s84}>
                <View style={ui.s88}>
                  <Copy style={ui.s86} value={"खंड १३"} />
                  <Copy style={ui.s87} value={"Constituent Assembly"} />
                </View>
                <View style={ui.s83}>
                  <View>
                    <Copy style={ui.s78} value={"मूळ इंग्रजी • मराठी मार्गदर्शक"} />
                    <Copy
                      style={ui.title}
                      value={"Constituent Assembly Speeches"}
                      heading
                    />
                    <Copy
                      style={ui.body}
                      value={"संविधान सभेतील भाषणे व घटनात्मक मूल्ये"}
                    />
                  </View>
                  <Action style={ui.textButton} link={4} to="B04">
                    <Copy style={ui.s51} value={"मार्गदर्शक पहा"} />
                    <Glyph
                      name="arrow-forward"
                      size={14}
                      color={colors.primary}
                    />
                  </Action>
                </View>
              </View>
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
