# RedPath AI

RedPath AI, güvenlik değerlendirmesini öğrenmek ve yerel Linux envanteri çıkarmak için geliştirilmiş tek kullanıcılı bir yerel uygulamadır. Academy eğitimleri, Pentest Roadmap, modül kataloğu, zafiyet kütüphanesi, örnek AI asistanı ve analiz raporları aynı çalışma alanında yer alır.

## Teknoloji

- Frontend · React, TypeScript, Vite, Tailwind CSS, Lucide ve React Router
- Backend · Python, FastAPI, Pydantic ve SQLAlchemy
- Veri · SQLite. Bağlantı adresi yapılandırılabilir. PostgreSQL için sürücü, migration ve entegrasyon doğrulaması ileride eklenecek.

## Yerel kurulum

Linux, Python 3.10+ ve Node.js 18+ gerekir. Komutları proje kökünde başlatın.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
npm --prefix frontend install
```

### Backend

```bash
.venv/bin/python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

Varsayılan SQLite veritabanı, komutu başlattığınız dizinde `redpath.db` olarak oluşturulur. Varsayılanları değiştirmek için `.env.example` dosyasını `.env` olarak kopyalayın, değerleri düzenleyin ve başlatma komutundan önce aşağıdaki satırı çalıştırın.

```bash
set -a
source .env
set +a
```

### Frontend

İkinci terminalde şu komutu çalıştırın ve tarayıcıda `http://127.0.0.1:5173` adresini açın.

```bash
npm --prefix frontend run dev
```

İki sunucuyu birlikte başlatmak için proje kökünden `./start.sh` çalıştırın. Vite, `/api` isteklerini yerel backend’e yönlendirir. Frontend üretim paketini oluşturmak için `npm --prefix frontend run build` komutunu kullanın. Yerel paket önizlemesi için `npm --prefix frontend run preview` komutunu çalıştırın.

### API dokümantasyonu

- Swagger UI · `http://127.0.0.1:8000/docs`
- ReDoc · `http://127.0.0.1:8000/redoc`
- OpenAPI şeması · `http://127.0.0.1:8000/openapi.json`

## Testler

```bash
PYTHONPATH=backend .venv/bin/python -m pytest backend/tests -q
npm --prefix frontend run build
```

Bağımlılık kurmadan yalnızca Linux bilgi toplayıcısını sınamak için aşağıdaki komutu çalıştırın.

```bash
PYTHONPATH=backend python3 -m unittest discover -s backend/tests -p test_inventory.py
```

## Klasör yapısı

```text
backend/
  app/
    ai/         Asistan sağlayıcı arayüzü ve mock
    api/        FastAPI rotaları
    core/       Ortam yapılandırması
    database/   SQLAlchemy bağlantı ve oturum yönetimi
    models/     İlerleme ve rapor tabloları
    scanners/   Yerel bilgi toplayıcı
    schemas/    Pydantic API modelleri
    services/   Eğitim ve modül katalogları, analiz servisi
  tests/
frontend/
  src/
    components/ hooks/ layouts/ pages/ services/ types/
```

## Hedefe göre çalışma

- **Pentest Roadmap** · Linux Server, Web Application veya Active Directory hedefini seçin. Aşama ilerlemesi SQLite’a yazılır. Önceki yol haritası, hedef seçimi ekranındaki bağlantıdan açılabilir.
- **Network Discovery** · Roadmap’teki ilgili aşamadan veya Security Scanner’dan önceden üretilmiş tek hedefli UTF-8 Nmap XML dosyasını yükleyin veya metni yapıştırın. Sınır 512 KiB ve 200 açık TCP portudur. İşlem çevrimdışı ayrıştırma yapar. Harici DTD ve entity bildirimleri reddedilir. Kayıt, ham XML yerine normalleştirilmiş IPv4 adresini, gözlemleri ve kanıt özetini saklar. Port ve servis bilgileri bilgilendirmedir. Hedefe otomatik ağ taraması bu sürümde bulunmaz.
- **Kişisel CVE kataloğu** · Vulnerability Library üzerinden kullanıcı kayıtlarını ekleyin, düzenleyin veya silin. Kaynaklar HTTP/HTTPS adresleriyle sınırlıdır ve uygulama bu bağlantılara sunucu tarafından istek göndermez.
- **Lab Manager** · Coming Soon durumundadır.

### İkinci aşama dosyaları ve API

- `backend/app/services/tracks.py` hedef ve aşama kataloğunu tanımlar. `GET /api/roadmap-tracks` seçili aşamaların tamamlanma durumunu da döndürür. Mevcut `PUT /api/progress/stage/{item_id}` ilerleme kaydını günceller.
- `backend/app/services/nmap_import.py` yerel XML ayrıştırıcısıdır. `POST /api/report-imports/nmap` ham `application/xml` alır ve mevcut rapor tablosuna bir gözlem raporu ekler.
- `backend/app/api/phase_two.py` yeni API uçlarını içerir. `/api/personal-cves` kişisel kayıtları listeler ve oluşturur. `/api/personal-cves/{entry_id}` güncelleme ve silmeyi destekler.
- `frontend/src/pages/TargetRoadmap.tsx` hedef seçimini ve aşama panellerini, `frontend/src/components/NmapImport.tsx` paylaşılan içe aktarma formunu yönetir.
- SQLite başlangıçta kişisel CVE tablosunu ekler. İlerleme ve rapor tablolarının şeması korunur. Yeni rapor meta verisi mevcut JSON bilgi alanında tutulur.

Önceki npm denetiminde React Router 6.x zincirinde iki orta seviyeli advisory bildirildi. Bu aşamada frontend paket sürümleri değiştirilmedi.

## Kullanım kapsamı

Security Scanner’daki **Linux System Enumeration** modülü çalıştırılmadan önce yerel kapsam onayı istenir. Toplayıcı Python standart kütüphanesiyle FastAPI sürecinin etkin UID ve GID’sini, grup üyeliklerini, kullanıcı adını, hostname’i, kernel sürümünü ve işletim sistemi bilgilerini okur. Envanter sonuçları raporda bilgi olarak tutulur. İzin, sudo, kernel CVE, HTTP başlıkları ve TLS modülleri katalogda **Coming Soon** durumundadır. Asistan **DEMO · Mock** yanıtları verir.

Uygulamayı loopback adresinde, kendi yetkili Linux ortamınızda çalıştırın. MVP tek kullanıcı içindir ve raporlar yerel sistem ayrıntıları içerdiğinden SQLite dosyasına erişimi çalışma hesabınızla sınırlayın. Settings sayfası MVP’de bağlantı ve çalışma kapsamını gösterir.

Geliştirme sırası için [ROADMAP.md](ROADMAP.md) dosyasına bakın.
