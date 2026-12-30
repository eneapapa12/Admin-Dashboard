import { Box } from "@mui/material";
import Header from "../../components/Header";
import LineChart from "../../components/LineChart";
import { useLanguage } from "../../scenes/context/LanguageContext";


const Line = () => {
  const { toggleLanguage, t } = useLanguage();
  
  return (
    <Box m="20px">
      <Header title={t("Line Chart")} subtitle={t("Simple Line Chart")}/>
      <Box height="75vh">
        <LineChart />
      </Box>
    </Box>
  );
};

export default Line;