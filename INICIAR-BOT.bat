@echo off
chcp 65001 >nul
title BOT・AETHAELメ
cd /d "%~dp0"
if not exist node_modules (
  echo [ERRO] Dependencias ausentes. Execute INSTALAR-DEPENDENCIAS.bat primeiro.
  pause
  exit /b 1
)
call npm start
pause
