/* 词语接龙：常用两字词表与接龙链生成。词表为自行编排的日常用语，不是教材或词库转载。 */
const WORD_TEXT = `
山水 水花 花草 草场 场地 地球 球门 门口 口才 才能 能力 力气 气势 势力 士兵 兵器
器官 治安 安定 定义 义务 务实 实施 施工 工程 程度 度量 量力 力学 学期 期末 末尾
尾巴 结果 果实 实话 话题 题材 材料 料理 理财 财产 产业 业余 余热 热点 点燃 燃气
汽油 油菜 菜园 园艺 艺术 术科 科技 技术 士气 气候 候车 车站 站台 台风 风筝 争光
光彩 彩色 色彩 彩票 票房 房屋 屋子 子弟 弟子 子弹 弹力 开花 花茶 茶叶 叶片 片面
面条 条理 理解 放开 开放 发财 财富 富强 强大 大国 国民 民众 众多 多数 数学 学术
天空 空气 气味 味道 道理 理想 想象 象牙 牙齿 科目 目光 光阴 阴影 影子 土地 球鞋
鞋子 太阳 阳光 光明 明星 星期 期间 间接 接受 受人 人口 口袋 袋子 月亮 亮光 光电
电台 台阶 阶段 星星 白云 云彩 彩霞 霞光 青山 河水 水果 果园 园林 林木 木材 大海
海洋 洋气 小河 河山 山河 春风 风云 云层 层次 次第 夏天 天气 秋雨 雨水 冬雪 雪花
花白 白天 早晨 晨光 光亮 晚上 上面 面包 包容 容易 易懂 懂得 得到 到底 底气 今天
明年 年纪 记录 录取 取暖 暖风 去年 年前 前后 后方 方向 香味 现在 在场 场面 面前
前期 期待 待人 过去 以后 后退 退出 出门 门外 之前 前面 当时 时光 光临 临时 时刻
刻苦 苦难 难题 题目 时间 钟点 点心 心情 情感 感受 受凉 凉快 快捷 捷径 径直 直接
分钟 钟声 声音 音乐 乐趣 趣味 天才 黑夜 夜晚 世界 界面 面对 对手 手表 表示 示意
意见 见到 到达 达成 成功 功夫 夫人 人物 物品 品格 格子 国家 家乡 乡亲 亲友 友情
城市 市场 场所 所谓 乡村 村里 里面 学校 校园 老师 师生 生动 学生 生命 命运 运气
气力 同学 学习 习惯 惯例 例外 外部 部门 门槛 课堂 堂屋 作业 业务 考试 试卷 卷子
知识 识字 字母 母亲 亲情 文化 化学 学年 历史 记载 地理 乐队 队伍 美术 体育 语文
文字 字画 画报 报纸 纸张 张开 开心 心里 学号 号码 英语 语言 言行 行动 动力 电脑
脑力 手机 机会 会议 议论 论坛 坛子 网络 新闻 闻名 名胜 剩余 余额 电影 电视 视线
线条 条件 广播 播种 种子 公园 园区 书店 店铺 铺路 路口 银行 行走 走路 路面 医院
院长 长度 度过 药店 邮局 局长 长短 场合 超市 市集 集合 合计 计算 餐厅 厅堂 厨房
卧室 室内 内外 客厅 厅长 大门 门窗 窗户 户主 主要 要点 点火 户口 阳台 楼梯 梯子
花园 车间 间距 距离 离开 开关 关闭 马路 路边 边际 际遇 遇到 到来 公路 路灯 灯光
铁路 路上 桥梁 梁木 木头 头发 发扬 扬帆 帆船 船只 只要 要求 求出 出去 去向 向前
汽车 火车 车票 票价 价值 值得 飞机 机场 地铁 行车 轮船 道路 路过 桥头 街坊 坊间
胡同 同志 志愿 愿望 远方 方案 案件 广场 站点 码头 头脑 脑海 海关 港口 口岸 岸边
边缘 缘故 故事 事业 北京 京都 都市 上海 海岸 岸上 上下 南京 京城 城门 东京 京剧
剧院 院子 西湖 湖泊 泊位 位置 置信 信封 封面 长城 黄河 河流 流动 动手 手续 续集
长江 江湖 湖水 泰山 黄山 山峰 峰会 故宫 宫殿 殿堂 馆长 少年 年轻 轻松 松树 树木
目击 青年 年夜 中年 年间 老年 年鉴 儿童 童年 年份 朋友 父母 父亲 亲自 亲爱 爱心
爷爷 奶奶 奶茶 哥哥 歌声 声明 姐姐 姐妹 妹妹 弟弟 叔叔 叔父 阿姨 姨父 医生 生长
护士 工人 人工 工夫 农民 警察 察觉 觉悟 悟性 性格 司机 机关 关怀 怀念 念想 想要
厨师 师傅 演员 员工 工序 序列 列车 记者 作家 画家 歌手 手臂 臂力 读者 作者 商人
人家 家具 具备 备用 用心 顾客 客户 邻居 居住 住房 同事 事务 务农 领导 导演 演讲
讲台 孩子 宝宝 宝物 男孩 女孩 大人 人生 生活 老人 女人 男人 自己 己见 见面 大家
家庭 别人 人情 情况 谁人 这里 里边 那里 里头 哪里 后面 面熟 左面 右面 下面 外面
中间 间隙 旁边 边界 对面 附近 近来 来回 回答 答案 案子 周围 围墙 墙壁 壁纸 纸盒
盒子 远处 处理 理由 由于 于是 是否 否定 定理 近处 东边 西边 南边 北边 左边 右边
内里 中央 央求 求助 助手 手动 地方 地点 空间 房间 教室 操场 球场 礼堂 食堂 食物
物价 价格 格外 外伤 伤害 害虫 虫害 书房 厕所 所在 在意 意外 走廊 廊桥 电梯 窗外
墙上 地上 天上 水里 山里 城里 家里 手里 口中 眼前 前头 身后 头上 脚下 下来 背影
颜色 温度 速度 宽度 高度 重量 面积 积累 累计 体积 形状 状态 态度 大小 小学 多少
远近 高低 低下 快慢 慢车 早晚 黑白 冷热 热水 干湿 湿气 新旧 旧年 好坏 坏事 事态
对错 错过 真假 假期 是非 非常 常识 识破 关头 出入 入口 来往 往来 左右 轻重 重新
新春 春节 节日 日光 粗细 细节 节目 厚薄 薄膜 深浅 浅水 宽窄 方圆 圆形 形式 尖端
端口 平直 弯路 正反 反面 阴阳 升降 降生 进出 出口 起落 落后 开合 合同 收放 放假
买卖 卖场 问答 听说 说服 服从 从中 读写 写作 加减 减少 乘除 除法 法律 律师 输赢
赢得 胜负 负责 责任 任务 务必 可否 能否 看见 见证 想起 起床 床铺 说明 明白 问题
唱歌 歌曲 曲线 跳舞 舞台 跑步 步子 坐下 下车 站立 立刻 刻度 睡觉 觉醒 吃饭 饭店
喝茶 茶水 服装 装配 洗手 手术 扫地 整理 收拾 拾取 打扫 做饭 饭菜 菜刀 洗衣 衣服
洗碗 碗柜 买菜 上班 班级 级别 下班 班车 回家 上学 放学 出差 差别 旅行 旅游 游客
客人 休息 加班 班次 开会 上课 下课 工作 练习 习气 气氛 复习 预习 讨论 论文 研究
实验 验算 训练 练功 比赛 赛车 运动 锻炼 健身 身体 游泳 打球 踢球 弹琴 琴声 拍照
照片 片刻 写信 信件 上网 网上 看书 看报 听歌 聊天 说笑 散步 步道 爬山 山顶 钓鱼
鱼塘 种花 花朵 养鸟 鸟类 下棋 棋盘 打牌 聚会 过节 拜年 庆祝 祝贺 贺卡 婚礼 礼物
生日 日程 派对 晚会 舞会 宴会 聚餐 请客 客气 送礼 收礼 感谢 谢意 道歉 歉意 欢迎
迎接 送别 别离 分手 手脚 约定 邀请 请柬 请求 帮助 支持 持续 鼓励 励志 关心 照顾
顾问 原谅 相信 怀疑 疑问 希望 望遠 盼望 想念 记得 忘记 记号 思考 考虑 决定 选择
计划 划船 安排 排除 准备 备考 开始 始终 结束 完成 成本 失败 进步 步骤 退步 提高
高兴 降低 增加 加入 改变 变化 保持 持久 坚持 放弃 继续 努力 认真 真切 细心 耐心
专心 小心 粗心 担心 放心 安心 着急 急忙 快乐 乐观 愉快 幸福 悲伤 难过 过度 生气
愤怒 害怕 怕人 紧张 安静 静态 热闹 闹市 平静 喧哗 漂亮 亮丽 美丽 理科 好看 难看
可爱 爱护 聪明 愚蠢 勤快 懒惰 勇敢 敢于 胆小 小麦 善良 良好 凶恶 诚实 虚假 礼貌
茂盛 粗鲁 友好 好人 热情 冷淡 活泼 波浪 文静 开朗 朗读 内向 悲观 积极 极度 消极
幽默 默契 严肃 随和 和气 骄傲 傲慢 谦虚 虚心 自信 信心 自卑 独立 依赖 坚强 强度
脆弱 勤奋 懒散 节约 约会 浪费 费力 干净 脏乱 整齐 齐心 凌乱 安全 危险 方便 便于
麻烦 烦恼 简单 单纯 复杂 杂志 困难 难关 清楚 模糊 糊涂 正确 确切 错误 误区 重要
次要 特别 别致 普通 通讯 一般 一样 样子 不同 同时 相似 似乎 相反 反应 相近 相关
关键 无关 有用 无用 有趣 无聊 有名 无名 有钱 没钱 有空 没空 有关 好吃 难吃 好喝
好用 好走 好找 好玩 好听 好懂 好记 好学 好问 常温 常见 常用 常有 十分 分享 有点
有些 一点 一些 很多 多余 很少 大量 少量 全部 部队 部分 整体 局部 其他 他人 其余
另外 外地 我们 你们 他们 她们 它们 人们 个人 有人 无人 这个 各种 那个 哪个 某个
每个 各处 到处 天天
`;

