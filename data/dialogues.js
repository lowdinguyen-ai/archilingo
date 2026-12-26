window.ArchLang = window.ArchLang || {};

window.ArchLang.DIALOGUES = [
  {
    id: "d1",
    title: "Kịch bản 1: Tự giới thiệu & Nhận dự án mới",
    level: "Cơ bản · Tuần 1–2",
    partnerName: "陈经理 (PM Trần)",
    partnerRole: "Quản lý dự án · Studio Thượng Hải",
    partnerAvatar: "陈",
    description: "Quản lý dự án nhắn tin làm quen và hỏi chuyên môn, phần mềm bạn dùng trước khi giao bản vẽ.",
    turns: [
      {
        incoming: {
          zh: "你好！欢迎加入这个项目，可以简单介绍一下自己吗？",
          py: "Nǐ hǎo! Huānyíng jiārù zhège xiàngmù, kěyǐ jiǎndān jièshào yīxià zìjǐ ma?",
          en: "Hello! Welcome to this project, could you briefly introduce yourself?",
          vi: "Xin chào! Chào mừng bạn tham gia dự án này, bạn có thể giới thiệu ngắn gọn về bản thân không?"
        },
        goalVi: "Chào lại và nói: 'Xin chào, tôi là một kiến trúc sư, tôi đến từ Việt Nam.'",
        goalEn: "Hello, I am an architect, I come from Vietnam.",
        expectedZh: "你好，我是一名建筑师，我来自越南。",
        expectedPy: "Nǐ hǎo, wǒ shì yī míng jiànzhùshī, wǒ láizì Yuènán.",
        keywords: ["建筑师", "越南"],
        blocks: ["你好，", "我是", "一名", "建筑师，", "我来自", "越南。"]
      },
      {
        incoming: {
          zh: "太好了！你平时主要用什么设计软件？",
          py: "Tài hǎo le! Nǐ píngshí zhǔyào yòng shénme shèjì ruǎnjiàn?",
          en: "Great! What design software do you mainly use?",
          vi: "Tuyệt quá! Bình thường bạn chủ yếu dùng phần mềm thiết kế nào?"
        },
        goalVi: "Trả lời: 'Tôi sử dụng thành thạo phần mềm CAD và Revit.'",
        goalEn: "I am proficient in CAD and Revit software.",
        expectedZh: "我熟练使用CAD和Revit软件。",
        expectedPy: "Wǒ shúliàn shǐyòng CAD hé Revit ruǎnjiàn.",
        keywords: ["CAD", "Revit", "软件"],
        blocks: ["我", "熟练使用", "CAD", "和", "Revit", "软件。"]
      },
      {
        incoming: {
          zh: "我把项目平面图发给你了，麻烦你先看一下。",
          py: "Wǒ bǎ xiàngmù píngmiàntú fā gěi nǐ le, máfan nǐ xiān kàn yīxià.",
          en: "I sent you the project floor plan, please take a look first.",
          vi: "Tôi đã gửi mặt bằng dự án cho bạn rồi, nhờ bạn xem qua trước nhé."
        },
        goalVi: "Trả lời gọn gàng: 'Đã nhận được, cảm ơn! Để tôi xem qua bản vẽ chút.'",
        goalEn: "Received, thank you! Let me take a look at the drawings.",
        expectedZh: "收到，谢谢！我看一下图纸。",
        expectedPy: "Shōudào, xièxie! Wǒ kàn yīxià túzhǐ.",
        keywords: ["收到", "图纸"],
        blocks: ["收到，", "谢谢！", "我", "看一下", "图纸。"]
      }
    ]
  },
  {
    id: "d2",
    title: "Kịch bản 2: Khách hàng góp ý sửa Mặt bằng & Màu sắc",
    level: "Thực chiến · Tuần 3–5",
    partnerName: "林女士 (Chị Lâm)",
    partnerRole: "Chủ đầu tư · Dự án Biệt thự",
    partnerAvatar: "林",
    description: "Khách hàng xem ảnh phối cảnh và yêu cầu chỉnh lại màu tường, ánh sáng và bố cục phòng khách.",
    turns: [
      {
        incoming: {
          zh: "你好，效果图我看了，整体风格我很喜欢。",
          py: "Nǐ hǎo, xiàoguǒtú wǒ kàn le, zhěngtǐ fēnggé wǒ hěn xǐhuan.",
          en: "Hi, I saw the renderings, I really like the overall style.",
          vi: "Chào bạn, tôi xem ảnh phối cảnh rồi, phong cách tổng thể tôi rất thích."
        },
        goalVi: "Hỏi lịch sự: 'Cảm ơn! Xin hỏi chỗ nào cần chỉnh sửa ạ?'",
        goalEn: "Thank you! May I ask where revisions are needed?",
        expectedZh: "谢谢！请问哪里需要修改？",
        expectedPy: "Xièxie! Qǐngwèn nǎlǐ xūyào xiūgǎi?",
        keywords: ["谢谢", "修改"],
        blocks: ["谢谢！", "请问", "哪里", "需要", "修改？"]
      },
      {
        incoming: {
          zh: "客厅墙面颜色有点深，可以调浅一点吗？灯光也想温暖一点。",
          py: "Kètīng qiángmiàn yánsè yǒudiǎn shēn, kěyǐ tiáo qiǎn yīdiǎn ma? Dēngguāng yě xiǎng wēnnuǎn yīdiǎn.",
          en: "The living room wall color is a bit dark, can it be lighter? Also want warmer lighting.",
          vi: "Màu tường phòng khách hơi tối, có thể chỉnh nhạt hơn chút không? Đèn cũng muốn ấm hơn chút."
        },
        goalVi: "Xác nhận: 'Đã hiểu, không vấn đề gì. Tôi sẽ điều chỉnh ngay.'",
        goalEn: "Understood, no problem. I will adjust it right away.",
        expectedZh: "明白，没问题，我马上调整。",
        expectedPy: "Míngbai, méi wèntí, wǒ mǎshàng tiáozhěng.",
        keywords: ["明白", "没问题", "调整"],
        blocks: ["明白，", "没问题，", "我", "马上", "调整。"]
      },
      {
        incoming: {
          zh: "外立面用石材还是木材更好？你有什么建议？",
          py: "Wài lìmiàn yòng shícái háishì mùcái gèng hǎo? Nǐ yǒu shénme jiànyì?",
          en: "Is stone or wood better for the facade? What do you recommend?",
          vi: "Mặt đứng ngoài dùng đá hay gỗ tốt hơn? Bạn có đề xuất gì không?"
        },
        goalVi: "Đề xuất chuyên môn: 'Tôi đề xuất mặt đứng ngoài dùng vật liệu gỗ và đá.'",
        goalEn: "I suggest using wood and stone for the facade.",
        expectedZh: "我建议外立面用木材和石材。",
        expectedPy: "Wǒ jiànyì wài lìmiàn yòng mùcái hé shícái.",
        keywords: ["建议", "木材", "石材"],
        blocks: ["我建议", "外立面", "用", "木材", "和", "石材。"]
      }
    ]
  },
  {
    id: "d3",
    title: "Kịch bản 3: Gửi file Bản vẽ & Hẹn họp Online",
    level: "Thực chiến · Tuần 5–7",
    partnerName: "王总监 (Giám đốc Vương)",
    partnerRole: "Design Director",
    partnerAvatar: "王",
    description: "Sếp hỏi tiến độ mặt bằng, yêu cầu gửi file và hẹn giờ họp online chốt phương án.",
    turns: [
      {
        incoming: {
          zh: "平面图修改进度怎么样了？什么时候可以发给我？",
          py: "Píngmiàntú xiūgǎi jìndù zěnmeyàng le? Shénme shíhou kěyǐ fā gěi wǒ?",
          en: "How is the floor plan revision going? When can you send it to me?",
          vi: "Tiến độ sửa mặt bằng sao rồi? Khi nào có thể gửi cho tôi?"
        },
        goalVi: "Báo tiến độ: 'Đã sửa xong rồi, trước giờ tan làm hôm nay tôi sẽ gửi bạn.'",
        goalEn: "Already revised, I will send it to you before off-work today.",
        expectedZh: "已经修改好了，今天下班前发给你。",
        expectedPy: "Yǐjīng xiūgǎi hǎo le, jīntiān xiàbān qián fā gěi nǐ.",
        keywords: ["已经", "修改", "今天"],
        blocks: ["已经", "修改好了，", "今天", "下班前", "发给你。"]
      },
      {
        incoming: {
          zh: "好的，发完提醒我一下。另外明天上午十点开会讨论方案，你方便吗？",
          py: "Hǎo de, fā wán tíxǐng wǒ yīxià. Lìngwài míngtiān shàngwǔ shí diǎn kāihuì tǎolùn fāng'àn, nǐ fāngbiàn ma?",
          en: "Okay, remind me once sent. Also, are you available at 10 AM tomorrow to discuss the scheme?",
          vi: "Được, gửi xong nhắc tôi nhé. Ngoài ra 10h sáng mai họp thảo luận phương án, bạn có tiện không?"
        },
        goalVi: "Xác nhận lịch họp: 'Được ạ, không vấn đề. 10 giờ sáng mai tôi rảnh/tiện.'",
        goalEn: "Okay, no problem. Tomorrow at 10 AM works for me.",
        expectedZh: "好的，没问题，明天上午十点可以。",
        expectedPy: "Hǎo de, méi wèntí, míngtiān shàngwǔ shí diǎn kěyǐ.",
        keywords: ["好的", "没问题", "明天"],
        blocks: ["好的，", "没问题，", "明天上午", "十点", "可以。"]
      },
      {
        incoming: {
          zh: "辛苦了！记得把PDF和CAD文件一起发到邮箱。",
          py: "Xīnkǔ le! Jìde bǎ PDF hé CAD wénjiàn yīqǐ fā dào yóuxiāng.",
          en: "Thanks for your hard work! Remember to email both the PDF and CAD files.",
          vi: "Vất vả rồi! Nhớ gửi cả file PDF và CAD vào email nhé."
        },
        goalVi: "Xác nhận gửi file: 'File đã gửi vào email rồi, vui lòng kiểm tra nhận file.'",
        goalEn: "Files have been sent to your email, please check.",
        expectedZh: "文件已发送到邮箱，请查收。",
        expectedPy: "Wénjiàn yǐ fāsòng dào yóuxiāng, qǐng cháshōu.",
        keywords: ["文件", "邮箱", "查收"],
        blocks: ["文件", "已发送到", "邮箱，", "请", "查收。"]
      }
    ]
  },
  {
    id: "d4",
    title: "Kịch bản 4: Phối hợp Kỹ sư Kết cấu & Thi công",
    level: "Nâng cao · Tuần 8–12",
    partnerName: "张工 (Kỹ sư Trương)",
    partnerRole: "Kỹ sư Kết cấu (Structural Eng.)",
    partnerAvatar: "张",
    description: "Trao đổi kiểm tra chiều cao tầng, kích thước cửa và bổ sung bản vẽ chi tiết cấu tạo.",
    turns: [
      {
        incoming: {
          zh: "你好，我核对了剖面图，一层的层高和梁高有点冲突。",
          py: "Nǐ hǎo, wǒ héduì le pōumiàntú, yī céng de cénggāo hé liánggāo yǒudiǎn chōngtū.",
          en: "Hi, I checked the section drawing; the ground floor height and beam depth have a slight conflict.",
          vi: "Chào bạn, tôi đối chiếu mặt cắt thấy chiều cao tầng 1 và chiều cao dầm hơi bị va chạm."
        },
        goalVi: "Phản hồi: 'Đã nhận được, để tôi xem qua bản vẽ mặt cắt, đợi tôi một chút.'",
        goalEn: "Received, let me check the section drawing, wait a moment.",
        expectedZh: "收到，我看一下剖面图，请稍等。",
        expectedPy: "Shōudào, wǒ kàn yīxià pōumiàntú, qǐng shāoděng.",
        keywords: ["收到", "剖面图", "稍等"],
        blocks: ["收到，", "我", "看一下", "剖面图，", "请", "稍等。"]
      },
      {
        incoming: {
          zh: "还有南立面图的落地玻璃窗尺寸，我们需要再确认一下。",
          py: "Háiyǒu nán lìmiàntú de luòdì bōli chuāng chǐcùn, wǒmen xūyào zài quèrèn yīxià.",
          en: "Also the floor-to-ceiling window dimensions on the south elevation need reconfirmation.",
          vi: "Ngoài ra kích thước cửa kính kịch sàn trên mặt đứng Nam, chúng ta cần xác nhận lại."
        },
        goalVi: "Trả lời: 'Được ạ, tôi sẽ kiểm tra lại kích thước và bổ sung một bản vẽ chi tiết.'",
        goalEn: "Okay, I will check the dimensions and add a detail drawing.",
        expectedZh: "好的，我检查一下尺寸，再补一个节点大样。",
        expectedPy: "Hǎo de, wǒ jiǎnchá yīxià chǐcùn, zài bǔ yīgè jiédiǎn dàyàng.",
        keywords: ["检查", "尺寸", "节点大样"],
        blocks: ["好的，", "我检查一下", "尺寸，", "再补一个", "节点大样。"]
      },
      {
        incoming: {
          zh: "太棒了，改好后发我最新版本，我们下午三点线上确认。",
          py: "Tài bàng le, gǎi hǎo hòu fā wǒ zuìxīn bǎnběn, wǒmen xiàwǔ sān diǎn xiànshàng quèrèn.",
          en: "Awesome, send me the latest version after revising, let's confirm online at 3 PM.",
          vi: "Tuyệt quá, sửa xong gửi tôi bản mới nhất, 3 giờ chiều nay ta xác nhận online nhé."
        },
        goalVi: "Chốt việc: 'Không vấn đề gì, có vấn đề gì cứ liên hệ tôi bất cứ lúc nào.'",
        goalEn: "No problem, contact me anytime if you have questions.",
        expectedZh: "没问题，有问题随时联系我。",
        expectedPy: "Méi wèntí, yǒu wèntí suíshí liánxì wǒ.",
        keywords: ["没问题", "随时联系"],
        blocks: ["没问题，", "有问题", "随时", "联系我。"]
      }
    ]
  }
];
