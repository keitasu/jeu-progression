@echo off
node "%~dp0jeu.mjs"
if errorlevel 1 (pause & exit /b 1)
start "" "%~dp0index.html"
