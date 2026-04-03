import type { Pattern } from "./types";

export const patterns: Pattern[] = [
  {
    name: "filler_opening",
    regex: /^(当然，我很乐意帮助你[！。,.\s]*)/i,
    severity: "medium",
    points: 8,
    replacement: () => "",
  },
  {
    name: "filler_opening",
    regex:
      /^(当然|好的|没问题|是的|对|让我|作为AI|作为一个AI|作为人工智能|很高兴能帮助你|我很乐意|这是一个很好的问题|感谢你的问题|谢谢你的提问)[，。,.\s]+/i,
    severity: "low",
    points: 5,
    replacement: () => "",
  },
  {
    name: "filler_ending",
    regex:
      /(希望这能帮到你|希望对你有帮助|如果有任何问题|如果还有其他问题|欢迎继续提问|随时为您服务|如有疑问|请随时告诉我)[！。,.\s]*$/i,
    severity: "low",
    points: 5,
    replacement: () => "",
  },
  {
    name: "filler_ending",
    regex: /(希望我的回答对您有所帮助|祝您生活愉快)[！。,.\s]*$/i,
    severity: "medium",
    points: 8,
    replacement: () => "",
  },
  {
    name: "over_listing",
    regex:
      /(首先|第一|其一|其次|第二|其二|再次|第三|其三|最后|第四|其四)[、,.，.：:]/g,
    severity: "medium",
    points: 10,
  },
  {
    name: "generic_fluff",
    regex:
      /(需要注意的是|值得一提的是|重要的是要注意|需要指出的是|我们可以看到|可以看出|由此可见|总的来说|总体而言|一般来说|通常情况下|在大多数情况下)[，。,.\s]*/g,
    severity: "low",
    points: 6,
    replacement: () => "",
  },
  {
    name: "generic_fluff",
    regex:
      /(简单来说|简而言之|换句话说|也就是说|事实上|实际上|其实|当然了|不用说)[，。,.\s]*/g,
    severity: "low",
    points: 4,
    replacement: () => "",
  },
  {
    name: "generic_fluff",
    regex:
      /(在某种程度上|从某种意义上说|从这个角度来看|基于以上分析)[，。,.\s]*/g,
    severity: "medium",
    points: 7,
    replacement: () => "",
  },
  {
    name: "generic_fluff",
    regex: /(让我们来看看|让我们来看一下|让我们探讨一下)[，。,.\s]*/g,
    severity: "low",
    points: 4,
    replacement: () => "",
  },
];

export const highImpactPhrases = [
  "作为AI语言模型",
  "作为一个AI助手",
  "根据我的知识库",
  "基于我的训练数据",
  "我的知识截止到",
];
