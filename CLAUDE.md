# 食刻厨房 PWA 开发约束

## 唯一验收命令
交付或提交前请运行：

```bash
bash scripts/check.sh
```

## 不可违反的隐性约束
- 本项目为纯前端离线 PWA，默认通过 GitHub Pages 子路径部署：所有静态资源与 `vite.config.ts` 的 `VITE_BASE_PATH` 必须保持 `./` 相对路径，路由采用 `HashRouter` 避免子路径刷新 404。
- 内置菜谱总数必须维持 240 道（10 个分类数量严格对应 `RECIPE_CATEGORIES` 的 `expectedCount`），所有食材 ID 必须来自 `src/data/ingredients/index.ts` 的标准词典，调料不得使用「适量」「少许」作为单位。
- 个人数据（收藏、冰箱库存、购物清单、烹饪记录与照片、自定义菜谱、设置）仅保存在本地 `IndexedDB` 与 `localStorage`，不依赖任何后端服务器或付费 API。
- 多阶段计时器必须基于真实时间戳 `endsAt` 计算，且须如实向用户说明 iPhone 锁屏/后台网页暂停限制。
