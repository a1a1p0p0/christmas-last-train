# 《今晚，星星为你亮起》完整版（Noel 树引擎）
五幕：拉丝带开珍珠礼盒 → 丝带螺旋织树饰品飞入 → 拖水晶星上树顶灯光波全亮极光 →
3–6 张情侣照片轨道飞出（滑动惯性/点击飞向镜头+日期回忆）→ 照片心形聚拢、星光拼名告白、隐藏信件。
## 定制
改 `config.js`：to/from/date/theme/photos[{src,date,text}]/finalLines/letter/music。
或打开 `admin.html`（卖家后台，勿发收礼人）：生成带参链接（不含上传照片）、下载 config.js、生成居中二维码分享卡。
## 部署
- GitHub Pages：整个目录上传，入口 index.html。
- 花生壳（国内直开）：用「花生壳部署.zip」（根目录即 index），上传 https://hsk.oray.com/drop 并登录认领长期保留；公开地址填回后台生成分享卡。
- 照片版：后台下载 config.js 替换 ZIP 内同名文件后重新上传。
## 出处
树/丝带/粒子/后期引擎基于 Acrelate/NoelGreetings（MIT，见 LICENSE/NOTICE.md）；Three.js MIT。
真机微信 GPU 帧率/触摸手感未验，低端自动减粒子。

## 2026-12-21 精修版
Astra 审片后精修：去满屏放射线、梅子紫背景收洋红、bloom 收至 threshold .88/strength .38、礼盒珍珠漆面+香槟金边+金结心、拖拽柄改水晶吊坠、拖拽星改小水晶星、目标圈缩小下移不压标题、树顶立体水晶星、照片珍珠金框、烟花减量、音乐升八度明亮音乐盒（112BPM+分解和弦伴奏）。审片原文见 ASTRA-REVIEW-2026-12-21.md。
