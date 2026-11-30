export type ExploreLanguage = "en" | "zh";
export type ExploreMode = "reading" | "story" | "dialogue";
export type ExploreLine = { text: string; vi: string; pinyin?: string; speaker?: string };
export type ExploreKeyword = { term: string; meaning: string; explanation: string; example: string; exampleVi: string; pinyin?: string };
export type ExploreCharacter = { name: string; role: string; gender: "female" | "male"; age: number };
type ExploreVoice = { name: string; voiceURI: string; lang: string };
export type ExploreTrack = { characters: ExploreCharacter[];
  title: string; level: string; reading: ExploreLine[]; story: ExploreLine[]; dialogue: ExploreLine[];
  phrases: { term: string; explanation: string }[]; prompt: string; model: string;
  search: string; keywords: ExploreKeyword[];
};
export const EXPLORE_DEMO = {
  id: "tea-welcome-v1",
  titleVi: "Một chén trà và lòng hiếu khách",
  source: "Nội dung tự biên soạn cho Max Learning, không phải trích trang sách; câu chuyện và nhân vật hư cấu.",
  reference: { title: "Traditional tea processing techniques and associated social practices in China", author: "UNESCO · 2022", url: "https://ich.unesco.org/RL/traditional-tea-processing-techniques-and-associated-social-practices-in-china-01884", note: "Tham khảo về vai trò của trà trong việc đón khách và xây dựng quan hệ tại Trung Quốc. Bài đọc là diễn giải và ví dụ tự biên soạn." },
  tracks: {
    en: {
      characters: [{ name: "Linh", role: "Chủ quán trà", gender: "female", age: 28 }, { name: "James", role: "Khách du lịch", gender: "male", age: 45 }],
      title: "A cup of tea and a warm welcome", level: "B1–B2 (đề xuất)",
      reading: [
        {text:"Offering a guest a cup of tea can be a small gesture of hospitality.",vi:"Mời khách một chén trà có thể là một cử chỉ hiếu khách nhỏ."},
        {text:"The drink itself is not always the most important part. Taking time to listen can make a visitor feel welcome.",vi:"Bản thân đồ uống không phải lúc nào cũng là điều quan trọng nhất. Dành thời gian lắng nghe có thể khiến khách cảm thấy được chào đón."},
        {text:"Instead of assuming what a guest likes, ask whether they prefer something light or strong.",vi:"Thay vì mặc định khách thích gì, hãy hỏi họ thích vị nhẹ hay đậm."},
{"text":"In 2022, UNESCO recognized traditional tea-making and related social customs in China as intangible cultural heritage. Among these customs is welcoming visitors with tea. The practice reminds us that ordinary objects can carry social meaning.","vi":"Năm 2022, UNESCO ghi danh kỹ thuật chế biến trà truyền thống và các tập quán xã hội liên quan ở Trung Quốc là di sản văn hóa phi vật thể. Một trong các tập quán đó là mời khách uống trà. Điều này nhắc ta rằng những vật bình thường có thể mang ý nghĩa xã hội."},
{"text":"Imagine walking into a small shop in an unfamiliar city. You are tired, and you do not know how to ask for what you need. The owner offers you a seat, pours a little tea and gives you time to settle in. Even before you exchange many words, the welcome may help you feel more comfortable.","vi":"Hãy tưởng tượng bước vào một cửa hàng nhỏ ở thành phố xa lạ. Bạn mệt và không biết hỏi điều mình cần như thế nào. Chủ quán mời bạn ngồi, rót một chút trà và để bạn có thời gian ổn định. Ngay cả trước khi trò chuyện nhiều, sự đón tiếp có thể giúp bạn thoải mái hơn."},
{"text":"A good host does not need to give a long speech about the tea. Simple questions often work better: Do you prefer a mild taste? Is the water too hot? Would you like another cup? These questions give visitors a chance to express their preferences.","vi":"Người chủ hiếu khách không cần nói một bài dài về trà. Những câu hỏi đơn giản thường hiệu quả hơn: Bạn thích vị nhẹ không? Nước có nóng quá không? Bạn muốn thêm một chén nữa không? Những câu hỏi này cho khách cơ hội bày tỏ sở thích."},
{"text":"Hospitality also means respecting a person's choice. If someone refuses a drink, there is no need to insist. Offering an alternative, such as water, can be just as thoughtful. The goal is not to make everyone follow the same custom, but to make room for different needs.","vi":"Hiếu khách cũng có nghĩa là tôn trọng lựa chọn của người khác. Nếu ai đó từ chối đồ uống, không cần ép họ. Mời một lựa chọn khác, chẳng hạn nước lọc, cũng chu đáo không kém. Mục tiêu không phải buộc mọi người theo cùng tập quán mà là tôn trọng những nhu cầu khác nhau."},
{"text":"This lesson applies far beyond a tea shop. In a workplace, a hotel or a family home, a small act of attention can begin a conversation. Learning another language gives us more ways to offer that attention and understand the person in front of us.","vi":"Bài học này áp dụng ở nhiều nơi ngoài quán trà. Tại công sở, khách sạn hay nhà riêng, một hành động quan tâm nhỏ có thể mở đầu cuộc trò chuyện. Học ngoại ngữ cho ta thêm cách thể hiện sự quan tâm và hiểu người trước mặt."}
      ],
      story: [
        {text:"Yesterday, Linh welcomed a tourist into her tea shop.",vi:"Hôm qua, Linh đón một khách du lịch vào quán trà."},
        {text:"The visitor looked tired, so Linh offered a seat and asked what kind of tea he enjoyed.",vi:"Vị khách có vẻ mệt, nên Linh mời ngồi và hỏi anh thích loại trà nào."},
        {text:"He chose a light green tea. They talked about his trip, and he stayed longer than he had planned.",vi:"Anh chọn trà xanh vị nhẹ. Họ trò chuyện về chuyến đi và anh ở lại lâu hơn dự định."}
      ],
      dialogue: [
        {speaker:"Linh",text:"Would you like some tea?",vi:"Anh có muốn uống chút trà không?"},
        {speaker:"James",text:"Yes, please. Do you have anything light?",vi:"Vâng. Bạn có loại nào vị nhẹ không?"},
        {speaker:"Linh",text:"Of course. This green tea has a mild taste.",vi:"Tất nhiên. Trà xanh này có vị dịu."},
        {speaker:"James",text:"That sounds lovely. Could you tell me how you prepare it?",vi:"Nghe hay quá. Bạn có thể cho tôi biết cách pha không?"},
        {speaker:"Linh",text:"Certainly. Let me show you.",vi:"Được chứ. Để tôi chỉ cho anh."}
      ],
      phrases:[
        {term:"Would you like…?",explanation:"Lời mời lịch sự; dùng some tea hoặc to try this tea sau cụm này."},
        {term:"Instead of + V-ing",explanation:"Thay vì làm gì; dùng danh từ hoặc động từ -ing sau of."},
        {term:"Make someone feel welcome",explanation:"make + người + động từ nguyên mẫu: khiến ai cảm thấy được chào đón."}
      ],
      prompt:"A tourist enters your shop and asks for a light drink. Offer tea, describe it and ask one follow-up question.",
      model:"Would you like to try some green tea? It has a mild taste. Do you usually drink tea when you travel?",
      keywords: [{"term":"Would you like","meaning":"Bạn có muốn…?","explanation":"Lời mời lịch sự; theo sau là danh từ hoặc to + động từ.","example":"Would you like to try this tea?","exampleVi":"Bạn có muốn thử trà này không?"},{"term":"mild taste","meaning":"Vị dịu","explanation":"Mild mô tả hương vị không quá mạnh.","example":"This soup has a mild taste.","exampleVi":"Món súp này có vị dịu."},{"term":"Could you tell me","meaning":"Bạn có thể cho tôi biết…?","explanation":"Câu hỏi gián tiếp: dùng trật tự chủ ngữ + động từ.","example":"Could you tell me where the station is?","exampleVi":"Bạn có thể cho tôi biết ga ở đâu không?"},{"term":"prepare","meaning":"Chuẩn bị, pha chế","explanation":"prepare tea / prepare a meal; dùng với đồ vật hoặc món ăn.","example":"How do you prepare this drink?","exampleVi":"Bạn pha đồ uống này thế nào?"},{"term":"Certainly","meaning":"Chắc chắn rồi, được chứ","explanation":"Cách đáp lịch sự khi đồng ý giúp đỡ.","example":"Certainly, I can help you.","exampleVi":"Được chứ, tôi có thể giúp bạn."}],
      search:"BBC Learning English offering drinks polite requests tea conversation"
    },
    zh: {
      characters: [{ name: "小林", role: "Chủ quán trà", gender: "female", age: 28 }, { name: "王先生", role: "Khách du lịch", gender: "male", age: 45 }],
      title:"一杯茶，一个朋友",level:"Sơ cấp (đề xuất)",
      reading:[
        {text:"客人来了，我们可以请他喝茶。",pinyin:"Kèrén lái le, wǒmen kěyǐ qǐng tā hē chá.",vi:"Khách đến, chúng ta có thể mời họ uống trà."},
        {text:"我们可以一边喝茶，一边聊天。",pinyin:"Wǒmen kěyǐ yìbiān hē chá, yìbiān liáotiān.",vi:"Chúng ta có thể vừa uống trà vừa trò chuyện."},
        {text:"每个人喜欢的茶不一样。",pinyin:"Měi ge rén xǐhuan de chá bù yíyàng.",vi:"Mỗi người thích một loại trà khác nhau."},
{"text":"在中国，很多人喜欢喝茶，也喜欢用茶招待客人。","pinyin":"Zài Zhōngguó, hěn duō rén xǐhuan hē chá, yě xǐhuan yòng chá zhāodài kèrén.","vi":"Ở Trung Quốc, nhiều người thích uống trà và dùng trà tiếp khách."},
{"text":"朋友来家里，我们可以说：请坐，喝点儿茶吧。","pinyin":"Péngyou lái jiālǐ, wǒmen kěyǐ shuō: qǐng zuò, hē diǎnr chá ba.","vi":"Bạn đến nhà, chúng ta có thể nói: Mời ngồi, uống chút trà nhé."},
{"text":"有的人喜欢绿茶，有的人喜欢红茶。","pinyin":"Yǒu de rén xǐhuan lǜchá, yǒu de rén xǐhuan hóngchá.","vi":"Có người thích trà xanh, có người thích hồng trà."},
{"text":"如果客人不想喝茶，我们也可以给他一杯水。","pinyin":"Rúguǒ kèrén bù xiǎng hē chá, wǒmen yě kěyǐ gěi tā yì bēi shuǐ.","vi":"Nếu khách không muốn uống trà, chúng ta cũng có thể đưa họ một cốc nước."},
{"text":"一杯茶不贵，但是可以让人觉得很温暖。","pinyin":"Yì bēi chá bú guì, dànshì kěyǐ ràng rén juéde hěn wēnnuǎn.","vi":"Một chén trà không đắt, nhưng có thể khiến người ta cảm thấy ấm áp."}
      ],
      story:[
        {text:"昨天，一个客人来到小林的茶店。",pinyin:"Zuótiān, yí ge kèrén láidào Xiǎo Lín de chádiàn.",vi:"Hôm qua, một vị khách đến quán trà của Tiểu Lâm."},
        {text:"他有一点累。小林请他坐下喝茶。",pinyin:"Tā yǒu yìdiǎn lèi. Xiǎo Lín qǐng tā zuòxià hē chá.",vi:"Anh hơi mệt. Tiểu Lâm mời anh ngồi xuống uống trà."},
        {text:"他喜欢绿茶。他们喝茶，也聊天。",pinyin:"Tā xǐhuan lǜchá. Tāmen hē chá, yě liáotiān.",vi:"Anh thích trà xanh. Họ uống trà và trò chuyện."}
      ],
      dialogue:[
        {speaker:"小林",text:"您想喝点儿茶吗？",pinyin:"Nín xiǎng hē diǎnr chá ma?",vi:"Anh có muốn uống chút trà không?"},
        {speaker:"王先生",text:"好的。有什么茶？",pinyin:"Hǎo de. Yǒu shénme chá?",vi:"Vâng. Có trà gì vậy?"},
        {speaker:"小林",text:"我们有绿茶。您喜欢绿茶吗？",pinyin:"Wǒmen yǒu lǜchá. Nín xǐhuan lǜchá ma?",vi:"Chúng tôi có trà xanh. Anh thích trà xanh không?"},
        {speaker:"王先生",text:"喜欢，谢谢！",pinyin:"Xǐhuan, xièxie!",vi:"Thích, cảm ơn!"},
        {speaker:"小林",text:"不客气，请坐。",pinyin:"Bú kèqi, qǐng zuò.",vi:"Không có gì, mời ngồi."}
      ],
      phrases:[
        {term:"请 (qǐng)",explanation:"Mời hoặc xin; 请坐 = mời ngồi, 请他喝茶 = mời anh ấy uống trà."},
        {term:"一边…一边… (yìbiān…yìbiān…)",explanation:"Vừa làm việc này vừa làm việc kia, hai hành động cùng diễn ra."},
        {term:"您 (nín)",explanation:"Cách gọi lịch sự hơn 你, phù hợp khi tiếp khách."}
      ],
      prompt:"Một vị khách đến cửa hàng. Hãy chào, mời ngồi và hỏi họ có thích trà xanh không bằng tiếng Trung.",
      model:"您好！请坐。您想喝茶吗？您喜欢绿茶吗？",
      keywords: [{"term":"您","pinyin":"nín","meaning":"Ông/bà/anh/chị (lịch sự)","explanation":"Dùng khi tiếp khách hoặc nói với người lớn tuổi.","example":"您好！","exampleVi":"Xin chào!"},{"term":"点儿","pinyin":"diǎnr","meaning":"Một chút","explanation":"Dùng sau động từ để chỉ lượng nhỏ.","example":"我想喝点儿水。","exampleVi":"Tôi muốn uống chút nước."},{"term":"绿茶","pinyin":"lǜchá","meaning":"Trà xanh","explanation":"Tên đồ uống; 一杯绿茶 = một chén trà xanh.","example":"请给我一杯绿茶。","exampleVi":"Cho tôi một chén trà xanh."},{"term":"喜欢","pinyin":"xǐhuan","meaning":"Thích","explanation":"Theo sau bởi danh từ hoặc hành động.","example":"你喜欢喝茶吗？","exampleVi":"Bạn có thích uống trà không?"},{"term":"不客气","pinyin":"bú kèqi","meaning":"Không có gì","explanation":"Đáp lại lời cảm ơn.","example":"谢谢！不客气！","exampleVi":"Cảm ơn! Không có gì!"}],
      search:"Mandarin Chinese beginner ordering tea conversation pinyin"
    }
  } satisfies Record<ExploreLanguage, ExploreTrack>
};

