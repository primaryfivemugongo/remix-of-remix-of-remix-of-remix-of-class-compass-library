# Live radio source verification

Checked 8 December 2026.

YoTV's `/channels` redirects signed-out visitors to `/login`. Its public category endpoint lists category IDs, not station names. The subscribed-channel endpoint returns status 104 with an empty response without a valid session. A current YoTV radio lineup could not be verified; this catalog does not claim YoTV membership or reuse its protected streams.

Starter stations use the canonical live links published on broadcaster websites:

| Station | Official website | Stream |
| --- | --- | --- |
| Galaxy FM | https://www.galaxyfm.co.ug/ | https://stream.zeno.fm/ahtmyttw5mftv |
| Radio Simba | https://www.radiosimba.ug/ | https://radiosimba-atunwadigital.streamguys1.com/radiosimba |
| Crooze FM | https://croozefm.com/ | https://stream.zeno.fm/vyxwdk08apxtv |

All three returned HTTP 200, `audio/mpeg`, and real audio bytes during verification. Zeno links are canonical redirect endpoints, not stored temporary tokens. Logos were taken from those same official websites and saved as lightweight WebP assets.

Public availability does not establish redistribution rights. No downloads, recording, paid-stream extraction, or access-control bypass is implemented. Availability and regional access can change independently of this app.