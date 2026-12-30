# 将站点构建为 GitHub Pages 静态包，组装发布目录并推送到 gh-pages 分支（首次创建该分支）
# 用法：在仓库根目录执行  .\deploy-pages.ps1
# 仓库 Settings -> Pages 选择 gh-pages 分支后生效：https://zwb9792.github.io/blog/
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$stage = Join-Path $env:TEMP 'blog-gh-pages'

Write-Host '[1/4] 构建前端（base=/blog/，输出到 web/dist-pages）...'
Push-Location (Join-Path $root 'web')
$env:VITE_BASE = '/blog/'
$env:VITE_OUT = 'dist-pages'
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; throw 'vite build 失败' }
Remove-Item Env:VITE_BASE, Env:VITE_OUT
Pop-Location

Write-Host '[2/4] 组装发布目录...'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null
Copy-Item (Join-Path $root 'web\dist-pages\*') $stage -Recurse
# 门户引用的共享资源 + 各静态作品子项目（SPA 的 Resume 页也依赖 resume/ 下的 css、lib、images）
foreach ($d in 'css', 'js', 'images', 'img', 'font', 'fonts', 'cattle', 'JD', 'mobile', 'music', 'myProject', 'scroller', 'tuniu', 'game_plane', 'resume') {
  Copy-Item (Join-Path $root $d) $stage -Recurse
}
Get-ChildItem $stage -Recurse -Force -File -Include '.project', 'Thumbs.db' | Remove-Item -Force
Set-Content -Path (Join-Path $stage '.nojekyll') -Value ''

# GitHub Pages 没有服务端路由兜底：未知路径统一交给 404.html 重写回 SPA（spa-github-pages 方案）
$notFound = @'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>跳转中…</title>
<script>
(function () {
  var keep = 1; // 保留的第一段路径 = /blog
  var l = window.location;
  var seg = l.pathname.split('/');
  if (seg[seg.length - 1].indexOf('.') !== -1) return; // 带扩展名的是静态资源，不重定向
  l.replace(
    l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
    seg.slice(0, 1 + keep).join('/') + '/?/' +
    l.pathname.slice(1).split('/').slice(keep).join('/').replace(/&/g, '~and~') +
    (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '')
  );
})();
</script>
</head>
<body></body>
</html>
'@
[IO.File]::WriteAllText((Join-Path $stage '404.html'), ($notFound -replace "`r`n", "`n"))

$size = [math]::Round((Get-ChildItem $stage -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 1)
Write-Host ("[3/4] 发布目录：{0}（{1} 个文件，{2} MB）" -f $stage, (Get-ChildItem $stage -Recurse -File).Count, $size)

Write-Host '[4/4] 同步 gh-pages 分支...'
$pages = Join-Path $env:TEMP 'blog-gh-pages-git'
$remote = 'git@github.com:zwb9792/blog.git'
if (Test-Path $pages) { Remove-Item $pages -Recurse -Force }
if (git ls-remote --heads $remote gh-pages) {
  git clone --quiet --branch gh-pages --single-branch $remote $pages
  if ($LASTEXITCODE -ne 0) { throw '克隆 gh-pages 失败' }
} else {
  New-Item -ItemType Directory -Path $pages | Out-Null
  Push-Location $pages
  git init -b gh-pages 2>$null | Out-Null
  Pop-Location
}
# 用新发布内容整体替换旧内容（保留 .git），提交到分支顶端后普通推送，不覆盖任何历史
Get-ChildItem $pages -Force | Where-Object { $_.Name -ne '.git' } | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $stage '*') -Destination $pages -Recurse -Force
Push-Location $pages
git add -A
if (git status --porcelain) {
  git -c core.autocrlf=false commit -q -m 'deploy: 更新 GitHub Pages 静态站'
  $ok = $false
  for ($i = 1; $i -le 3 -and -not $ok; $i++) {
    git push origin gh-pages
    if ($LASTEXITCODE -eq 0) { $ok = $true } else { Write-Host "推送失败，重试 $i/3..." }
  }
  if (-not $ok) { Pop-Location; throw '推送 gh-pages 失败' }
} else {
  Write-Host '内容无变化，跳过提交'
}
Pop-Location
Write-Host '完成。线上地址：https://zwb9792.github.io/blog/ （Pages 若未开启：仓库 Settings -> Pages -> gh-pages 分支）'
