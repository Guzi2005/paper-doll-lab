![Papier à Porter · 纸上裁衣](docs/cover.jpg)

<p align="center">把老图版上的纸偶、衣裙和配饰剪成透明图层，在浏览器里换装。<br>
<em>Cut out and dress paper dolls from scanned sheets.</em></p>

<p align="center"><a href="https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=tyrol">在线换装</a>　·　<a href="#quick-start">本地运行</a>　·　<a href="docs/workflow.md">导入图版</a>　·　<a href="docs/method.md">裁切原理</a></p>

<a href="https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=tyrol">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/play.png">
    <img src="docs/play.gif" alt="蒂罗尔篇。多莉和汉斯站在山屋前，多莉换上花裙和流苏帽，再换回花篮装和羽饰帽">
  </picture>
</a>

<a id="pivot"></a>
## 帽檐分层

前檐压住额发，后沿藏在脑后。左右拖动帽子，两片绕同一个锚点（绿点）旋转。

<a href="https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=tyrol">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/pivot.png">
    <img src="docs/pivot.gif" alt="蒂罗尔篇。多莉和汉斯互换羽饰帽，先转动汉斯头上的橄榄色帽子，再转动多莉头上的白帽。绿点标出各自的固定锚点">
  </picture>
</a>

<a id="rembg"></a>
## 白袖与折耳

[rembg](https://github.com/danielgatis/rembg) 自动去底时，白袖和折耳一起消失了。纸上裁衣借助手工标注的轮廓、折耳和图注框，保留了白袖和举铃鼓的手。[复测数据](docs/evidence.md)

![从左至右为原图、U²-Net、U²-Netp 和纸上裁衣的裁切结果](docs/models.png)

<a id="captions"></a>
## 图注识别

把鼠标移到[图版](https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy&view=read)上的手写图注处，红线会勾出对应的贴片，气泡里显示原字和释读。[OCR 识别与校订对照](docs/captions.png)

<a href="https://ww-wiki.fluorescentmice.fun/#/research/books/stickers/dolly/world?plate=italy&amp;view=read">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/reader.png">
    <img src="docs/reader.gif" alt="意大利篇。鼠标依次悬停在玩具驴和捧花帽裙装的图注上，贴片高亮，旁边弹出原字和释读">
  </picture>
</a>

<a id="quick-start"></a>
## 本地运行

需要 Node.js 20 或更高版本。

```sh
git clone https://github.com/Guzi2005/paper-doll-lab.git
cd paper-doll-lab
npm start
```

打开[本地试衣间](http://127.0.0.1:4173/)。用 **Bring a sheet** 导入扫描图和 [JSON 清单](docs/workflow.md)，或直接试穿示例并导出透明 PNG。

---

[代码许可 MIT](LICENSE) · 插图来自 Grace G. Drayton 的《Dolly Dingle’s Trip Around the World》 · [图版来源与授权说明](docs/credits.md)
