import React, { useState, useEffect, useRef, useCallback } from 'react';
// --- Thêm Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, setLogLevel } from 'firebase/firestore';


// --- Cài đặt API (cho Gemini) ---
const API_KEY = ""; // Để trống, Canvas sẽ tự động cung cấp
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${API_KEY}`;

// --- Dữ liệu Động từ (Đã lọc bỏ các động từ Kính ngữ/Khiêm nhường ngữ) ---
const VERB_DATA = {
  group1: [
    "遭う (あう) Gặp phải (tai nạn) (TAO)",
    "合う (あう) Vừa, hợp (HỢP)",
    "会う (あう) Gặp gỡ (ai đó) (HỘI)",
    "上がる (あがる) Tăng, tăng lên (giá) (THƯỢNG)",
    "開く (あく) Mở (cửa) (KHAI)",
    "預かる (あずかる) Giữ, giữ hộ, giữ cho (DỰ)",
    "遊ぶ (あそぶ) Chơi (DU)",
    "当たる (あたる) Trúng (xổ số) (ĐƯƠNG/ĐÁNG)",
    "集まる (あつまる) Tập trung (TẬP)",
    "謝る (あやまる) Xin lỗi, tạ lỗi (TẠ)",
    "洗う (あらう) Rửa (TẨY)",
    "有る (ある) Có (sở hữu đồ vật) (HỮU)",
    "居る (いる) Có (tồn tại đồ vật) (CƯ)",
    "在る (ある) Có (tổ chức, diễn ra) (TẠI)",
    "歩く (あるく) Đi bộ (BỘ)",
    "言う (いう) Nói (NGÔN)",
    "行く (いく) Đi (HÀNH)",
    "急ぐ (いそぐ) Vội, gấp (CẤP)",
    "嫌がる (いやがる) Không thích, ghét (HIỀM)",
    "要る (いる) Cần (YẾU)",
    "動かす (うごかす) Khởi động, chạy (ĐỘNG)",
    "動く (うごく) Chuyển động, chạy (ĐỘNG)",
    "歌う (うたう) Hát (CA)",
    "打つ (うつ) Gửi (bức điện) (ĐẢ)",
    "打つ (うつ) Đánh (máy chữ) (ĐẢ)",
    "うまくいく (うまくいく) Tốt, thuận lợi ()",
    "売る (うる) Bán (MẠI)",
    "選ぶ (えらぶ) Tuyển chọn (TUYỂN)",
    "置く (おく) Đặt, để (TRÍ)",
    "送る (おくる) Gửi (đồ), Đưa đi, tiễn (ai đó) (TỐNG)",
    "起こす (おこす) Đánh thức (KHỞI)",
    "行う (おこなう) Thực hiện, tiến hành (HÀNH)",
    "押す (おす) Bấm, ấn (nút), Đóng (dấu) (ÁP)",
    "落とす (おとす) Đánh rơi (LẠC)",
    "踊る (おどる) Nhảy, khiêu vũ (DŨNG)",
    "思い出す (おもいだす) Nhớ lại, hồi tưởng (TƯ XUẤT)",
    "思う (おもう) Nghĩ (TƯ)",
    "泳ぐ (およぐ) Bơi (VỊNH)",
    "折る (おる) Gập, bẻ gãy (TRIẾT)",
    "終わる (おわる) Hết, kết thúc, xong (CHUNG)",
    "飼う (かう) Nuôi (động vật) (TỰ)",
    "買う (かう) Mua (MÃI)",
    "返す (かえす) Trả lại (PHẢN)",
    "帰る (かえる) Về (QUI)",
    "掛かる (かかる) Có điện thoại (QUẢI)",
    "懸かる (かかる) Mất, tốn (HUYỀN)",
    "掛ける (かける) Khoá (cửa) (QUẢI)",
    "書く (かく) Viết, vẽ (THƯ)",
    "飾る (かざる) Trang trí (SỨC)",
    "貸す (かす) Cho mượn, cho vay (THẢI)",
    "片付く (かたづく) Ngăn nắp, gọn gàng (đồ) (PHIẾN PHÓ)",
    "勝つ (かつ) Thắng (THẮNG)",
    "被る (かぶる) Đội (mũ) (BỊ)",
    "噛む (かむ) Nhai (GIẢO)",
    "通う (かよう) Đi đi về về (THÔNG)",
    "乾く (かわく) Khô (CAN)",
    "変わる (かわる) Thay đổi, đổi (BIẾN)",
    "気がつく (きがつく) Để ý, nhận ra (KHÍ)",
    "気がつく (きがつく) Nhận thấy, phát hiện ra (KHÍ)",
    "聞く (きく) Nghe (VĂN)",
    "聞く (きく) Hỏi (VĂN)",
    "切る (きる) Cắt (THIẾT)",
    "切る (きる) Tắt (công tắc, nguồn) (THIẾT)",
    "曇る (くもる) Có mây, mây mù (ĐÀM)",
    "暮らす (くらす) Sống, sinh hoạt (MỘ)",
    "消す (けす) Tắt (điện) (TIÊU)",
    "困る (こまる) Rắc rối, khó xử (KHỐN)",
    "込む (こむ) Đông đúc, chật chội (NHẬP)",
    "壊す (こわす) Phá hỏng (HOẠI)",
    "探す (さがす) Tìm, tìm kiếm (THÁM)",
    "下がる (さがる) Giảm, giảm xuống (giá) (HẠ)",
    "咲く (さく) Nở (hoa) (TIẾU)",
    "指す (さす) Chỉ (CHỈ)",
    "誘う (さそう) Mời, rủ (DỤ)",
    "騒ぐ (さわぐ) Làm ồn, làm rùm beng (TAO)",
    "触る (さわる) Sờ, chạm vào (XÚC)",
    "叱る (しかる) Mắng (SẤT)",
    "時間がたつ (じかんがたつ) Thời gian trôi đi (THỜI GIAN LẬP)",
    "死ぬ (しぬ) Chết (TỬ)",
    "仕舞う (しまう) Cất vào, để vào (SĨ VĨ)",
    "閉まる (しまる) Đóng (cửa) (BẾ)",
    "知る (しる) Biết (TRI/TRÍ)",
    "吸う (すう) Hút (thuốc lá) (HẤP)",
    "空く (すく) Vắng, thoáng (KHÔNG)",
    "滑る (すべる) Trượt (HOẠT)",
    "住む (すむ) Sống, ở (TRỤ)",
    "座る (すわる) Ngồi (TỌA)",
    "出す (だす) Gửi (thư) (XUẤT)",
    "出す (だす) Lấy ra, rút ra (XUẤT)",
    "出す (だす) Nộp (báo cáo) (XUẤT)",
    "出す (だす) Đổ, để (rác) (XUẤT)",
    "助かる (たすかる) Được giúp đỡ (TRỢ)",
    "立つ (たつ) Đứng (LẬP)",
    "頼む (たのむ) Nhờ (LẠI)",
    "違う (ちがう) Khác (VI)",
    "使う (つかう) Dùng, sử dụng (SỬ)",
    "着く (つく) Đến (ga) (TRƯỚC)",
    "点く (つく) Bật sáng (điện) (ĐIỂM)",
    "付く (つく) Có gắn, có kèm theo (PHÓ)",
    "作る (つくる) Làm, chế tạo (TÁC)",
    "続く (つづく) Tiếp tục, tiếp diễn (TỤC)",
    "包む (つつむ) Bọc, gói (BAO)",
    "積む (つむ) Chuyển lên, xếp lên (TÍCH)",
    "連れて行く (つれていく) Dẫn đi (LIÊN HÀNH)",
    "手伝う (てつだう) Giúp đỡ (làm việc) (THỦ TRUYỀN)",
    "手に入る (てにはいる) Lấy được, thu thập được (THỦ NHẬP)",
    "通る (とおる) Đi qua (đường) (THÔNG)",
    "届く (とどく) Được gửi đến (GIỚI)",
    "飛ぶ (とぶ) Bay (PHI)",
    "泊まる (とまる) Trọ, ở (BẠC)",
    "止まる (とまる) Dừng (thang máy) (CHỈ)",
    "撮る (とる) Chụp (ảnh) (TÁC)",
    "取る (とる) Lấy, tóm (THỦ)",
    "取る (とる) Thêm (tuổi) (THỦ)",
    "取る (とる) Xin (nghỉ) (THỦ)",
    "取る (とる) Lấy trộm, lấy cắp (THỦ)",
    "直す (なおす) Sửa, chữa (TRỰC)",
    "直る (なおる) Đã được sửa (chỗ hỏng) (TRỰC)",
    "治る (なおる) Đã khỏi (ốm) (TRỊ)",
    "泣く (なく) Khóc (KHỐC)",
    "無くす (なくす) Mất, đánh mất (VÔ)",
    "無くなる (なくなる) Mất, hết (VÔ)",
    "亡くなる (なくなる) Chết, mất, qua đời (VONG)",
    "習う (ならう) Học tập (TẬP)",
    "並ぶ (ならぶ) Xếp hàng (TỊNH)",
    "鳴る (なる) Reo, kêu (MINH)",
    "成る (なる) Trở thành, trở nên (THÀNH)",
    "脱ぐ (ぬぐ) Cởi (giầy, quần áo) (THOÁT)",
    "眠る (ねむる) Ngủ (MIÊN)",
    "残る (のこる) Ở lại (TÀN)",
    "登る (のぼる) Leo (núi) (ĐĂNG)",
    "飲む (のむ) Uống (nước) (ẨM)",
    "飲む (のむ) Uống (thuốc) (ẨM)",
    "乗る (のる) Đi, lên (tàu, xe) (THỪA)",
    "入る (はいる) Vào (quán giải khát) (NHẬP)",
    "入る (はいる) Vào, nhập học (đại học) (NHẬP)",
    "入る (はいる) Vào (bồn tắm) (NHẬP)",
    "測る・量る (はかる) Cân, đo (TRẮC - LƯỢNG)",
    "履く (はく) Đi, mặc (giầy, quần áo) (LÝ)",
    "運ぶ (はこぶ) Mang, chở, vận chuyển (VẬN)",
    "始まる (はじまる) Bắt đầu (buổi lễ) (THỦY)",
    "走る (はしる) Chạy (trên đường) (TẨU)",
    "外す (はずす) Rời (chỗ ngồi) (NGOẠI)",
    "働く (はたらく) Làm việc (ĐỘNG)",
    "話す (はなす) Nói, nói chuyện (THOẠI)",
    "払う (はらう) Trả tiền (PHẤT)",
    "貼る (はる) Dán, dán lên, đính lên (THIÊM)",
    "弾く (ひく) Chơi (nhạc cụ) (ĐÀN)",
    "引く (ひく) Kéo theo, dẫn theo (DẪN)",
    "引く (ひく) Bị (ốm) (DẪN)",
    "冷やす (ひやす) Làm lạnh (LÃNH)",
    "開く (ひらく) Mở (lớp học) (KHAI)",
    "拾う (ひろう) Nhặt, nhặt lên (THẬP)",
    "吹く (ふく) Thổi (gió) (XUY)",
    "ぶつかる (ぶつかる) Đâm, va chạm ()",
    "太る (ふとる) Béo lên, tăng cân (THÁI)",
    "踏む (ふむ) Giẫm, giẫm lên (ĐẠP)",
    "降る (ふる) Rơi (mưa, tuyết) (GIÁNG)",
    "減る (へる) Giảm xuống (xuất khẩu) (GIẢM)",
    "彫る (ほる) Khắc (ĐIÊU)",
    "曲がる (まがる) Rẽ, quẹo (KHÚC)",
    "交わる (まじわる) Giao lưu với, quan hệ với (GIAO)",
    "待つ (まつ) Đợi, chờ (ĐÃI)",
    "間に合う (まにあう) Đúng giờ, kịp (cuộc hẹn) (GIAN HỢP)",
    "守る (まもる) Bảo vệ, tuân thủ, giữ gìn (THỦ/THÚ)",
    "回す (まわす) Vặn (núm) (HỒI)",
    "磨く (みがく) Mài, đánh (răng) (MA)",
    "見つかる (みつかる) Được tìm thấy (đồ vật) (KIẾN)",
    "向かう (むかう) Hướng đến, trên đường (HƯỚNG)",
    "申し込む (もうしこむ) Đăng ký (THÂN NHẬP)",
    "持つ (もつ) Mang, cầm (TRÌ)",
    "持って行く (もっていく) Mang đi, mang theo (TRÌ HÀNH)",
    "戻す (もどす) Đưa về, để lại (LỆ)",
    "戻る (もどる) Quay lại, trở lại (LỆ)",
    "貰う (もらう) Nhận được (QUÁN)",
    "焼く (やく) Nướng, rán (THIÊU)",
    "役に立つ (やくにたつ) Giúp ích (DỊCH LẬP)",
    "休む (やすむ) Nghỉ ngơi (HƯU)",
    "休む (やすむ) Nghỉ (làm việc, học) (HƯU)",
    "止む (やむ) Tạnh, ngưng (mưa) (CHỈ)",
    "やる (やる) Làm, tưới (cây) ()",
    "やる (やる) Cho, tặng (người dưới) ()",
    "酔う (よう) Say (TÚY)",
    "汚す (よごす) Làm bẩn (Ô)",
    "呼ぶ (よぶ) Gọi (tên, taxi...) (HÔ)",
    "呼ぶ (よぶ) Mời (HÔ)",
    "読む (よむ) Đọc (ĐỘC)",
    "沸かす (わかす) Đun sôi (PHỊ)",
    "分かる (わかる) Hiểu, nắm được (PHÂN)",
    "渡す (わたす) Đưa cho, giao cho (ĐỘ)",
    "渡る (わたる) Qua (cầu, đường) (ĐỘ)",
  ],
  group2: [
    "諦める (あきらめる) Từ bỏ, đầu hàng (ĐẾ)",
    "開ける (あける) Mở (cửa) (KHAI)",
    "上げる (あげる) Tăng lên (THƯỢNG)",
    "上げる (あげる) Cho, tặng (ai đó) (THƯỢNG)",
    "集める (あつめる) Sưu tập, thu thập (TẬP)",
    "浴びる (あびる) Tắm (DỤC)",
    "生きる (いきる) Sinh sống (SINH)",
    "苛める (いじめる) Bắt nạt (HÀ)",
    "居る (いる) Có, ở (người, con vật) (CƯ)",
    "居る (いる) Có (con) (CƯ)",
    "居る (いる) Ở (Nhật) (CƯ)",
    "入れる (いれる) Bật (công tắc, nguồn) (NHẬP)",
    "入れる (いれる) Cho vào (NHẬP)",
    "入れる (いれる) Pha (cafe) (NHẬP)",
    "植える (うえる) Trồng (cây) (THỰC)",
    "受ける (うける) Thi (kỳ thi) (THỤ)",
    "生まれる (うまれる) Sinh ra (SINH)",
    "埋め立てる (うめたてる) Lấp (MAI LẬP)",
    "売れる (うれる) Bán được, bán chạy (MẠI)",
    "起こる (おこる) Xảy ra (tai nạn) (KHỞI)",
    "起きる (おきる) Dậy, thức dậy (KHỞI)",
    "遅れる (おくれる) Chậm, muộn (cuộc hẹn) (TRÌ)",
    "教える (おしえる) Dạy (học) (GIÁO)",
    "教える (おしえる) Cho biết (GIÁO)",
    "落ちる (おちる) Rơi (LẠC)",
    "お茶をたてる (おちゃをたてる) Pha trà, khuấy trà (TRÀ LẬP)",
    "覚える (おぼえる) Nhớ (GIÁC)",
    "降りる (おりる) Xuống (tàu, xe) (GIÁNG)",
    "折れる (おれる) Gãy (TRIẾT)",
    "換える (かえる) Đổi (tiền) (HOÁN)",
    "変える (かえる) Thay đổi (BIẾN)",
    "掛ける (かける) Khoá (QUẢI)",
    "掛ける (かける) Treo (QUẢI)",
    "掛ける (かける) Gọi (điện thoại) (QUẢI)",
    "掛ける (かける) Đeo (kính) (QUẢI)",
    "数える (かぞえる) Đếm (SỐ)",
    "片付ける (かたづける) Dọn dẹp (PHIẾN PHÓ)",
    "借りる (かりる) Mượn, vay (TÁ)",
    "考える (かんがえる) Nghĩ, suy nghĩ (KHẢO)",
    "消える (きえる) Tắt (điện) (TIÊU)",
    "聞こえる (きこえる) Có thể nghe thấy (VĂN)",
    "着る (きる) Mặc (áo sơ mi) (TRƯỚC)",
    "決める (きめる) Quyết định (QUYẾT)",
    "切れる (きれる) Đứt (THIẾT)",
    "気をつける (きをつける) Chú ý (KHÍ)",
    "組み立てる (くみたてる) Lắp, lắp ráp, lắp đặt (TỔ LẬP)",
    "呉れる (くれる) Cho, tặng (tôi) (NGÔ)",
    "答える (こたえる) Trả lời (câu hỏi) (ĐÁP)",
    "壊れる (こわれる) Hỏng (HOẠI)",
    "下げる (さげる) Giảm xuống (HẠ)",
    "閉める (しめる) Đóng (cửa) (BẾ)",
    "知らせる (しらせる) Thông báo (TRI)",
    "調べる (しらべる) Điều tra, tìm hiểu (ĐIỀU)",
    "信じる (しんじる) Tin, tin tưởng (TÍN)",
    "過ぎる (すぎる) Quá, qua (giờ) (QUÁ)",
    "捨てる (すてる) Vứt, bỏ đi (XẢ)",
    "育てる (そだてる) Nuôi, trồng (DỤC)",
    "倒れる (たおれる) Đổ (nhà) (ĐẢO)",
    "倒れる (たおれる) Đổ (ĐẢO)",
    "確かめる (たしかめる) Xác nhận (XÁC)",
    "助ける (たすける) Giúp, giúp đỡ (TRỢ)",
    "建てる (たてる) Xây, xây dựng (KIẾN)",
    "食べる (たべる) Ăn (THỰC)",
    "足りる (たりる) Đủ (TÚC)",
    "疲れる (つかれる) Mệt (BÌ)",
    "付ける (つける) Vẽ, đánh dấu (PHÓ)",
    "漬ける (つける) Chấm (xì dầu) (TÍ)",
    "付ける (つける) Lắp, ghép thêm (PHÓ)",
    "着ける (つける) Mặc, đeo (TRƯỚC)",
    "点ける (つける) Bật (điện) (ĐIỂM)",
    "伝える (つたえる) Truyền, truyền đạt (TRUYỀN)",
    "続ける (つづける) Tiếp tục (TỤC)",
    "出かける (でかける) Ra ngoài (XUẤT)",
    "出来る (できる) Được xây, hoàn thành (XUẤT LAI)",
    "出来る (できる) Có thể (XUẤT LAI)",
    "手に入れる (てにいれる) Có được, lấy được (THỦ NHẬP)",
    "出る (でる) Được xuất bản (sách) (XUẤT)",
    "出る (でる) Xuất phát, chạy (xe buýt) (XUẤT)",
    "出る (でる) Tham gia, tham dự (XUẤT)",
    "出る (でる) Đi ra, ra khỏi (quán) (XUẤT)",
    "出る (でる) Ra, tốt nghiệp (đại học) (XUẤT)",
    "出る (でる) Ra, đi ra (tiền thừa) (XUẤT)",
    "閉じる (とじる) Đóng, nhắm (BẾ)",
    "止める (とめる) Dừng, đỗ (CHỈ)",
    "取り替える (とりかえる) Đổi, thay (THỦ THẾ)",
    "取れる (とれる) Tuột (THỦ)",
    "投げる (なげる) Ném (ĐẦU)",
    "並べる (ならべる) Xếp hàng (TỊNH)",
    "慣れる (なれる) Làm quen với (QUÁN)",
    "煮える (にえる) Chín, được nấu (CHỬ)",
    "逃げる (にげる) Chạy trốn, bỏ chạy (ĐÀO)",
    "似ている (にている) Giống (TỰ)",
    "煮る (にる) Nấu (CHỬ)",
    "濡れる (ぬれる) Ướt (NHU)",
    "寝る (ねる) Ngủ, đi ngủ (TẨM)",
    "載せる (のせる) Để lên, đặt lên (TÁI)",
    "乗り換える (のりかえる) Chuyển tuyến (tàu, xe) (THỪA HOÁN)",
    "始める (はじめる) Bắt đầu (THỦY)",
    "外れる (はずれる) Tuột, bung (cúc áo) (NGOẠI)",
    "晴れる (はれる) Nắng, quang đãng (TÌNH)",
    "火にかける (ひにかける) Cho qua lửa, đun (HỎA)",
    "増える (ふえる) Tăng lên (xuất khẩu) (TĂNG)",
    "褒める (ほめる) Khen (BAO)",
    "負ける (まける) Thua (PHỤ)",
    "混ぜる (まぜる) Trộn, khuấy (HỖN)",
    "間違える (まちがえる) Nhầm, sai (GIAN VI)",
    "纏める (まとめる) Nhóm lại, tóm lại (TRIỀN)",
    "見える (みえる) Có thể nhìn thấy (KIẾN)",
    "見せる (みせる) Cho xem, trình diễn (KIẾN)",
    "見つける (みつける) Tìm, tìm thấy (KIẾN)",
    "診る (みる) Xem, khám (bệnh) (CHẨN)",
    "見る (みる) Xem, nhìn, trông (KIẾN)",
    "迎える (むかえる) Đón (NGHÊNH)",
    "目が覚める (めがさめる) Tỉnh giấc, mở mắt (MỤC GIÁC)",
    "燃える (もえる) Cháy được (rác) (NHIÊN)",
    "焼ける (やける) Cháy, thiêu, nướng (THIÊU)",
    "痩せる (やせる) Gầy đi, giảm cân (SẤU)",
    "破れる (やぶれる) Rách (PHÁ)",
    "辞める (やめる) Bỏ, thôi (việc) (TỪ)",
    "汚れる (よごれる) Bẩn (Ô)",
    "別れる (わかれる) Chia tay, từ biệt (BIỆT)",
    "忘れる (わすれる) Quên (VONG)",
    "割れる (われる) Vỡ (CÁT)",
  ],
  group3: [
    "連絡する (れんらくする) Liên lạc (LIÊN LẠC)",
    "洗濯する (せんたくする) Giặt giũ (TẨY TRẠC)",
    "掃除する (そうじする) Dọn dẹp, vệ sinh (TẢO TRỪ)",
    "早退する (そうたいする) Về sớm, ra sớm (TẢO THOÁI)",
    "相談する (そうだんする) Trao đổi, bàn bạc, tư vấn (TƯƠNG ĐÀM)",
    "卒業する (そつぎょうする) Tốt nghiệp (đại học) (TỐT NGHIỆP)",
    "其の儘にする (そのままにする) Để nguyên như cũ (KỲ)",
    "退院する (たいいんする) Xuất viện, ra viện (THOÁI VIỆN)",
    "遅刻する (ちこくする) Đến chậm, đến muộn (TRÌ KHẮC)",
    "チャレンジする (チャレンジする) Thử thách, dám làm ()",
    "注意する (ちゅういする) Chú ý, ghi nhớ (CHÚ Ý)",
    "調節する (ちょうせつする) Điều tiết, điều chỉnh (ĐIỀU TIẾT)",
    "貯金する (ちょきんする) Tiết kiệm, để dành tiền (TRỮ KIM)",
    "連れて来る (つれてくる) Dẫn đến (LIÊN LAI)",
    "電話する (でんわする) Gọi điện thoại (ĐIỆN THOẠI)",
    "到着する (とうちゃくする) Đến, đến nơi (ĐÁO TRƯỚC)",
    "仲良くする (なかよくする) Quan hệ tốt, chơi thân (TRỌNG LƯƠNG)",
    "入院する (にゅういんする) Nhập viện, vào viện (NHẬP VIỆN)",
    "入学する (にゅうがくする) Nhập học, vào (đại học) (NHẬP HỌC)",
    "入力する (にゅうりょうくする) Nhập vào (NHẬP LỰC)",
    "残業する (ざんぎょうする) Làm thêm giờ (TÀN NGHIỆP)",
    "散歩する (さんぽする) Đi dạo, tản bộ (TẢN BỘ)",
    "失敗する (しっぱいする) Thất bại, trượt (kỳ thi) (THẤT BẠI)",
    "質問する (しつもんする) Hỏi, đặt vấn đề (CHẤT VẤN)",
    "修理する (しゅうりする) Sửa chữa, tu sửa (TU LÝ)",
    "出席する (しゅっせきする) Tham dự, tham gia (XUẤT TỊCH)",
    "出張する (しゅっちょうする) Đi công tác (XUẤT TRƯƠNG)",
    "出発する (しゅっぱつする) Xuất phát (XUẤT PHÁT)",
    "準備する (じゅんびする) Chuẩn bị (CHUẨN BỊ)",
    "紹介する (しょうかいする) Giới thiệu (THIỆU GIỚI)",
    "招待する (しょうたいする) Chiêu đãi, mời (CHIÊU ĐÃI)",
    "食事する (しょくじする) Dùng bữa, ăn (THỰC SỰ)",
    "親切にする (しんせつにする) Đối xử thân thiện (THÂN THIẾT)",
    "心配する (しんぱいする) Lo lắng (TÂM PHỐI)",
    "成功する (せいこうする) Thành công (THÀNH CÔNG)",
    "西洋化する (せいようかする) Tây Âu hóa (TÂY DƯƠNG HÓA)",
    "整理する (せいりする) Sắp xếp (CHỈNH LÝ)",
    "設計する (せっけいする) Thiết kế (THIẾT KẾ)",
    "セットする (セットする) Cài, đặt ()",
    "説明する (せつめいする) Thuyết minh, giải thích (THUYẾT MINH)",
    "世話をする (せわをする) Chăm sóc, giúp đỡ (THẾ THOẠI)",
    "安心する (あんしんする) Yên tâm (AN TÂM)",
    "案内する (あんないする) Hướng dẫn, chỉ dẫn (ÁN NỘI)",
    "噂する (うわさする) Đồn đại (TƯ)",
    "運転する (うんてんする) Lái (xe) (VẬN CHUYỂN)",
    "運動する (うんどうする) Vận động, tập thể thao (VẬN ĐỘNG)",
    "お喋りする (おしゃべりする) Nói chuyện, tán chuyện (ĐIỆP)",
    "買い物する (かいものする) Mua sắm (MÃI VẬT)",
    "帰って来る (かえってくる) Về, trở lại (QUI LAI)",
    "がっかりする (がっかりする) Thất vọng ()",
    "来る (くる) Đến (LAI)",
    "キャンセルする (キャンセルする) Hủy, hủy bỏ ()",
    "休憩する (きゅうけいする) Nghỉ giải lao (HƯU KHẾ)",
    "計算する (けいさんする) Tính toán, làm tính (KẾ TOÁN)",
    "結婚する (けっこんする) Kết hôn, lập gia đình (KẾT HÔN)",
    "見学する (けんがくする) Thăm quan để học tập (KIẾN HỌC)",
    "喧嘩する (けんかする) Cãi nhau (HUYÊN HOA)",
    "研究する (けんきゅうする) Nghiên cứu (NGHIÊN CỨU)",
    "合格する (ごうかくする) Đỗ (kỳ thi) (HỢP CÁCH)",
    "コピーする (コピーする) Copy, photo ()",
    "参加する (さんかする) Tham gia, dự (buổi tiệc) (THAM GIA)",
    "発見する (はっけんする) Phát kiến, tìm ra (PHÁT KIẾN)",
    "発明する (はつめいする) Phát minh (PHÁT MINH)",
    "びっくりする (びっくりする) Ngạc nhiên, giật mình ()",
    "引越しする (ひっこしする) Chuyển nhà (DẪN VIỆT)",
    "復習する (ふくしゅうする) Ôn lại bài cũ (PHỤC TẬP)",
    "勉強する (べんきょうする) Học (MIỄN CƯỜNG)",
    "翻訳する (ほんやくする) Biên dịch (sách, tài liệu) (PHIÊN DỊCH)",
    "無理をする (むりをする) Làm quá sức (VÔ LÝ)",
    "メモする (メモする) Ghi chép ()",
    "持って来る (もってくる) Mang đến (TRÌ LAI)",
    "優勝する (ゆうしょうする) Chiến thắng, đoạt giải (ƯU THẮNG)",
    "輸出する (ゆしゅつする) Xuất khẩu (DU XUẤT)",
    "ゆっくりする (ゆっくりする) Nghỉ ngơi, thư giãn ()",
    "輸入する (ゆにゅうする) Nhập khẩu (DU NHẬP)",
    "用意する (よういする) Chuẩn bị (DỤNG Ý)",
    "予習する (よしゅうする) Chuẩn bị bài mới (DƯ TẬP)",
    "予約する (よやくする) Đặt trước, đặt chỗ (DỰ ƯỚC)",
    "離婚する (りこんする) Ly dị, ly hôn (LI HÔN)",
    "留学する (りゅうがくする) Du học (LƯU HỌC)",
    "利用する (りようする) Lợi dụng, tận dụng (LỢI DỤNG)",
    "練習する (れんしゅうする) Luyện tập (LUYỆN TẬP)",
  ],
};

// --- Bảng tra cứu chia động từ ---

const uToA = { 'う': 'わ', 'く': 'か', 'ぐ': 'が', 'す': 'さ', 'つ': 'た', 'ぬ': 'な', 'ぶ': 'ば', 'む': 'ま', 'る': 'ら' };
const uToI = { 'う': 'い', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'ぬ': 'に', 'ぶ': 'び', 'む': 'み', 'る': 'り' };
const uToE = { 'う': 'え', 'く': 'け', 'ぐ': 'げ', 'す': 'せ', 'つ': 'て', 'ぬ': 'ね', 'ぶ': 'べ', 'む': 'め', 'る': 'れ' };
const uToO = { 'う': 'お', 'く': 'こ', 'ぐ': 'ご', 'す': 'そ', 'つ': 'と', 'ぬ': 'の', 'ぶ': 'ぼ', 'む': 'も', 'る': 'ろ' };

const teFormMap = {
  'う': 'って', 'つ': 'って', 'る': 'って', // nhóm 1
  'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', // nhóm 2
  'く': 'いて', // nhóm 3
  'ぐ': 'いで', // nhóm 4
  'す': 'して', // nhóm 5
};

const taFormMap = {
  'う': 'った', 'つ': 'った', 'る': 'った', // nhóm 1
  'む': 'んだ', 'ぶ': 'んだ', 'ぬ': 'んだ', // nhóm 2
  'く': 'いた', // nhóm 3
  'ぐ': 'いだ', // nhóm 4
  'す': 'した', // nhóm 5
};

// --- Bảng tra cứu Kính ngữ / Khiêm nhường ngữ ---
const honorificMap = {
  'いく': 'いらっしゃる',
  'くる': 'いらっしゃる',
  'いる': 'いらっしゃる',
  'たべる': 'めしあがる',
  'のむ': 'めしあがる',
  'いう': 'おっしゃる',
  'する': 'なさる',
  'みる': 'ごらんになる',
  'しる': 'ごぞんじだ', // (Dạng đặc biệt, không phải động từ)
  'くれる': 'くださる',
};

const humbleMap = {
  'いく': 'まいる',
  'くる': 'まいる',
  'いる': 'おる',
  'たべる': 'いただく',
  'のむ': 'いただく',
  'いう': 'もうす',
  'する': 'いたす',
  'みる': 'はいけんする',
  'しる': 'ぞんじあげる',
  'あう': 'おめにかかる',
  'きく': 'うかがう',
  'もらう': 'いただく',
  'あげる': 'さしあげる', // (Cho người trên)
};

// --- DANH SÁCH ĐỘNG TỪ ƯU TIÊN (HAY GẶP TRONG JLPT) ---
const PRIORITY_VERBS = [
  // Nhóm 1
  'いく', 'いう', 'あう', 'かう', 'つかう', 'ならう', 'あらう',
  'きく', 'かく', 'はたらく', 'みがく', 'およぐ', 'いそぐ',
  'はなす', 'かす', 'だす', 'まつ', 'たつ', 'もつ',
  'しぬ', 'あそぶ', 'よぶ', 'のむ', 'やすむ', 'すむ',
  'ある', 'かえる', 'わかる', 'しる', 'はしる', 'きる', 'いる', // (Nhóm 1 đặc biệt)

  // Nhóm 2
  'たべる', 'みる', 'ねる', 'おきる',
  'あける', 'しめる', 'いれる', 'でる',
  'おしえる', 'おぼえる', 'わすれる', 'かんがえる',
  'かりる', 'きる', // (mặc)
  'つかれる', 'やめる', 'できる',

  // Nhóm 3
  'する', 'くる',
  'べんきょうする', 'れんしゅうする', 'かいものする', 'しょくじする',
  'さんぽする', 'りょこうする', 'でんわする', 'よやくする',
  'しんぱいする', 'あんしんする',
];


// --- THÔNG TIN VỀ CÁC THỂ ---

const formDetails = {
  'nai': { 
    name: 'Thể ない (Phủ định)', 
    color: 'bg-blue-100 border-blue-300', 
    meaningTemplate: 'Không {verb}',
    explanation: 'Dùng để diễn tả hành động phủ định (không làm gì đó). Đây là thể thông thường/xuồng xã của 「～ません」.'
  },
  'masu': { 
    name: 'Thể ます (Lịch sự)', 
    color: 'bg-green-100 border-green-300', 
    meaningTemplate: '{verb} (lịch sự)',
    explanation: 'Dùng trong các tình huống trang trọng, lịch sự. Tương đương với đuôi 「です」 của danh từ/tính từ.'
  },
  'te': { 
    name: 'Thể て', 
    color: 'bg-yellow-100 border-yellow-300', 
    meaningTemplate: 'Hãy {verb} / Đang {verb}',
    explanation: 'Một thể đa dụng, dùng để nối câu, diễn tả hành động đang diễn ra (～ている), xin phép (～てもいい), ra lệnh nhẹ (～ください), v.v.'
  },
  'ta': { 
    name: 'Thể た (Quá khứ)', 
    color: 'bg-red-100 border-red-300', 
    meaningTemplate: 'Đã {verb}',
    explanation: 'Dùng để diễn tả hành động đã xảy ra. Đây là thể thông thường/xuồng xã của 「～ました」.'
  },
  'dictionary': { 
    name: 'Thể Từ điển (Nguyên dạng)', 
    color: 'bg-gray-100 border-gray-300', 
    meaningTemplate: '{verb}',
    explanation: 'Là thể nguyên mẫu của động từ, được dùng trong từ điển. Cũng được dùng trong văn nói thông thường ở thì hiện tại/tương lai.'
  },
  'potential': { 
    name: 'Thể Khả năng', 
    color: 'bg-purple-100 border-purple-300', 
    meaningTemplate: 'Có thể {verb}',
    explanation: 'Dùng để diễn tả khả năng, năng lực (có thể làm gì đó).'
  },
  'passive': { 
    name: 'Thể Bị động', 
    color: 'bg-indigo-100 border-indigo-300', 
    meaningTemplate: 'Bị/Được {verb}',
    explanation: 'Dùng khi chủ thể bị/được một chủ thể khác tác động. (Ví dụ: 先生に褒められる - được giáo viên khen).'
  },
  'causative': { 
    name: 'Thể Sai khiến', 
    color: 'bg-pink-100 border-pink-300', 
    meaningTemplate: 'Bắt/Cho {verb}',
    explanation: 'Dùng khi ai đó bắt/cho phép người khác làm gì. (Ví dụ: 子供に野菜を食べさせる - bắt con ăn rau).'
  },
  'causative-passive': { 
    name: 'Thể Bị động Sai khiến', 
    color: 'bg-rose-100 border-rose-300', 
    meaningTemplate: 'Bị bắt {verb}',
    explanation: 'Dùng khi ai đó "bị" người khác "bắt" làm gì. (Ví dụ: 先生に立させられる - bị giáo viên bắt đứng lên).'
  },
  'imperative': { 
    name: 'Thể Mệnh lệnh', 
    color: 'bg-orange-100 border-orange-300', 
    meaningTemplate: 'Hãy {verb}!',
    explanation: 'Dùng để ra lệnh một cách mạnh mẽ (thường dùng cho nam giới, hoặc trong tình huống khẩn cấp). (Ví dụ: 止まれ！ - Dừng lại!).'
  },
  'volitional': { 
    name: 'Thể Ý chí', 
    color: 'bg-teal-100 border-teal-300', 
    meaningTemplate: 'Chúng ta hãy {verb}',
    explanation: 'Dùng để rủ rê, đề nghị (Chúng ta hãy...), hoặc thể hiện ý chí (Tôi định...). Đây là thể thông thường của 「～ましょう」.'
  },
  'conditional-ba': { 
    name: 'Thể Điều kiện (～ば)', 
    color: 'bg-cyan-100 border-cyan-300', 
    meaningTemplate: 'Nếu {verb}',
    explanation: 'Dùng để diễn tả điều kiện (Hễ/Nếu... thì...). (Ví dụ: 春になれば、桜が咲く - Hễ mùa xuân đến thì hoa anh đào nở).'
  },
  'conditional-tara': { 
    name: 'Thể Giả định (～たら)', 
    color: 'bg-lime-100 border-lime-300', 
    meaningTemplate: 'Nếu mà {verb}',
    explanation: 'Dùng để diễn tả giả định (Nếu/Sau khi...). Đây là thể đa dụng nhất trong các thể điều kiện/giả định.'
  },
  // Thể mới
  'honorific': {
    name: 'Thể Kính ngữ',
    color: 'bg-amber-100 border-amber-300',
    meaningTemplate: '{verb} (Kính ngữ)',
    explanation: 'Dùng để nói về hành động của người khác (người trên) một cách tôn trọng. (Ví dụ: 先生が お読みになる - Thầy giáo đọc).'
  },
  'humble': {
    name: 'Thể Khiêm nhường ngữ',
    color: 'bg-sky-100 border-sky-300',
    meaningTemplate: '{verb} (Khiêm nhường)',
    explanation: 'Dùng để nói về hành động của bản thân, hạ mình xuống, khi nói với người trên. (Ví dụ: 私が お持ちします - Tôi sẽ mang ạ).'
  },
};

// --- HELPER FUNCTIONS ---

// 1. Phân tích dữ liệu động từ
const parseVerbs = (data) => {
  const allVerbs = [];
  data.group1.forEach(line => allVerbs.push(parseVerbLine(line, 1)));
  data.group2.forEach(line => allVerbs.push(parseVerbLine(line, 2)));
  data.group3.forEach(line => allVerbs.push(parseVerbLine(line, 3)));
  return allVerbs.filter(Boolean); // Lọc bỏ các giá trị null nếu parse lỗi
};

const parseVerbLine = (line, group) => {
  const regex = /^(.*?) \((.*?)\) (.*?) \((.*?)\)$/;
  const match = line.match(regex);
  if (match) {
    const [_, kanji, hiragana, fullMeaning, kanjiMeaning] = match;
    // Tách nghĩa gốc
    const meaningRegex = /^(.*?)( \(Bị, được\))?( \((.*?)\))?$/;
    const meaningMatch = fullMeaning.match(meaningRegex);
    const meaning = meaningMatch ? meaningMatch[1].split(',')[0].split(' {')[0] : fullMeaning; // Lấy nghĩa đầu tiên, bỏ phần khiêm nhường

    return { kanji, hiragana, meaning: meaning.trim(), kanjiMeaning: kanjiMeaning || '', group };
  }
  console.warn("Failed to parse line:", line); // Báo lỗi nếu dòng không khớp
  return null;
};

// 2. Chia động từ
const conjugate = (verb, form) => {
  const { hiragana, group } = verb;
  const lastChar = hiragana.slice(-1);
  const stem = hiragana.slice(0, -1); // stem của nhóm 2 (bỏ る)
  const iStem = (group === 1) ? stem + uToI[lastChar] : ''; // i-stem của nhóm 1 (bỏ う -> い)
  const group3Stem = (group === 3 && hiragana.endsWith('する')) ? hiragana.slice(0, -2) : ''; // Gốc của động từ する

  if (form === 'dictionary') return hiragana;

  // Xử lý bất quy tắc
  if (hiragana === 'いく' && (form === 'te' || form === 'ta')) {
    return form === 'te' ? 'いって' : 'いった';
  }
  if (hiragana === 'ある' && form === 'nai') {
    return 'ない';
  }

  // Xử lý 2 thể mới
  if (form === 'honorific') {
    if (honorificMap[hiragana]) {
      return honorificMap[hiragana];
    }
    // Công thức chung: お + V(stem) + になる
    if (group === 1) return 'お' + iStem + 'になる';
    if (group === 2) return 'お' + stem + 'になる';
    if (group === 3) {
      if (hiragana.endsWith('する')) return group3Stem + 'なさる'; // Dùng なさる cho する
      if (hiragana.endsWith('くる')) return 'いらっしゃる'; // Dùng いらっしゃる cho くる
    }
  }

  if (form === 'humble') {
    if (humbleMap[hiragana]) {
      return humbleMap[hiragana];
    }
    // Công thức chung: お + V(stem) + する
    if (group === 1) return 'お' + iStem + 'する';
    if (group === 2) return 'お' + stem + 'する';
    if (group === 3) {
      if (hiragana.endsWith('する')) return group3Stem + 'いたす'; // Dùng いたす cho する
      if (hiragana.endsWith('くる')) return 'まいる'; // Dùng まいる cho くる
    }
  }

  // Nhóm 1 (Godan)
  if (group === 1) {
    switch (form) {
      case 'nai': return stem + uToA[lastChar] + 'ない';
      case 'masu': return iStem + 'ます'; // stem + uToI[lastChar] + 'ます'
      case 'te': return stem + teFormMap[lastChar];
      case 'ta': return stem + taFormMap[lastChar];
      case 'potential': return stem + uToE[lastChar] + 'る';
      case 'passive': return stem + uToA[lastChar] + 'れる';
      case 'causative': return stem + uToA[lastChar] + 'せる';
      case 'causative-passive': return stem + uToA[lastChar] + 'せられる';
      case 'imperative': return stem + uToE[lastChar];
      case 'volitional': return stem + uToO[lastChar] + 'う';
      case 'conditional-ba': return stem + uToE[lastChar] + 'ば';
      case 'conditional-tara': return stem + taFormMap[lastChar] + 'ら';
      default: return hiragana;
    }
  }

  // Nhóm 2 (Ichidan)
  if (group === 2) {
    switch (form) {
      case 'nai': return stem + 'ない';
      case 'masu': return stem + 'ます';
      case 'te': return stem + 'て';
      case 'ta': return stem + 'た';
      case 'potential': return stem + 'られる';
      case 'passive': return stem + 'られる';
      case 'causative': return stem + 'させる';
      case 'causative-passive': return stem + 'させられる';
      case 'imperative': return stem + 'ろ';
      case 'volitional': return stem + 'よう';
      case 'conditional-ba': return stem + 'れば';
      case 'conditional-tara': return stem + 'たら';
      default: return hiragana;
    }
  }

  // Nhóm 3 (Bất quy tắc)
  if (group === 3) {
    if (hiragana === 'くる' || hiragana === 'つれてくる' || hiragana === 'かえってくる' || hiragana === 'もってくる') {
      const prefix = hiragana.slice(0, -2); // Sửa lỗi: Lấy tiền tố đúng (bỏ 'くる')
      switch (form) {
        case 'nai': return prefix + 'こない';
        case 'masu': return prefix + 'きます';
        case 'te': return prefix + 'きて';
        case 'ta': return prefix + 'きた';
        case 'potential': return prefix + 'こられる';
        case 'passive': return prefix + 'こられる';
        case 'causative': return prefix + 'こさせる';
        case 'causative-passive': return prefix + 'こさせられる';
        case 'imperative': return prefix + 'こい';
        case 'volitional': return prefix + 'こよう';
        case 'conditional-ba': return prefix + 'くれば';
        case 'conditional-tara': return prefix + 'きたら';
        default: return hiragana;
      }
    }
    
    // Xử lý "する" và các danh động từ
    if (hiragana.endsWith('する')) { 
      const prefix = hiragana.slice(0, -2);
      switch (form) {
        case 'nai': return prefix + 'しない';
        case 'masu': return prefix + 'します';
        case 'te': return prefix + 'して';
        case 'ta': return prefix + 'した';
        case 'potential': return prefix + 'できる';
        case 'passive': return prefix + 'される';
        case 'causative': return prefix + 'させる';
        case 'causative-passive': return prefix + 'させられる';
        case 'imperative': return prefix + 'しろ';
        case 'volitional': return prefix + 'しよう';
        case 'conditional-ba': return prefix + 'すれば';
        case 'conditional-tara': return prefix + 'したら';
        default: return hiragana;
      }
    }
  }

  return hiragana; // Fallback
};

// 3. Lấy giải thích
const getExplanation = (verb, form, correctAnswer, userInput = '') => {
  const { hiragana, group } = verb;
  const lastChar = hiragana.slice(-1);
  const stem = hiragana.slice(0, -1);
  const iStem = (group === 1) ? stem + uToI[lastChar] : ''; // i-stem của nhóm 1
  const group3Stem = (group === 3 && hiragana.endsWith('する')) ? hiragana.slice(0, -2) : '';

  const generalRule = formDetails[form]?.explanation || 'Đây là một thể động từ cơ bản.';
  let groupRule = '';

  // Xử lý 2 thể mới
  if (form === 'honorific') {
    if (honorificMap[hiragana]) {
      groupRule = `Động từ '${hiragana}' có dạng Kính ngữ đặc biệt là '${correctAnswer}'.\nBạn cần ghi nhớ trường hợp này.`;
    } else {
      groupRule = `Động từ này không có dạng Kính ngữ đặc biệt.\nQuy tắc chung:\n`;
      if (group === 1) groupRule += `Nhóm 1: お + (V-stem masu) + になる.\n(Ví dụ: ${hiragana} -> お${iStem}になる)`;
      if (group === 2) groupRule += `Nhóm 2: お + (V-stem masu) + になる.\n(Ví dụ: ${hiragana} -> お${stem}になる)`;
      if (group === 3) groupRule += `Nhóm 3 (する): (Danh từ) + なさる.\n(Ví dụ: ${hiragana} -> ${group3Stem}なさる)`;
    }
  } else if (form === 'humble') {
    if (humbleMap[hiragana]) {
      groupRule = `Động từ '${hiragana}' có dạng Khiêm nhường ngữ đặc biệt là '${correctAnswer}'.\nBạn cần ghi nhớ trường hợp này.`;
    } else {
      groupRule = `Động từ này không có dạng Khiêm nhường ngữ đặc biệt.\nQuy tắc chung:\n`;
      if (group === 1) groupRule += `Nhóm 1: お + (V-stem masu) + する.\n(Ví dụ: ${hiragana} -> お${iStem}する)`;
      if (group === 2) groupRule += `Nhóm 2: お + (V-stem masu) + する.\n(Ví dụ: ${hiragana} -> お${stem}する)`;
      if (group === 3) groupRule += `Nhóm 3 (する): (Danh từ) + いたす.\n(Ví dụ: ${hiragana} -> ${group3Stem}いたす)`;
    }
  } else {
    // Các thể cũ
    switch (group) {
      case 1: {
        const aStemChar = uToA[lastChar];
        const eStemChar = uToE[lastChar];
        const oStemChar = uToO[lastChar];
        const teEnding = teFormMap[lastChar];
        const taEnding = taFormMap[lastChar];
        
        groupRule = `Động từ này thuộc Nhóm 1 (Godan).\n`;
        switch (form) {
          case 'nai': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${aStemChar}' (cột 'a') rồi + 'ない'.\n(${hiragana} -> ${stem}${aStemChar} + ない = ${correctAnswer})`; break;
          case 'masu': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${iStem}' (cột 'i') rồi + 'ます'.\n(${hiragana} -> ${iStem} + ます = ${correctAnswer})`; break;
          case 'te': groupRule += `Âm cuối '${lastChar}' sẽ biến đổi thành '${teEnding}'. (Đây là quy tắc biến âm thể TE).\n(${hiragana} -> ${stem}${teEnding})`; break;
          case 'ta': groupRule += `Âm cuối '${lastChar}' sẽ biến đổi thành '${taEnding}'. (Quy tắc giống hệt thể TE).\n(${hiragana} -> ${stem}${taEnding})`; break;
          case 'potential': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${eStemChar}' (cột 'e') rồi + 'る'.\n(${hiragana} -> ${stem}${eStemChar} + る = ${correctAnswer})`; break;
          case 'passive': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${aStemChar}' (cột 'a') rồi + 'れる'.\n(${hiragana} -> ${stem}${aStemChar} + れる = ${correctAnswer})`; break;
          case 'causative': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${aStemChar}' (cột 'a') rồi + 'せる'.\n(${hiragana} -> ${stem}${aStemChar} + せる = ${correctAnswer})`; break;
          case 'causative-passive': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${aStemChar}' (cột 'a') rồi + 'せられる'.\n(${hiragana} -> ${stem}${aStemChar} + せられる = ${correctAnswer})`; break;
          case 'imperative': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${eStemChar}' (cột 'e').\n(${hiragana} -> ${stem}${eStemChar})`; break;
          case 'volitional': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${oStemChar}' (cột 'o') rồi + 'う'.\n(${hiragana} -> ${stem}${oStemChar} + う = ${correctAnswer})`; break;
          case 'conditional-ba': groupRule += `Chuyển âm cuối '${lastChar}' (cột 'u') sang '${eStemChar}' (cột 'e') rồi + 'ば'.\n(${hiragana} -> ${stem}${eStemChar} + ば = ${correctAnswer})`; break;
          case 'conditional-tara': groupRule += `Chia về thể 'た' (${stem}${taEnding}) rồi + 'ら'.\n(${hiragana} -> ${stem}${taEnding} + ら = ${correctAnswer})`; break;
          default: groupRule = `Cách chia: ${correctAnswer}`;
        }
        if (hiragana === 'いく' && (form === 'te' || form === 'ta')) {
          groupRule += `\nLƯU Ý: '行く' (いく) là trường hợp BẤT QUY TẮC của thể TE/TA, chia là 'いって'/'いった'.`;
        }
        if (hiragana === 'ある' && form === 'nai') {
          groupRule += `\nLƯU Ý: 'ある' là trường hợp BẤT QUY TẮC của thể NAI, chia là 'ない' (không phải 'あらない').`;
        }
        break;
      }
      case 2: {
        groupRule = `Động từ này thuộc Nhóm 2 (Ichidan).\nQuy tắc chung là BỎ 'る' ở cuối và cộng thêm đuôi của thể tương ứng.\n`;
        switch (form) {
          case 'nai': groupRule += `Bỏ 'る' + 'ない'.\n(${hiragana} -> ${stem} + ない = ${correctAnswer})`; break;
          case 'masu': groupRule += `Bỏ 'る' + 'ます'.\n(${hiragana} -> ${stem} + ます = ${correctAnswer})`; break;
          case 'te': groupRule += `Bỏ 'る' + 'て'.\n(${hiragana} -> ${stem} + て = ${correctAnswer})`; break;
          case 'ta': groupRule += `Bỏ 'る' + 'た'.\n(${hiragana} -> ${stem} + た = ${correctAnswer})`; break;
          case 'potential': groupRule += `Bỏ 'る' + 'られる'.\n(${hiragana} -> ${stem} + られる = ${correctAnswer})`; break;
          case 'passive': groupRule += `Bỏ 'る' + 'られる'.\n(${hiragana} -> ${stem} + られる = ${correctAnswer})`; break;
          case 'causative': groupRule += `Bỏ 'る' + 'させる'.\n(${hiragana} -> ${stem} + させる = ${correctAnswer})`; break;
          case 'causative-passive': groupRule += `Bỏ 'る' + 'させられる'.\n(${hiragana} -> ${stem} + させられる = ${correctAnswer})`; break;
          case 'imperative': groupRule += `Bỏ 'る' + 'ろ'.\n(${hiragana} -> ${stem} + ろ = ${correctAnswer})`; break;
          case 'volitional': groupRule += `Bỏ 'る' + 'よう'.\n(${hiragana} -> ${stem} + よう = ${correctAnswer})`; break;
          case 'conditional-ba': groupRule += `Bỏ 'る' + 'れば'.\n(${hiragana} -> ${stem} + れば = ${correctAnswer})`; break;
          case 'conditional-tara': groupRule += `Chia về thể 'た' (${stem}た) rồi + 'ら'.\n(${hiragana} -> ${stem}た + ら = ${correctAnswer})`; break;
          default: groupRule = `Cách chia: ${correctAnswer}`;
        }
        break;
      }
      case 3: {
        groupRule = `Động từ này thuộc Nhóm 3 (Bất quy tắc).\nBạn BẮT BUỘC phải học thuộc lòng cách chia của 'する' và 'くる'.\n`;
        if (hiragana.endsWith('くる')) {
           groupRule += `Động từ '${hiragana}' chia theo '来る' (くる).\nThể '${formDetails[form]?.name}' là '${correctAnswer}'.`;
        } else if (hiragana.endsWith('する')) {
           groupRule += `Động từ '${hiragana}' chia theo 'する' (する).\nThể '${formDetails[form]?.name}' là '${correctAnswer}'.`;
        }
        break;
      }
      default:
        groupRule = `Cách chia: ${correctAnswer}`;
    }
  }


  const errorAnalysis = userInput ? `\n\nPhân tích lỗi:\n- Bạn đã nhập: ${userInput}\n- Đáp án đúng: ${correctAnswer}` : '';

  return `${generalRule}\n\nQuy tắc chia:\n${groupRule}${errorAnalysis}`;
};

