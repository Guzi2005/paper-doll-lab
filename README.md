![Papier à Porter · 多莉站在中央，帽子、衣服和鞋子在两侧依次排开，下方是折扇、花束和玩具](docs/cover.jpg)

<p align="center"><strong>Papier à Porter · 纸上裁衣</strong><br>
从旧图版剪下纸衣，沿帽檐分片，转动试戴，循着原图注读回每一件。<br>
<em>Cut out paper dolls, pivot a hat around its brim and reconnect each piece to its printed caption.</em></p>

<p align="center"><a href="https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy">在线换装</a>　·　<a href="#pivot">转动帽檐</a>　·　<a href="#rembg">对照 rembg</a>　·　<a href="#captions">图注识别</a>　·　<a href="#quick-start">本地试玩</a></p>

[![W&W Wiki 正式站实测。多莉穿铃鼓装，贝波抱着吉他，红帽向右转 10°](docs/play.png)](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy)

在 [W&W Wiki 意大利篇](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy)让多莉和贝波同时登场。点右上角头像切换衣橱，左右拖动帽子就能调整角度。上图截自正式站，贝波的红帽向右转了 10°。

<a id="pivot"></a>
## 钉住帽檐中点，转动整顶帽子

![贝波在相同位置试戴红帽，左转 20°、水平、右转 20°，靛蓝色锚点始终不动](docs/angles.png)

靛蓝色圆点是转轴，虚线标出角度。三张试戴图共用一张红帽、一道切缝和一个佩戴位置。点本地示例里的任一角度，或拖动 **Hat tilt**，看帽檐如何沿头发转动。

![整片覆盖挡住脸，沿印刷线分出前片后，帽檐在额前，帽底藏到脑后](docs/brim.png)

先画整顶帽子，再画贝波，最后只把前片盖回额前。浅色小点引导[切缝](src/brim.js)沿着墨线走。转轴在[图版清单](demo/italy.js)里单独记为 `pivot: [565, 1133]`，加上佩戴偏移后落在 `[263, 678]`。前后片共用[同一次旋转](src/pose.js)，调角度不用重新对齐。

<a id="rembg"></a>
## 留下白袖，剪掉白折耳

![同一意大利图版的铃鼓装、吉他和红帽。每行从左到右为原稿、rembg U²-Net、rembg U²-Netp、纸上裁衣](docs/models.png)

