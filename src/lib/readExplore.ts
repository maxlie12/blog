export type ExploreLanguage = "en" | "zh";
export type ExploreMode = "reading" | "story" | "dialogue";
export type ExploreLine = { text: string; vi: string; pinyin?: string; speaker?: string };
type ExploreTrack = {
  title: string; level: string; reading: ExploreLine[]; story: ExploreLine[]; dialogue: ExploreLine[];
  phrases: { term: string; explanation: string }[]; prompt: string; model: string;
  search: string;
};
export const EXPLORE_DEMO = {
  id: "tea-welcome-v1",
  titleVi: "Một chén trà và lòng hiếu khách",
  source: "Nội dung gốc tự biên soạn cho Max Learning; câu chuyện và nhân vật hư cấu.",
  tracks: {
    en: {
      title: "A cup of tea and a warm welcome", level: "B1–B2 (đề xuất)",
      reading: [
        {text:"Offering a guest a cup of tea can be a small gesture of hospitality.",vi:"Mời khách một chén trà có thể là một cử chỉ hiếu khách nhỏ."},
        {text:"The drink itself is not always the most important part. Taking time to listen can make a visitor feel welcome.",vi:"Bản thân đồ uống không phải lúc nào cũng là điều quan trọng nhất. Dành thời gian lắng nghe có thể khiến khách cảm thấy được chào đón."},
        {text:"Instead of assuming what a guest likes, ask whether they prefer something light or strong.",vi:"Thay vì mặc định khách thích gì, hãy hỏi họ thích vị nhẹ hay đậm."}
      ],
      story: [
        {text:"Yesterday, Linh welcomed a tourist into her tea shop.",vi:"Hôm qua, Linh đón một khách du lịch vào quán trà."},
        {text:"The visitor looked tired, so Linh offered a seat and asked what kind of tea he enjoyed.",vi:"Vị khách có vẻ mệt, nên Linh mời ngồi và hỏi anh thích loại trà nào."},
        {text:"He chose a light green tea. They talked about his trip, and he stayed longer than he had planned.",vi:"Anh chọn trà xanh vị nhẹ. Họ trò chuyện về chuyến đi và anh ở lại lâu hơn dự định."}
      ],
      dialogue: [
        {speaker:"Linh",text:"Would you like some tea?",vi:"Anh có muốn uống chút trà không?"},
        {speaker:"Guest",text:"Yes, please. Do you have anything light?",vi:"Vâng. Bạn có loại nào vị nhẹ không?"},
        {speaker:"Linh",text:"Of course. This green tea has a mild taste.",vi:"Tất nhiên. Trà xanh này có vị dịu."},
        {speaker:"Guest",text:"That sounds lovely. Could you tell me how you prepare it?",vi:"Nghe hay quá. Bạn có thể cho tôi biết cách pha không?"},
        {speaker:"Linh",text:"Certainly. Let me show you.",vi:"Được chứ. Để tôi chỉ cho anh."}
      ],
      phrases:[
        {term:"Would you like…?",explanation:"Lời mời lịch sự; dùng some tea hoặc to try this tea sau cụm này."},
        {term:"Instead of + V-ing",explanation:"Thay vì làm gì; dùng danh từ hoặc động từ -ing sau of."},
        {term:"Make someone feel welcome",explanation:"make + người + động từ nguyên mẫu: khiến ai cảm thấy được chào đón."}
      ],
      prompt:"A tourist enters your shop and asks for a light drink. Offer tea, describe it and ask one follow-up question.",
      model:"Would you like to try some green tea? It has a mild taste. Do you usually drink tea when you travel?",
      search:"BBC Learning English offering drinks polite requests tea conversation"
    },
    zh: {
      title:"一杯茶，一个朋友",level:"Sơ cấp (đề xuất)",
      reading:[
        {text:"客人来了，我们可以请他喝茶。",pinyin:"Kèrén lái le, wǒmen kěyǐ qǐng tā hē chá.",vi:"Khách đến, chúng ta có thể mời họ uống trà."},
        {text:"我们可以一边喝茶，一边聊天。",pinyin:"Wǒmen kěyǐ yìbiān hē chá, yìbiān liáotiān.",vi:"Chúng ta có thể vừa uống trà vừa trò chuyện."},
        {text:"每个人喜欢的茶不一样。",pinyin:"Měi ge rén xǐhuan de chá bù yíyàng.",vi:"Mỗi người thích một loại trà khác nhau."}
      ],
      story:[
        {text:"昨天，一个客人来到小林的茶店。",pinyin:"Zuótiān, yí ge kèrén láidào Xiǎo Lín de chádiàn.",vi:"Hôm qua, một vị khách đến quán trà của Tiểu Lâm."},
        {text:"他有一点累。小林请他坐下喝茶。",pinyin:"Tā yǒu yìdiǎn lèi. Xiǎo Lín qǐng tā zuòxià hē chá.",vi:"Anh hơi mệt. Tiểu Lâm mời anh ngồi xuống uống trà."},
        {text:"他喜欢绿茶。他们喝茶，也聊天。",pinyin:"Tā xǐhuan lǜchá. Tāmen hē chá, yě liáotiān.",vi:"Anh thích trà xanh. Họ uống trà và trò chuyện."}
      ],
      dialogue:[
        {speaker:"小林",text:"您想喝点儿茶吗？",pinyin:"Nín xiǎng hē diǎnr chá ma?",vi:"Anh có muốn uống chút trà không?"},
        {speaker:"客人",text:"好的。有什么茶？",pinyin:"Hǎo de. Yǒu shénme chá?",vi:"Vâng. Có trà gì vậy?"},
        {speaker:"小林",text:"我们有绿茶。您喜欢绿茶吗？",pinyin:"Wǒmen yǒu lǜchá. Nín xǐhuan lǜchá ma?",vi:"Chúng tôi có trà xanh. Anh thích trà xanh không?"},
        {speaker:"客人",text:"喜欢，谢谢！",pinyin:"Xǐhuan, xièxie!",vi:"Thích, cảm ơn!"},
        {speaker:"小林",text:"不客气，请坐。",pinyin:"Bú kèqi, qǐng zuò.",vi:"Không có gì, mời ngồi."}
      ],
      phrases:[
        {term:"请 (qǐng)",explanation:"Mời hoặc xin; 请坐 = mời ngồi, 请他喝茶 = mời anh ấy uống trà."},
        {term:"一边…一边… (yìbiān…yìbiān…)",explanation:"Vừa làm việc này vừa làm việc kia, hai hành động cùng diễn ra."},
        {term:"您 (nín)",explanation:"Cách gọi lịch sự hơn 你, phù hợp khi tiếp khách."}
      ],
      prompt:"Một vị khách đến cửa hàng. Hãy chào, mời ngồi và hỏi họ có thích trà xanh không bằng tiếng Trung.",
      model:"您好！请坐。您想喝茶吗？您喜欢绿茶吗？",
      search:"Mandarin Chinese beginner ordering tea conversation pinyin"
    }
  } satisfies Record<ExploreLanguage, ExploreTrack>
};
