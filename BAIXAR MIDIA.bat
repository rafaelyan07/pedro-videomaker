@echo off
title Baixando a midia do site - Pedro Videomaker
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0baixar-midia.ps1"
