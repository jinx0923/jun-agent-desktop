# 变更日志

## 未发布 · KubeStack 容器云与 JunStack 命名迁移

目标是以 **KubeStack** 交付全新容器云，钧智 Agent 的 Desktop 和 Web 共用同一套面向新平台的容器部署与运维技能。以下记录以全新部署为验收范围，旧 KSE 的原地升级另行评估。

### 命名规则

替换品牌词根时沿用原有大小写、驼峰和分隔符。对外品牌使用 **KubeStack**、**JunStack**，中文产品名使用**钧智**。

| 原写法 | 新写法 |
| --- | --- |
| `kubercon` / `kuberCon` / `KuberCon` / `KUBERCON` | `kubestack` / `kubeStack` / `KubeStack` / `KUBESTACK` |
| `changqingyun` / `changQingYun` / `ChangQingYun` / `CHANGQINGYUN` | `junstack` / `junStack` / `JunStack` / `JUNSTACK` |
| `kubercon-system` / `kubercon_registry` / `--with-kubercon` | `kubestack-system` / `kubestack_registry` / `--with-kubestack`（仅在原生安装器分支保留并实际提供该参数时使用） |

### 已提交

- `fcad85f73d`、`c8e1978340` 更新了产品介绍、技能资料、桌面和 Web 文档、Web 启动提示及测试示例。
- `dbcd05cfd4`、`7743b1d944` 迁移了内置技能 ID `kubestack-deploy`、`kubestack-kubectl`，同步默认专家绑定。部署模式 `native-kubestack`、技能自有节点清单版本 `kubestack.io/v1alpha1`、默认介质目录 `/opt/kubestack`、日志和探测标记也已改名。已提交版本的集群资源名、安装器参数和镜像引用仍对应原 KSE。

### 当前 Desktop 工作区的联动草稿

- 部署和巡检脚本已经改用 `kubestack-system`、`kubestack-ui`、`kubestack-apiserver`、`kubestack-installer`、`kubestack-config` 和 `kubestack.yaml` 等新名称。配置模板已写入 `spec.kubestack_tag`、`spec.kubestack_registry`、`docker.junstack.cn/kubestack/…`，原生安装器分支已改查并传入 `--with-kubestack`。这些是草稿对新平台的预期，尚未与实际发布产物和新集群联调。[部署技能](packages/plugins/skills/resources/skills/kubestack-deploy/SKILL.md) · [平台配置样例](packages/plugins/skills/resources/skills/kubestack-deploy/templates/cluster-configuration-minimal.yaml)
- 两个内置专家的 ID、产品介绍技能 ID 和目录映射已在草稿中切换到 `junstack-*`。产品介绍技能的资源目录仍叫 `changqingyun-product-intro`。[专家模板](packages/plugins/experts/src/domain/templates.ts) · [产品介绍技能](packages/plugins/skills/resources/skills/changqingyun-product-intro/SKILL.md)
- 替换后的旧名兼容分支需要复核。`rsync-offline.sh` 的两个安装清单候选已变成同名，`start-create-cluster.sh` 的旧会话检查现在匹配新命名的会话。发布前应按全新部署范围清理这些分支，并验证部署启动、续跑和重复运行。[介质传输](packages/plugins/skills/resources/skills/kubestack-deploy/scripts/rsync-offline.sh) · [集群创建](packages/plugins/skills/resources/skills/kubestack-deploy/scripts/start-create-cluster.sh)

### KSE 后端与发布需要配合

| 项目 | 联动事项 |
| --- | --- |
| `kubercon-installer`、`kubercon-backend`、`kubercon-ui` | 统一实际创建和读取的命名空间、Deployment、Service、ConfigMap、配置键及 `ClusterConfiguration` 字段。核对 Service DNS、RBAC、Webhook 和各组件引用。草稿里的 CRD API 仍是 `installer.kubercloud.com/v1alpha1`。如果另行迁移 `*.kubercloud.com` API 组，应同步 `api`、`client-go`、生成代码及调用方。 |
| `kc-installer`、`ks` | 确定实际交付的安装器和运维 CLI。若发布的是先用 `kk --artifact` 装 Kubernetes、再应用平台清单的路径，按该路径验收并清理不再交付的原生分支。若继续提供原生分支，新二进制须实际支持 `--with-kubestack`。运维 CLI 的内置资源名和镜像引用须同步。 |
| `kubercon-all` 与发布维护方 | 锁定配套的组件提交和版本，核对旧 GitLab 子模块及 Go 模块来源。确认 `docker.junstack.cn` 的域名、访问权限、镜像的实际路径和标签，重新产出离线包及校验文件。新版本启用的 DevOps、审计、监控、日志等组件按同一份发布清单核对。 |

联调完成条件是使用同一版安装器、镜像和离线介质，从空环境部署 KubeStack，验证控制台登录、Desktop 部署与运维巡检，以及该版本交付的可选组件。发布前再核对实际命令、资源、接口和镜像地址与新命名一致。
