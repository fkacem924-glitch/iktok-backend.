const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const app = express();

app.use(cors());
app.use(express.json());

// مصفوفات تخزين مؤقتة للحسابات والفيديوهات
let globalUsers = [];
let globalVideos = [
    {
        id: 1,
        username: "Billioner_King",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-flowers-from-below-48013-large.mp4",
        description: "أهلاً بكم في المنصة العالمية الحية! 🚀🌟 #luxury"
    }
];

// مسار تسجيل حساب جديد آمن ومشفر
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "يرجى ملء جميع الحقول" });

        const userExists = globalUsers.find(u => u.username === username);
        if (userExists) return res.status(400).json({ error: "اسم المستخدم مسجل مسبقاً" });

        const hashedPassword = await bcrypt.hash(password, 10);
        globalUsers.push({ id: Date.now(), username, password: hashedPassword });

        res.status(201).json({ message: "تم إنشاء وتأمين الحساب بنجاح!" });
    } catch (e) {
        res.status(500).json({ error: "حدث خطأ في التسجيل" });
    }
});

// مسار تسجيل الدخول الآمن
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = globalUsers.find(u => u.username === username);
        if (!user) return res.status(400).json({ error: "الحساب غير موجود" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "كلمة المرور خاطئة" });

        res.status(200).json({ message: "تم تسجيل الدخول بنجاح", username: user.username });
    } catch (e) {
        res.status(500).json({ error: "حدث خطأ أثناء التحقق" });
    }
});

// مسار جلب الفيديوهات الحية
app.get('/api/videos', (req, res) => {
    res.status(200).json(globalVideos);
});

// مسار رفع فيديو جديد
app.post('/api/videos/upload', (req, res) => {
    const { username, videoUrl, description } = req.body;
    if (!videoUrl) return res.status(400).json({ error: "رابط الفيديو مطلوب" });

    const newVideo = {
        id: Date.now(),
        username: username || "anonymous",
        videoUrl: videoUrl,
        description: description || ""
    };

    globalVideos.unshift(newVideo);
    res.status(201).json({ message: "تم نشر الفيديو بنجاح عالمياً!" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`خادم تيك توك يعمل على منفذ ${PORT}`));
