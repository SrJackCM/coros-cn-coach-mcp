# 高驰中国区教练端 MCP

目标是让教练通过一个只读 MCP，按获准查看的学员、日期和项目读取训练记录，供学员独立 Session 重算训练量与基线。

**当前为本地开发版本。** 服务不联网，不读取浏览器登录状态。所有示例均为虚拟数据。没有配置真实高驰账号或接入训练营。

## 本地运行

Node.js 22 或以上。首次安装运行 `npm ci --ignore-scripts`，然后运行 `npm test`。测试使用 SDK 客户端启动独立 stdio 服务并调用工具。

| 启动方式 | 可用工具 |
| --- | --- |
| `node server.mjs` | `coros_status`，显示未连接 |
| `node server.mjs --demo` | 增加 `coros_list_athletes` 和 `coros_list_activities` |

客户端通过标准输入输出连接。查询示例为 `{"athleteId":"demo-a","start":"2026-12-01","end":"2026-12-08"}`。首尾日期都计入，距离用米，时长用秒。演示响应带 `source=demo`，不可用于真实训练决策。

## 真实接入前要验证的事项

1. 核实中国区是否开放教练团队授权、成员列表、稳定账号 ID、可查历史范围、分页及撤权机制。网页可见范围不能直接作为第三方接口授权。
2. 优先验证由高驰提供的团队只读接口。若仅支持个人 OAuth，单独评估逐人授权方案。旧项目 `../mcp-local/club/coros.js` 可供参考。旧版真实活动读取曾返回身份校验错误，且默认查询仅回溯七天，需要独立验证。
3. 首次联调用一个已明确授权的账号，核对已知活动的日期、类型、距离和时长，再验证无权访问、撤权、错误响应、重复记录和分页。读失败不可作为零训练量。
4. 真实账号 ID 保持字符串。稳定映射经确认后再接入个人 Session。先验证 28 天与此前 8 周对照，跨来源对账去重，保留原始来源和训练日。

## 接口资料

- [中国区 Training Hub 使用说明](https://faq.coros.com/index/getarticle.html?catename=%E6%93%8D%E4%BD%9C%E6%8C%87%E5%8D%97&lang=zh)
- [官方 MCP 工具](https://github.com/coroslab/COROS-MCP/blob/main/docs/zh/tools.md)
- [个人授权范围](https://support.coros.com/hc/en-us/articles/53181619102996-Build-on-COROS-MCP)
- [Partner API](https://support.coros.com/hc/en-us/articles/53181766856724-Partner-API-Access)
