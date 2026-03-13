#!/usr/bin/env pwsh

Write-Host "Starting API tests for material management..." -ForegroundColor Cyan

# Test 1: Admin Login
Write-Host "`n1. Testing Admin Login..." -ForegroundColor Yellow
try {
  $loginResp = Invoke-WebRequest -Uri "http://localhost:5000/auth/login" `
    -Method Post `
    -ContentType "application/json" `
    -Body '{"username":"admin","password":"admin123"}' `
    -UseBasicParsing `
    -TimeoutSec 5
  
  $loginData = $loginResp.Content | ConvertFrom-Json
  $token = $loginData.token
  Write-Host "OK: Admin login successful" -ForegroundColor Green
} catch {
  Write-Host "ERROR: Login failed: $_" -ForegroundColor Red
  exit 1
}

# Test 2: Add Material
Write-Host "`n2. Testing Add Material..." -ForegroundColor Yellow
try {
  $addMaterialResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
    -Method Post `
    -ContentType "application/json" `
    -Headers @{ Authorization = "Bearer $token" } `
    -Body '{"message":"add material \"Chapter 1 Notes\" to CSE"}' `
    -UseBasicParsing `
    -TimeoutSec 5
  
  $materialData = $addMaterialResp.Content | ConvertFrom-Json
  Write-Host "OK: $($materialData.message)" -ForegroundColor Green
} catch {
  Write-Host "ERROR: $_" -ForegroundColor Red
}

# Test 3: Show Materials
Write-Host "`n3. Testing Show Materials..." -ForegroundColor Yellow
try {
  $showResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
    -Method Post `
    -ContentType "application/json" `
    -Headers @{ Authorization = "Bearer $token" } `
    -Body '{"message":"show materials"}' `
    -UseBasicParsing `
    -TimeoutSec 5
  
  $showData = $showResp.Content | ConvertFrom-Json
  Write-Host "OK: Found $($showData.materials.Count) material(s)" -ForegroundColor Green
  foreach ($mat in $showData.materials) {
    Write-Host "  - $($mat.title) ($($mat.course))" -ForegroundColor Cyan
  }
} catch {
  Write-Host "ERROR: $_" -ForegroundColor Red
}

Write-Host "`nDone!" -ForegroundColor Cyan
