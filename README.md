![Papier à Porter · 多莉站在中央，帽子、衣服和鞋子在两侧依次排开，下方是折扇、花束和玩具](docs/cover.jpg)

<p align="center"><strong>Papier à Porter · 纸上裁衣</strong><br>
从一张旧图版，剪出能穿戴、能转动的纸衣和帽子。<br>
<em>Cut printed paper dolls, separate hat brims and try on outfits in the browser.</em></p>

<p align="center"><a href="#quick-start">本地试玩</a>　·　<a href="demo/italy.webp">查看意大利篇原图</a>　·　<a href="docs/workflow.md">图版清单与批处理</a>　·　<a href="#benchmark">复现实验</a></p>

## 白袖子要留，肩上的白折耳要去

![意大利篇铃鼓装的四组对照，依次是印刷图、单阈值去底、引导裁切和套装试穿](docs/comparison.png)

多莉的袖口、裙子和折耳都有大面积纸白。按颜色去底会掏空袖子，留下折耳的黑边。给出粗稿和两条折痕后，程序可以沿印刷线保住手指、铃鼓和交叉的鞋带，再按原图坐标把衣服穿回去。

## 一顶帽子，两层遮挡

![贝波红帽的三组对照，依次是整片覆盖、寻找帽檐切缝和分层试戴](docs/brim.png)

左图把整顶帽子盖在贝波脸上。中图沿帽檐标出几个固定点，在点与点之间寻找印刷线。右图依次绘制完整帽子、人物和前片。前后两层共用旋转中心，转动帽子时仍能露出脸。

两组对照都取自 Grace G. Drayton 的《Dolly Dingle’s Trip Around the World》意大利篇。[示例程序](demo/print.js)从[原图](demo/italy.webp)裁出两位纸偶、铃鼓装、吉他和红帽。多莉的白头巾用[清单里的手修轮廓](demo/italy.js)，标记为 `locked`，再次运行时保留裁线、前片和佩戴位置。

<a id="quick-start"></a>
## 本地试玩

Node.js 20 或更高版本即可运行。图版在本地处理，无需模型、密钥或远程服务。

```sh
git clone https://github.com/Guzi2005/paper-doll-lab.git
cd paper-doll-lab
npm start
```

打开[本地试衣间](http://127.0.0.1:4173/)，在 **Wardrobe** 切换多莉和贝波。拖动 **Hat tilt** 转动红帽，用 **Save dressed PNG** 导出透明试穿图。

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

[封面](demo/cover.js)以意大利篇的多莉为中心，两侧与下方的[纸片](demo/wardrobe.webp)选自 [W&W Wiki 收藏的《环球旅行》各篇](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world)。[索引](demo/wardrobe.js)按篇名和纸片编号记录位置。鞋子一排中，苏格兰篇的两只鞋原本就能分别剪下，其余五双是为封面截取的局部。花叶底纹、纸边、剪刀与字样由浏览器绘制。

[MIT](LICENSE) 许可适用于程序与自绘测试纸样。意大利篇图版由项目提供者供稿，原画为 Grace G. Drayton 所绘，出自 1917 年的环球旅行系列。可对照 [Dover 1978 年选本](https://openlibrary.org/books/OL15240149M/Dolly_Dingle_paper_dolls)第 8 图及[选本序言](https://www.scribd.com/document/787528359/Dolly-Dingle-paper-dolls-full-color-reproductions-of-30-Drayton-Grace-G-Grace-Gebbie-Margaret-Woodbury-Strong-1978-New-York-Dover-9)。图版与示例中引用的原画单独署名，未随代码重新授权。
