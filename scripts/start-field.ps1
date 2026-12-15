#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidateRange(1, 65535)] [int]$Port = 5188,
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $project 'dist'
$baseUrl = "http://127.0.0.1:$Port/"
$entryUrl = $baseUrl + '#/library'

function Get-FieldDigest([string]$FilePath) {
    $sha = [Security.Cryptography.SHA256]::Create()
    try {
        return [BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($FilePath))).Replace('-', '')
    } finally { $sha.Dispose() }
}

function Test-FieldListener {
    $listeners = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    foreach ($item in $listeners) {
        if ($item.Port -eq $Port -and $item.Address.ToString() -in @('127.0.0.1', '0.0.0.0', '::')) {
            return $true
        }
    }
    return $false
}

function Test-FieldRelease {
    # Compare the local build, including its private teaching index when installed.
    foreach ($file in $release) {
        $response = $null
        $hash = $null
        try {
            $request = [Net.HttpWebRequest]::Create($baseUrl + $file.Path)
            $request.Proxy = $null
            $request.AllowAutoRedirect = $false
            $request.Timeout = 2500
            $request.ReadWriteTimeout = 2500
            $request.KeepAlive = $false
            $response = $request.GetResponse()
            if ($response.StatusCode -ne 200 -or $response.ContentLength -ne $file.Length) { return $false }
            $hash = [Security.Cryptography.SHA256]::Create()
            $bytes = $hash.ComputeHash($response.GetResponseStream())
            if ([BitConverter]::ToString($bytes).Replace('-', '') -ne $file.SHA256) { return $false }
        } catch {
            return $false
        } finally {
            if ($null -ne $hash) { $hash.Dispose() }
            if ($null -ne $response) { $response.Dispose() }
        }
    }
    return $true
}

try {
    $index = Join-Path $dist 'index.html'
    if (-not (Test-Path -LiteralPath $index -PathType Leaf)) {
        throw "找不到 dist\index.html。请在 $project 完成 npm run build 后重试。"
    }
    $html = [IO.File]::ReadAllText($index)
    if ($html -notmatch '<title>FIELD MASTER' -or $html -notmatch 'src="/(assets/index-[\w-]+\.js)"') {
        throw 'dist 目录中的首页与 FIELD MASTER 发布格式不符。请重新构建。'
    }
    $paths = @('index.html', $Matches[1])
    if (Test-Path -LiteralPath (Join-Path $dist 'field-study\study.json') -PathType Leaf) {
        $paths += 'field-study/study.json'
    }
    $release = foreach ($path in $paths) {
        $local = Get-Item -LiteralPath (Join-Path $dist $path)
        [pscustomobject]@{
            Path = $path
            Length = $local.Length
            SHA256 = (Get-FieldDigest $local.FullName)
        }
    }
    if (Test-FieldListener) {
        if (-not (Test-FieldRelease)) {
            throw "端口 $Port 上的服务与当前工作台版本不符或未响应。已保留原进程。请使用 -Port 指定其他端口。"
        }
        Write-Output "FIELD MASTER | Reused | $entryUrl"
    } else {
        $vite = Join-Path $project 'node_modules\vite\bin\vite.js'
        $node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if (-not $node -or -not (Test-Path -LiteralPath $vite -PathType Leaf)) {
            throw '未找到 Node.js 或本地 Vite。请检查 Node.js 与项目依赖。'
        }
        $arguments = "node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port $Port --strictPort"
        $preview = Start-Process -FilePath $node.Source -ArgumentList $arguments -WorkingDirectory $project -WindowStyle Hidden -PassThru
        $ready = $false
        try {
            $timer = [Diagnostics.Stopwatch]::StartNew()
            do {
                Start-Sleep -Milliseconds 180
                if ($preview.HasExited) { break }
                if ((Test-FieldListener) -and (Test-FieldRelease)) {
                    $ready = $true
                    break
                }
            } while ($timer.Elapsed.TotalSeconds -lt 15)
            if (-not $ready) { throw "未能在端口 $Port 启动并核实当前版本。请检查依赖与端口。" }
        } finally {
            # Only this invocation's child can be stopped on a failed launch.
            if (-not $ready -and -not $preview.HasExited) { $preview.Kill() }
        }
        Write-Output "FIELD MASTER | Started PID $($preview.Id) | $entryUrl"
    }
    if (-not $NoBrowser) { Start-Process -FilePath $entryUrl }
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
}
