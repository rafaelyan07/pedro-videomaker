@echo off
setlocal enabledelayedexpansion
title Publicar no GitHub - Pedro Videomaker
cd /d "%~dp0"
color 0B

echo.
echo  ============================================================
echo   PUBLICAR O SITE NO GITHUB
echo  ============================================================
echo.
echo  ANTES DE CONTINUAR, crie o repositorio VAZIO no GitHub:
echo.
echo    1. Abra  https://github.com/new
echo    2. Repository name:  pedro-videomaker
echo    3. Marque  Public
echo    4. NAO marque "Add a README file"
echo       (nem .gitignore, nem license - tem que nascer vazio)
echo    5. Clique em  Create repository
echo.
echo  ------------------------------------------------------------
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo  [ERRO] Git nao encontrado no PATH.
  echo  Instale em https://git-scm.com/download/win e rode de novo.
  echo.
  pause
  exit /b 1
)

set /p USUARIO="  Seu usuario do GitHub: "
if "%USUARIO%"=="" (
  echo  [ERRO] Usuario vazio. Abortando.
  pause
  exit /b 1
)

set REPO=pedro-videomaker

echo.
echo  ------------------------------------------------------------
echo   Preparando o repositorio local...
echo  ------------------------------------------------------------
echo.

if exist ".git" (
  echo  Removendo .git anterior ^(estava corrompido^)...
  rmdir /s /q ".git"
)

git init -b main
if errorlevel 1 goto erro

git add -A
if errorlevel 1 goto erro

git -c user.name="YanTech Labs" -c user.email="rafaelyan53@gmail.com" ^
    commit -m "Site Pedro Videomaker - cinegrafia cirurgica"
if errorlevel 1 goto erro

git remote add origin https://github.com/%USUARIO%/%REPO%.git

echo.
echo  ------------------------------------------------------------
echo   Enviando para o GitHub...
echo.
echo   Se abrir uma janela pedindo login, faca o login normalmente.
echo   Eu nao vejo nem guardo sua senha - quem cuida disso e o
echo   proprio Git Credential Manager do Windows.
echo  ------------------------------------------------------------
echo.

git push -u origin main
if errorlevel 1 goto erropush

echo.
echo  ============================================================
echo   PRONTO! Codigo no ar em:
echo   https://github.com/%USUARIO%/%REPO%
echo  ============================================================
echo.
echo  AGORA LIGUE O GITHUB PAGES ^(para o site ficar acessivel^):
echo.
echo    1. Abra  https://github.com/%USUARIO%/%REPO%/settings/pages
echo    2. Em "Source" escolha  Deploy from a branch
echo    3. Branch:  main    Pasta:  / (root)
echo    4. Clique em  Save
echo.
echo    Em 1-2 minutos o site estara em:
echo    https://%USUARIO%.github.io/%REPO%/
echo.
pause
exit /b 0

:erropush
echo.
echo  [ERRO] O push falhou. Causas mais comuns:
echo.
echo    - O repositorio nao existe ainda ^(crie em github.com/new^)
echo    - O nome de usuario foi digitado errado
echo    - O repositorio foi criado COM README ^(precisa nascer vazio^)
echo    - Login cancelado ou sem permissao
echo.
echo  Corrija e rode este arquivo de novo.
echo.
pause
exit /b 1

:erro
echo.
echo  [ERRO] Falha ao preparar o repositorio local. Veja a mensagem acima.
echo.
pause
exit /b 1
