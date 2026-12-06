$ErrorActionPreference = 'Stop'
Set-Location (Join-Path (Split-Path $PSScriptRoot -Parent) 'presentation')
npm install
npm run dev -- --host 127.0.0.1
