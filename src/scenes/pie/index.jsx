import { Box } from "@mui/material";
import Header from "../../components/Header";
import PieChart from "../../components/PieChart";
import { useLanguage } from "../../scenes/context/LanguageContext";

const Pie = () => {
  const { toggleLanguage, t } = useLanguage();
  
  return (
    <Box m="20px">
      <Header title={t("Pie Chart")} subtitle={t("Simple Pie Chart")} />
      <Box height="75vh">
        <PieChart />
      </Box>
    </Box>
  );
};

export default Pie;