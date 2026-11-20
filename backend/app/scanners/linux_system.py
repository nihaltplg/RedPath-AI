import grp
import os
import platform
import pwd
import socket


def collect_local_inventory() -> dict[str, str | int | list[str]]:
    """Read identity and platform metadata for the current Linux process."""
    if platform.system() != "Linux":
        raise RuntimeError("Yerel sistem analizi Linux gerektirir.")

    uid, gid = os.geteuid(), os.getegid()
    try:
        user = pwd.getpwuid(uid).pw_name
    except KeyError:
        user = str(uid)

    names = []
    for group_id in sorted({gid, *os.getgroups()}):
        try:
            names.append(grp.getgrgid(group_id).gr_name)
        except KeyError:
            names.append(str(group_id))

    try:
        release = platform.freedesktop_os_release()
    except OSError:
        release = {}

    return {
        "user": user,
        "hostname": socket.gethostname(),
        "kernel": platform.release(),
        "os": release.get("PRETTY_NAME", platform.system()),
        "uid": uid,
        "gid": gid,
        "groups": names,
    }
