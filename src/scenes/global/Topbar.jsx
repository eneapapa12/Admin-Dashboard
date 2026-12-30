import { Box, IconButton, useTheme, Tooltip, InputBase } from "@mui/material";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ColorModeContext, tokens } from "../../theme";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import LogoutIcon from '@mui/icons-material/Logout';
import SearchIcon from "@mui/icons-material/Search";
import TranslateIcon from "@mui/icons-material/Translate";
import { useLanguage } from "../../scenes/context/LanguageContext";
import { useSearch } from "../../scenes/context/SearchContext";
import { useAuth } from "../../scenes/auth/AuthContext";



const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const { toggleLanguage, t } = useLanguage();
  const { searchValue, setSearchValue } = useSearch();

  const handleInputChange = (e) => {
    setSearchValue(e.target.value);
  };

  const handleLogout = () => {
    // Clear user session data from localStorage (or cookies if you use those)
    localStorage.removeItem("user"); // adjust key if needed

    // Redirect to login page
    navigate("/login", { replace: true });
  };

  return (
    <Box display="flex" justifyContent="space-between" p={2}>
      {/* Search Bar */}
      <Box
        display="flex"
        backgroundColor={colors.primary[400]}
        borderRadius="3px"
      >
        <InputBase
          sx={{ ml: 2, flex: 1, color: "#fff" }}
          placeholder={t("search")}
          value={searchValue}
          onChange={handleInputChange} // filter as you type
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // prevent form submit if any
            }
          }}
        />
        <IconButton type="button" sx={{ p: 1 }}>
          <SearchIcon />
        </IconButton>
      </Box>

      {/* Icons */}
      <Box display="flex">
        <Tooltip title={t("translate")}>
          <IconButton onClick={toggleLanguage}>
            <TranslateIcon />
          </IconButton>
        </Tooltip>
        <IconButton onClick={colorMode.toggleColorMode}>
          {theme.palette.mode === "dark" ? (
            <Tooltip title={t("lightMode")}>
              <DarkModeOutlinedIcon />
            </Tooltip>
          ) : (
            <Tooltip title={t("darkMode")}>
              <LightModeOutlinedIcon />
            </Tooltip>
          )}
        </IconButton>
        <Tooltip title={t("notifications")}>
          <IconButton>
            <NotificationsOutlinedIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title={t("settings")}>
          <IconButton>
            <SettingsOutlinedIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title={t("profile")}>
          <IconButton>
            <PersonOutlinedIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title={t("Log Out")}>
          <IconButton onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default Topbar;
