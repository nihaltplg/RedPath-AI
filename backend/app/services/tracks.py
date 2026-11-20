"""Target-specific assessment curricula, with stable progress identifiers."""

TRACKS = {
    "linux": ("Linux Server", [
        ("Scope Definition", "Yetkili varlıkları, veri saklama kurallarını ve durdurma koşullarını belgeleyin.", "fundamentals", None),
        ("Network Discovery", "Mevcut ağ envanteri kanıtından açık TCP portlarını ve görülen servisleri çıkarın.", "networking", "network"),
        ("Service Enumeration", "Servis kayıtlarını beklenen hizmet listesiyle karşılaştırın.", "networking", "network"),
        ("Linux System Enumeration", "Yerel Linux sürecinin kimlik ve platform bilgilerini kaydedin.", "enumeration", "linux-system"),
        ("Permission and Sudo Audit", "Onaylı izin ve sudo politikalarını rol matrisiyle karşılaştırın.", "linux-privilege", "sudo"),
        ("Vulnerability Assessment", "Kanıtları düzeltme öncelikleriyle ilişkilendirin.", "assessment", "kernel-cve"),
        ("Controlled Validation", "Örnek yapılandırmaları beklenen kontrollerle karşılaştırın.", "assessment", None),
        ("Reporting", "Gözlemleri, kapsamı ve düzeltme önerilerini belgeleyin.", "reporting", None),
    ]),
    "web": ("Web Application", [
        ("Scope Definition", "Uygulama bileşenlerini ve kapsam sınırlarını belgeleyin.", "fundamentals", None),
        ("DNS and Technology Discovery", "Onaylı DNS ve teknoloji envanterini inceleyin.", "networking", None),
        ("HTTP Enumeration", "Kaydedilmiş HTTP yanıtlarında başlıkları ve durum kodlarını sınıflandırın.", "web", "headers"),
        ("Authentication and Session Review", "Oturum ve çerez ayarlarını güvenlik politikasıyla karşılaştırın.", "web", None),
        ("Security Configuration Assessment", "TLS ve tarayıcı güvenliği ayarlarının beklenen politikalara uyumunu inceleyin.", "web", "tls"),
        ("Vulnerability Assessment", "Gözlemleri kanıt gücü ve iş etkisine göre değerlendirin.", "assessment", None),
        ("Controlled Validation", "Sentetik HTTP kanıtındaki yapılandırmayı kontrol listesine göre doğrulayın.", "web", None),
        ("Reporting", "Web değerlendirmesinin kapsamını, gözlemlerini ve takip adımlarını yazın.", "reporting", None),
    ]),
    "ad": ("Active Directory", [
        ("Scope Definition", "Dizin sahibi, yetkili kapsam ve kanıt saklama kurallarını belirleyin.", "fundamentals", None),
        ("Domain and Network Fundamentals", "Etki alanı, DNS ve dizin hizmetlerinin ilişkisini inceleyin.", "active-directory", None),
        ("Domain Enumeration", "Sağlanan dizin envanterini ve varlık sahipliğini belgeleyin.", "active-directory", None),
        ("Users, Groups and Permissions", "Örnek grup üyeliklerini rol ve yetki matrisiyle karşılaştırın.", "active-directory", None),
        ("Authentication Security Review", "Kimlik doğrulama ilkelerini ve onaylı olay kayıtlarını gözden geçirin.", "active-directory", None),
        ("Configuration Assessment", "Güven ilişkilerini ve ilke ayarlarını yapılandırma standardıyla karşılaştırın.", "active-directory", None),
        ("Controlled Lab Validation", "Sentetik dizin kayıtlarıyla örnek bir yetki kontrolünü doğrulayın.", "assessment", None),
        ("Reporting", "Kimlik ve yapılandırma gözlemlerini düzeltme önerileriyle belgeleyin.", "reporting", None),
    ]),
}


def stage_id(target: str, title: str) -> str:
    return target + '-' + title.lower().replace(' ', '-')


TRACK_STAGE_IDS = {stage_id(target, title) for target, (_, stages) in TRACKS.items()
                   for title, *_ in stages}
