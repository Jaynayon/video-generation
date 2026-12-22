# Static file server for review pages on machines without Node.
# Serves multisport-short/ on http://127.0.0.1:4173/ (loopback only) and accepts
# POST /__save/<name>.png to store a review still in
# characters/wardrobe/review-candidates/.
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\multisport-short')).Path
$saveDir = Join-Path $root 'characters\wardrobe\review-candidates'
$mime = @{ '.html'='text/html'; '.js'='text/javascript'; '.mjs'='text/javascript'; '.json'='application/json';
  '.glb'='model/gltf-binary'; '.png'='image/png'; '.svg'='image/svg+xml'; '.css'='text/css' }
$listener = New-Object System.Net.Sockets.TcpListener ([System.Net.IPAddress]::Loopback, 4173)
$listener.Start()
Write-Host 'Serving' $root 'on http://127.0.0.1:4173/'
$latin = [System.Text.Encoding]::GetEncoding(28591)
function Send-Response($stream, [int]$status, [string]$type, [byte[]]$body) {
  $head = "HTTP/1.1 $status OK`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
  $bytes = [System.Text.Encoding]::ASCII.GetBytes($head)
  $stream.Write($bytes, 0, $bytes.Length)
  if ($body.Length) { $stream.Write($body, 0, $body.Length) }
}
while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $client.ReceiveTimeout = 5000
    $stream = $client.GetStream()
    $buffer = New-Object byte[] 65536
    $data = New-Object System.IO.MemoryStream
    $headerEnd = -1
    while ($headerEnd -lt 0) {
      $n = $stream.Read($buffer, 0, $buffer.Length)
      if ($n -le 0) { break }
      $data.Write($buffer, 0, $n)
      $headerEnd = $latin.GetString($data.ToArray()).IndexOf("`r`n`r`n")
    }
    if ($headerEnd -lt 0) { continue }
    $header = $latin.GetString($data.ToArray(), 0, $headerEnd)
    $parts = ($header -split "`r`n")[0] -split ' '
    $method = $parts[0]
    $path = [Uri]::UnescapeDataString(($parts[1] -split '\?')[0])
    $length = 0
    if ($header -match '(?im)^Content-Length:\s*(\d+)') { $length = [int]$Matches[1] }
    while ($data.Length -lt $headerEnd + 4 + $length) {
      $n = $stream.Read($buffer, 0, $buffer.Length)
      if ($n -le 0) { break }
      $data.Write($buffer, 0, $n)
    }
    $empty = New-Object byte[] 0
    if ($method -eq 'POST' -and $path -match '^/__save/([A-Za-z0-9._-]+\.png)$') {
      $all = $data.ToArray()
      $body = New-Object byte[] $length
      [Array]::Copy($all, $headerEnd + 4, $body, 0, $length)
      [System.IO.File]::WriteAllBytes((Join-Path $saveDir $Matches[1]), $body)
      Send-Response $stream 200 'text/plain' $empty
    } elseif ($method -eq 'GET') {
      $file = [System.IO.Path]::GetFullPath((Join-Path $root ('.' + $path)))
      if ($file.StartsWith($root + '\') -and (Test-Path -LiteralPath $file -PathType Leaf)) {
        $ext = [System.IO.Path]::GetExtension($file).ToLower()
        $type = 'application/octet-stream'
        if ($mime.ContainsKey($ext)) { $type = $mime[$ext] }
        Send-Response $stream 200 $type ([System.IO.File]::ReadAllBytes($file))
      } else { Send-Response $stream 404 'text/plain' $empty }
    } else { Send-Response $stream 405 'text/plain' $empty }
  } catch { Write-Host 'Request failed:' $_.Exception.Message }
  finally { $client.Close() }
}
