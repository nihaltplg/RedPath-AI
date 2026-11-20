"""Parse existing Nmap XML evidence without executing a command or fetching resources."""
import re
from ipaddress import IPv4Address
from xml.etree import ElementTree

MAX_XML_BYTES = 512 * 1024
STANDARD_DOCTYPE = re.compile(r"<!DOCTYPE\s+nmaprun\s*>")
PORT_NUMBER = re.compile(r"[0-9]{1,5}")


def parse_inventory(raw: bytes) -> tuple[str, list[str]]:
    if len(raw) > MAX_XML_BYTES:
        raise ValueError("XML dosyası en fazla 512 KiB olabilir.")
    document = raw.decode("utf-8-sig")
    # Nmap emits a bare DOCTYPE. Strip it and reject every other DTD or entity declaration.
    document = STANDARD_DOCTYPE.sub("", document, count=1)
    if any(marker in document for marker in ("<!DOCTYPE", "<!ENTITY", "<![CDATA[")):
        raise ValueError("DTD, entity ve CDATA bildirimleri desteklenmiyor.")
    root = ElementTree.fromstring(document, parser=ElementTree.XMLParser(encoding="utf-8"))
    if root.tag != "nmaprun":
        raise ValueError("Standart Nmap XML çıktısı bekleniyor.")
    hosts = root.findall("host")
    if len(hosts) != 1:
        raise ValueError("Her rapor için tek bir IPv4 hedefi içeren çıktı yükleyin.")
    address = hosts[0].find("address[@addrtype='ipv4']")
    target = str(IPv4Address(address.get("addr", "") if address is not None else ""))
    observations = []
    for port in hosts[0].findall("ports/port[@protocol='tcp']"):
        state = port.find("state")
        if state is None or state.get("state") != "open":
            continue
        number = port.get("portid", "")
        if not PORT_NUMBER.fullmatch(number) or not 1 <= int(number) <= 65535:
            raise ValueError("XML içinde geçersiz TCP portu var.")
        service = port.find("service")
        details = (service.get(key, "")[:80] for key in ("name", "product", "version")) if service is not None else ()
        description = " ".join(filter(None, details))
        observations.append(f"{int(number)}/tcp" + (f" · {description}" if description else ""))
        if len(observations) > 200:
            raise ValueError("Rapor en fazla 200 açık TCP portu içerebilir.")
    return target, observations
