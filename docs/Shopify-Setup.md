# 1643 Ritual · Shopify 安装与交接

这次交付的主文件是 Shopify Online Store 2.0 主题。GitHub Pages 是同一套视觉的展示预览，使用浏览器内演示购物袋，不接收订单、付款、联系表单或订阅信息。

## 主题从哪里安装

- `shopify` 分支根目录是完整 Shopify 主题，可通过 Shopify 的 GitHub 连接选择该分支。
- `main/downloads/1643-Ritual-1.0.0.zip` 是可直接上传的主题包，内部直接包含 `assets`、`config`、`layout`、`locales`、`sections`、`snippets`、`templates`。

后台 Online Store → Themes → Import theme → Upload zip file，上传上述 ZIP。先作为草稿预览，完成店铺配置后再发布。不要把整个仓库下载 ZIP 当主题上传。

## 商品数据

`downloads/products-draft.csv` 包含五款茶、十个真实规格。图片来自原仓库的大盒和小盒实拍，不用生成图代替商品包装。

| 产品 | Handle | 货号 | 小盒 | 大盒 |
|---|---|---|---|---|
| 玫瑰黄芪茶 | rose-astragalus-tea | YX01 | 7 g × 7 包 · 49 g | 7 g × 10 包 · 70 g |
| 金银花决明子茶 | honeysuckle-cassia-seed-tea | QG01 | 同上 | 同上 |
| 山药芡实茶 | chinese-yam-euryale-seed-tea | YW01 | 同上 | 同上 |
| 赤小豆薏仁芡实茶 | adzuki-bean-coix-seed-euryale-seed-tea | QS01 | 同上 | 同上 |
| 胖大海罗汉果茶 | malva-nut-monk-fruit-tea | LY01 | 同上 | 同上 |

CSV 中的价格沿用旧 GitHub 站的美元展示价，供导入后核对。它没有把交接包的英镑价直接标成美元，也没有把折扣订阅价写死。全部商品是草稿、未发布、跟踪库存且库存为 0。导入前确认店铺币种为 USD，导入后核对正式售价和实际库存，再按经营安排上架。已经存在商品时先核对 Handle，避免意外覆盖或重复导入。

主题直接读取 Shopify 的商品、规格 ID、价格、库存、货号、重量、折扣和商品媒体。上传主题不会自动创建后台商品。变更 Handle 后，应在 `snippets/tea-data.liquid` 同步五款茶的备用资料映射；后台配料、短描述元字段可优先覆盖备用文本。

商品图片导入后，要在后台核对每个规格绑定的图片，确保小盒和大盒对应。主题也打包了原仓库十张实拍作为已知五款商品的缺图备用。后台商品媒体优先，不会被备用图强制覆盖。

## 页面与菜单

在后台创建以下 Pages，并选择对应的 Theme template。页面正文可留空，由主题模块提供默认内容，然后在主题编辑器里调整。

| 页面标题 | URL handle | 模板 |
|---|---|---|
| Our story | our-story | our-story |
| The seasons | solar-terms | solar-terms |
| Our village | giving-back | giving-back |
| Contact | contact | contact |
| Wholesale | trade | trade |

主题默认导航指向这些地址。若要自行改菜单，在 Header 的 Main menu 选择后台菜单，在 Footer 的 Explore menu 选择页脚菜单。用后台菜单后，菜单的显示顺序由后台控制。

首页商品区可选择指定 Collection，默认使用全部商品。分类标签链接使用 Floral、Grain-root、Fresh-herbal，CSV 已分别填写。首页 Collection 区块的链接、照片和文案均可在主题编辑器调整。

公益页沿用交接包的每盒 ¥1 项目承诺，基金会名称和报告安排保留待确认；没有设置向顾客额外收费或自动转账。

## 后台可编辑范围

- 首页横幅图片、标题、说明与按钮链接。
- 商品推荐集合、显示数量、分类卡片图片与链接。
- 品牌故事、村落图片、24 个节气模块、页脚菜单和公开客服邮箱。
- Logo、主色、底色与是否显示币种代码。
- 商品页的加速结账开关和应用区块，例如真实评价应用。

界面提供英文和简体中文 locale 文件。需在 Shopify 发布对应语言，页脚才会出现语言入口。故事、分类和自定义标题等可编辑内容还需在 Shopify 的翻译流程中翻译；商品语言也由后台维护。国家和币种入口只列出店铺实际启用的 Markets，不会虚构可配送范围。

可选商品元字段（Settings → Custom data → Products）

| 名称 | 类型 | 用途 |
|---|---|---|
| custom.short_description | 单行或多行文本 | 覆盖默认短描述 |
| custom.tasting_notes | 单行文本 | 覆盖默认风味词 |
| custom.ingredients | 多行文本或富文本 | 配料折叠栏 |
| custom.brewing | 多行文本或富文本 | 具体水温、水量、时间与饮法 |

未填写冲泡元字段时，主题提示按包装冲泡，不编造统一参数。

## 购物与联系功能

- 加购使用 Shopify 原生 Product form 和 Cart API，提交的是实际 variant ID。
- 购物车读取 Shopify 的 cart 对象，更新数量、删除商品和提交结账均进入 Shopify。
- 加速结账由 Shopify `payment_button` 输出，出现哪些支付方式取决于店铺实际启用的支付渠道。
- 只有商品配置了真实 selling plans 时才出现订阅选项，使用实际计划 ID 和计划价格。没有计划时只显示单次购买。
- 商品页支持应用区块，可接入评价应用。主题不含虚构评价，也没有另造一套评价数据库。
- Contact、Wholesale 使用 Shopify 联系表单；邮件接收地址在店铺通知设置中核对。
- 邮件订阅使用 Shopify Customer form，并要求勾选接收消息同意项。GitHub 展示版不发送这些表单。
- 物流和退换链接只在 Shopify 后台已填写相关政策时显示；没有写入未经确认的免费物流、到货时效、退款期限。
- 登录入口使用 Shopify 账户路由，建议启用 Shopify 托管的新客户账户；本主题不包含旧版客户账户的自定义页面模板。

## 发布到真实店铺前需要完成的配置

核对商品规格、售价、库存和包装图，填写运费、配送地区、退换货及联系方式，连接实际收款渠道。使用 Shopify 测试模式完成一次加购、规格切换、折扣、运费、税费和下单验证，再关闭测试模式开始营业。未在真实店铺验证前，不把本主题的本地检查结果当作已收款成功。

## 本次验证范围

- Shopify CLI Theme Check，无错误和警告。
- Shopify CLI `theme package` 已生成上传包，ZIP 根目录结构已检查。
- 桌面和 375 px 手机内容宽度已预览。
- 大盒与小盒切换同步图片、价格、货号和重量。
- GitHub 展示版测试了加购、数量调整和购物袋小计。
- 尚未连接具体 Shopify 商店，真实支付、邮件送达、商品导入和应用联动需在商店内验证。

## 官方操作文档

- [上传主题](https://help.shopify.com/en/manual/online-store/themes/adding-themes)
- [导入商品 CSV](https://help.shopify.com/en/manual/products/import-export/import-products)
- [Shopify GitHub 集成](https://shopify.dev/docs/storefronts/themes/tools/github)

参考布局为用户指定的 1643.life。商品实拍、Logo、寺庙及村落资料来自交接包和原仓库；茶饮场景、草本摆放图作为装饰/示意，不作为商品包装实拍。Cormorant Garamond 字体的 SIL OFL 许可随主题 assets/font-license.txt 提供。