// Browser voice names provide hints only, not verified gender or age.
const femaleHint = /female|woman|samantha|ava|zoe|allison|susan|kate|serena|martha|sonia|libby|aria|jenny|xiaoxiao|xiaoyi|huihui|ting.ting|meijia|晓晓|晓伊|慧慧|婷婷/i;
const maleHint = /\bmale\b|\bman\b|daniel|oliver|arthur|ryan|guy|tom\b|alex\b|evan|nathan|yunxi|yunyang|yunjian|kangkang|云希|云扬|云健|康康/i;
function genderHint(name: string): "female" | "male" | undefined {
  if (femaleHint.test(name)) return "female";
  if (maleHint.test(name)) return "male";
}
export function assignExploreVoices<T extends ExploreVoice>(cast: ExploreCharacter[], voices: T[]): Map<string, T> {
  const distinct = [...new Map(voices.map(voice => [voice.voiceURI || voice.name + voice.lang, voice])).values()];
  const assigned = new Map<string, T>();
  const available = [...distinct];
  for (const person of cast) {
    const index = available.findIndex(voice => genderHint(voice.name) === person.gender);
    if (index >= 0) assigned.set(person.name, available.splice(index, 1)[0]);
  }
  for (const person of cast) {
    if (assigned.has(person.name)) continue;
    const voice = available.shift() ?? distinct[0];
    if (voice) assigned.set(person.name, voice);
  }
  return assigned;
}
