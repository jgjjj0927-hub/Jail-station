net stop sshd & sc delete sshd & dism /online /remove-capability /capabilityname:OpenSSH.Server~~~~0.0.1.0 & rmdir /s /q "C:\ProgramData\ssh" & netsh advfirewall firewall delete rule name="OpenSSH-Server-In-TCP"
netsh advfirewall firewall show rule name="OpenSSH-Server-In-TCP"
netsh advfirewall firewall delete rule name="OpenSSH-Server-In-TCP"
netsh advfirewall firewall add rule name="OpenSSH-Server-In-TCP" dir=in action=allow protocol=TCP localport=22 profile=any