export const WORD_POOL = WORD_TEXT.trim().split(/\s+/).filter((w) => w.length >= 2);

const BACKUP_CHAINS = [
  ["雨水", "水花", "花园", "园艺", "艺术", "术科", "科目", "目光", "光电", "电台", "台风", "风云", "云彩", "彩票", "票价", "价格", "格外", "外地", "地上", "上学", "学年", "年前", "前面", "面对", "对手", "手里", "里头", "头脑", "脑海", "海关", "关怀", "怀疑", "疑问", "问题", "题材", "材料", "料理", "理想", "想起", "起落", "落后", "后方", "方案", "案子", "子弹", "弹力", "力气", "气味", "味道", "道路", "路口", "口中", "中间", "间距", "距离", "离开", "开放", "放心", "心情", "情感", "感受", "受人", "人生", "生长", "长城", "城门", "门窗", "窗户", "户主", "主要", "要点", "点火", "火车", "车站", "站立", "立刻", "刻度", "度过", "过节", "节约", "约定"],
  ["美术", "术科", "科目", "目光", "光电", "电台", "台风", "风云", "云彩", "彩票", "票房", "房间", "间距", "距离", "离开", "开花", "花园", "园林", "林木", "木头", "头上", "上学", "学年", "年前", "前面", "面对", "对手", "手里", "里边", "边缘", "缘故", "故事", "事务", "务实", "实话", "话题", "题材", "材料", "料理", "理想", "想起", "起床", "床铺", "铺路", "路口", "口中", "中央", "央求", "求出", "出门", "门外", "外地", "地方", "方案", "案子", "子弹", "弹力", "力气", "气味", "味道", "道歉", "歉意", "意见", "见到", "到来", "来回", "回家", "家乡", "乡亲", "亲自", "自信", "信心", "心情", "情感", "感受", "受人", "人生", "生长", "长城", "城市", "市场"],
  ["机关", "关头", "头上", "上学", "学年", "年前", "前面", "面对", "对手", "手里", "里边", "边缘", "缘故", "故事", "事务", "务实", "实话", "话题", "题目", "目光", "光电", "电台", "台风", "风云", "云彩", "彩票", "票房", "房间", "间距", "距离", "离开", "开花", "花园", "园林", "林木", "木材", "材料", "料理", "理想", "想起", "起床", "床铺", "铺路", "路口", "口中", "中央", "央求", "求出", "出门", "门外", "外地", "地方", "方案", "案子", "子弹", "弹力", "力气", "气味", "味道", "道歉", "歉意", "意见", "见到", "到来", "来回", "回家", "家乡", "乡亲", "亲自", "自信", "信心", "心情", "情感", "感受", "受人", "人生", "生长", "长城", "城市", "市场", "场所"]
];

