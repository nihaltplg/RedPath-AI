import os
import platform
import socket
import unittest

from app.scanners.linux_system import collect_local_inventory


@unittest.skipUnless(platform.system() == "Linux", "Linux inventory requires Linux")
class InventoryTest(unittest.TestCase):
    def test_reports_the_current_process_environment(self):
        data = collect_local_inventory()
        self.assertEqual(data["uid"], os.geteuid())
        self.assertEqual(data["gid"], os.getegid())
        self.assertEqual(data["hostname"], socket.gethostname())
        self.assertEqual(data["kernel"], platform.release())
        self.assertTrue(data["user"])
        self.assertTrue(data["os"])
        self.assertTrue(data["groups"])
