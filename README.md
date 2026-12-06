# INNER ORBIT

> A little space for yourself.

INNER ORBIT 是一款移动优先的英语塔罗反思网页。它适合在一段对话或一个情绪起伏之后，花几分钟理清感受，带走一个值得继续想的问题和一个力所能及的行动。

## 体验路径

| 入口 | 可以体验什么 |
| --- | --- |
| **Start Your Journey** | 写下发生的事。情绪、强度和探索焦点均可跳过。抽一张牌后，点选更贴近自己的反思方向，获得对应追问。 |
| **Today’s card** | 直接打开当天的牌和反思提示。想记录时，可以写下一段话放进日记。 |
| **Compare birth charts** | 添加自己和朋友的出生资料，并排查看双方的行星落点及相位，从沟通、情感需求和相处节奏等角度发起对话。 |
| **Journal** | 回看已保存的牌面、原始输入、互动追问和自己的反思。 |

**建议体验一轮**。从首页点 **What do I wish I’d said?**，输入一段虚构经历，比如 *“I keep replaying a conversation with a friend. I want to understand what mattered to me.”* 然后抽牌，在 **Take a closer look** 切换两个选项，看看下一问怎样变化。选一个继续写作并保存，再到 **Journal** 回看。

## 产品设计

- **目标用户假设**。对塔罗和自我探索感兴趣的 18–30 岁英语用户，尤其是经历一段让自己反复回想的对话、想在回应前整理感受的人。
- **让用户先表达**。流程从一件具体的事开始，自由文字、快捷提示和跳过都能继续。牌义单独呈现，反思方向由用户选择。
- **让下一问真正改变**。互动追问结合牌面、正逆位、阅读主题和用户的选项。例如，正位恋人牌在关系主题下可以分别追问「希望听见对方说什么」或「希望什么价值体现在实际相处中」。22 张牌的本地内容和规则都包含在项目里。
- **给声音和动画控制权**。右上角的 **Music** 可关闭循环背景音乐，**Settings** 可开启减少动画。

日记和出生资料保存在当前浏览器，未完成的阅读可以在同一标签页刷新后恢复。解读在本地运行，依据明确选择、有限的英文词组和编写好的内容。星盘对比采用地心热带黄道的行星位置与相位。出生时间未知时，其余行星按当地正午估算，月亮不参与该方的对比。

## 本地运行

已验证环境为 Node.js 24 和 pnpm 11。在仓库根目录执行：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的地址，通常是 [localhost:5173](http://localhost:5173/)。

```bash
pnpm test       # 运行单元测试
pnpm build      # 构建到 dist/
pnpm preview    # 本地预览生产构建
```

## 部署到 Vercel

在 Vercel 导入此 GitHub 仓库，框架选择 **Vite**，根目录使用仓库根目录。构建命令为 `pnpm build`，输出目录为 `dist`。项目无需配置运行时环境变量。[vercel.json](vercel.json) 已配置单页应用路由回退。部署后可用手机无痕窗口检查首页和 `/relationships` 直接访问及刷新。 [Vercel Vite 部署文档](https://vercel.com/docs/frameworks/frontend/vite)

## 项目结构与验证

| 位置 | 内容 |
| --- | --- |
| [src/pages](src/pages) · [src/components](src/components) | 首页、阅读、星盘、日记和设置 |
| [src/data](src/data) | 22 张大阿尔卡那、英文解读及阅读入口 |
| [src/utils](src/utils) | 抽牌、反思追问、本地存储和星盘计算 |
| [test](test) | 内容与交互逻辑、存储、时区和星盘单元测试 |

技术栈为 React、Vite、React Router、Tailwind CSS、Framer Motion 和 Lucide。行星位置使用 Astronomy Engine 计算。 [Astronomy Engine 许可证](public/licenses/astronomy-engine.txt)

已通过 22 项单元测试、生产构建以及 Chrome 桌面与移动视口回归。真实用户测试仍待开展。

- [项目审计报告](docs/phase-3-audit.zh-CN.md)
- [用户测试方案与记录模板](docs/user-testing.zh-CN.md)
- [发布前验收清单](docs/release-checklist.zh-CN.md)
