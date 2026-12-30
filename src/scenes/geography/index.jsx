import { Box, useTheme } from "@mui/material";
import GeographyChart from "../../components/GeographyChart";
import Header from "../../components/Header";
import { tokens } from "../../theme";
import { useLanguage } from "../../scenes/context/LanguageContext";


const Geography = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { toggleLanguage, t } = useLanguage();

  return (
    <Box m="20px">
      <Header title={t("Geography")} subtitle={t("Simple Geography Chart")} />

      <Box
        height="75vh"
        border={`1px solid ${colors.grey[100]}`}
        borderRadius="4px"
      >
        <GeographyChart />
      </Box>
    </Box>
  );
};

export default Geography;