两款 [rembg](https://github.com/danielgatis/rembg) 模型都保住了交叉鞋带，却把白袖和举铃鼓的手一起抹掉了。吉他上的手指和袖口也出现了不同程度的透明。红帽上，U²-Net 和纸偶裁切都把邻片分开了，U²-Netp 还带进了右上角的吉他。

每件取自同一张[扫描图](demo/italy.webp)，按外框向四边各留 18 像素。rembg 自动去底。纸偶流程还读取**人工轮廓初稿、折耳铰链和图注框**，用这些信息区分同样是白色的纸边与衣料。展示的遮罩保留原始透明度，未经手修。

[13 个既有检查点](docs/points.json)里，U²-Net 通过 11 个，U²-Netp 通过 10 个，引导裁切通过 13 个。这些点原本就用于纸偶流程验收，只检查三件贴片的局部保留和排除情况，不能代表整图准确率。[看铃鼓装试穿](docs/comparison.png) · [复测与输入说明](docs/evidence.md)

<a id="captions"></a>
## 图注能读，也能找到它指的那件纸衣

![图注原字、RapidOCR 机器识别、人工校订与对应纸片。吉他一行的识别稿漏了字母 I](docs/captions.png)

[RapidOCR](https://github.com/RapidAI/RapidOCR) 从整页读到 26 行。程序按[文字位置](src/captions.js)将 16 行归到示例中六件贴片的人工图注框，标题和未收录物件等其余 10 行留待核对。裁切时，图注框还能阻止邻近文字粘上白袖。

贝波的吉他是个好例子。识别稿留下了 `GUTAR.`，对照原字能看出漏了一个 `I`。打开 **Show detected lines** 可以逐行核对。校订文字单独保存，不改写[机器原稿](demo/lines.json)。

[![正式站点选贝波的吉他，原字与释读在纸片旁同时出现](docs/reader.png)](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy&piece=guitar&view=read)

[打开原图版](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy&piece=guitar&view=read)点吉他或旁边的图注，就能核对原字与释读。上图为站内阅读界面，自动识别与逐行校对的对照见本地示例。

<a id="quick-start"></a>
## 本地试玩

Node.js 20 或更高版本即可运行。浏览器在本地裁切图版，直接读取已保存的 rembg 遮罩与 OCR 行坐标。只有[重新运行两款模型或 OCR](docs/evidence.md)才需要安装相应依赖。

```sh
git clone https://github.com/Guzi2005/paper-doll-lab.git
cd paper-doll-lab
npm start
```

打开[本地试衣间](http://127.0.0.1:4173/)，在 **Wardrobe** 切换多莉和贝波，用 **Save dressed PNG** 导出透明试穿图。多莉的白头巾沿用[手修轮廓](demo/italy.js)，标记为 `locked`，再次运行保留裁线、前片与佩戴位置。

- **Bring a sheet** 读取自己的 PNG、JPEG 或 WebP 和 JSON 清单。[清单格式及示例](docs/workflow.md)
- **Controlled experiment** 展开带有已知理想裁线的合成测试。在 **Flaps** 下开关 **Mask tabs**，检查折耳误入粗稿的情况。**Save sample sheet + JSON** 可下载一对能直接读回的样本。
- **Save proposal** 保存初稿、参数、候选裁线、检查点及局部损失。通过硬性检查后可导出抗锯齿透明 PNG，图像左上角的坐标在 `origin` 里。

## 裁切过程

| 环节 | 实现 | 容易出错的部位 |
| --- | --- | --- |
| 估计纸色 | 在粗稿外取样，剔除深色和彩色污染，用局部亮度分位区间估计 RGB 纸色，再插值 | 泛黄、书脊阴影、褪色 |
| 约束边界 | 保留稿内核心。强墨线起步，弱墨线只在有支撑时加入。邻片、图注和折耳提供禁止区域 | 紧挨裙边的字、鞋旁的另一件衣服 |
| 判定折耳 | 四边形头两点是铰链。沿外法线偏移，保留有色布料及深色核心，检查折耳与粗稿重叠的比例 | 肩膀和鞋口被误切 |
| 分辨白色空隙 | 按连通区域计算被粗稿支持的比例。低于 45% 时只保留稿内部分 | 手臂贴近裙边形成的白三角 |
| 输出裁线 | 在环形边界上平滑，保留尖角，简化为直线和二次曲线，按需向墨线中间收边 | 锯齿、断指、帽尖变钝 |
| 验收 | 在同一个图版坐标系里比较遮罩。按面积列出前五处连续缺失，并检查必须保留和必须透明的像素 | 整体重合率很高，指尖却消失 |

[像素与轮廓](src/cutout.js) · [差异与保护](src/review.js) · [图版工作流](src/sheet.js) · [清单格式和代码示例](docs/workflow.md)

在印刷线交叉的袖口处，两个色块可能只在像素的顶点相接。跟踪轮廓时保留该点的两条出边，按顺时针方向继续，避免把整条裙摆截断。帽檐只在预估曲线两侧各 7 像素内找墨线，锚点固定，防止跳到相邻的帽带上。

<a id="benchmark"></a>
## 受控实验

<details>
<summary>展开四组测试结果和一个容易遗漏的失败案例</summary>


[自绘测试样本](demo/fixture.js)是一件有白围裙、袖口、细手指和鞋的衣装。它有一条已知的理想裁线和一份独立编写的粗稿。理想裁线只用于绘制和评分。折耳误收组沿用普通纸色，把两个折耳明确画进粗稿。四组都使用同一套阈值，未按结果逐张挑选。

各栏为与理想裁线围成区域的交并比（IoU），单位为百分比。最后一栏仅比较内侧 2 像素边界带。

| 输入 | 单阈值 | 粗稿 | 初版 | 改进后关闭折耳处理 | 改进后开启 | 边界 IoU · 粗稿 → 开启 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 普通纸 Ivory | 64.20 | 93.17 | 92.79 | 97.71 | 97.68 | 22.49 → 59.09 |
| 泛黄 Foxed | 38.41 | 93.17 | 92.78 | 97.64 | 97.64 | 22.49 → 58.88 |
| 褪色断线 Faded | 53.39 | 93.17 | 96.35 | 97.31 | 97.11 | 22.49 → 55.03 |
| 折耳误收 Flaps | 64.20 | 89.14 | 92.75 | 94.39 | 97.86 | 21.02 → 61.39 |

**一次失败比总分更有用。** 普通纸上，初版通过全部 8 个检查点，IoU 却从粗稿的 93.17% 降到 92.79%。封闭空隙一律填满，使手臂和裙子之间多出一片纸白。加入连通区支持判定，并把裁线向 2 像素宽的印刷线中心收 1 像素后，多收的面积从 3,232 像素降到 506 像素。与此同时，漏掉的面积从 1 像素升到 471 像素。保留完整外缘时可把 `inset` 设为 0。

**折耳处理也有代价。** 粗稿已经避开折耳时，前三组的分数变化在 0.2 个百分点以内。粗稿包进折耳后，它把 IoU 从 94.39% 提到 97.86%。因此保留开关，并在已有精细轮廓时提供窄带重算。

- 单阈值保留 `min(R,G,B) < 185` 的像素。初版和改进版使用相同粗稿、折耳、阈值 29、闭合半径 2 和平滑强度 2。初版 `minSupport=0, inset=0`，改进版 `minSupport=0.45, inset=1`。关闭折耳处理会同时停用折耳掩膜与对应的毛刺修剪。
- 这是**同一件自绘衣装的四次受控测试**。这些数值不能外推为历史扫描上的准确率。真实图片没有真值时，界面标注的是与现有粗稿的差异。换 Chromium 版本，路径栅格化可能有少量变化。
- [逐项原始结果和浏览器版本](docs/results.json) · [生成对照图的脚本](tools/proof.js)

</details>

## 批量工作流

```sh
npm test
npm ci
npx playwright install chromium
npm run proof
npm run batch -- local/sheet.png local/sheet.json local/proposals.json
```

前四行用来验证项目，重建封面和两组实图对照。封面字体按系统可用字体回退。最后一行用于自己的图版，请先把两份输入放进 `local/`。也可以通过 `CHROMIUM_PATH` 指定兼容的 Chromium 可执行文件。只有浏览器测试和命令行批处理用到 Playwright。

批处理只新建候选清单，遇到同名输出会停止。`locked` 保留旧稿，`blocked` 要求人工核对，`review` 表示可以进入试穿，`error` 表示本件处理失败。有阻断或单件错误时退出码为 2，已成功的条目仍会写入清单。接受候选时再次检查版本和当前图形，只替换裁线，佩戴位置与角色关系随原记录保留。

实际整理纸偶时，把每件共用服饰和每位可佩戴角色配成一组。先看裸贴片，再看穿戴图。检查左右鞋、露在袖口外的手、头部开窗、帽檐两端和旋转后的分片。旧图里被遮住的部分需要来源核对，算法无法恢复已丢失的原画。

## 方法来源与边界

- 纸色估计参考 Gatos、Pratikakis 和 Perantonis 的 [Adaptive degraded document image binarization](https://doi.org/10.1016/j.patcog.2005.09.010)。这里使用粗稿外的彩色纸样网格。
- 帽檐循线借鉴 Mortensen 和 Barrett 的 [Intelligent Scissors for Image Composition](https://doi.org/10.1145/218380.218442)。本实现限制搜索方向和带宽，需要按顺序点出大致切缝。
- 轮廓评分参考 Cheng 等人的 [Boundary IoU](https://arxiv.org/abs/2103.16562)。这里固定用两次 3×3 腐蚀提取内部边界，便于比较同尺寸的样本。

## 素材与许可

站内试穿和读图截图来自 W&W Wiki 的《环球旅行》意大利篇，插图作者为 Grace G. Drayton。

[封面](demo/cover.js)以意大利篇的多莉为中心，两侧与下方的[纸片](demo/wardrobe.webp)选自 [W&W Wiki 收藏的《环球旅行》各篇](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world)。[索引](demo/wardrobe.js)按篇名和纸片编号记录位置。鞋子一排中，苏格兰篇的两只鞋原本就能分别剪下，其余五双是为封面截取的局部。花叶底纹、纸边、剪刀与字样由浏览器绘制。

[MIT](LICENSE) 许可适用于程序与自绘测试纸样。意大利篇图版由项目提供者供稿，原画为 Grace G. Drayton 所绘，出自 1917 年的环球旅行系列。可对照 [Dover 1978 年选本](https://openlibrary.org/books/OL15240149M/Dolly_Dingle_paper_dolls)第 8 图及[选本序言](https://www.scribd.com/document/787528359/Dolly-Dingle-paper-dolls-full-color-reproductions-of-30-Drayton-Grace-G-Grace-Gebbie-Margaret-Woodbury-Strong-1978-New-York-Dover-9)。图版与示例中引用的原画单独署名，未随代码重新授权。
