from app.schemas.contracts import Lesson, LibraryEntry, Module, Stage

CATEGORIES = [
    ("fundamentals", "Red Team Fundamentals", "Yetki, kapsam ve kanıt toplama ilkeleri."),
    ("linux", "Linux Fundamentals", "Linux süreçleri, kullanıcılar, gruplar ve dosya sistemi."),
    ("networking", "Networking", "Adresleme, DNS ve ağ katmanlarının temelleri."),
    ("recon", "Reconnaissance", "Yetkili envanter kayıtlarından varlıkları tanıma."),
    ("enumeration", "Enumeration", "Yerel Linux kimliği ve platform bilgisi."),
    ("web", "Web Application Security", "HTTP, tarayıcı güvenlik politikaları ve TLS."),
    ("assessment", "Vulnerability Assessment", "Bulguları kanıt ve iş etkisiyle değerlendirme."),
    ("linux-privilege", "Linux Privilege Escalation", "En az ayrıcalık, kullanıcı sınırları ve izin denetimi."),
    ("windows-privilege", "Windows Privilege Escalation", "Windows erişim belirteçleri ve hesap sınırları."),
    ("active-directory", "Active Directory Security", "Dizin hizmetlerinde kimlik, rol ve güven ilişkileri."),
    ("lateral-movement", "Lateral Movement Concepts", "Ağ bölümlendirmesi ve sistemler arası erişim kayıtları."),
    ("mitre", "MITRE ATT&CK", "Savunma gözlemlerini taktik ve tekniklerle sınıflandırma."),
    ("reporting", "Reporting", "Yeniden incelenebilir kanıt, iş etkisi ve düzeltme yazımı."),
]

LESSONS = {
    key: Lesson(
        id=key, title=title, description=description, difficulty="Başlangıç",
        prerequisites=[] if key == "fundamentals" else ["Red Team Fundamentals"],
        theory=[description], commands={},
        lab="Konuyu kendi çalışma notlarınızda bir savunma kontrolü ve bir doğrulama ölçütüyle eşleştirin.",
        objectives=[description],
    )
    for key, title, description in CATEGORIES
}
LESSONS["enumeration"] = Lesson(
    id="enumeration", title="Enumeration", description="Linux Enumeration · Yerel sistem kimliği",
    difficulty="Başlangıç", prerequisites=["Linux Fundamentals", "Yerel Linux terminali"],
    theory=[
        "Bir süreç, dosya erişimi gibi işlemler için etkin UID ve GID kullanır. Kullanıcı ve grup adları, sayısal kimliklerin okunabilir karşılıklarıdır.",
        "Birincil grup ve ek grup üyelikleri ayrı kavramlardır. Bir süreçte gözlemlenen grup listesi, hesabın dizin kaydından farklı olabilir.",
        "Kernel sürümü çalışan çekirdeği, os-release ise dağıtımın kimliğini açıklar. Hostname sistemin yerel adıdır ve ortam değiştikçe değişebilir.",
        "Raporu yorumlarken komutların hangi süreç ve ortamda çalıştığını doğrulayın. Uygulama servisi ile terminal farklı hesaplarla çalışabilir.",
    ],
    commands={
        "id": "Etkin kullanıcı ve grup kimliklerini, ek gruplarla birlikte gösterir.",
        "hostname": "Yerel sistem adını gösterir.",
        "uname -r": "Çalışan çekirdeğin sürümünü gösterir.",
        "cat /etc/os-release": "Linux dağıtımının kimliğini ve sürümünü gösterir.",
    },
    lab="Kendi Linux ortamınızda komut örneklerini çalıştırın. Yerel envanter raporuyla karşılaştırıp olası hesap ve ortam farklarını not edin.",
    objectives=["UID ve GID’yi açıklamak.", "Çekirdek ve dağıtım sürümünü ayırt etmek.", "Yerel envanter kanıtını yorumlamak."],
)

STAGES = {
    key: Stage(id=key, title=title, purpose=purpose, topics=topics, tools=tools,
               lesson_ids=lessons, lab=lab)
    for key, title, purpose, topics, tools, lessons, lab in [
        ("scope", "Scope Definition", "Yetkiyi ve sınırları kayıt altına alın.", ["Varlık sahipliği", "Kapsam"], ["Kapsam belgesi"], ["fundamentals"], "Örnek bir değerlendirme için kapsam ve durdurma koşullarını yazın."),
        ("recon", "Reconnaissance", "Onaylı varlık kayıtlarını gözden geçirin.", ["Pasif gözlem"], ["Varlık envanteri"], ["recon"], "Sentetik envanterden kayıt sahiplerini ve eksikleri bulun."),
        ("enumeration", "Enumeration", "Sistem kimliği ve ortamı belgeleyin.", ["UID", "GID", "Kernel"], ["id", "uname"], ["enumeration"], "Yerel Linux raporundaki kimlik alanlarını açıklayın."),
        ("assessment", "Vulnerability Assessment", "Kanıtları savunma kontrolleriyle karşılaştırın.", ["Risk", "CWE", "CVE"], ["Vulnerability Library"], ["assessment", "web"], "Örnek bir bulgu için etki ve düzeltme metni yazın."),
        ("validation", "Controlled Validation", "Kanıtın bir güvenlik kontrolüyle tutarlılığını teyit edin.", ["Beklenen yapılandırma", "Yanlış pozitifler"], ["Kontrol listesi"], ["assessment"], "Sentetik bir yapılandırmayı beklenen değerlerle karşılaştırın."),
        ("post-assessment", "Post-Assessment Analysis", "Kanıtları ve iyileştirme önceliklerini gözden geçirin.", ["Önceliklendirme", "Veri saklama"], ["Bulgu tablosu"], ["reporting"], "Örnek bulguları etki ve kapsamına göre sıraya koyun."),
        ("reporting", "Reporting", "Bulguları ve önerileri paylaşılabilir bir rapora dönüştürün.", ["Kanıt", "Düzeltme"], ["Scan Reports"], ["reporting"], "Örnek bir rapora yönetici özeti ekleyin."),
    ]
}

