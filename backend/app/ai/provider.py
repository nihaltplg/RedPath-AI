from typing import Protocol

from app.schemas.contracts import AssistantResponse


class AssistantProvider(Protocol):
    def answer(self, message: str) -> AssistantResponse: ...


class MockAssistant:
    def answer(self, message: str) -> AssistantResponse:
        normalized = message.casefold()
        if any(word in normalized for word in ("uid", "gid", "linux", "enumeration")):
            answer = "UID kullanıcıyı, GID grubu tanımlar. Academy’de Enumeration dersini açıp Linux raporundaki kimlik alanlarıyla karşılaştırabilirsiniz."
        elif any(word in normalized for word in ("cve", "cwe", "mitre")):
            answer = "CVE belirli bir yayımlanmış güvenlik açığını, CWE bir zayıflık türünü, MITRE ATT&CK ise taktik ve teknikleri sınıflandırır."
        elif any(word in normalized for word in ("rapor", "bulgu", "risk")):
            answer = "Bir raporda gözlem, kanıt, etki ve düzeltme ayrı değerlendirilebilir. Yerel envanterdeki sistem bilgileri tek başına güvenlik bulgusu oluşturmaz."
        else:
            answer = "Başlangıç için Academy’de Red Team Fundamentals dersinden yetki ve kapsam kavramlarını, ardından Enumeration dersinden yerel Linux envanterini inceleyebilirsiniz."
        return AssistantResponse(answer=answer)
