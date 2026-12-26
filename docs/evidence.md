# 演示与复测

[返回首页](../README.md) · [意大利篇图版](../demo/italy.webp) · [裁线与佩戴位置](../demo/italy.js)

## 演示来源

[双人换装](play.gif)录自 [W&W Wiki 蒂罗尔篇](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=tyrol)。[图注释读](reader.gif)录自[意大利篇「看图版」](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy&view=read)，依次悬停在玩具驴和捧花帽裙装的图注上。录制时叠加了鼠标指针。

[帽檐特写](pivot.gif)录自蒂罗尔篇。互换羽饰帽后，汉斯头上的帽子从 −13° 转到 16°，多莉头上的帽子从 14° 转到 −15°。录制时用绿点标出了前后片共用的旋转中心。

[铃鼓装](sleeves.gif)开头并排展示[原图、U²-Net 和纸上裁衣的输出](sleeves.png)，取自下方对比的第一行。穿戴录自 [W&W Wiki 意大利篇](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy)，末尾以 0.2 倍速同步回放全身和肩部特写。

`npm run proof` 使用已保存的遮罩和识别稿，生成[封面](cover.jpg)、[试穿](comparison.png)、[帽檐](brim.png)、[三角度试戴](angles.png)、[模型对比](models.png)和[图注](captions.png)静态图。运行时无需连接 Wiki，也不会覆盖 GIF。

```sh
npm ci
npx playwright install chromium
npm test
npm run proof
```

## 通用去底与纸偶裁切

![铃鼓装、吉他和红帽的原图、U²-Net、U²-Netp 与纸上裁衣输出](models.png)

[生成脚本](../tools/baselines.js)从 1080 × 1396 的意大利篇原图截取以下矩形。数字依次为左上角 x、y、宽、高，以左上角为原点，每侧含 18 像素余量。

| 贴片 | 送入 rembg 的矩形 | 需要保留 | 需要排除 |
| --- | --- | --- | --- |
| 铃鼓装 | 91, 38, 436, 638 | 两只鞋、白袖、握铃鼓的手 | 两枚肩部折耳 |
| 吉他 | 597, 797, 407, 351 | 两只手 | 两枚肩部折耳 |
| 红帽 | 379, 975, 376, 345 | 两处帽面 | 邻近的吉他 |

[rembg](https://github.com/danielgatis/rembg) 2.0.67 使用 CPU 分别执行 `u2net` 和 `u2netp`。只提供单件 PNG，使用 `only_mask=True` 取模型遮罩。没有点击提示、额外抠发丝或后处理。两版模型文件均通过对应版本 rembg 的校验。原始灰度遮罩在 [demo](../demo/) 下，以模型名和贴片编号命名。

[纸偶示例](../demo/print.js)按整页坐标计算，在同一裁窗展示。额外输入包括人工初稿、折耳与图注位置，以及邻近贴片的位置。轮廓限制带宽为 2，平滑参数为 3。手修锁定的白头巾不参加比较。结果反映两套工作方式各自能交付什么，不能分离人工初稿和算法各自的贡献。

| 输入 | 铃鼓装 | 吉他 | 红帽 | 合计 |
| --- | ---: | ---: | ---: | ---: |
| rembg · U²-Net | 4/6 | 4/4 | 3/3 | 11/13 |
| rembg · U²-Netp | 4/6 | 4/4 | 2/3 | 10/13 |
| 纸偶引导裁切 | 6/6 | 4/4 | 3/3 | 13/13 |

[逐点记录](points.json)沿用加入通用模型前的 [13 个验收点](https://github.com/Guzi2005/paper-doll-lab/blob/6907e79/demo/print.js)。每个点的 `alpha` 数组顺序与文件开头的 `models` 一致。仅计分时将透明度达到 128 的像素算为前景，表中展示与 `keep` 一致的点数。图像保留连续透明度。

例如吉他上两只手的检查点都通过了，U²-Net 仍削弱了袖口。检查点既不覆盖整张轮廓，也不是独立测试集。首页的合成实验另有已知理想轮廓，用于比较同一算法的不同设置。

### 重新推理

本次 rembg 在 Python 3.11.13、ONNX Runtime 1.32.0 下运行。需要已安装 Playwright 和 Chromium。可在独立 Python 环境中执行以下命令，首次运行由 rembg 下载模型。已有权重时可设置 `U2NET_HOME`，指定解释器时可设置 `PYTHON`。

```sh
python -m pip install "rembg[cpu]==2.0.67"
npm run baselines
npm run proof
```

## 图注识别与校订

![原字、识别稿与校订稿。吉他图注中的 GUITAR 被识别成了 GUTAR](captions.png)

[OCR 脚本](../tools/recognize.py)只读取图像。使用 [RapidOCR](https://github.com/RapidAI/RapidOCR) 全页检测，最长边上限 1600，关闭方向分类。每行保存四角坐标、原始文字和模型分值。分值不代表正确率。示例使用 Python 3.12.11 和 rapidocr_onnxruntime 1.4.4。

```sh
python -m pip install rapidocr_onnxruntime==1.4.4
python tools/recognize.py demo/italy.webp demo/lines.json
npm run proof
```

[行框匹配](../src/captions.js)把行四边形转成水平外框。只有一个图注区覆盖该行外框面积至少 60% 时才归入该区。多处重叠和未匹配的行保留在 `unassigned`。图注区由编辑标记，识别器不猜贴片归属。原图范围和行坐标须使用同一张扫描图，不可混用不同版本。

意大利篇六件贴片共匹配 16 行，剩下 10 行中包括页眉、署名、玩具驴与捧花帽裙装。吉他图注中的 `GUTAR.` 漏了一个字母。另以 OvisOCR3 本地复核该页，它读作 `GUITAR`。最终读法以原版字形为准。[校订文字](../demo/labels.js)与[识别稿](../demo/lines.json)分开存放。复现示例不需要 OvisOCR3。

自己的图版也可以使用同一流程。提供带有 `note` 或 `instructionNote` 的[清单](workflow.md)，输出独立的待审文件，保留原清单与裁线。

```sh
python tools/recognize.py scan.png lines.json
node tools/captions.js sheet.json lines.json > review.json
```