MODULES = {
    key: Module(id=key, name=name, description=description, category=category,
                target_type=target, risk=risk, status=status)
    for key, name, description, category, target, risk, status in [
        ("linux-system", "Linux System Enumeration", "Yerel süreç kimliğini ve platform bilgilerini kaydeder.", "Sistem envanteri", "local_linux", "informational", "available"),
        ("linux-permissions", "Linux Permission Audit", "Dosya ve dizin izinlerini gözden geçirme.", "İzinler", "local_linux", "low", "coming_soon"),
        ("sudo", "Sudo Configuration Audit", "Ayrıcalık delegasyonu kurallarını gözden geçirme.", "İzinler", "local_linux", "low", "coming_soon"),
        ("network", "Network Discovery", "Mevcut Nmap XML kanıtından açık TCP portlarını ve servis bilgilerini çıkarır.", "Ağ", "ipv4_evidence", "informational", "coming_soon"),
        ("kernel-cve", "Kernel CVE Lookup", "Çekirdek paketi ve dağıtım sürümü için araştırma hazırlığı.", "Sistem envanteri", "local_linux", "informational", "coming_soon"),
        ("headers", "HTTP Security Headers", "Tarayıcı güvenlik başlıklarını inceleme.", "Web", "http_service", "low", "coming_soon"),
        ("tls", "TLS Configuration", "TLS politikası ve sertifika yapılandırmasını değerlendirme.", "Web", "tls_service", "low", "coming_soon"),
    ]
}

LIBRARY = [
    LibraryEntry(id="sudo", name="Sudo Misconfiguration", description="Gereğinden geniş ayrıcalık delegasyonu.",
                 technology="Linux", risk="high", impacts="Yetkisiz yönetim işlemleri.",
                 detection="Onaylı sudo politikası kopyasını rol matrisiyle karşılaştırın.",
                 remediation="Kuralları kullanıcı ve görev bazında daraltın.",
                 lesson_id="linux-privilege", module_id="sudo", mitre_attack=["T1548.003"]),
    LibraryEntry(id="permissions", name="Insecure File Permissions", description="Hassas kaynaklarda aşırı geniş erişim.",
                 technology="Linux", risk="high", impacts="Veri ifşası veya yetkisiz değişiklik.",
                 detection="Dosya sahipliğini ve izinleri beklenen erişim matrisiyle karşılaştırın.",
                 remediation="Sahiplik ve izinleri en az ayrıcalığa göre ayarlayın.",
                 lesson_id="linux-privilege", module_id="linux-permissions", cwe=["CWE-732"]),
    LibraryEntry(id="headers", name="Missing HTTP Security Headers", description="Tarayıcı güvenlik politikalarının eksikliği.",
                 technology="HTTP", risk="medium", impacts="Tarayıcı tarafındaki korumaların azalması.",
                 detection="Örnek HTTP yanıtlarındaki başlıkları uygulama politikasıyla karşılaştırın.",
                 remediation="Uygun CSP ve diğer güvenlik başlıklarını doğrulayıp uygulayın.",
                 lesson_id="web", module_id="headers"),
    LibraryEntry(id="tls", name="Weak TLS Configuration", description="Eskimiş protokol veya şifreleme seçenekleri.",
                 technology="TLS", risk="high", impacts="Aktarım güvenliğinin zayıflaması.",
                 detection="TLS yapılandırmasını kurumun onaylı profiliyle karşılaştırın.",
                 remediation="Güncel ve onaylı protokol ve algoritmaları kullanın.",
                 lesson_id="web", module_id="tls", cwe=["CWE-326"]),
    LibraryEntry(id="services", name="Exposed Service Information", description="Hizmet ayrıntılarının gereksiz paylaşımı.",
                 technology="Ağ", risk="low", impacts="İç altyapı bilgilerinin açığa çıkması.",
                 detection="Envanter kayıtlarını ve örnek hizmet yanıtlarını inceleyin.",
                 remediation="Yanıtlardaki gereksiz ürün ve sürüm bilgilerini kaldırın.",
                 lesson_id="networking", module_id="network"),
]
