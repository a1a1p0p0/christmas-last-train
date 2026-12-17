# 圣诞夜最后一班列车 · 自助生成

- `maker.html`：自助制作页。填收礼人、署名、文案，选照片，一键生成专属链接。
- `index.html`：收礼人页。读 URL 参数 `to` / `from` / `msg` / `photo`（photo 为 https 图片直链）渲染完整体验：动态雾气、下拉检票、粒子光线巡游、爱心闭合、车票进树点开卡、《平安夜》八音盒音乐与音效。
- `photos/`：用 GitHub token 兜底上传时，照片存这里（公开仓库，任何人可见）。

照片上传顺序：catbox.moe → uguu.se → 本仓库（需一次性 fine-grained token，只存制作人手机浏览器 localStorage）。

隐私：本仓库公开。照片、名字、文案任何拿到链接的人都能看到，不要上传不想公开的照片。
