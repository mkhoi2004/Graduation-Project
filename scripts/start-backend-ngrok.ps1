param(
  [string]$NgrokDomain = "awaited-easy-marten.ngrok-free.app",
  [int]$ApiPort = 3000
)

$ErrorActionPreference = "Stop"

Write-Host "=== DentalKhoi: Khoi dong Backend + Ngrok ===" -ForegroundColor Cyan

# 1. Kiem tra SQL Server cong 1433
$sqlOpen = Test-NetConnection -ComputerName localhost -Port 1433 -WarningAction SilentlyContinue
if (-not $sqlOpen.TcpTestSucceeded) {
  Write-Host "[!] SQL Server (localhost:1433) chua mo. Hay Start service 'SQL Server (SQLEXPRESS)' truoc!" -ForegroundColor Red
  exit 1
}
Write-Host "[OK] SQL Server dang chay tren localhost:1433" -ForegroundColor Green

# 2. Kiem tra ngrok
$ngrokCmd = Get-Command ngrok -ErrorAction SilentlyContinue
if (-not $ngrokCmd) {
  Write-Host "[!] Chua tim thay lenh 'ngrok'. Cai nhanh bang PowerShell:" -ForegroundColor Yellow
  Write-Host "    winget install ngrok.ngrok" -ForegroundColor White
  Write-Host "    ngrok config add-authtoken <TOKEN_CUA_BAN>" -ForegroundColor White
  exit 1
}

# 3. Khoi dong Backend API neu cong 3000 chua mo
$apiOpen = Test-NetConnection -ComputerName localhost -Port $ApiPort -WarningAction SilentlyContinue
if (-not $apiOpen.TcpTestSucceeded) {
  Write-Host "[*] Dang mo cua so Backend API (port $ApiPort)..." -ForegroundColor Yellow
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..'; npm run dev:api"
  Start-Sleep -Seconds 3
} else {
  Write-Host "[OK] Backend API da chay san tren port $ApiPort" -ForegroundColor Green
}

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "  Thong tin gan len Vercel (Environment Variables):" -ForegroundColor Green
Write-Host "  Key   : VITE_API_URL" -ForegroundColor White
Write-Host "  Value : https://$NgrokDomain/api" -ForegroundColor Yellow
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""

# 4. Mo ngrok tunnel (neu dung domain tinh free da claim)
if ($NgrokDomain) {
  ngrok http --domain=$NgrokDomain $ApiPort
} else {
  ngrok http $ApiPort
}
