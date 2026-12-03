@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
title setup ssh server

net session >nul 2>&1
if errorlevel 1 (
    echo [!] run as administrator.
    pause
    exit /b 1
)

echo [*] checking OpenSSH Server...
for /f "tokens=2" %%S in ('powershell -NoProfile -Command "(Get-WindowsCapability -Online -Name OpenSSH.Server*).State"') do set "STATE=%%S"

if /i "!STATE!"=="Installed" (
    echo [+] already installed.
) else (
    echo [*] installing OpenSSH Server...
    powershell -NoProfile -Command "Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0" >nul 2>&1
    if errorlevel 1 (
        echo [!] failed to install OpenSSH Server. check internet connection.
        pause
        exit /b 1
    )
    echo [+] installed.
)

echo [*] configuring sshd service...
powershell -NoProfile -Command "Set-Service -Name sshd -StartupType Automatic -ErrorAction SilentlyContinue"
powershell -NoProfile -Command "Start-Service sshd -ErrorAction SilentlyContinue"

echo [*] checking firewall rule...
powershell -NoProfile -Command "if (-not (Get-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -ErrorAction SilentlyContinue)) { New-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -DisplayName 'OpenSSH Server (sshd)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 | Out-Null }"

echo [*] enabling password authentication...
if exist "C:\ProgramData\ssh\sshd_config" (
    powershell -NoProfile -Command "$f='C:\ProgramData\ssh\sshd_config'; (Get-Content $f) -replace '^#?PasswordAuthentication.*','PasswordAuthentication yes' | Set-Content $f"
) else (
    echo [!] sshd_config not found, skipping.
)

echo [*] restarting sshd...
powershell -NoProfile -Command "Restart-Service sshd -ErrorAction SilentlyContinue"

echo [*] checking port 22...
netstat -ano | findstr ":22 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo [!] port 22 is not listening. sshd may have failed to start.
    powershell -NoProfile -Command "Get-Service sshd | Select-Object Status,Name"
    pause
    exit /b 1
)

echo.
echo [+] done.
echo     IP addresses:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.*'} | ForEach-Object { '      ' + $_.IPAddress + ' (' + $_.InterfaceAlias + ')' }"
echo     port: 22
echo     user: %USERNAME%
echo.
pause
exit /b 0
