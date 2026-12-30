import {Box, useTheme, Typography} from "@mui/material";
import Header from "../../components/Header";
import { Accordion } from '@mui/material';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {tokens} from "../../theme";
import { useLanguage } from "../../scenes/context/LanguageContext";



const FAQ = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);
    const { toggleLanguage, t } = useLanguage();
    

    return <Box>
        <Header title={t("FAQ")} subtitle={t("Frequently asked questions page")} />
        <Accordion >
            <AccordionSummary expandIcon={<ExpandMoreIcon/>}>
                <Typography 
                color={colors.greenAccent[500]} 
                variant="h5"
                >
                    {t("An Important Question")}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Typography>
                {t("Welcome to the admin dashboard. ")}<br></br>
                {t("Here, you can manage users, view analytics, and access key system features quickly and easily")}
                </Typography>
            </AccordionDetails>
         </Accordion>

         <Accordion  >
            <AccordionSummary expandIcon={<ExpandMoreIcon/>}>
                <Typography 
                color={colors.greenAccent[500]} 
                variant="h5"
                >
                    {t("Another Important Question")}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Typography>
                {t("Welcome to the admin dashboard. ")}<br></br>
                {t("Here, you can manage users, view analytics, and access key system features quickly and easily")}
                </Typography>
            </AccordionDetails>
         </Accordion>

         <Accordion >
            <AccordionSummary expandIcon={<ExpandMoreIcon/>}>
                <Typography 
                color={colors.greenAccent[500]} 
                variant="h5"
                >
                    {t("Some random questions")}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Typography>
                {t("Welcome to the admin dashboard. ")}<br></br>
                {t("Here, you can manage users, view analytics, and access key system features quickly and easily")}
                </Typography>
            </AccordionDetails>
         </Accordion>

         <Accordion >
            <AccordionSummary expandIcon={<ExpandMoreIcon/>}>
                <Typography 
                color={colors.greenAccent[500]} 
                variant="h5"
                >
                    {t("The final question")}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Typography>
                {t("Welcome to the admin dashboard. ")}<br></br>
                {t("Here, you can manage users, view analytics, and access key system features quickly and easily")}
                </Typography>
            </AccordionDetails>
         </Accordion>
    </Box>

}

export default FAQ;