#!/usr/bin/env pwsh

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "AI COLLEGE SYSTEM - WORKFLOW TEST" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Admin Login
Write-Host "`n[1] ADMIN LOGIN" -ForegroundColor Yellow
$adminResp = Invoke-WebRequest -Uri "http://localhost:5000/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body '{"username":"admin","password":"admin123"}' `
  -UseBasicParsing
$adminToken = ($adminResp.Content | ConvertFrom-Json).token
$adminData = ($adminResp.Content | ConvertFrom-Json).user
Write-Host "OK - Admin: $($adminData.username) ($($adminData.role))" -ForegroundColor Green

# Add Study Materials
Write-Host "`n[2] ADD STUDY MATERIALS" -ForegroundColor Yellow
$materials = @(
  'add material "Python Basics" to CSE',
  'add material "Advanced ML Concepts" to CSE',
  'add material "React Fundamentals" to IT'
)
foreach ($cmd in $materials) {
  $resp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
    -Method Post -ContentType "application/json" `
    -Headers @{ Authorization = "Bearer $adminToken" } `
    -Body (@{ message = $cmd } | ConvertTo-Json) `
    -UseBasicParsing
  $data = $resp.Content | ConvertFrom-Json
  Write-Host "  + $($data.message)" -ForegroundColor Green
}

# List Materials
Write-Host "`n[3] LIST ALL MATERIALS" -ForegroundColor Yellow
$showResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $adminToken" } `
  -Body '{"message":"show materials"}' `
  -UseBasicParsing
$showData = $showResp.Content | ConvertFrom-Json
Write-Host "OK - Found $($showData.materials.Count) materials" -ForegroundColor Green

# Send Broadcast
Write-Host "`n[4] BROADCAST NOTIFICATION" -ForegroundColor Yellow
$notifResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $adminToken" } `
  -Body '{"message":"send notification to all \"Deadline extended by one week!\""}' `
  -UseBasicParsing
$notifData = $notifResp.Content | ConvertFrom-Json
Write-Host "OK - $($notifData.message)" -ForegroundColor Green

# View Notifications
Write-Host "`n[5] VIEW NOTIFICATIONS" -ForegroundColor Yellow
$notifListResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $adminToken" } `
  -Body '{"message":"show notifications"}' `
  -UseBasicParsing
$notifListData = $notifListResp.Content | ConvertFrom-Json
Write-Host "OK - Found $($notifListData.notifications.Count) notifications" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "SYSTEM STATUS: OPERATIONAL" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