function shuffleInPlace(list, random) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

function lastChar(word) {
  return word[word.length - 1];
}

export function isValidChain(chain) {
  if (!Array.isArray(chain) || chain.length < 1) return false;
  const usedWord = new Set();
  const usedFirst = new Set();
  for (let i = 0; i < chain.length; i += 1) {
    const word = chain[i];
    if (!word || word.length < 2) return false;
    const first = word[0];
    if (usedWord.has(word) || usedFirst.has(first)) return false;
    usedWord.add(word);
    usedFirst.add(first);
    if (i > 0 && lastChar(chain[i - 1]) !== first) return false;
  }
  return true;
}

function indexByFirst(pool) {
  const byFirst = new Map();
  for (const word of pool) {
    const list = byFirst.get(word[0]);
    if (list) list.push(word);
    else byFirst.set(word[0], [word]);
  }
  return byFirst;
}

export function findWordChain(need, random = Math.random, maxRounds = 180) {
  const byFirst = indexByFirst(WORD_POOL);
  const starts = Array.from(byFirst.keys());
  let best = [];
  for (let round = 0; round < maxRounds; round += 1) {
    shuffleInPlace(starts, random);
    for (const start of starts) {
      const usedWord = new Set();
      const usedFirst = new Set();
      const path = [];
      let ch = start;
      while (path.length < need) {
        const list = byFirst.get(ch) || [];
        const cands = [];
        let bestScore = -2;
        for (const word of list) {
          if (usedWord.has(word) || usedFirst.has(word[0])) continue;
          const nxt = lastChar(word);
          let score = 0;
          if (usedFirst.has(nxt) && path.length + 1 < need) score = -1;
          else {
            const nextList = byFirst.get(nxt) || [];
            for (const nxtWord of nextList) {
              if (usedWord.has(nxtWord) || usedFirst.has(nxtWord[0]) || nxtWord[0] === word[0]) continue;
              score += 1;
            }
          }
          cands.push({ word, score });
          if (score > bestScore) bestScore = score;
        }
        if (!cands.length) break;
        const top = [];
        for (const cand of cands) if (cand.score === bestScore) top.push(cand.word);
        const pick = top[Math.floor(random() * top.length)];
        path.push(pick);
        usedWord.add(pick);
        usedFirst.add(pick[0]);
        ch = lastChar(pick);
      }
      if (path.length > best.length) best = path;
      if (best.length >= need) return best;
    }
  }
  return best;
}

export function buildWordChain(count, random = Math.random) {
  const need = Math.max(1, Number(count) || 0);
  const found = findWordChain(need, random);
  if (isValidChain(found) && found.length === need) return found;
  for (const backup of BACKUP_CHAINS) {
    if (isValidChain(backup) && backup.length >= need) return backup.slice(0, need);
  }
  throw new Error("无法生成词语接龙链");
}

export const WORD_CHAIN_SIZE = WORD_POOL.length;
