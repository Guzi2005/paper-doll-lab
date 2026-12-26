# 图版清单与复核流程

图版保持原像素坐标。原点在左上，x 向右，y 向下。校正透视、更换扫描件或重新裁掉页边后，请更改 `scan`，重新核对坐标和基线。这个标识由调用方提供，程序不会识别内容相近的图版。

## 从演示取得完整样本

打开 `npm start` 启动的本地页面，展开 **Controlled experiment**，选择 **Save sample sheet + JSON**。下载的两个文件可以直接在 **Bring a sheet** 中读回。用自己的图版时，在扫描件上先标出大致范围和闭合轮廓。一个最小的清单如下，坐标只供说明。

```json
{
  "version": 1,
  "scan": "plate-04-r1",
  "baseScan": "plate-04-r1",
  "width": 800,
  "height": 1000,
  "pieces": [
    {
      "id": "coat",
      "box": [80, 140, 200, 340],
      "path": "M110 160L250 160L278 460L82 460Z",
      "tabs": [[110,160,150,160,150,125,110,125]],
      "holes": [],
      "review": {
        "pins": [[123,310,1],[130,133,0]],
        "keep": [],
        "exclude": []
      }
    }
  ],
  "base": [
    {
      "id": "coat",
      "box": [80, 140, 200, 340],
      "path": "M110 160L250 160L278 460L82 460Z",
      "tabs": [[110,160,150,160,150,125,110,125]],
      "holes": []
    }
  ]
}
```

| 字段 | 含义 |
| --- | --- |
| `pieces` / `base` | 当前记录与上次确认的自动基线，按唯一的 `id` 匹配。首次从粗稿开始时两者相同。之后应独立保存基线，切勿用当前手稿批量重建它。 |
| `box` | `[x,y,width,height]`。完整包住衣装，留一点纸边。算法另取 10 像素缓冲。 |
| `path` | 粗稿或现有轮廓。用 SVG 的绝对命令 M、L、Q、C、Z 和十进制坐标。 |
| `tabs` | 每片折耳依序 4 个顶点，共 8 个数。前两点是与衣服相接的折痕，第三点和第四点在外侧。 |
| `holes` | 独立的脸部、眼部等开窗，保存为闭合路径数组。它们在试穿和评分时扣除，保持可单独编辑。 |
| `pivot` | 可选的帽檐转轴 `[x,y]`，在原图坐标系中，须落入贴片外框。省略时使用外框中心。佩戴偏移与前后片共用同一个转轴。 |
| `note` / `instructionNote` | 可选图注框，格式同 `box`。作为外部障碍，避免相邻文字粘到裁线上。 |
| `review.pins` | `[x,y,1]` 必须在贴片内，`[x,y,0]` 必须透明。两项写法 `[x,y]` 默认前景。至少在两手、两脚、内侧空隙和折耳各放一个。 |
| `review.keep` / `review.exclude` | 经人核实的局部保留、排除路径数组。在窄带约束之后、轮廓平滑之前应用，排除优先。遇到同一处硬约束时仍应用检查点。 |
| `locked` | 设为 `true` 永远跳过。基线里打开这个标记也有效。 |
| `front` / `brim` | 默认前片及人工切缝，`brim: null` 表示明确停用分片。两者均受保护。 |
| 其他字段 | 角色、配件归属、`fits`、角度和文字可由宿主应用定义。合并候选不会替换这些字段。 |

## 浏览器调用

```js
import {batch, merge} from './src/sheet.js';
import {brimPath} from './src/brim.js';

// scan 是画好原图、未缩放且可读像素的 HTMLCanvasElement。
const proposals = batch(scan, sheet, {threshold: 29, gap: 2, smooth: 2});
for (const item of proposals) {
  console.log(item.id, item.status, item.missing, item.failed);
}

// 仅在人工复核后调用。传入最新读取的清单，函数返回新对象。
function approve(latestSheet, reviewedProposal) {
  return merge(latestSheet, reviewedProposal);
}

// 取样函数返回亮度 0–255。第二个参数给出纸面到佩戴方向的角度。
const pixels = scan.getContext('2d').getImageData(0, 0, scan.width, scan.height);
const light = (x, y) => {
  const i = (Math.round(x) + Math.round(y) * pixels.width) * 4;
  return .299*pixels.data[i] + .587*pixels.data[i+1] + .114*pixels.data[i+2];
};
const front = brimPath([[80,90],[150,67],[220,90]], 0, light);
```

在图像尚未对齐、需要手工选择铰链或切缝的情况下，先在宿主的标注工具中完成这些步骤。局部修正可写在 `review` 中。`band: 2` 适合细稿，只允许二值遮罩沿稿线内外两像素变动。未经指定的 `band` 保留较宽的墨线搜索范围。`inset` 默认为 0，取 1 时沿内法线向内收约一个原图像素。给很细的手指收边之前先布检查点。演示里的程序纸样采用已知的 2 像素线宽，向内收 1 像素。导入图和批处理默认不收边。

## 复核和保存

1. 先比较 `scan`、`baseScan` 与图像尺寸。若当前裁框、路径、开窗、折耳、图注框、分片或锁定标记有改动，自动跳过。相邻贴片也作为障碍参与计算。
2. 检查 `missing` 中最大的几个四连通区域，框坐标仍以整张图版为准。`metrics` 比较的是原稿和候选。无真值时它衡量改动量，不能直接用于评价正误。
3. `failed` 非空时禁止接受。失败项可以导出诊断 JSON。对 `review` 项逐个试穿，确认佩戴者、左右鞋、前后片、遮挡和边缘。对没有通过的候选保留旧稿。
4. `merge` 对比当前裁线、基线、检查点和扫描版次，陈旧提案会抛错。外部写入时还应由宿主检查数据库版本，防止复核后到保存前发生并发改动。`merge` 只返回结果，文件和数据库由调用者管理。
5. 把核准为机器基线的结果逐件归档，人工精修件保持 `locked`。不要把用户图像或候选记录提交到公开仓库。默认忽略 `local/`。

`batch` 按清单顺序逐件执行，个别贴片失败不会中断其他贴片。浏览器示例为每页 500 件、单件 600 万像素及单张 2400 万像素设置了上限。更大的扫描件建议分区并保留分区原点。

## 批量裁切

安装 Playwright 和 Chromium 后，传入扫描图、清单和一个新的输出路径。

```sh
npm ci
npx playwright install chromium
npm run batch -- local/sheet.png local/sheet.json local/proposals.json
```

已有同名输出时，命令会停止。可用 `CHROMIUM_PATH` 指定本机 Chromium。
