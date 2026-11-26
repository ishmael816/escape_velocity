# POPO 群消息接口

生产基础地址：`http://10.219.92.243:5001`。
协议依据：[POPO 官方消息 API](https://open.popo.netease.com/docs/robot/api/message-api)、
[自定义机器人 webhook 指南](https://open.popo.netease.com/docs/robot/start/consume-robot)。
2026-11-04起统一由修理机器人应用发送，保留免鉴权的内网约定。

## 通道和消息类型

所有合法数字群号均通过同一个 `popoBot` 修理机器人应用尝试发送，不设群号白名单，
不再按8255658/8958010选择 webhook。支持 text、rich_text、image、audio、file、card。

发送时 groupId 必填，接受正数的1..32位数字字符串或整数；不接受邮箱等私聊收件人。
平台会检查机器人是否已入群、是否有可见及发送权限；不具备权限时返回失败，不自动改投其他群。
本接口不读取调用方的 receiver、机器人凭据或 webhook URL。
请求不触发自动报警；已关闭的导航错误定时汇总继续保持关闭。

## 发送消息

`POST /api/popo/messages`，Content-Type:application/json，body <=64 KiB。
旧 `/api/telemetry/navigation/alerts` 保留为同一处理逻辑的兼容入口，也全部走修理机器人。
推荐使用官方形式 `msgType + message对象`，原 `msg_type` 字段仍可用；两个类型字段同时传入时必须相同。

普通文本（支持@与引用）：

```json
{
  "groupId": "8255658",
  "msgType": "text",
  "message": {
    "content": "请查看 @artist@netease.com 的导航记录",
    "atUids": ["artist@netease.com"],
    "isAtAll": false
  },
  "replyMsgIds": ["群号-原消息序号"]
}
```

富文本：

```json
{
  "groupId": "8255658",
  "msgType": "rich_text",
  "message": {
    "content": [
      {"tag":"text","text":"导航异常\n","style":["bold","font_color"],"fontColor":"red"},
      {"tag":"at","email":"artist@netease.com"},
      {"tag":"text","text":"查看记录","style":["link"],"href":"http://10.219.92.243:5001/navigation"},
      {"tag":"image","url":"https://example.com/evidence.png"}
    ]
  }
}
```

内容段支持 text、at、image；样式支持 bold、italic、underline、strikethrough、font_color、background_color、link。
颜色为 red/orange/purple/green；link 必须提供 http(s) href，图片段必须提供 http(s) url。
URL 由 POPO 客户端/平台使用，服务器不会下载调用方的图片 URL。
@用户用邮箱，@应用机器人用 appId，@全体成员的富文本段使用 `{"tag":"at","email":"all"}`。

图片、音频、文件：

```json
{"groupId":"8255658","msgType":"image","message":{"fileKey":"上传接口返回的key"}}
```

将 msgType 改成 `audio` 或 `file` 可发送对应附件。image 以图片形式展示；同一个图片 fileKey
用 file 发送时以附件形式展示。fileKey 必须对应已上传至当前应用机器人的文件。
官方列出的图片格式为 jpg/gif/png/bmp，音频为 amr/mp3/wav；平台会进一步校验 fileKey 对应的实际类型。

卡片：

```json
{
  "groupId": "8255658",
  "msgType": "card",
  "message": {
    "templateUuid": "已发布的卡片模板ID",
    "instanceUuid": "业务实例ID",
    "options": {"enableForward": false, "lastMessage": "导航检查报告"},
    "publicVariableMap": {"title": "导航检查报告", "count": 3}
  }
}
```

templateUuid、instanceUuid、options 必填。支持文档中的 atUids/isAtAll、callBackConfigKey、
publicVariableMap、batchPrivateVariableMap；卡片模板与实际变量须事先在 POPO 平台发布。
本接口不负责创建卡片模板或接收卡片交互回调。

旧请求继续兼容：

```json
{"groupId":"8255658","message":"导航报警内容","msg_type":"text"}
```

任意群号（包括8958010）使用相同的消息格式与校验规则。
Markdown不再作为独立消息类型，应用机器人请使用rich_text；旧msg_type字段名仍兼容。

### 长度和引用限制

- 旧版应用机器人字符串文本保留2900字符上限。
- 结构化 text.content 最多3000 UTF-16单位（常用汉字1单位，补充平面表情2单位）。
- rich_text 最多128个内容段；本地按紧凑序列化消息JSON的UTF-16长度限制5000，样式/字段会占用预算；平台仍作最终长度校验。
- replyMsgIds 仅支持应用机器人的 text/rich_text，1..20个非空ID；成功响应的 msgInfo 可取得新消息ID。
- 超长、不支持的格式、非法嵌套字段均拒绝，不自动截断或降级为另一种消息。

## 上传附件，取得 fileKey

`POST /api/popo/files`，multipart/form-data，groupId可省略；如传入则校验为合法数字群号并回显。
上传文件属于修理机器人应用，不限定目标群，可用返回的fileKey向其他机器人有权限的群发送。
旧 `/api/telemetry/navigation/alerts/files` 保留为同一处理逻辑的兼容入口。
必须有且只有一个 `file` 文件字段，单文件非空且 <=20 MiB，总请求 <=20 MiB+64 KiB。

Windows 示例：

```powershell
curl.exe -X POST "http://10.219.92.243:5001/api/popo/files" -F "file=@C:\Temp\evidence.png"
```

可选表单字段：fileType（省略时取扩展名）、duration（秒）、height、width、coverUrl（http(s)）。
服务器计算文件MD5，先向 POPO 登记，再向其返回的官方上传地址提交 multipart 字节。
不接受服务器 filePath 或下载URL作为文件来源，不保存一份到业务 data/；上传动作本身不发送群消息。

成功示例：

```json
{"ok":true,"groupId":"8255658","fileKey":"...","fileName":"evidence.png","fileType":"png","sizeBytes":12345}
```

取得 fileKey 后，再显式调用发送消息接口，选择 image/audio/file。
POPO 预注册链接有时间限制；本服务在同一次请求中完成注册与上传。

## 响应及失败语义

发送明确成功返回HTTP200，例如：

```json
{"ok":true,"delivered":true,"groupId":"8255658","channel":"bot","msgInfo":{"8255658":"群号-新消息序号"}}
```

所有消息均使用同一修理机器人发送器；平台响应提供msgInfo时随成功结果返回。
附件上传返回200不表示已经向群发送，上传响应中没有 delivered。
仅整数 errcode=0 的明确确认算成功；未知响应不能当作已送达。

400=输入/类型/通道不合法；413=请求或文件超限；503=所选通道未配置/未启用或附件服务暂不可用；
502=明确拒绝或上传失败；504=消息送达状态未知。
消息发送只在平台明确返回42001（token失效）后刷新并重试一次；超时、非JSON或不明确响应不重发。
遇到504应先核实群消息，避免调用方盲目重试产生重复。所有响应 Cache-Control:no-store。

## 验证范围及历史记录

自动化测试使用模拟POPO响应，覆盖请求格式、鉴权令牌复用/刷新、严格确认、上传MD5与字节、长度及跨通道隔离。
实际生产送达和上传权限取决于当前应用机器人配置，不以模拟测试冒充真实平台验收。


2026-11-04部署验证：生产5001与开发5003已加载新接口。90项定向测试通过，独立审阅无重要问题；
全量963项中960通过、1跳过，2项既有 RouteContractTests 失败为
`test_application_factory_preserves_routes` 与 `test_route_methods_and_urls_are_stable`。
实际通过生产附件接口上传98字节TXT，POPO返回HTTP200和fileKey；未调用发送接口将其发到群。
生产配置未改，导航错误定时汇总仍关闭。富文本/图片/音频/卡片的消息格式由模拟传输回归验证，
未向真实群发送这些类型的测试消息。生产上传确认记录位于 backups/popo-message-types-20261104-174836/。


2026-11-04统一修理机器人接口部署及真实验收：新增 `/api/popo/messages` 与 `/api/popo/files`，
旧导航路径保留为别名，合法数字群号全部尝试通过同一修理机器人发送，无本地群号白名单或webhook回退。
本次87项定向测试通过；全量960项中957通过、1跳过、2项上述既有路由契约失败。
通过新生产接口上传速查图，并向8255658各发送一次富文本说明和图片说明；均HTTP200、delivered=true、channel=bot。
消息ID分别为 `8255658-0000002281`（富文本）、`8255658-0000002282`（图片）。
上传/消息载荷及明确送达回执保存在 `backups/unified-repair-api-20261104-180406/`。
生产配置字节核对未变，导航定时汇总仍关闭。其他格式的校验由模拟回归验证。
