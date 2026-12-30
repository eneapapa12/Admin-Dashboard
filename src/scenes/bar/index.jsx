import { Box } from "@mui/material";
import Header from "../../components/Header";
import BarChart from "../../components/BarChart";
import { useLanguage } from "../../scenes/context/LanguageContext";


const Bar = () => {
  const { toggleLanguage, t } = useLanguage();
  
  return (
    <Box m="20px">
      <Header title={t("Bar Chart")} subtitle={t("Simple Bar Chart")} />
      <Box height="75vh">
        <BarChart />
      </Box>
    </Box>
  );
};

export default Bar;