// 4. Phát âm (Text-to-Speech)
const speakJapanese = (text) => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP'; // Đặt ngôn ngữ là tiếng Nhật
    utterance.rate = 0.9; // Tốc độ chậm hơn một chút cho rõ
    window.speechSynthesis.cancel(); // Dừng mọi âm thanh đang phát
    window.speechSynthesis.speak(utterance);
  } else {
    console.warn('Web Speech API is not supported in this browser.');
  }
};

// 5. Hiệu ứng âm thanh
const playBeep = (type = 'correct') => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  gainNode.gain.setValueAtTime(0, audioContext.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);

  if (type === 'correct') {
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.linearRampToValueAtTime(800, audioContext.currentTime + 0.1);
  } else {
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.linearRampToValueAtTime(100, audioContext.currentTime + 0.1);
  }

  oscillator.start(audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.1);
  oscillator.stop(audioContext.currentTime + 0.1);
};

// --- COMPONENTS ---

// --- COMPONENT BẢNG XẾP HẠNG ---
const Leaderboard = ({ db }) => {
  const [scores, setScores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!db) {
      setError("Không thể kết nối CSDL.");
      setIsLoading(false);
      return;
    }

    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    const leaderboardCol = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');

    // Use onSnapshot for real-time updates
    const unsubscribe = onSnapshot(leaderboardCol, (querySnapshot) => {
      setIsLoading(true);
      setError(null);
      const fetchedScores = [];
      querySnapshot.forEach((doc) => {
        fetchedScores.push({ id: doc.id, ...doc.data() });
      });

      // Sort in JavaScript (as requested to avoid index issues)
      const sortedScores = fetchedScores.sort((a, b) => b.score - a.score);
      
      // Get top 10
      setScores(sortedScores.slice(0, 10));
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching leaderboard:", err);
      setError("Không thể tải bảng xếp hạng.");
      setIsLoading(false);
    });

    return () => unsubscribe(); // Cleanup listener
  }, [db]);

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500 mb-4">
        🏆 Bảng Xếp Hạng Top 10 🏆
      </h2>
      <div className="bg-gray-50 p-4 rounded-lg shadow-inner max-h-64 overflow-y-auto">
        {isLoading && <p className="text-center text-gray-500">Đang tải...</p>}
        {error && <p className="text-center text-red-500">{error}</p>}
        {!isLoading && !error && scores.length === 0 && (
          <p className="text-center text-gray-500">Chưa có ai chơi ở chế độ tính điểm. Hãy là người đầu tiên!</p>
        )}
        <ol className="list-decimal list-inside space-y-2">
          {scores.map((score, index) => (
            <li key={score.id} className="text-lg text-gray-800 flex justify-between">
              <span>
                <span className="font-bold mr-2 w-6 inline-block">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                </span>
                {score.playerName || 'Người chơi ẩn danh'}
              </span>
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500">
                {score.score} điểm
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

// 1. Màn hình Cài đặt
const SetupScreen = ({ onStartGame, formDetails, db }) => {
  const [numQuestions, setNumQuestions] = useState(10);
  const [selectedForms, setSelectedForms] = useState([]);
  const [useTimer, setUseTimer] = useState(false);
  const [specialHonorificMode, setSpecialHonorificMode] = useState(false);
  const [playerName, setPlayerName] = useState(''); // Thêm state tên người chơi
  const [error, setError] = useState('');

  // Cập nhật số câu hỏi và các thể khi bật/tắt chế độ đặc biệt
  useEffect(() => {
    if (specialHonorificMode) {
      // Tự động chọn 2 thể Kính/Khiêm
      const honorificForms = ['honorific', 'humble'];
      setSelectedForms(honorificForms);
      
      // Tính toán số câu hỏi
      const specialVerbs = new Set([...Object.keys(honorificMap), ...Object.keys(humbleMap)]);
      setNumQuestions(specialVerbs.size * 2); // Mỗi động từ 2 thể (nếu có) - Sẽ lọc lại ở generateQuestions
      
    } else {
      // Khi tắt, reset lại (có thể giữ lại lựa chọn cũ nếu muốn, nhưng reset đơn giản hơn)
      // setSelectedForms([]); // Tắt dòng này để giữ lại lựa chọn
    }
  }, [specialHonorificMode]);
  
  // Cập nhật lại số câu hỏi nếu chỉ chọn 1 trong 2 thể
  useEffect(() => {
    if (specialHonorificMode) {
       let count = 0;
       if (selectedForms.includes('honorific')) count += Object.keys(honorificMap).length;
       if (selectedForms.includes('humble')) count += Object.keys(humbleMap).length;
       setNumQuestions(count);
    }
  }, [selectedForms, specialHonorificMode]);


  const handleToggleForm = (formKey) => {
    setSelectedForms((prev) =>
      prev.includes(formKey)
        ? prev.filter((f) => f !== formKey)
        : [...prev, formKey]
    );
  };

  const handleSelectAll = () => {
    if (specialHonorificMode) return; // Vô hiệu hóa khi ở chế độ đặc biệt
    if (selectedForms.length === Object.keys(formDetails).length) {
      setSelectedForms([]);
    } else {
      setSelectedForms(Object.keys(formDetails));
    }
  };

  const handleSubmit = () => {
    if (selectedForms.length === 0) {
      setError('Bạn phải chọn ít nhất 1 thể để luyện tập!');
      return;
    }
    if (useTimer && !playerName.trim()) { // Yêu cầu nhập tên nếu tính giờ
      setError('Vui lòng nhập tên người chơi để lưu điểm!');
      return;
    }
    setError('');
    onStartGame({
      numQuestions: parseInt(numQuestions, 10),
      selectedForms,
      useTimer,
      specialHonorificMode,
      playerName: playerName.trim() || 'Người chơi ẩn danh', // Truyền tên người chơi
    });
  };

  return (
    <div className="w-full max-w-2xl p-6 bg-white rounded-xl shadow-2xl transition-all mx-auto">
      <h1 className="text-4xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500 mb-6 drop-shadow-sm">
        Tổng Ôn Các Thể Sơ Cấp Tiếng Nhật
      </h1>
      
      {/* Input Tên Người Chơi (Mới) */}
      <div className="mb-6">
        <label htmlFor="playerName" className="block text-lg font-medium text-gray-700 mb-2">
          Tên người chơi
        </label>
        <input
          type="text"
          id="playerName"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Nhập tên của bạn..."
          className="w-full text-lg p-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <p className="text-sm text-gray-500 mt-1">Để lưu điểm vào bảng xếp hạng (khi bật chế độ tính giờ).</p>
      </div>
      
      {/* Chế độ đặc biệt */}
      <div className="mb-6 bg-amber-50 p-4 rounded-lg border border-amber-300">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={specialHonorificMode}
            onChange={(e) => setSpecialHonorificMode(e.target.checked)}
            className="w-5 h-5 text-amber-600 bg-gray-100 border-gray-300 rounded focus:ring-amber-500"
          />
          <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-500">
            Luyện tập Kính/Khiêm (Đặc biệt)
          </span>
        </label>
        <p className="text-sm text-gray-600 mt-2 ml-8">
          Chỉ luyện các động từ có cách chia Kính/Khiêm đặc biệt (いらっしゃる, めしあがる...).
        </p>
      </div>

      {/* Số lượng câu hỏi */}
      <div className="mb-6">
        <label htmlFor="numQuestions" className={`block text-lg font-medium mb-2 ${specialHonorificMode ? 'text-gray-400' : 'text-gray-700'}`}>
          Số lượng câu hỏi: 
          <span className={`font-bold ${specialHonorificMode ? 'text-gray-500' : 'text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500'}`}>
            {numQuestions}
          </span>
        </label>
        <input
          type="range"
          id="numQuestions"
          min="1"
          max="100"
          value={numQuestions}
          onChange={(e) => setNumQuestions(e.target.value)}
          disabled={specialHonorificMode}
          className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer ${specialHonorificMode ? 'accent-gray-400' : 'accent-pink-500'}`}
        />
      </div>

      {/* Tính giờ */}
      <div className="mb-6">
        <label className={`flex items-center space-x-3 ${specialHonorificMode ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          <input
            type="checkbox"
            checked={useTimer}
            onChange={(e) => setUseTimer(e.target.checked)}
            disabled={specialHonorificMode}
            className="w-5 h-5 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 disabled:opacity-50"
          />
          <span className={`text-lg font-bold ${specialHonorificMode ? 'text-gray-400' : 'text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500'}`}>
            Tính giờ & Chấm điểm
          </span>
        </label>
        {useTimer && !specialHonorificMode && (
          <p className="text-sm text-gray-500 mt-2 ml-8">
            Đúng +10 điểm (+5s), Sai -5 điểm (-5s). Có bonus streak, thời gian & độ chính xác.
          </p>
        )}
      </div>

      {/* Chọn thể */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-lg font-medium text-gray-700">Các thể muốn luyện:</label>
          {!specialHonorificMode && (
            <button
              onClick={handleSelectAll}
              className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500 hover:opacity-80 transition-opacity"
            >
              {selectedForms.length === Object.keys(formDetails).length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(formDetails).map(([key, { name, color }]) => {
            const isHonorificForm = key === 'honorific' || key === 'humble';
            const isDisabled = specialHonorificMode && !isHonorificForm;
            
            return (
              <button
                key={key}
                onClick={() => handleToggleForm(key)}
                disabled={isDisabled}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all
                  ${selectedForms.includes(key)
                    ? `${color.replace('bg-', 'bg-').replace('border-', 'border-')} border-opacity-100 shadow-md`
                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                  }
                  ${isDisabled ? 'opacity-30 cursor-not-allowed' : ''}
                `}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

      <button
        onClick={handleSubmit}
        className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white text-xl font-bold py-3 rounded-lg shadow-lg hover:from-pink-600 hover:to-orange-600 transition-all transform hover:scale-105"
      >
        Bắt đầu
      </button>

      {/* Bảng Xếp Hạng (Mới) */}
      <Leaderboard db={db} />

      {/* Credit (Mới) */}
      <p className="text-center text-gray-500 text-xs mt-6 font-medium">
        Make by <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">NyattoChun</span>
      </p>
    </div>
  );
};

// 2. Màn hình Chơi game
const GameScreen = ({ settings, onEndGame, db, userId, playerName }) => {
  const [allVerbs, setAllVerbs] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [remainingTime, setRemainingTime] = useState(settings.numQuestions * 10);
  const [showStreakPopup, setShowStreakPopup] = useState(false);
  const [example, setExample] = useState({ sentence: '', reading: '', translation: '' });
  const [isFetchingExample, setIsFetchingExample] = useState(false);
  
  const timerRef = useRef(null);
  const inputRef = useRef(null);
  const gameStartTime = useRef(Date.now());

  // Hàm kết thúc game (sử dụng useCallback)
  const endGame = useCallback(async () => {
    clearInterval(timerRef.current);
    const timeTaken = settings.useTimer ? (settings.numQuestions * 10 - remainingTime) : (Date.now() - gameStartTime.current) / 1000;
    const accuracy = correctCount + wrongCount === 0 ? 0 : (correctCount / (correctCount + wrongCount)) * 100;
    
    let finalScore = score;
    if (settings.useTimer) {
        finalScore += remainingTime * 2; // Bonus thời gian
        finalScore += maxStreak * 10; // Bonus streak
        finalScore += accuracy; // Bonus chính xác
    }
    
    finalScore = Math.round(finalScore); // Làm tròn điểm

    // --- Lưu điểm vào Firestore (MỚI) ---
    if (settings.useTimer && finalScore > 0) {
      if (!db || !userId) {
        console.error("Firestore DB or UserID is not available. Cannot save score.");
      } else {
        try {
          const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
          const leaderboardCol = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');
          
          const scoreData = {
            playerName: playerName || 'Người chơi ẩn danh',
            score: finalScore,
            userId: userId,
            createdAt: new Date(),
          };
          
          await addDoc(leaderboardCol, scoreData);
          console.log("Score saved successfully!");

        } catch (error) {
          console.error("Error saving score to Firestore:", error);
          // Không cần báo lỗi cho người dùng, chỉ cần log
        }
      }
    }
    // --- Kết thúc phần lưu điểm ---

    onEndGame({
      score: finalScore,
      correct: correctCount,
      wrong: wrongCount,
      maxStreak: maxStreak,
      time: timeTaken,
      accuracy: parseFloat(accuracy.toFixed(2)),
    });
  }, [
    settings, remainingTime, score, maxStreak, correctCount, wrongCount, 
    onEndGame, db, userId, playerName // Thêm dependencies
  ]);
  
  // Hàm chuyển câu (sử dụng useCallback)
  const handleNextQuestion = useCallback(() => {
    setIsAnswered(false);
    setUserInput('');
    setFeedback(null);
    setExample({ sentence: '', reading: '', translation: '' }); // Reset ví dụ
    
    if (currentQuestionIndex + 1 >= settings.numQuestions) {
      endGame();
    } else {
      setCurrentQuestionIndex((i) => i + 1);
    }
  }, [currentQuestionIndex, settings.numQuestions, endGame]);


  // Hàm tạo câu hỏi
  const generateQuestions = (verbs) => {
    const q = [];
    
    // --- CHẾ ĐỘ ĐẶC BIỆT ---
    if (settings.specialHonorificMode) {
      if (settings.selectedForms.includes('honorific')) {
        for (const [hiragana, answer] of Object.entries(honorificMap)) {
          const verb = verbs.find(v => v.hiragana === hiragana);
          if (verb) {
            q.push({ verb, form: 'honorific', answer });
          }
        }
      }
      if (settings.selectedForms.includes('humble')) {
         for (const [hiragana, answer] of Object.entries(humbleMap)) {
          const verb = verbs.find(v => v.hiragana === hiragana);
          if (verb) {
            q.push({ verb, form: 'humble', answer });
          }
        }
      }
    } 
    // --- CHẾ ĐỘ THƯỜNG ---
    else {
      // Tách 2 danh sách: Ưu tiên và Thông thường
      const priorityList = verbs.filter(v => PRIORITY_VERBS.includes(v.hiragana));
      const regularList = verbs.filter(v => !PRIORITY_VERBS.includes(v.hiragana));

      // Đảm bảo 60% câu hỏi LÀ động từ ưu tiên (làm tròn lên)
      const priorityRatio = 0.6; 
      const numPriorityQuestions = Math.ceil(settings.numQuestions * priorityRatio);
      const numRegularQuestions = settings.numQuestions - numPriorityQuestions;

      // Thêm câu hỏi ưu tiên
      for (let i = 0; i < numPriorityQuestions; i++) {
        if (priorityList.length === 0) break; // An toàn nếu danh sách ưu tiên rỗng
        const verb = priorityList[Math.floor(Math.random() * priorityList.length)];
        const form = settings.selectedForms[Math.floor(Math.random() * settings.selectedForms.length)];
        q.push({ verb, form, answer: conjugate(verb, form) });
      }

      // Thêm câu hỏi thông thường
      for (let i = 0; i < numRegularQuestions; i++) {
        // Nếu không có động từ thường, lấy động từ ưu tiên thay thế
        const listToUse = regularList.length > 0 ? regularList : priorityList;
        if (listToUse.length === 0) break; // An toàn nếu cả 2 danh sách rỗng
        
        const verb = listToUse[Math.floor(Math.random() * listToUse.length)];
        const form = settings.selectedForms[Math.floor(Math.random() * settings.selectedForms.length)];
        q.push({ verb, form, answer: conjugate(verb, form) });
      }
    }
    
    // Xáo trộn danh sách câu hỏi cuối cùng
    q.sort(() => Math.random() - 0.5);

    // Cắt danh sách về đúng số lượng (quan trọng cho chế độ đặc biệt)
    return q.slice(0, settings.numQuestions);
  };


  // Khởi tạo
  useEffect(() => {
    // Phải parse allVerbs trước
    const parsed = parseVerbs(VERB_DATA);
    setAllVerbs(parsed);
    // Sau đó mới generate questions
    setQuestions(generateQuestions(parsed));
  }, [settings]); // Chỉ chạy 1 lần khi game bắt đầu


  // Focus vào ô input
  useEffect(() => {
    if (inputRef.current && !isAnswered) {
      inputRef.current.focus();
    }
  }, [currentQuestionIndex, isAnswered]);

  // Xử lý Timer
  useEffect(() => {
    if (settings.useTimer) {
      timerRef.current = setInterval(() => {
        setRemainingTime((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            endGame();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [settings.useTimer, endGame]); // Thêm endGame vào dependency


  // --- Logic Chấm điểm & Trả lời ---

  const updateScore = (isCorrect) => {
    // Cập nhật số câu đúng/sai BẤT KỂ chế độ timer
    if (isCorrect) {
      setCorrectCount(c => c + 1);
    } else {
      setWrongCount(c => c + 1);
    }

    // Chỉ cập nhật điểm, thời gian, streak nếu dùng timer
    if (!settings.useTimer) return;

    if (isCorrect) {
      setScore((s) => s + 10); // Điểm cơ bản
      setRemainingTime((t) => t + 5); // +5s
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) {
        setMaxStreak(newStreak);
      }
      if (newStreak === 5) {
        setShowStreakPopup(true);
        playBeep('correct'); // Phát âm thanh đặc biệt
        setTimeout(() => setShowStreakPopup(false), 2000);
      }
    } else {
      setScore((s) => s - 5); // Penalty
      setRemainingTime((t) => t - 5); // -5s
      setStreak(0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAnswered) {
      handleNextQuestion();
      return;
    }
    if (!userInput.trim()) return;

    const currentQ = questions[currentQuestionIndex];
    const { verb, form, answer } = currentQ;
    const isCorrect = userInput.trim() === answer;

    setIsAnswered(true);

    if (isCorrect) {
      playBeep('correct');
      setFeedback({ status: 'correct', message: 'Chính xác!' });
      updateScore(true);
      speakJapanese(answer); // Đọc đáp án đúng
    } else {
      playBeep('wrong');
      setFeedback({
        status: 'incorrect',
        message: `Sai rồi!`,
        correctAnswer: answer,
        explanation: getExplanation(verb, form, answer, userInput.trim())
      });
      updateScore(false);
      speakJapanese(answer); // Đọc đáp án đúng dù trả lời sai
    }
  };

  // --- Logic gọi Gemini API ---
  const fetchExample = async () => {
    if (isFetchingExample) return;
    setIsFetchingExample(true);
    setExample({ sentence: 'Đang tải...', reading: '', translation: '' });

    const currentQ = questions[currentQuestionIndex];
    const { verb, form, answer } = currentQ;
    const formName = formDetails[form].name;

    const systemPrompt = `Bạn là trợ lý ngôn ngữ. Hãy tạo một câu ví dụ tiếng Nhật ĐƠN GIẢN cho người mới học, sử dụng động từ '${verb.kanji}' (${verb.hiragana}) ở thể '${formName}' (là '${answer}').
    Chỉ trả lời bằng JSON có cấu trúc sau:
    {
      "sentence": "Câu tiếng Nhật (có kanji)",
      "reading": "Câu tiếng Nhật (chỉ hiragana, làm furigana)",
      "translation": "Nghĩa tiếng Việt"
    }`;

    const payload = {
      contents: [{ parts: [{ text: systemPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            sentence: { type: "STRING" },
            reading: { type: "STRING" },
            translation: { type: "STRING" },
          },
          required: ["sentence", "reading", "translation"],
        },
      },
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const result = await response.json();
      const jsonText = result.candidates[0].content.parts[0].text;
      const parsedData = JSON.parse(jsonText);
      setExample(parsedData);

    } catch (error) {
      console.error('Gemini fetch error:', error);
      setExample({ sentence: 'Lỗi khi tải ví dụ.', reading: '', translation: '' });
    } finally {
      setIsFetchingExample(false);
    }
  };

  // --- Render ---
  if (questions.length === 0 || !allVerbs.length) {
    return <div className="text-center p-10">Đang tải câu hỏi...</div>;
  }

  const currentQ = questions[currentQuestionIndex];
  if (!currentQ || !currentQ.verb) {
     return <div className="text-center p-10">Đã xảy ra lỗi khi tải câu hỏi. Vui lòng thử lại.</div>;
  }
  const { verb, form } = currentQ;
  const formInfo = formDetails[form];
  const meaningTemplate = formInfo.meaningTemplate;
  const displayMeaning = meaningTemplate.replace('{verb}', verb.meaning);

  // Tính toán thanh tiến trình
  const progressPercent = ((currentQuestionIndex + 1) / settings.numQuestions) * 100;
  
  // Format thời gian
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6 relative">
      {/* Pop-up Streak */}
      {showStreakPopup && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="text-6xl font-extrabold text-white text-stroke-orange animate-bounce">
            STREAK 5! 🔥
          </div>
        </div>
      )}

      {/* Thông tin Game */}
      <div className="w-full bg-white rounded-xl shadow-2xl p-6 relative z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="text-lg font-bold text-gray-700">
            Câu: {currentQuestionIndex + 1} / {settings.numQuestions}
          </div>
          <div className="flex space-x-4">
            <span className="text-lg font-bold text-green-500">Đúng: {correctCount}</span>
            <span className="text-lg font-bold text-red-500">Sai: {wrongCount}</span>
          </div>
          {settings.useTimer && (
            <div className={`text-2xl font-bold ${remainingTime <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-800'}`}>
              {formatTime(remainingTime)}
            </div>
          )}
        </div>

        {/* Thanh tiến trình */}
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
          <div
            className="bg-gradient-to-r from-pink-500 to-orange-500 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* Câu hỏi */}
        <div className="text-center mb-6">
          <p className="text-lg text-gray-600 mb-2">Chia động từ sau sang</p>
          <p className={`text-2xl font-bold p-2 rounded-lg inline-block ${formInfo.color} border-2`}>
            {formInfo.name}
          </p>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg shadow-inner text-center">
          <p className="text-6xl font-bold text-gray-900 mb-2" lang="ja">
            <ruby>
              {verb.kanji}
              <rt className="text-xl">{verb.hiragana}</rt>
            </ruby>
          </p>
          <p className="text-xl text-gray-700 font-medium">
            {displayMeaning} ({verb.kanjiMeaning})
          </p>
        </div>

        {/* Form trả lời */}
        <form onSubmit={handleSubmit} className="mt-6">
          <input
            ref={inputRef}
            type="text"
            lang="ja"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSubmit(e); // Kích hoạt handleSubmit thủ công khi nhấn Enter
              }
            }}
            readOnly={isAnswered}
            placeholder={isAnswered ? "Nhấn Enter để tiếp tục..." : "Nhập hiragana..."}
            className={`w-full text-center text-2xl p-4 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-colors
              ${isAnswered 
                ? 'bg-gray-100 text-gray-500 focus:ring-gray-300' 
                : 'border-gray-300 focus:ring-purple-500'
              }
            `}
            autoCapitalize="none"
            autoCorrect="off"
          />
          <button
            type="submit"
            disabled={isAnswered}
            className={`w-full text-xl font-bold py-3 rounded-lg shadow-md mt-4 transition-all
              ${isAnswered
                ? 'bg-gray-400 cursor-not-allowed hidden' // Ẩn nút "Trả lời" đi khi đã trả lời
                : 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:from-purple-700 hover:to-blue-600'
              }
            `}
          >
            {isAnswered ? '...' : 'Trả lời (Enter)'}
          </button>
        </form>
        
        {/* Feedback & Nút tiếp theo */}
        {isAnswered && (
          <div className="mt-4 animate-fade-in">
            {feedback.status === 'correct' ? (
              <div
                className={`p-4 rounded-lg text-center bg-green-100 text-green-800`}
              >
                <p className="text-xl font-bold">{feedback.message}</p>
              </div>
            ) : (
              <div
                className={`p-4 rounded-lg text-left bg-red-100 text-red-800`}
              >
                <p className="text-xl font-bold text-center mb-2">{feedback.message}</p>
                <p className="text-lg text-center mb-3">
                  Đáp án đúng: <strong className="font-mono text-xl p-1 bg-red-200 rounded text-red-900">{feedback.correctAnswer}</strong>
                </p>
                {feedback.explanation && (
                  <div className="bg-white/70 p-3 rounded-lg border border-red-200 shadow-inner">
                    <p 
                      className="text-base font-medium text-gray-800 leading-relaxed"
                      style={{ whiteSpace: 'pre-wrap' }}
                    >
                      {feedback.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}
            
            {/* Nút gọi Gemini */}
            <div className="mt-4">
              <button
                onClick={fetchExample}
                disabled={isFetchingExample}
                className="w-full bg-blue-100 text-blue-800 font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-blue-200 transition-all disabled:opacity-50"
              >
                {isFetchingExample ? 'Đang tạo...' : '✨ Xem câu ví dụ'}
              </button>
              
              {/* Hiển thị ví dụ */}
              {example.sentence && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg shadow-inner">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-lg text-gray-800 font-medium mb-2" lang="ja">{example.sentence}</p>
                      <p className="text-base text-blue-700 mb-2" lang="ja">{example.reading}</p>
                      <p className="text-base text-gray-600">{example.translation}</p>
                    </div>
                    <button
                      onClick={() => speakJapanese(example.sentence)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                      title="Phát âm câu ví dụ"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .89-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleNextQuestion}
              className="w-full mt-4 bg-gray-700 text-white text-xl font-bold py-3 rounded-lg shadow-md hover:bg-gray-800 transition-all"
            >
              {currentQuestionIndex + 1 >= settings.numQuestions ? 'Xem kết quả' : 'Câu tiếp theo (Enter)'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Màn hình Kết quả
const ResultScreen = ({ results, onRestart }) => {
  const { score, correct, wrong, maxStreak, time, accuracy } = results;

  return (
    <div className="w-full max-w-2xl p-8 bg-white rounded-xl shadow-2xl text-center mx-auto">
      <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500 mb-6 drop-shadow-sm">
        Kết quả
      </h2>

      {score > 0 && (
        <div className="mb-6">
          <p className="text-xl text-gray-700">Tổng điểm</p>
          <p className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-500 animate-pulse">
            {score}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-left text-lg">
        <div className="bg-green-50 p-4 rounded-lg shadow-inner">
          <p className="font-semibold text-green-800">Số câu đúng:</p>
          <p className="text-2xl font-bold text-green-600">{correct}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg shadow-inner">
          <p className="font-semibold text-red-800">Số câu sai:</p>
          <p className="text-2xl font-bold text-red-600">{wrong}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow-inner">
          <p className="font-semibold text-yellow-800">Streak tối đa:</p>
          <p className="text-2xl font-bold text-yellow-600">{maxStreak} 🔥</p>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg shadow-inner">
          <p className="font-semibold text-blue-800">Độ chính xác:</p>
          <p className="text-2xl font-bold text-blue-600">{accuracy}%</p>
        </div>
        <div className="col-span-2 bg-gray-50 p-4 rounded-lg shadow-inner">
          <p className="font-semibold text-gray-800">Thời gian hoàn thành:</p>
          <p className="text-2xl font-bold text-gray-600">{time.toFixed(2)} giây</p>
        </div>
      </div>

      <button
        onClick={onRestart}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white text-xl font-bold py-3 rounded-lg shadow-lg hover:from-purple-700 hover:to-blue-600 transition-all transform hover:scale-105 mt-8"
      >
        Chơi lại
      </button>
    </div>
  );
};

// 4. Component App chính
const App = () => {
  const [gameState, setGameState] = useState('setup'); // 'setup', 'game', 'result'
  const [settings, setSettings] = useState(null);
  const [results, setResults] = useState(null);
  const [playerName, setPlayerName] = useState(''); // State for player name

  // Firebase state
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false); // Theo dõi trạng thái auth

  // Firebase Initialization Effect
  useEffect(() => {
    // Check if Firebase config is available
    if (typeof __firebase_config === 'undefined' || !__firebase_config) {
      console.error("Firebase config is not loaded.");
      setIsAuthReady(true); // Vẫn cho chạy app nhưng không có FB
      return;
    }
    
    let firebaseConfig;
    try {
      firebaseConfig = JSON.parse(__firebase_config);
    } catch (e) {
      console.error("Failed to parse Firebase config:", e);
      setIsAuthReady(true); // Vẫn cho chạy app
      return;
    }

    // Initialize app and services
    const app = initializeApp(firebaseConfig);
    const authInstance = getAuth(app);
    const dbInstance = getFirestore(app);
    try {
      setLogLevel('debug'); // Enable Firestore logging
    } catch (e) {
      console.warn("Could not set Firestore log level", e);
    }

    setDb(dbInstance);
    setAuth(authInstance);

    // Set up auth state listener
    const unsubscribe = onAuthStateChanged(authInstance, async (user) => {
      if (user) {
        // User is signed in
        setUserId(user.uid);
        setIsAuthReady(true); // Signal that auth check is complete
      } else {
        // User is signed out, sign in
        try {
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(authInstance, __initial_auth_token);
            // onAuthStateChanged sẽ tự động chạy lại
          } else {
            await signInAnonymously(authInstance);
            // onAuthStateChanged sẽ tự động chạy lại
          }
        } catch (error) {
          console.error("Error signing in:", error);
          setIsAuthReady(true); // Vẫn tiếp tục dù sign in lỗi
        }
      }
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, []);

  const handleStartGame = (gameSettings) => {
    setPlayerName(gameSettings.playerName); // Save player name
    setSettings(gameSettings);
    setGameState('game');
  };

  const handleEndGame = (gameResults) => {
    setResults(gameResults);
    setGameState('result');
  };

  const handleRestart = () => {
    setGameState('setup');
    setSettings(null);
    setResults(null);
    // Giữ lại tên người chơi cho lần chơi tiếp
    // setPlayerName(''); 
  };
  
  // Render loading state while Firebase auth is initializing
  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-200 p-4">
        <div className="text-xl font-medium text-center">
          <p>Đang tải và xác thực...</p>
          <p className="text-sm text-gray-500">(Nếu chờ quá lâu, vui lòng tải lại)</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-200 p-4">
      <div className="w-full">
        {gameState === 'setup' && (
          <SetupScreen
            onStartGame={handleStartGame}
            formDetails={formDetails}
            db={db} // Pass db to setup screen for leaderboard
          />
        )}
        {gameState === 'game' && settings && (
          <GameScreen
            settings={settings}
            onEndGame={handleEndGame}
            db={db} // Pass db and auth info to game screen
            userId={userId}
            playerName={playerName}
          />
        )}
        {gameState === 'result' && results && (
          <ResultScreen results={results} onRestart={handleRestart} />
        )}
      </div>
    </div>
  );
};

export default App;
