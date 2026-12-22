# 《今晚，星星为你亮起》star-v2（bobo 写实云杉基底）

流程：解开缎带开礼盒 → 云杉在极光冰湖雪山前生长点亮 → 「我们的回忆」
3–6 张情侣照片轨道（左右滑动惯性、点一张飞向镜头+日期回忆、点空白返回）
→「收下祝福」手写信。音乐为明亮高八度音乐盒，首次触摸自动播放，可静音。

## 定制
改 `config.js`：to/from/date/theme/title/subtitle/photos[{src,date,text}]/
finalLines/letter/music。照片 src 可为 URL 或 data URI。
或打开 `admin.html`（卖家后台，勿发收礼人）：生成带参链接（#c=，不含上传照片）、
下载 config.js、生成二维码居中分享卡。链接也可直接带 ?to=名字&from=署名。

## 部署
- GitHub Pages：整个目录上传到 star-v2/，入口 index.html（不覆盖 star-final）。
- 花生壳（国内直开）：用「star-v2-花生壳部署.zip」（根目录即 index），
  上传 https://hsk.oray.com/drop 并登录认领长期保留；公开地址填回后台生成分享卡。
- 照片版：后台下载 config.js 替换 ZIP 内同名文件后重新上传。

## 出处
基于 bobo8886/noel-atelier（MIT，见 LICENSE/NOTICE.md/THIRD_PARTY_NOTICES.md）。
真机微信 GPU 帧率/触摸手感/音乐听感未验；WebGL 不可用时走原项目 Canvas 兜底
（兜底无照片轨道幕）。
