@echo off
chcp 65001 >nul
title BOT・AETHAELメ - Instalador
cd /d "%~dp0"
echo ==========================================
echo       BOT・AETHAELメ - INSTALACAO
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado.
  echo Instale Node.js 22.8.0 ou superior: https://nodejs.org/
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERRO] npm nao encontrado. Reinstale o Node.js incluindo o npm.
  pause
  exit /b 1
)
node -v
npm -v
echo.
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo [AVISO] FFmpeg nao encontrado no PATH.
  echo O bot inicia, mas conversao de figurinhas e videos precisa do FFmpeg.
  echo Instale FFmpeg e adicione a pasta bin ao PATH do Windows.
  echo.
)
echo Instalando dependencias (incluindo Baileys)...
if exist package-lock.json (
  call npm ci
) else (
  call npm install
)
if errorlevel 1 (
  echo.
  echo [ERRO] A instalacao falhou. Verifique internet e a versao do Node.js.
  pause
  exit /b 1
)
echo.
echo [SUCESSO] Dependencias instaladas.
echo Execute INICIAR-BOT.bat para ligar o bot.
pause
