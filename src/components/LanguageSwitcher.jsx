// src/components/LanguageSwitcher.jsx
import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import TranslateIcon from '@mui/icons-material/Translate';
import { useLanguage } from '../scenes/context/LanguageContext';

const LanguageSwitcher = () => {
  const { toggleLanguage, t } = useLanguage();

  return (
    <Tooltip title={t("translate")}>
      <IconButton onClick={toggleLanguage}>
        <TranslateIcon />
      </IconButton>
    </Tooltip>
  );
};

export default LanguageSwitcher;
